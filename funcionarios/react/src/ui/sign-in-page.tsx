"use client"

import * as React from "react"

/**
 * Sign In Page (ProfitizeBuild), adaptada para a área do funcionário do Grupo Sekron.
 * Duas colunas: o formulário à esquerda (campos de vidro) e, à direita, uma foto com cantos arredondados e depoimentos
 * em vidro fosco por cima. Entrada em sequência, subindo e saindo do desfoque.
 *
 * Adaptações: CPF no lugar do e-mail (com máscara), conferido no banco antes de liberar a senha; dourado da Sekron no
 * lugar do violeta; cantos de 15px nos campos e botões; sem "Continuar com Google" nem "Manter conectado"; o rodapé
 * explica o primeiro acesso.
 */

export type Testimonial = {
  avatarSrc: string
  name: string
  handle: string
  text: string
}

export type SignInPageProps = {
  title?: React.ReactNode
  description?: React.ReactNode
  /** A marca no alto do formulário. */
  brand?: React.ReactNode
  heroImageSrc?: string
  testimonials?: Testimonial[]
  /** Confere no banco se o CPF (só números) está cadastrado. true libera a senha. Lance um Error com a mensagem. */
  onCheckCpf?: (cpf: string) => Promise<boolean>
  /** O login. Lance um Error com a mensagem se falhar. */
  onSignIn?: (data: { cpf: string; password: string }) => Promise<unknown>
  onResetPassword?: (cpf: string) => void
  theme?: "system" | "dark" | "light"
  className?: string
}

const HOISTS_STYLES = Number(React.version.split(".")[0]) >= 19

function SignInStyles() {
  if (HOISTS_STYLES) {
    const hoist = { href: "sign-in-page", precedence: "default" } as React.StyleHTMLAttributes<HTMLStyleElement>
    return <style {...hoist}>{SIP_CSS}</style>
  }
  return <style hidden dangerouslySetInnerHTML={{ __html: SIP_CSS }} />
}

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {off ? (
        <>
          <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
          <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
          <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
          <path d="m2 2 20 20" />
        </>
      ) : (
        <>
          <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
    </svg>
  )
}

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d="M20 6 9 17l-5-5" />
  </svg>
)
const AlertIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4M12 16h.01" />
  </svg>
)
const Spinner = () => (
  <svg className="sip-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true" focusable="false">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
)

function TestimonialCard({ testimonial, delay }: { testimonial: Testimonial; delay: number }) {
  return (
    <figure className="sip-testimonial sip-in-up" style={{ "--sip-delay": delay + "ms" } as React.CSSProperties}>
      <img className="sip-testimonial__avatar" src={testimonial.avatarSrc} alt="" decoding="async" draggable={false} />
      <div className="sip-testimonial__body">
        <p className="sip-testimonial__name">{testimonial.name}</p>
        <p className="sip-testimonial__handle">{testimonial.handle}</p>
        <blockquote className="sip-testimonial__text">{testimonial.text}</blockquote>
      </div>
    </figure>
  )
}

const step = (n: number) => ({ "--sip-delay": n * 100 + "ms" }) as React.CSSProperties

const soDigitos = (v: string) => v.replace(/\D/g, "")
function mascaraCpf(v: string) {
  const d = soDigitos(v).slice(0, 11)
  return d.replace(/^(\d{3})(\d)/, "$1.$2").replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3").replace(/\.(\d{3})(\d{1,2})$/, ".$1-$2")
}
function cpfValido(c: string) {
  if (!/^\d{11}$/.test(c) || /^(\d)\1{10}$/.test(c)) return false
  for (let t = 9; t < 11; t++) {
    let soma = 0
    for (let i = 0; i < t; i++) soma += Number(c[i]) * (t + 1 - i)
    if (((10 * soma) % 11) % 10 !== Number(c[t])) return false
  }
  return true
}
const msgDe = (e: unknown, padrao: string) => (e instanceof Error && e.message ? e.message : padrao)

