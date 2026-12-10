// Pacote React da área do funcionário: a tela de login com o vigilante e o botão de confete.
// Vira um único arquivo (funcionarios/react/sekron-react.js) que a página HTML carrega antes do area.js.
import * as React from "react"
import { createRoot, type Root } from "react-dom/client"
import { SignInPage, type Testimonial } from "./ui/sign-in-page"
import { ConfettiSubmitButton } from "./ui/confete"

type Api = (acao: string, dados?: unknown) => Promise<any>

const erroDe = (j: any, padrao: string) => new Error((j && j.erro) || padrao)

function Marca() {
  return (
    <a className="sk-marca" href="/" aria-label="Grupo Sekron, página inicial">
      <img src="../assets/img/logo.png" alt="" width={44} height={44} />
      <span>
        <strong>GRUPO SEKRON</strong>
        Área do funcionário
      </span>
    </a>
  )
}

const MARCA_CSS = `
.sk-marca { display: inline-flex; align-items: center; gap: 12px; color: #f3f1ea; text-decoration: none; font: 500 12px/1.3 "Inter", system-ui, sans-serif; letter-spacing: .02em; }
.sk-marca img { width: 44px; height: 44px; object-fit: contain; }
.sk-marca strong { display: block; color: #f3f1ea; font: 700 15px/1.1 "Space Grotesk", system-ui, sans-serif; letter-spacing: .08em; }
.sk-marca span { color: #9b998f; }
`

// depoimentos reais do site (os mesmos da página inicial)
const DEPOIMENTOS: Testimonial[] = [
  { avatarSrc: "../assets/img/depoimentos/tassi-almeida.png", name: "Tassi Almeida", handle: "★★★★★", text: "Super equipe operacional, com qualidade e agilidade. Melhor empresa para se trabalhar em Curitiba." },
  { avatarSrc: "../assets/img/depoimentos/matheus-feitoza.png", name: "Matheus Feitoza", handle: "★★★★★", text: "Excelentes profissionais, sempre garantindo atendimento com qualidade e comprometimento com a segurança." },
  { avatarSrc: "../assets/img/depoimentos/jefferson-ferreira.png", name: "Jefferson Ferreira", handle: "★★★★★", text: "Empresa top. Se você quer segurança, conte com os serviços da Sekron." },
]

export function montarLogin(el: HTMLElement, o: { api: Api; destino: (u: any) => string; esqueci: (cpf: string) => void }) {
  const root: Root = createRoot(el)
  root.render(
    <>
      <style dangerouslySetInnerHTML={{ __html: MARCA_CSS }} />
      <SignInPage
        theme="dark"
        brand={<Marca />}
        title={
          <>
            <span className="sip-title__light">Boas-vindas</span>
            <br />
            <em>à Sekron.</em>
          </>
        }
        description="Entre com o seu CPF e a sua senha para ver a sua trilha de tutoriais."
        heroImageSrc="../assets/img/hero-vigilante.jpg"
        testimonials={DEPOIMENTOS}
        onCheckCpf={async (cpf) => {
          try {
            const j = await o.api("checar_cpf", { cpf })
            return !!j.existe
          } catch (j) {
            throw erroDe(j, "Não consegui conferir o CPF agora. Tente de novo.")
          }
        }}
        onSignIn={async ({ cpf, password }) => {
          let j: any
          try {
            j = await o.api("login", { cpf, senha: password })
          } catch (e) {
            throw erroDe(e, "Não foi possível entrar.")
          }
          window.setTimeout(() => (location.href = o.destino(j.usuario)), 500)
        }}
        onResetPassword={(cpf) => o.esqueci(cpf)}
      />
    </>,
  )
  return { desmontar: () => root.unmount() }
}

const CSB_SEKRON = `
.sk-csb { width: 100%; }
.sk-csb .csb {
  --csb-radius: 15px;
  --csb-font: "Space Grotesk", system-ui, sans-serif;
  --csb-bg: #fabe21;
  --csb-bg-hover: #ffcb45;
  --csb-fg: #111111;
  --csb-accent: #111111;
  --csb-success: #35d07f;
  --csb-danger: #ff5a4e;
  --csb-ring: #fabe21;
  --csb-highlight: inset 0 1px 0 rgba(255, 255, 255, .25);
  --csb-shadow: 0 10px 26px -14px rgba(250, 190, 33, .55);
  --csb-shadow-hover: 0 14px 30px -14px rgba(250, 190, 33, .7);
}
.sk-csb--ghost .csb {
  --csb-bg: #15181d;
  --csb-bg-hover: #1c2027;
  --csb-fg: #f3f1ea;
  --csb-accent: #fabe21;
  --csb-highlight: inset 0 0 0 1px rgba(255, 255, 255, .1);
  --csb-shadow: none;
  --csb-shadow-hover: none;
}
`

/**
 * Troca um <button> da página pelo botão de confete. acao() devolve uma Promise: resolveu → confete; rejeitou → erro.
 * Devolve { travar(sim) } para a página ligar e desligar o botão.
 */
export function montarConfete(
  botao: HTMLButtonElement,
  o: { acao: () => Promise<unknown>; enviado?: string; erro?: string; fantasma?: boolean },
) {
  const caixa = document.createElement("div")
  caixa.className = "sk-csb" + (o.fantasma ? " sk-csb--ghost" : "")
  if (botao.id) caixa.id = botao.id + "Caixa"
  caixa.hidden = botao.hidden
  botao.replaceWith(caixa)
  const root = createRoot(caixa)
  let rotulo = botao.textContent || "Enviar"
  let travado = botao.disabled
  const render = () =>
    root.render(
      <>
        <style dangerouslySetInnerHTML={{ __html: CSB_SEKRON }} />
        <ConfettiSubmitButton
          type="button"
          size="lg"
          theme={o.fantasma ? "light" : "dark"}
          style={{ width: "100%" }}
          disabled={travado}
          successLabel={o.enviado || "Pronto!"}
          errorLabel={o.erro || "Tente de novo"}
          confettiColors={["#fabe21", "#ffdd7a", "#d4a630", "#ffffff", "#35d07f"]}
          onClick={() => o.acao()}
        >
          {rotulo}
        </ConfettiSubmitButton>
      </>,
    )
  render()
  return {
    caixa,
    travar(sim: boolean) {
      travado = sim
      render()
    },
    rotulo(t: string) {
      rotulo = t
      render()
    },
  }
}

;(window as any).SekronReact = { montarLogin, montarConfete }