type CpfState = "idle" | "checking" | "ok" | "missing"

export function SignInPage({
  title = <span className="sip-title__light">Boas-vindas</span>,
  description = "Entre na sua conta e continue de onde parou",
  brand,
  heroImageSrc,
  testimonials = [],
  onCheckCpf,
  onSignIn,
  onResetPassword,
  theme = "system",
  className,
}: SignInPageProps) {
  const [showPassword, setShowPassword] = React.useState(false)
  const [cpf, setCpf] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [cpfState, setCpfState] = React.useState<CpfState>("idle")
  const [cpfMsg, setCpfMsg] = React.useState("")
  const [erro, setErro] = React.useState("")
  const [status, setStatus] = React.useState<"idle" | "sending" | "sent">("idle")
  const checked = React.useRef("")
  const passRef = React.useRef<HTMLInputElement>(null)
  const id = React.useId()
  const digits = soDigitos(cpf)
  const locked = cpfState !== "ok"
  const busy = status !== "idle"

  const check = React.useCallback(
    async (c: string) => {
      checked.current = c
      setCpfState("checking")
      setCpfMsg("")
      try {
        const ok = onCheckCpf ? await onCheckCpf(c) : true
        if (checked.current !== c) return false
        setCpfState(ok ? "ok" : "missing")
        if (ok) window.setTimeout(() => passRef.current?.focus(), 60)
        else setCpfMsg("Esse CPF não está cadastrado. Confira os números ou fale com o seu supervisor.")
        return ok
      } catch (e) {
        if (checked.current !== c) return false
        setCpfState("missing")
        setCpfMsg(msgDe(e, "Não consegui conferir o CPF agora. Tente de novo."))
        return false
      }
    },
    [onCheckCpf],
  )

  // o CPF completo e válido vai ao banco antes de liberar a senha
  React.useEffect(() => {
    if (digits.length === 11) {
      if (!cpfValido(digits)) {
        checked.current = ""
        setCpfState("idle")
        setCpfMsg("Esse CPF não existe. Confira os números.")
        return
      }
      if (checked.current !== digits) {
        const t = window.setTimeout(() => void check(digits), 200)
        return () => window.clearTimeout(t)
      }
      return
    }
    checked.current = ""
    setCpfState("idle")
    setCpfMsg("")
    setPassword("")
  }, [digits, check])

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    setErro("")
    if (digits.length < 11) return setCpfMsg("Digite os 11 números do CPF.")
    if (cpfState !== "ok") {
      if (!cpfValido(digits) || !(await check(digits))) return
      return
    }
    if (!password) {
      setErro("Digite a sua senha.")
      passRef.current?.focus()
      return
    }
    setStatus("sending")
    try {
      await onSignIn?.({ cpf: digits, password })
      setStatus("sent")
    } catch (e) {
      setStatus("idle")
      setPassword("")
      setErro(msgDe(e, "Não foi possível entrar."))
      passRef.current?.focus()
    }
  }

  return (
    <div className={"sip" + (className ? " " + className : "")} data-theme={theme}>
      <SignInStyles />
      <div className="sip__inner">
        <section className="sip__form-col">
          <div className="sip__form-wrap">
            {brand ? (
              <div className="sip-brand sip-in" style={step(0)}>
                {brand}
              </div>
            ) : null}
            <h1 className="sip-title sip-in" style={step(1)}>
              {title}
            </h1>
            <p className="sip-description sip-in" style={step(2)}>
              {description}
            </p>

            <form className="sip-form" onSubmit={submit} noValidate>
              <div className="sip-in" style={step(3)}>
                <label className="sip-label" htmlFor={id + "-cpf"}>
                  CPF
                </label>
                <div className="sip-field" data-ok={cpfState === "ok" ? "" : undefined} data-bad={cpfMsg ? "" : undefined}>
                  <input
                    id={id + "-cpf"}
                    className="sip-input"
                    name="cpf"
                    type="text"
                    inputMode="numeric"
                    autoComplete="username"
                    maxLength={14}
                    placeholder="000.000.000-00"
                    required
                    readOnly={busy}
                    value={cpf}
                    onChange={(e) => {
                      setCpf(mascaraCpf(e.target.value))
                      setErro("")
                    }}
                    aria-invalid={cpfMsg ? true : undefined}
                    aria-describedby={id + "-cpf-msg"}
                  />
                  {cpfState === "ok" ? (
                    <span className="sip-field__icon sip-field__icon--ok">
                      <CheckIcon />
                    </span>
                  ) : cpfState === "checking" ? (
                    <span className="sip-field__icon">
                      <Spinner />
                    </span>
                  ) : null}
                </div>
                <p className="sip-msg" id={id + "-cpf-msg"} role="status" data-tone={cpfMsg ? "bad" : cpfState === "ok" ? "ok" : undefined}>
                  {cpfMsg ? (
                    <>
                      <AlertIcon />
                      {cpfMsg}
                    </>
                  ) : cpfState === "ok" ? (
                    "CPF encontrado. Agora digite a sua senha."
                  ) : cpfState === "checking" ? (
                    "Conferindo o CPF…"
                  ) : null}
                </p>
              </div>

              <div className="sip-in" style={step(4)}>
                <label className="sip-label" htmlFor={id + "-password"}>
                  Senha
                </label>
                <div className="sip-field sip-field--password" data-locked={locked ? "" : undefined}>
                  <input
                    ref={passRef}
                    id={id + "-password"}
                    className="sip-input"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder={locked ? "Digite o CPF primeiro" : "Digite sua senha"}
                    required
                    disabled={locked}
                    readOnly={busy}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      setErro("")
                    }}
                  />
                  <button
                    type="button"
                    className="sip-eye"
                    disabled={locked}
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Esconder a senha" : "Mostrar a senha"}
                    aria-pressed={showPassword}
                  >
                    <EyeIcon off={showPassword} />
                  </button>
                </div>
              </div>

              <div className="sip-row sip-in" style={step(5)}>
                <span className="sip-row__hint">Acesso individual e protegido</span>
                <a
                  href="#"
                  className="sip-link"
                  onClick={(e) => {
                    e.preventDefault()
                    onResetPassword?.(digits)
                  }}
                >
                  Esqueci a senha
                </a>
              </div>

              {erro ? (
                <div className="sip-alert" role="alert">
                  <AlertIcon />
                  <span>{erro}</span>
                </div>
              ) : null}

              <button type="submit" className="sip-submit sip-in" style={step(6)} data-status={status} aria-busy={status === "sending" || undefined}>
                {status === "sending" ? (
                  <>
                    <Spinner />
                    Entrando…
                  </>
                ) : status === "sent" ? (
                  <>
                    <CheckIcon />
                    Pronto!
                  </>
                ) : (
                  "Entrar"
                )}
              </button>
            </form>

            <div className="sip-divider sip-in" style={step(7)}>
              <span className="sip-divider__line" />
              <span className="sip-divider__text">Primeiro acesso?</span>
            </div>

            <p className="sip-signup sip-in" style={step(8)}>
              A sua senha é o seu CPF, só os números. Logo depois você cria uma senha nova e confirma o seu e-mail.
            </p>
          </div>
        </section>

        {heroImageSrc && (
          <section className="sip__hero-col">
            <div className="sip-hero sip-in-right" style={{ ...step(3), backgroundImage: `url(${JSON.stringify(heroImageSrc)})` }} />
            {testimonials.length > 0 && (
              <div className="sip-testimonials">
                <TestimonialCard testimonial={testimonials[0]} delay={1000} />
                {testimonials[1] && (
                  <div className="sip-testimonials__more sip-testimonials__more--xl">
                    <TestimonialCard testimonial={testimonials[1]} delay={1200} />
                  </div>
                )}
                {testimonials[2] && (
                  <div className="sip-testimonials__more sip-testimonials__more--2xl">
                    <TestimonialCard testimonial={testimonials[2]} delay={1400} />
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}

const SIP_CSS = `
/* as cores: escuro com o dourado da Sekron (o tema claro fica de reserva) */
.sip {
  --sip-bg: #ffffff;
  --sip-fg: #09090b;
  --sip-muted: #71717a;
  --sip-border: #e4e4e7;
  --sip-field: rgba(9, 9, 11, .05);
  --sip-hover: #f4f4f5;
  --sip-primary: #fabe21;
  --sip-primary-hover: #ffcb45;
  --sip-primary-fg: #111111;
  --sip-accent: #fabe21;
  --sip-accent-text: #b8860b;
  --sip-card: rgba(255, 255, 255, .4);
  --sip-ok: #1f9d5c;
  --sip-bad: #d8402f;
  --sip-radius: 15px;
  color-scheme: light;
}
.sip[data-theme="dark"] {
  --sip-bg: #07080a;
  --sip-fg: #f3f1ea;
  --sip-muted: #9b998f;
  --sip-border: rgba(255, 255, 255, .1);
  --sip-field: rgba(250, 250, 250, .04);
  --sip-hover: #15181d;
  --sip-primary: #fabe21;
  --sip-primary-hover: #ffcb45;
  --sip-primary-fg: #111111;
  --sip-accent-text: #fabe21;
  --sip-card: rgba(18, 20, 24, .45);
  --sip-ok: #35d07f;
  --sip-bad: #ff7a6e;
  color-scheme: dark;
}

.sip {
  box-sizing: border-box;
  width: 100%;
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  container-type: inline-size;
  background: var(--sip-bg);
  color: var(--sip-fg);
  font-family: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.5;
  letter-spacing: normal;
  text-align: left;
  -webkit-font-smoothing: antialiased;
}
.sip *, .sip *::before, .sip *::after { box-sizing: border-box; }
.sip :focus-visible { outline: 2px solid var(--sip-accent); outline-offset: 2px; }
.sip__inner { display: flex; flex: 1 1 auto; flex-direction: column; width: 100%; }
@container (min-width: 768px) { .sip__inner { flex-direction: row; } }

.sip__form-col { display: flex; flex: 1 1 0%; align-items: center; justify-content: center; min-width: 0; padding: 32px; }
.sip__form-wrap { display: flex; flex-direction: column; gap: 24px; width: 100%; max-width: 448px; }

.sip-brand { display: flex; align-items: center; }
.sip-title { margin: 0; font-family: "Space Grotesk", inherit; font-size: 36px; font-weight: 600; line-height: 1.15; letter-spacing: -.01em; color: var(--sip-fg); }
@container (min-width: 768px) { .sip-title { font-size: 48px; } }
.sip-title__light { font-weight: 300; letter-spacing: -.04em; color: var(--sip-fg); }
.sip-title em { font-style: normal; color: var(--sip-accent); }
.sip-description { margin: 0; font-size: 16px; line-height: 24px; color: var(--sip-muted); }

.sip-form { display: flex; flex-direction: column; gap: 20px; margin: 0; }
.sip-label { display: block; margin: 0 0 8px; font-size: 14px; font-weight: 500; line-height: 20px; color: var(--sip-muted); }

/* o campo de vidro: acende em dourado com o foco */
.sip-field {
  position: relative;
  display: flex;
  align-items: center;
  border: 1px solid var(--sip-border);
  border-radius: var(--sip-radius);
  background: var(--sip-field);
  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
  transition: border-color .15s cubic-bezier(.4, 0, .2, 1), background-color .15s cubic-bezier(.4, 0, .2, 1), opacity .2s;
}
.sip-field:focus-within { border-color: color-mix(in srgb, var(--sip-accent) 55%, transparent); background: color-mix(in srgb, var(--sip-accent) 7%, transparent); }
.sip-field[data-ok] { border-color: color-mix(in srgb, var(--sip-ok) 55%, transparent); }
.sip-field[data-bad] { border-color: color-mix(in srgb, var(--sip-bad) 65%, transparent); }
.sip-field[data-locked] { opacity: .5; }
.sip-input {
  display: block;
  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 16px;
  border: 0;
  border-radius: var(--sip-radius);
  outline: none !important;
  background: transparent;
  color: var(--sip-fg);
  font: inherit;
  font-size: 15px;
  line-height: 20px;
  box-shadow: none;
  -webkit-appearance: none;
  appearance: none;
}
.sip-input::placeholder { color: var(--sip-muted); opacity: 1; }
.sip-input:disabled { cursor: not-allowed; }
.sip-input:-webkit-autofill,
.sip-input:-webkit-autofill:hover,
.sip-input:-webkit-autofill:focus {
  -webkit-text-fill-color: var(--sip-fg);
  caret-color: var(--sip-fg);
  transition: background-color 600000s 0s, color 600000s 0s;
}
.sip-field--password .sip-input { padding-right: 48px; }
.sip-input::-ms-reveal { display: none; }
.sip-field__icon { display: flex; flex: none; margin-right: 14px; color: var(--sip-muted); }
.sip-field__icon svg { width: 18px; height: 18px; }
.sip-field__icon--ok { color: var(--sip-ok); }

.sip-msg { display: flex; align-items: flex-start; gap: 6px; min-height: 0; margin: 8px 0 0; font-size: 13px; line-height: 18px; color: var(--sip-muted); }
.sip-msg:empty { display: none; }
.sip-msg[data-tone="ok"] { color: var(--sip-ok); }
.sip-msg[data-tone="bad"] { color: var(--sip-bad); }
.sip-msg svg, .sip-alert svg { flex: none; width: 16px; height: 16px; margin-top: 1px; }
.sip-alert { display: flex; align-items: flex-start; gap: 8px; padding: 12px 14px; border-radius: var(--sip-radius); background: color-mix(in srgb, var(--sip-bad) 12%, transparent); color: var(--sip-bad); font-size: 14px; line-height: 20px; }

.sip-eye {
  position: absolute;
  top: 0;
  right: 12px;
  bottom: 0;
  display: flex;
  align-items: center;
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  color: var(--sip-muted);
  cursor: pointer;
  -webkit-appearance: none;
  appearance: none;
  transition: color .15s cubic-bezier(.4, 0, .2, 1);
}
.sip-eye:disabled { cursor: not-allowed; }
.sip-eye:not(:disabled):hover { color: var(--sip-fg); }
.sip-eye:focus-visible { border-radius: 6px; }
.sip-eye svg { display: block; width: 20px; height: 20px; }

.sip-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 14px; line-height: 20px; }
.sip-row__hint { color: var(--sip-muted); }

.sip-link { color: var(--sip-accent-text); text-decoration: none; text-underline-offset: 3px; transition: color .15s; }
.sip-link:hover { text-decoration: underline; }
.sip-link:focus-visible { border-radius: 4px; }

.sip-submit {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  margin: 0;
  padding: 16px;
  border: 0;
  border-radius: var(--sip-radius);
  background: var(--sip-primary);
  color: var(--sip-primary-fg);
  font: inherit;
  font-family: "Space Grotesk", inherit;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
  cursor: pointer;
  -webkit-appearance: none;
  appearance: none;
  -webkit-tap-highlight-color: transparent;
  transition: background-color .15s cubic-bezier(.4, 0, .2, 1);
}
.sip-submit:hover { background: var(--sip-primary-hover); }
.sip-submit[data-status="sending"] { cursor: progress; }
.sip-submit[data-status="sent"] { background: var(--sip-ok); color: #06140c; }
.sip-submit svg { width: 20px; height: 20px; }
.sip-spin { animation: sip-spin .8s linear infinite; }
@keyframes sip-spin { to { transform: rotate(360deg); } }

.sip-divider { position: relative; display: flex; align-items: center; justify-content: center; }
.sip-divider__line { width: 100%; border-top: 1px solid var(--sip-border); }
.sip-divider__text { position: absolute; padding: 0 16px; background: var(--sip-bg); color: var(--sip-muted); font-size: 14px; line-height: 20px; }

.sip-signup { margin: 0; text-align: center; font-size: 14px; line-height: 20px; color: var(--sip-muted); }

.sip__hero-col { position: relative; display: none; flex: 1 1 0%; min-width: 0; padding: 16px; }
@container (min-width: 768px) { .sip__hero-col { display: block; } }
.sip-hero { position: absolute; inset: 16px; border-radius: 24px; box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .07); background-position: center; background-size: cover; background-repeat: no-repeat; }
.sip-hero::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(180deg, rgba(7, 8, 10, 0) 45%, rgba(7, 8, 10, .55) 100%); }

.sip-testimonials { position: absolute; bottom: 32px; left: 50%; display: flex; align-items: stretch; justify-content: center; gap: 16px; width: 100%; padding: 0 40px; translate: -50% 0; }
.sip-testimonials > * { flex: 1 1 0; min-width: 0; max-width: 300px; }
.sip-testimonials__more > .sip-testimonial { width: 100%; }
.sip-testimonials__more { display: none; }
@container (min-width: 1280px) { .sip-testimonials__more--xl { display: flex; } }
@container (min-width: 1536px) { .sip-testimonials__more--2xl { display: flex; } }

.sip-testimonial {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  margin: 0;
  padding: 18px;
  border: 1px solid rgba(255, 255, 255, .1);
  border-radius: 24px;
  background: var(--sip-card);
  -webkit-backdrop-filter: blur(24px);
  backdrop-filter: blur(24px);
  font-size: 14px;
  line-height: 1.375;
}
.sip-testimonial__avatar { display: block; flex-shrink: 0; width: 40px; height: 40px; border-radius: 15px; object-fit: cover; }
.sip-testimonial__body { min-width: 0; }
.sip-testimonial__name { margin: 0; font-weight: 500; color: var(--sip-fg); }
.sip-testimonial__handle { margin: 0; color: var(--sip-accent-text); font-size: 12.5px; letter-spacing: .04em; }
.sip-testimonial__text { margin: 4px 0 0; padding: 0; border: 0; font: inherit; color: color-mix(in srgb, var(--sip-fg) 80%, transparent); }

.sip-in { opacity: 0; filter: blur(4px); transform: translateY(10px); animation: sip-fade-slide-in .6s ease-out var(--sip-delay, 0ms) forwards; }
.sip-in-right { opacity: 0; filter: blur(4px); transform: translateX(32px); animation: sip-slide-right-in .8s ease-out var(--sip-delay, 0ms) forwards; }
.sip-in-up { opacity: 0; filter: blur(4px); transform: translateY(20px) scale(.95); animation: sip-testimonial-in .6s ease-out var(--sip-delay, 0ms) forwards; }
@keyframes sip-fade-slide-in { to { opacity: 1; filter: none; transform: none; } }
@keyframes sip-slide-right-in { to { opacity: 1; filter: none; transform: none; } }
@keyframes sip-testimonial-in { to { opacity: 1; filter: none; transform: none; } }

@media (prefers-reduced-motion: reduce) {
  .sip-in, .sip-in-right, .sip-in-up { opacity: 1; filter: none; transform: none; animation: none; }
  .sip *, .sip *::before { transition-duration: .01ms !important; }
}
`
