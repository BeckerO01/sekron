"use client"

import * as React from "react"

/**
 * Mascot Login Page — a tela de entrar e de criar conta com um mascote que reage: um esquilo chapado, desenhado em SVG
 * por partes, que segue o ponteiro com os olhos, acompanha o que se digita, tapa os olhos na senha (e espia quando ela
 * aparece), fica preocupado com um erro e dá um pulinho quando dá certo.
 *
 * - **Estreito** (menos de 860 px de largura do próprio componente, como num celular): a tela de boas-vindas, com as
 *   formas, o título, a frase, "Criar conta" e "Entrar", e o esquilo espiando do pé. Ao tocar num dos botões, ele sobe
 *   para o topo, a cor dele toma a tela a partir da cabeça e o cartão do formulário sobe; o esquilo se segura na borda.
 * - **Largo** (860 px ou mais): as duas metades lado a lado, o painel do esquilo e o formulário.
 * - **Formulário de verdade**: rótulos sempre visíveis, name, type e autocomplete certos, validação que diz como
 *   resolver, o olho da senha, "Esqueci a senha", Google e o link de acesso por e-mail, e os estados de foco,
 *   preenchido, erro, enviando e enviado. "Entrar" e "Criar conta" trocam no mesmo formulário, sem pulo: o campo que
 *   sobra sai por cima e os de baixo deslizam para o lugar novo.
 * - **O esquilo** anda em molas (posição e velocidade), num laço que só escreve atributos do SVG. Prioridade das
 *   reações: senha > erro ou sucesso > enviando > digitando > botão sob o mouse ou no foco > ponteiro. Com "reduzir
 *   movimento", os olhos ainda seguem, sem mola, e não há pulos nem balanço.
 *
 * As larguras são as do próprio componente (container queries), não as da tela. O tema segue o sistema; theme="light"
 * ou "dark" prende um deles. Os ícones do olho, do envelope, da seta e do aviso são os do Lucide (licença ISC),
 * desenhados aqui; o G é o do Google, de quatro cores.
 *
 * Autocontido: o React é o único import. Sem Tailwind, sem bibliotecas, sem arquivo CSS (a fonte dos títulos, a
 * Fredoka, vem do Google Fonts por @import, com a fonte do sistema de reserva).
 */

export type MascotLoginMode = "signin" | "signup"

export type MascotLoginSignInData = { email: string; password: string }
export type MascotLoginSignUpData = { name: string; email: string; password: string }

export type MascotLoginPageProps = {
  /** A marca no canto do painel de boas-vindas (o logo, o nome). */
  brand?: React.ReactNode
  /** O título e a frase das boas-vindas (no largo, ficam no painel do esquilo). */
  welcomeTitle?: React.ReactNode
  welcomeText?: React.ReactNode
  /** O título e a frase do formulário no modo "Entrar" e no modo "Criar conta". */
  signInTitle?: React.ReactNode
  signInText?: React.ReactNode
  signUpTitle?: React.ReactNode
  signUpText?: React.ReactNode
  /** Os exemplos dentro dos campos (o rótulo fica sempre visível em cima). */
  namePlaceholder?: string
  emailPlaceholder?: string
  /** O modo em que o formulário abre no largo. */
  defaultMode?: MascotLoginMode
  /**
   * O envio do "Entrar", já validado. Devolva uma Promise para o estado "enviando"; se ela rejeitar (ou a função
   * lançar), a mensagem do erro aparece no formulário e o esquilo fica preocupado.
   */
  onSignIn?: (data: MascotLoginSignInData, event: React.FormEvent<HTMLFormElement>) => void | Promise<unknown>
  /** O envio do "Criar conta", já validado. Mesmo jeito do onSignIn. */
  onSignUp?: (data: MascotLoginSignUpData, event: React.FormEvent<HTMLFormElement>) => void | Promise<unknown>
  onGoogleSignIn?: () => void
  /** "Link por e-mail": recebe o e-mail digitado (já conferido). Devolva uma Promise para o estado "enviando". */
  onMagicLink?: (email: string) => void | Promise<unknown>
  /** "Esqueci a senha": recebe o que estiver no campo de e-mail (pode vir vazio). */
  onResetPassword?: (email: string) => void
  onModeChange?: (mode: MascotLoginMode) => void
  /** Confere no banco se o CPF (só números) está cadastrado, antes de liberar a senha. */
  onCheckCpf?: (cpf: string) => Promise<boolean>
  /** "system" segue o sistema (o padrão); "light" e "dark" prendem um tema. */
  theme?: "system" | "light" | "dark"
  className?: string
}

// useLayoutEffect no navegador (posiciona antes de pintar) e useEffect no servidor, onde o outro só avisaria.
const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

// O React 19 sobe uma <style> com href e precedence para o <head>, uma vez só. O React 18 não conhece isso: lá ela vai
// dentro da página, escondida e com o CSS cru (como filho de texto, o SSR do 18 escaparia as aspas dos seletores).
const HOISTS_STYLES = Number(React.version.split(".")[0]) >= 19

function MlpStyles() {
  if (HOISTS_STYLES) {
    const hoist = { href: "mascot-login-page", precedence: "default" } as React.StyleHTMLAttributes<HTMLStyleElement>
    return <style {...hoist}>{MLP_CSS}</style>
  }
  return <style hidden dangerouslySetInnerHTML={{ __html: MLP_CSS }} />
}

/* ------------------------------------------------------------------------------------------------------------------
 * O desenho. Unidades do viewBox, com o centro da cabeça em (0, 0); o viewBox vai de -300 a 300 nos dois eixos.
 * ---------------------------------------------------------------------------------------------------------------- */

const EDGE = 210 // a borda (o pé da tela, a beira do cartão) corta o esquilo nesta altura
const TOP = 232 // do centro da cabeça ao alto do quepe
const TOP_TAIL = 246 // sem rabo: o mesmo alto do quepe, com folga
const REF_W = 340 // a largura que conta para a escala (cabeça, orelhas e quepe)
const EYE_X = 50
const EYE_Y = -6
const EYE_RX = 25
const EYE_RY = 29
const IRIS = 15
const PUP_AX = EYE_RX - IRIS - 2 // até onde a pupila anda, dentro do branco
const PUP_AY = EYE_RY - IRIS - 2
const BROW_Y = -48
const MOUTH_Y = 68
const NECK_Y = 110 // o pivô da cabeça quando ela inclina e balança
const SHOULDER_X = 122
const SHOULDER_Y = 176

// o vigilante da Sekron: rosto, quepe preto com faixa e distintivo dourados, farda preta
const HEAD_D = "M0 -118C82 -118 130 -76 130 -8C130 58 90 116 0 118C-90 116 -130 58 -130 -8C-130 -76 -82 -118 0 -118Z"
const BODY_D = "M-60 104C-140 120 -178 200 -176 340H176C178 200 140 120 60 104Z"
const NECK_D = "M-44 80L-48 140Q0 176 48 140L44 80Z"
const COLLAR_L_D = "M-50 118L-92 112L-62 176L-4 156Z"
const COLLAR_R_D = "M50 118L92 112L62 176L4 156Z"
const EAR_D = "M-8 -30C16 -36 32 -14 30 4C28 24 14 36 -8 30Z"
const EAR_IN_D = "M2 -16C14 -16 20 -4 17 7C15 14 9 17 3 15"
const HAIR_D = "M-132 -62C-140 -30 -136 -4 -122 12L-110 12C-114 -12 -112 -40 -100 -62Z"
const CAP_D = "M-120 -84C-130 -118 -176 -146 -166 -176C-126 -214 126 -214 166 -176C176 -146 130 -118 120 -84Z"
const CAP_TOP_D = "M-150 -186C-100 -210 100 -210 150 -186"
const BAND_D = "M-124 -106H124L120 -82H-120Z"
const VISOR_D = "M-132 -86C-90 -70 90 -70 132 -86C126 -60 70 -48 0 -48C-70 -48 -126 -60 -132 -86Z"
const BADGE_D = "M0 -184L24 -174C24 -150 15 -136 0 -126C-15 -136 -24 -150 -24 -174Z"
const BADGE_IN_D = "M0 -174L14 -168C14 -153 8 -144 0 -138C-8 -144 -14 -153 -14 -168Z"
const NOSE_D = "M-2 6C-8 22 -14 32 -6 37C0 40 8 39 12 34"
const CHEST_BADGE_D = "M0 0L27 11C27 38 16 54 0 63C-16 54 -27 38 -27 11Z"
const SHUT_D = "M-22 2Q0 16 22 2" // o olho fechado no meio da piscada
const NOSE_BOTTOM = 40

const f1 = (v: number) => String(Math.round(v * 10) / 10)
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v)

// curva suave fechada por pontos (Catmull-Rom virando Bézier cúbica)
function smoothClosed(p: number[][]) {
  const n = p.length
  let d = "M" + f1(p[0][0]) + " " + f1(p[0][1])
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n]
    const p1 = p[i]
    const p2 = p[(i + 1) % n]
    const p3 = p[(i + 2) % n]
    d +=
      "C" + f1(p1[0] + (p2[0] - p0[0]) / 6) + " " + f1(p1[1] + (p2[1] - p0[1]) / 6) +
      " " + f1(p2[0] - (p3[0] - p1[0]) / 6) + " " + f1(p2[1] - (p3[1] - p1[1]) / 6) +
      " " + f1(p2[0]) + " " + f1(p2[1])
  }
  return d + "Z"
}

// o rabo: um penacho que sobe atrás da cabeça, pela direita, e enrola na ponta; balança girando em volta da base
const TAIL_BASE = [100, 240]
const TAIL_D = smoothClosed([
  [120, 240], [228, 176], [290, 80], [322, -30], [344, -124], [342, -208], [314, -268], [266, -300], [212, -300],
  [176, -274], [170, -236], [190, -212], [220, -206], [246, -194], [262, -168], [266, -132], [248, -80], [214, -30],
  [150, 10], [110, 100], [60, 240],
])

// a moeda serrilhada das formas de fundo
const COIN_D = (() => {
  const pts: number[][] = []
  for (let i = 0; i < 72; i++) {
    const th = (i / 72) * Math.PI * 2
    const r = 46 + 3.4 * Math.cos(th * 12)
    pts.push([50 + Math.cos(th) * r, 50 + Math.sin(th) * r])
  }
  return smoothClosed(pts)
})()

// as pálpebras, no espaço do olho (centro em 0, 0): u fecha a de cima, l sobe a de baixo (0 a 1)
function lidUpper(u: number) {
  const a = EYE_RX + 8
  const ys = -EYE_RY - 16 + u * (EYE_RY * 1.45 + 16)
  const cy = 2 * (ys + 10 + 6 * u) - ys
  return {
    fill: "M" + -a + " " + (-EYE_RY - 60) + "H" + a + "V" + f1(ys) + "Q0 " + f1(cy) + " " + -a + " " + f1(ys) + "Z",
    line: "M" + -a + " " + f1(ys) + "Q0 " + f1(cy) + " " + a + " " + f1(ys),
  }
}
function lidLower(l: number) {
  const a = EYE_RX + 8
  const ys = EYE_RY + 18 - l * (EYE_RY * 1.4 + 18)
  const cy = 2 * (ys - 8 - 10 * l) - ys
  return {
    fill: "M" + -a + " " + (EYE_RY + 60) + "H" + a + "V" + f1(ys) + "Q0 " + f1(cy) + " " + -a + " " + f1(ys) + "Z",
    line: "M" + -a + " " + f1(ys) + "Q0 " + f1(cy) + " " + a + " " + f1(ys),
  }
}

// a sobrancelha: worry sobe a ponta de dentro (cara preocupada), arch arqueia
function browD(side: number, dy: number, worry: number, arch: number) {
  const cx = 50 * side
  const cy = BROW_Y + dy
  const ix = cx - 22 * side
  const ox = cx + 22 * side
  const iy = cy - worry * 0.85
  const oy = cy + worry * 0.35
  return "M" + f1(ox) + " " + f1(oy) + "Q" + f1(cx) + " " + f1((iy + oy) / 2 - arch * 1.6) + " " + f1(ix) + " " + f1(iy)
}

// a boca: sorri (U), entristece (∩), entorta (skew) e abre; os dentes de cima aparecem quando abre
function mouthD(w: number, smile: number, open: number, skew: number) {
  const hw = 30 * w
  const y0 = MOUTH_Y
  const lift = 9 * smile
  const yl = y0 - lift - 5 * skew
  const yr = y0 - lift + 5 * skew
  const cy = y0 + 13 * smile
  const top = "M" + f1(-hw) + " " + f1(yl) + "Q0 " + f1(cy) + " " + f1(hw) + " " + f1(yr)
  const depth = 4 + 44 * open
  return {
    line: top,
    under: top,
    fill: top + "Q0 " + f1(cy + depth * 1.5) + " " + f1(-hw) + " " + f1(yl) + "Z",
    depth: (cy - y0) * 0.5 + depth * 0.75,
  }
}

/* ------------------------------------------------------------------------------------------------------------------
 * As molas e o diretor das reações.
 * ---------------------------------------------------------------------------------------------------------------- */

type Spring = { x: number; v: number; t: number; k: number; c: number }
const spring = (x: number, k: number, c: number): Spring => ({ x, v: 0, t: x, k, c })

type Pose = "rest" | "look" | "typing" | "sending" | "cover" | "peek" | "worried" | "happy"
type PawMode = "edge" | "ledge" | "tuck" | "cover" | "peek" | "cheeks" | "up"
type Screen = "welcome" | "to-form" | "form" | "to-welcome"
type Status = "idle" | "sending" | "sent"

type Face = {
  lidU: number
  lidL: number
  browY: number
  worry: number
  arch: number
  mouthW: number
  smile: number
  open: number
  skew: number
  blush: number
  ears: number
  pupil: number
  lift: number
}

const FACES: Record<Pose, Face> = {
  rest: { lidU: 0, lidL: 0, browY: 0, worry: 0, arch: 5, mouthW: 1, smile: 0.3, open: 0, skew: 0, blush: 0, ears: 0, pupil: 1, lift: 0 },
  look: { lidU: 0, lidL: 0, browY: -8, worry: -2, arch: 8, mouthW: 0.72, smile: 0.1, open: 0.26, skew: 0, blush: 0, ears: -10, pupil: 1.12, lift: 4 },
  typing: { lidU: 0, lidL: 0.04, browY: -3, worry: 0, arch: 6, mouthW: 0.95, smile: 0.4, open: 0, skew: 0, blush: 0, ears: -4, pupil: 1.04, lift: 0 },
  sending: { lidU: 0.14, lidL: 0, browY: -3, worry: 3, arch: 4, mouthW: 0.8, smile: 0.12, open: 0, skew: 0, blush: 0, ears: -6, pupil: 1, lift: 2 },
  cover: { lidU: 1, lidL: 0.3, browY: -10, worry: 7, arch: 7, mouthW: 0.9, smile: 0.45, open: 0, skew: 0, blush: 0.75, ears: 14, pupil: 1, lift: -4 },
  peek: { lidU: 1, lidL: 0.3, browY: -6, worry: 2, arch: 6, mouthW: 0.95, smile: 0.4, open: 0, skew: 0.75, blush: 0.55, ears: 4, pupil: 1.06, lift: 0 },
  worried: { lidU: 0, lidL: 0, browY: -10, worry: 16, arch: 2, mouthW: 0.75, smile: -0.75, open: 0.12, skew: 0, blush: 0, ears: 26, pupil: 0.82, lift: -12 },
  happy: { lidU: 0.18, lidL: 0.9, browY: -14, worry: -3, arch: 10, mouthW: 1.25, smile: 1, open: 1, skew: 0, blush: 1, ears: -14, pupil: 1, lift: 30 },
}

type PawPose = { x: number; y: number; r: number; on: "edge" | "body" | "face" }

function pawPose(mode: PawMode, side: number, peekSide: number): PawPose {
  switch (mode) {
    case "edge":
      return { x: 104 * side, y: EDGE + 70, r: 0, on: "edge" }
    case "ledge":
      return { x: 110 * side, y: EDGE - 14, r: 180, on: "edge" }
    case "tuck":
      return { x: 46 * side, y: 152, r: 10 * side, on: "body" }
    case "cover":
      return { x: EYE_X * side, y: EYE_Y + 6, r: -10 * side, on: "face" }
    case "peek":
      return side === peekSide
        ? { x: (EYE_X + 24) * side, y: EYE_Y + 74, r: 26 * side, on: "face" }
        : { x: EYE_X * side, y: EYE_Y + 6, r: -10 * side, on: "face" }
    case "cheeks":
      return { x: 116 * side, y: 46, r: -26 * side, on: "face" }
    case "up":
      return { x: 160 * side, y: -110, r: 22 * side, on: "face" }
  }
}

function rotateAround(x: number, y: number, deg: number, px: number, py: number) {
  const a = (deg * Math.PI) / 180
  const c = Math.cos(a)
  const s = Math.sin(a)
  const dx = x - px
  const dy = y - py
  return [px + dx * c - dy * s, py + dx * s + dy * c]
}

type Nodes = {
  back: SVGSVGElement | null
  front: SVGSVGElement | null
  body: SVGGElement | null
  head: SVGGElement | null
  face: SVGGElement | null
  earL: SVGGElement | null
  earR: SVGGElement | null
  tail: SVGPathElement | null
  eyeL: SVGGElement | null
  eyeR: SVGGElement | null
  shutL: SVGPathElement | null
  shutR: SVGPathElement | null
  pupilL: SVGGElement | null
  pupilR: SVGGElement | null
  lidUL: SVGPathElement | null
  lidUR: SVGPathElement | null
  lidLL: SVGPathElement | null
  lidLR: SVGPathElement | null
  lashUL: SVGPathElement | null
  lashUR: SVGPathElement | null
  lashLL: SVGPathElement | null
  lashLR: SVGPathElement | null
  browL: SVGPathElement | null
  browR: SVGPathElement | null
  mouthLine: SVGPathElement | null
  mouthFill: SVGPathElement | null
  mouthClip: SVGPathElement | null
  teethClip: SVGPathElement | null
  tongue: SVGEllipseElement | null
  cheeks: SVGGElement | null
  armL: SVGPathElement | null
  armR: SVGPathElement | null
  pawL: SVGGElement | null
  pawR: SVGGElement | null
}

type Dom = {
  root: HTMLDivElement
  stage: HTMLDivElement
  welcome: HTMLElement
  card: HTMLElement
  welcomeSlot: HTMLElement
  faceSlot: HTMLElement
  flood: HTMLElement
  shapes: HTMLElement[]
}

// soma o offsetTop/offsetLeft até o ancestral (posição de layout, sem transform: vale dentro de um palco encolhido)
function offsetWithin(el: HTMLElement, ancestor: HTMLElement) {
  let x = 0
  let y = 0
  let cur: HTMLElement | null = el
  while (cur && cur !== ancestor) {
    x += cur.offsetLeft
    y += cur.offsetTop
    cur = cur.offsetParent as HTMLElement | null
  }
  return { x, y }
}

let measureCtx: CanvasRenderingContext2D | null = null

// onde está o cursor do texto (em px da tela); o type="email" não conta a seleção, então vale o fim do texto
function caretPoint(input: HTMLInputElement) {
  const rect = input.getBoundingClientRect()
  if (!rect.width) return null
  const cs = getComputedStyle(input)
  if (!measureCtx) measureCtx = document.createElement("canvas").getContext("2d")
  let pos = input.value.length
  try {
    if (input.selectionEnd != null) pos = input.selectionEnd
  } catch {
    /* sem seleção nesse tipo de campo */
  }
  const text = input.type === "password" ? "•".repeat(pos) : input.value.slice(0, pos)
  let w = 0
  if (measureCtx) {
    measureCtx.font = cs.fontStyle + " " + cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily
    w = measureCtx.measureText(text).width
  }
  const k = rect.width / (input.offsetWidth || rect.width)
  const x = rect.left + (parseFloat(cs.paddingLeft) + w - input.scrollLeft) * k
  return { x: clamp(x, rect.left + 8 * k, rect.right - 8 * k), y: rect.top + rect.height / 2 }
}

const centerOf = (el: Element) => {
  const r = el.getBoundingClientRect()
  return r.width || r.height ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null
}

const SHAPE_DEPTH = [
  [18, 12],
  [-26, 16],
  [12, -10],
]

class MascotEngine {
  n: Nodes
  d: Dom
  reduced = false
  wide = false
  screen: Screen = "welcome"
  status: Status = "idle"
  showPassword = false
  worryHint = false
  intro = true

  focusKind: "none" | "text" | "password" | "control" = "none"
  focusEl: HTMLElement | null = null
  hoverEl: HTMLElement | null = null
  pointer: { x: number; y: number } | null = null
  lastMoveAt = -1e9
  lastTypeAt = -1e9
  reaction: "worried" | "happy" | null = null
  reactUntil = 0
  errorEl: HTMLElement | null = null
  passwordEl: HTMLInputElement | null = null
  submitEl: HTMLElement | null = null
  pose: Pose = "rest"
  peekSide = 1

  // as molas (k = rigidez, c = amortecimento; c abaixo de 2·√k passa do ponto e volta)
  px = spring(0, 120, 19)
  py = spring(0, 120, 19)
  ps = spring(1, 120, 19)
  gl = [spring(0, 250, 22), spring(0, 250, 22)]
  gr = [spring(0, 250, 22), spring(0, 250, 22)]
  pupil = spring(1, 220, 20)
  lidU = [spring(0, 320, 30), spring(0, 320, 30)]
  lidL = [spring(0, 320, 30), spring(0, 320, 30)]
  browY = [spring(0, 260, 22), spring(0, 260, 22)]
  worry = spring(0, 240, 22)
  arch = spring(5, 240, 22)
  mouthW = spring(1, 240, 22)
  smile = spring(0.3, 240, 21)
  open = spring(0, 260, 22)
  skew = spring(0, 240, 22)
  blush = spring(0, 120, 20)
  earL = spring(0, 300, 13)
  earR = spring(0, 300, 13)
  fx = spring(0, 150, 19)
  fy = spring(0, 150, 19)
  tilt = spring(0, 150, 19)
  shake = spring(0, 420, 6)
  lift = spring(0, 170, 17)
  hop = spring(0, 300, 15)
  tail = spring(0, 46, 5)
  puff = spring(1, 200, 12)
  paw = [
    { x: spring(-120, 190, 20), y: spring(EDGE, 190, 20), r: spring(0, 190, 20) },
    { x: spring(120, 190, 20), y: spring(EDGE, 190, 20), r: spring(0, 190, 20) },
  ]
  shapes = SHAPE_DEPTH.map(() => [spring(0, 60, 11), spring(0, 60, 11)])
  all: Spring[]

  blinkStart = -1
  blinkNext = 0
  blinkTwice = false
  twitchNext = 0
  wanderNext = 0
  wander = { x: 0, y: 0 }
  flood: { from: number; to: number; start: number; dur: number; hideAtEnd: boolean } | null = null
  stageRect: DOMRect | null = null
  screenScale = 1
  stageW = 0
  stageH = 0
  last: Record<string, string> = {}
  raf = 0
  lastT = 0
  visible = true
  disposers: (() => void)[] = []

  constructor(n: Nodes, d: Dom) {
    this.n = n
    this.d = d
    const pawSprings = this.paw.flatMap((p) => [p.x, p.y, p.r])
    this.all = [
      this.px, this.py, this.ps, ...this.gl, ...this.gr, this.pupil, ...this.lidU, ...this.lidL, ...this.browY,
      this.worry, this.arch, this.mouthW, this.smile, this.open, this.skew, this.blush, this.earL, this.earR, this.fx,
      this.fy, this.tilt, this.shake, this.lift, this.hop, this.tail, this.puff, ...pawSprings, ...this.shapes.flat(),
    ]
    const now = performance.now()
    this.blinkNext = now + 1800 + Math.random() * 1500
    this.twitchNext = now + 3500 + Math.random() * 4000
    this.listen()
  }

  /* ---- ouvidos ---- */

  listen() {
    const root = this.d.root
    const on = <K extends keyof WindowEventMap>(t: EventTarget, type: K | string, fn: (e: never) => void, opts?: AddEventListenerOptions | boolean) => {
      t.addEventListener(type, fn as unknown as EventListener, opts)
      this.disposers.push(() => t.removeEventListener(type, fn as unknown as EventListener, opts))
    }
    on(window, "pointermove", (e: PointerEvent) => {
      if (this.pointer && Math.abs(this.pointer.x - e.clientX) + Math.abs(this.pointer.y - e.clientY) > 3) this.lastMoveAt = performance.now()
      if (!this.pointer) this.lastMoveAt = performance.now()
      this.pointer = { x: e.clientX, y: e.clientY }
      this.wake()
    }, { passive: true })
    on(window, "pointerdown", (e: PointerEvent) => {
      this.pointer = { x: e.clientX, y: e.clientY }
      this.lastMoveAt = performance.now()
      this.wake()
    }, { passive: true })
    on(document.documentElement, "pointerleave", (e: PointerEvent) => {
      // o toque também manda pointerleave no fim; só o mouse que sai da página apaga o ponteiro
      if (e.pointerType === "mouse") this.pointer = null
    })
    // o botão sob o ponteiro: pointerover/pointerenter (um cursor de roteiro manda um ou outro) e a saída de verdade
    const enter = (e: PointerEvent) => {
      const t = e.target as Element | null
      const el = t && t.closest ? (t.closest("[data-mlp-look]") as HTMLElement | null) : null
      if (el && !(el as HTMLButtonElement).disabled && this.hoverEl !== el) {
        this.hoverEl = el
        this.wake()
      }
    }
    const leave = (e: PointerEvent) => {
      const el = this.hoverEl
      const to = e.relatedTarget as Node | null
      if (el && (e.target === el || el.contains(e.target as Node)) && !(to && el.contains(to))) {
        this.hoverEl = null
        this.wake()
      }
    }
    on(root, "pointerenter", enter, true)
    on(root, "pointerover", enter)
    on(root, "pointerleave", leave, true)
    on(root, "pointerout", leave)
    on(root, "focusin", (e: FocusEvent) => this.onFocus(e.target as HTMLElement))
    on(root, "focusout", (e: FocusEvent) => {
      const next = e.relatedTarget as HTMLElement | null
      if (!next || !root.contains(next)) this.onFocus(null)
    })
    const typed = (e: Event) => {
      const t = e.target as HTMLElement
      if (t && t.dataset && (t.dataset.mlpField === "text" || t.dataset.mlpField === "password")) {
        this.lastTypeAt = performance.now()
        this.wake()
      }
    }
    on(root, "input", typed)
    on(root, "keyup", typed)
    on(root, "click", typed)
    on(document, "visibilitychange", () => {
      if (document.visibilityState === "visible") this.wake()
    })
    if (typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver((entries) => {
        this.visible = entries[0] ? entries[0].isIntersecting : true
        if (this.visible) this.wake()
      })
      io.observe(this.d.stage)
      this.disposers.push(() => io.disconnect())
    }
  }

  onFocus(el: HTMLElement | null) {
    this.focusEl = el
    const kind = el && el.dataset ? el.dataset.mlpField : undefined
    if (kind === "password" || kind === "password-toggle") this.focusKind = "password"
    else if (kind === "text") this.focusKind = "text"
    else if (el && el.closest && el.closest("[data-mlp-look]")) this.focusKind = "control"
    else this.focusKind = "none"
    if (kind) this.lastTypeAt = performance.now()
    this.wake()
  }

  /* ---- o que o componente conta ---- */

  set(p: Partial<Pick<MascotEngine, "status" | "showPassword" | "worryHint" | "wide" | "reduced">>) {
    Object.assign(this, p)
    this.wake()
  }

  react(kind: "error" | "success") {
    const now = performance.now()
    this.reaction = kind === "error" ? "worried" : "happy"
    this.reactUntil = now + (kind === "error" ? 1700 : 2000)
    const pose = this.decide(now)
    if (!this.reduced) {
      if (kind === "error" && (pose === "worried" || pose === "cover" || pose === "peek")) {
        this.shake.v += this.shake.x > 0 ? -240 : 240
        this.puff.v += 3.2
        this.tail.v -= 1.2
      }
      if (kind === "success" && pose === "happy") {
        this.hop.v += 760
        this.tail.v += 5
        this.earL.v -= 200
        this.earR.v -= 200
      }
    }
    this.wake()
  }

  /* ---- o palco: onde o esquilo fica, de que tamanho, e a cor que toma a tela ---- */

  measure() {
    const st = this.d.stage
    this.stageW = st.clientWidth
    this.stageH = st.clientHeight
    const r = st.getBoundingClientRect()
    this.stageRect = r
    this.screenScale = this.stageW ? r.width / this.stageW : 1
  }

  slot() {
    const { stage, welcomeSlot, faceSlot, card, welcome } = this.d
    const inForm = !this.wide && (this.screen === "form" || this.screen === "to-form")
    const el = inForm ? faceSlot : welcomeSlot
    const o = offsetWithin(el, stage)
    const w = el.clientWidth
    const h = el.clientHeight
    let edge: number
    if (inForm) edge = offsetWithin(card, stage).y
    else edge = offsetWithin(welcome, stage).y + welcome.clientHeight
    const fitW = this.wide ? 0.62 : inForm ? 0.66 : 0.9
    const s = Math.max(0.2, Math.min((w * fitW) / REF_W, h / (EDGE + (inForm ? TOP : TOP_TAIL))))
    // nas boas-vindas e no largo, o esquilo vai um pouco para a esquerda: o rabo sobe pela direita
    const cx = o.x + w / 2
    const cy = edge - EDGE * s
    return { cx, cy, s }
  }

  layout(how: "snap" | "spring" | "intro") {
    this.measure()
    const { cx, cy, s } = this.slot()
    this.px.t = cx
    this.py.t = cy
    this.ps.t = s
    if (how === "snap" || how === "intro") {
      this.px.x = cx
      this.ps.x = s
      this.py.x = how === "intro" && !this.reduced ? cy + (TOP + EDGE + 40) * s : cy
      this.px.v = this.py.v = this.ps.v = 0
    }
    this.wake()
  }

  // com "reduzir movimento" a cor não cresce: cobre tudo e só aparece ou some num fade curto
  fadeFlood(dir: "in" | "out", dur: number) {
    const fl = this.d.flood
    const R = Math.hypot(this.stageW, Math.max(this.stageH, 900)) + 60
    fl.style.width = fl.style.height = Math.ceil(R * 2) + "px"
    fl.style.transform = "translate(" + f1(this.stageW / 2 - R) + "px," + f1(-R / 2) + "px)"
    fl.style.visibility = "visible"
    const a = fl.animate([{ opacity: dir === "in" ? 0 : 1 }, { opacity: dir === "in" ? 1 : 0 }], { duration: dur, easing: "linear", fill: "forwards" })
    a.onfinish = () => {
      fl.style.visibility = "hidden"
      a.cancel()
    }
  }

  startFlood(dir: "in" | "out", dur: number) {
    const now = performance.now()
    const R = Math.hypot(Math.max(this.px.t, this.stageW - this.px.t), Math.max(this.stageH, 900)) + 60
    const r0 = 120 * this.ps.x
    this.flood = dir === "in" ? { from: r0, to: R, start: now + 40, dur, hideAtEnd: false } : { from: R, to: r0, start: now, dur, hideAtEnd: true }
    this.d.flood.style.width = this.d.flood.style.height = Math.ceil(R * 2) + "px"
    this.d.flood.style.visibility = "visible"
    this.wake()
  }

  /* ---- o diretor: uma pose por vez, pela prioridade ---- */

  decide(now: number): Pose {
    if (this.focusKind === "password" && this.status === "idle") return this.showPassword ? "peek" : "cover"
    if (this.reaction && now < this.reactUntil) return this.reaction
    if (this.status === "sending") return "sending"
    if (this.status === "sent") return "happy"
    if (this.focusKind === "text" && (now - this.lastTypeAt < 2200 || this.lastMoveAt <= this.lastTypeAt)) return "typing"
    if (this.hoverEl && this.hoverEl.isConnected) return "look"
    if (this.focusKind === "control" && this.focusEl && this.focusEl.matches(":focus-visible")) return "look"
    return "rest"
  }

  gazePoint(pose: Pose, now: number): { x: number; y: number } | null {
    switch (pose) {
      case "cover":
        return null
      case "peek":
        return this.passwordEl ? caretPoint(this.passwordEl) : null
      case "worried":
        return this.errorEl && this.errorEl.isConnected ? centerOf(this.errorEl) : null
      case "happy":
        return null
      case "sending":
        return this.submitEl ? centerOf(this.submitEl) : null
      case "typing":
        return this.focusEl instanceof HTMLInputElement ? caretPoint(this.focusEl) : null
      case "look": {
        const el = this.hoverEl && this.hoverEl.isConnected ? this.hoverEl : this.focusEl
        return el ? centerOf(el) : null
      }
      default:
        if (this.pointer && now - this.lastMoveAt < 9000) return this.pointer
        return null
    }
  }

  /* ---- o laço ---- */

  wake() {
    if (!this.raf && this.visible && document.visibilityState !== "hidden") {
      this.lastT = performance.now()
      this.raf = requestAnimationFrame(this.frame)
    }
  }

  frame = (now: number) => {
    this.raf = 0
    const dt = Math.min(0.05, Math.max(0, (now - this.lastT) / 1000))
    this.lastT = now
    this.measure()
    const pose = this.decide(now)
    if (pose !== this.pose) {
      this.pose = pose
      if (pose === "peek") {
        const p = this.passwordEl ? centerOf(this.passwordEl) : null
        const headX = this.stageRect ? this.stageRect.left + this.px.x * this.screenScale : 0
        this.peekSide = p && p.x < headX - 40 ? -1 : 1
      }
    }
    this.aim(pose, now)
    this.idle(pose, now)
    const steps = Math.max(1, Math.ceil(dt / (1 / 240)))
    const h = dt / steps
    if (this.reduced) {
      for (const s of this.all) {
        s.x = s.t
        s.v = 0
      }
    } else {
      for (let i = 0; i < steps; i++) {
        for (const s of this.all) {
          const a = -s.k * (s.x - s.t) - s.c * s.v
          s.v += a * h
          s.x += s.v * h
        }
      }
    }
    let moving = false
    for (const s of this.all) {
      if (Math.abs(s.x - s.t) < 0.004 && Math.abs(s.v) < 0.02) {
        s.x = s.t
        s.v = 0
      } else moving = true
    }
    this.draw(now)
    // segue andando enquanto alguma mola anda, a cor está se espalhando, ou há piscada/rabo para animar
    const busy = moving || this.flood !== null || this.blinkStart >= 0
    if (this.visible && document.visibilityState !== "hidden" && (busy || !this.reduced)) {
      this.raf = requestAnimationFrame(this.frame)
    }
  }

  aim(pose: Pose, now: number) {
    const face = FACES[pose]
    const worryHint = this.worryHint && (pose === "rest" || pose === "typing" || pose === "look") ? 7 : 0
    // um erro enquanto as mãos tapam os olhos: as mãos ficam (a senha manda), mas a testa e a boca se preocupam
    const fretting = (pose === "cover" || pose === "peek") && this.reaction === "worried" && now < this.reactUntil
    this.lidU[0].t = this.lidU[1].t = face.lidU
    this.lidL[0].t = this.lidL[1].t = face.lidL
    if (pose === "peek") {
      const i = this.peekSide > 0 ? 1 : 0
      this.lidU[i].t = 0.4
      this.lidL[i].t = 0.06
    }
    this.browY[0].t = this.browY[1].t = face.browY
    if (pose === "peek") this.browY[this.peekSide > 0 ? 1 : 0].t = face.browY - 14
    this.worry.t = fretting ? 15 : face.worry + worryHint
    this.arch.t = face.arch
    this.mouthW.t = face.mouthW
    this.smile.t = fretting ? -0.6 : face.smile - (worryHint ? 0.35 : 0)
    this.open.t = face.open
    this.skew.t = pose === "peek" ? face.skew * this.peekSide : face.skew
    this.blush.t = face.blush
    this.earL.t = this.earR.t = face.ears
    this.pupil.t = face.pupil
    this.lift.t = face.lift

    // as mãos: a pose manda; sem pose de mão, elas ficam na borda (ou no peito, enquanto o esquilo viaja)
    let mode: PawMode
    if (pose === "cover") mode = "cover"
    else if (pose === "peek") mode = "peek"
    else if (pose === "worried") mode = "cheeks"
    else if (pose === "happy") mode = "up"
    else if (this.screen === "to-form" || this.screen === "to-welcome") mode = "tuck"
    else if (!this.wide && this.screen === "form") mode = "ledge"
    else mode = "edge"

    // o olhar: um alvo na tela, cada olho mira de onde está (perto, os olhos se cruzam de leve)
    const target = this.gazePoint(pose, now)
    const sr = this.stageRect
    const k = this.screenScale
    const s = this.ps.x
    let gxSum = 0
    let gySum = 0
    for (const side of [-1, 1]) {
      const g = side < 0 ? this.gl : this.gr
      let ox = 0
      let oy = 0
      if (target && sr) {
        const ex = sr.left + (this.px.x + EYE_X * side * s) * k
        const ey = sr.top + (this.py.x + EYE_Y * s) * k
        const dx = (target.x - ex) / (s * k)
        const dy = (target.y - ey) / (s * k)
        const dist = Math.hypot(dx, dy)
        if (dist > 0.5) {
          const m = 1 - Math.exp(-dist / 150)
          ox = (dx / dist) * m
          oy = (dy / dist) * m
        }
      } else if (!target && pose === "rest") {
        // sem ponteiro (toque, ou o mouse fora da página): olha em volta de vez em quando
        if (now > this.wanderNext) {
          const center = Math.random() < 0.35
          const a = Math.random() * Math.PI * 2
          const m = 0.25 + Math.random() * 0.6
          this.wander = center ? { x: 0, y: 0.15 } : { x: Math.cos(a) * m, y: Math.sin(a) * m * 0.7 }
          this.wanderNext = now + 1400 + Math.random() * 2200
        }
        ox = this.wander.x
        oy = this.wander.y
      } else if (pose === "happy") {
        oy = -0.2
      }
      g[0].t = ox * PUP_AX
      g[1].t = oy * PUP_AY
      gxSum += ox
      gySum += oy
    }
    const gx = gxSum / 2
    const gy = gySum / 2
    this.fx.t = gx * 9
    this.fy.t = gy * 6
    this.tilt.t = gx * 3.5

    // as formas do fundo seguem o ponteiro de leve (cada uma numa profundidade)
    const p = this.pointer
    for (let i = 0; i < this.shapes.length; i++) {
      let nx = 0
      let ny = 0
      if (p && sr && !this.reduced) {
        nx = clamp((p.x - (sr.left + sr.width / 2)) / sr.width, -0.6, 0.6)
        ny = clamp((p.y - (sr.top + sr.height / 2)) / sr.height, -0.6, 0.6)
      }
      this.shapes[i][0].t = nx * SHAPE_DEPTH[i][0]
      this.shapes[i][1].t = ny * SHAPE_DEPTH[i][1]
    }

    // as mãos vão para a pose, presas à borda, ao corpo ou ao rosto
    const bodyY = -(this.lift.x + this.hop.x)
    const rot = this.tilt.x + this.shake.x
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1
      const pp = pawPose(mode, side, this.peekSide)
      let x = pp.x
      let y = pp.y
      let r = pp.r
      if (pp.on === "body") y += bodyY
      if (pp.on === "face") {
        const q = rotateAround(x + this.fx.x, y + this.fy.x, rot, 0, NECK_Y)
        x = q[0]
        y = q[1] + bodyY
        r += rot
      }
      this.paw[i].x.t = x
      this.paw[i].y.t = y
      this.paw[i].r.t = r
    }
  }

  idle(pose: Pose, now: number) {
    // a piscada: fecha rápido, abre um pouco mais devagar; às vezes duas seguidas
    if (this.blinkStart < 0 && now > this.blinkNext && (pose === "rest" || pose === "typing" || pose === "look" || pose === "sending")) {
      this.blinkStart = now
    }
    if (this.blinkStart >= 0 && now - this.blinkStart > 260) {
      this.blinkStart = -1
      if (!this.blinkTwice && Math.random() < 0.2) {
        this.blinkTwice = true
        this.blinkNext = now + 90
      } else {
        this.blinkTwice = false
        this.blinkNext = now + 2200 + Math.random() * 3600
      }
    }
    if (this.reduced) return
    // a orelha que mexe sozinha
    if (now > this.twitchNext) {
      const ear = Math.random() < 0.5 ? this.earL : this.earR
      ear.v += 260
      this.twitchNext = now + 4000 + Math.random() * 5000
    }
    // o rabo balança devagar, sempre (só o rabo: a cabeça e os olhos ficam quietos)
    this.tail.t = Math.sin(now / 1400) * 0.22 + Math.sin(now / 3100) * 0.12
  }

  blinkAmount(now: number) {
    if (this.blinkStart < 0) return 0
    const t = now - this.blinkStart
    if (t < 70) return (t / 70) * (t / 70)
    if (t < 115) return 1
    const o = Math.min(1, (t - 115) / 140)
    return 1 - o * (2 - o)
  }

  /* ---- a escrita: só atributos do SVG e o transform das camadas ---- */

  w(key: string, el: Element | null, attr: string, value: string) {
    if (!el || this.last[key] === value) return
    this.last[key] = value
    if (attr === "style.transform") (el as HTMLElement).style.transform = value
    else el.setAttribute(attr, value)
  }

  draw(now: number) {
    const n = this.n
    const s = this.ps.x
    const pos = "translate(" + f1(this.px.x - 300) + "px," + f1(this.py.x - 300) + "px) scale(" + s.toFixed(4) + ")"
    this.w("back", n.back, "style.transform", pos)
    this.w("front", n.front, "style.transform", pos)

    const bodyY = -(this.lift.x + this.hop.x)
    this.w("body", n.body, "transform", "translate(0 " + f1(bodyY) + ")")
    this.w("head", n.head, "transform", "rotate(" + f1(this.tilt.x + this.shake.x) + " 0 " + NECK_Y + ")")
    this.w("face", n.face, "transform", "translate(" + f1(this.fx.x) + " " + f1(this.fy.x) + ")")
    const ex = this.fx.x * 0.4
    const ey = this.fy.x * 0.4
    this.w("earL", n.earL, "transform", "translate(" + f1(-126 + ex * 0.5) + " " + f1(4 + ey * 0.5) + ") rotate(" + f1(-this.earL.x * 0.15) + ") scale(-1 1)")
    this.w("earR", n.earR, "transform", "translate(" + f1(126 + ex * 0.5) + " " + f1(4 + ey * 0.5) + ") rotate(" + f1(this.earR.x * 0.15) + ")")
    const tb = TAIL_BASE
    this.w("tail", n.tail, "transform", "translate(" + tb[0] + " " + tb[1] + ") rotate(" + f1(this.tail.x * 9) + ") scale(" + this.puff.x.toFixed(3) + ") translate(" + -tb[0] + " " + -tb[1] + ")")

    const blink = this.blinkAmount(now)
    for (let i = 0; i < 2; i++) {
      const L = i === 0
      const g = L ? this.gl : this.gr
      // a piscada achata o olho inteiro; perto de fechar ele some e fica só a linha do olho fechado
      const squash = Math.max(0, 1 - blink * 1.18) // em 0 a matriz não inverte e o olho não é desenhado
      this.w(L ? "eL" : "eR", L ? n.eyeL : n.eyeR, "transform", "translate(" + EYE_X * (L ? -1 : 1) + " " + EYE_Y + ") scale(1 " + squash.toFixed(3) + ")")
      this.w(L ? "shL" : "shR", L ? n.shutL : n.shutR, "opacity", (blink > 0.84 ? 1 : 0).toFixed(2))
      // a pupila nunca sai do branco: a mola anda, mas o desenho fica preso na elipse de dentro
      let ox = g[0].x
      let oy = g[1].x
      const e = Math.hypot(ox / PUP_AX, oy / PUP_AY)
      if (e > 1) {
        ox /= e
        oy /= e
      }
      this.w(L ? "pl" : "pr", L ? n.pupilL : n.pupilR, "transform", "translate(" + f1(ox) + " " + f1(oy) + ") scale(" + this.pupil.x.toFixed(3) + ")")
      const u = clamp(this.lidU[i].x, 0, 1)
      const l = clamp(this.lidL[i].x, 0, 1)
      const up = lidUpper(u)
      const lo = lidLower(l)
      this.w(L ? "luL" : "luR", L ? n.lidUL : n.lidUR, "d", up.fill)
      this.w(L ? "lsuL" : "lsuR", L ? n.lashUL : n.lashUR, "d", up.line)
      this.w(L ? "llL" : "llR", L ? n.lidLL : n.lidLR, "d", lo.fill)
      this.w(L ? "lslL" : "lslR", L ? n.lashLL : n.lashLR, "d", lo.line)
      this.w(L ? "lsuoL" : "lsuoR", L ? n.lashUL : n.lashUR, "opacity", clamp((u - 0.12) / 0.12, 0, 1).toFixed(2))
      this.w(L ? "lsloL" : "lsloR", L ? n.lashLL : n.lashLR, "opacity", clamp((this.lidL[i].x - 0.3) / 0.25, 0, 1).toFixed(2))
      const side = L ? -1 : 1
      const browExtra = this.browY[i].x
      this.w(L ? "bL" : "bR", L ? n.browL : n.browR, "d", browD(side, browExtra, this.worry.x, this.arch.x))
    }

    const m = mouthD(this.mouthW.x, this.smile.x, Math.max(0, this.open.x), this.skew.x)
    this.w("ml", n.mouthLine, "d", m.line)
    this.w("mf", n.mouthFill, "d", m.fill)
    this.w("mc", n.mouthClip, "d", m.fill)
    this.w("tc", n.teethClip, "d", m.under)
    this.w("mfo", n.mouthFill, "opacity", this.open.x > 0.04 ? "1" : "0")
    this.w("tg", n.tongue, "cy", f1(MOUTH_Y + m.depth - 3))
    this.w("tgo", n.tongue, "opacity", this.open.x > 0.3 ? "1" : "0")
    this.w("ck", n.cheeks, "opacity", clamp(this.blush.x, 0, 1).toFixed(2))

    // os braços: do ombro (preso ao corpo) até a mão, numa curva para fora
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1
      const sx = SHOULDER_X * side
      const sy = SHOULDER_Y + bodyY
      const hx = this.paw[i].x.x
      const hy = this.paw[i].y.x
      const mx = (sx + hx) / 2
      const my = (sy + hy) / 2
      const dx = hx - sx
      const dy = hy - sy
      const len = Math.hypot(dx, dy) || 1
      let nx = -dy / len
      let ny = dx / len
      if (nx * side < 0) {
        nx = -nx
        ny = -ny
      }
      const bow = Math.min(40, len * 0.16)
      const arm = "M" + f1(sx) + " " + f1(sy) + "Q" + f1(mx + nx * bow) + " " + f1(my + ny * bow) + " " + f1(hx) + " " + f1(hy)
      this.w(i === 0 ? "aL" : "aR", i === 0 ? n.armL : n.armR, "d", arm)
      this.w(i === 0 ? "hL" : "hR", i === 0 ? n.pawL : n.pawR, "transform", "translate(" + f1(hx) + " " + f1(hy) + ") rotate(" + f1(this.paw[i].r.x) + ")")
    }

    // as formas do fundo
    for (let i = 0; i < this.d.shapes.length; i++) {
      const sh = this.shapes[i]
      this.w("sh" + i, this.d.shapes[i], "style.transform", "translate(" + f1(sh[0].x) + "px," + f1(sh[1].x) + "px)")
    }

    // a cor que toma a tela: um círculo que nasce de trás da cabeça e segue o esquilo
    const fl = this.flood
    if (fl) {
      const t = clamp((now - fl.start) / fl.dur, 0, 1)
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
      const r = fl.from + (fl.to - fl.from) * e
      const D = parseFloat(this.d.flood.style.width) || 1
      this.d.flood.style.transform =
        "translate(" + f1(this.px.x - D / 2) + "px," + f1(this.py.x - D / 2) + "px) scale(" + (r / (D / 2)).toFixed(4) + ")"
      if (t >= 1) {
        if (fl.hideAtEnd) this.d.flood.style.visibility = "hidden"
        this.flood = null
      }
    }
  }

  destroy() {
    cancelAnimationFrame(this.raf)
    this.raf = 0
    for (const off of this.disposers) off()
    this.disposers = []
  }
}

/* ------------------------------------------------------------------------------------------------------------------
 * O esquilo em duas camadas: atrás do cartão (o rabo, o corpo, a cabeça e os braços) e na frente dele (as mãos).
 * ---------------------------------------------------------------------------------------------------------------- */

type MascotProps = { uid: string; nodesRef: React.RefObject<Nodes> }

const MascotBack = React.memo(function MascotBack({ uid, nodesRef }: MascotProps) {
  const eye = (side: number) => {
    const L = side < 0
    return (
      <>
      <g ref={(el) => void (L ? (nodesRef.current.eyeL = el) : (nodesRef.current.eyeR = el))} transform={"translate(" + EYE_X * side + " " + EYE_Y + ")"}>
        <ellipse className="mlp-f-eye" rx={EYE_RX} ry={EYE_RY} />
        <g clipPath={"url(#" + uid + "-eye)"}>
          <g ref={(el) => void (L ? (nodesRef.current.pupilL = el) : (nodesRef.current.pupilR = el))}>
            <circle className="mlp-f-iris" r={IRIS} />
            <circle className="mlp-f-ink" r={IRIS * 0.55} />
            <circle className="mlp-f-eye" cx={-5} cy={-6} r={5} />
            <circle className="mlp-f-eye" cx={5} cy={5} r={2.4} opacity={0.8} />
          </g>
        </g>
        <g clipPath={"url(#" + uid + "-lid)"}>
          <path ref={(el) => void (L ? (nodesRef.current.lidLL = el) : (nodesRef.current.lidLR = el))} className="mlp-f-fur" d={lidLower(0).fill} />
          <path ref={(el) => void (L ? (nodesRef.current.lidUL = el) : (nodesRef.current.lidUR = el))} className="mlp-f-fur" d={lidUpper(0).fill} />
          <path ref={(el) => void (L ? (nodesRef.current.lashLL = el) : (nodesRef.current.lashLR = el))} className="mlp-s-lash" d={lidLower(0).line} opacity={0} />
          <path ref={(el) => void (L ? (nodesRef.current.lashUL = el) : (nodesRef.current.lashUR = el))} className="mlp-s-lash" d={lidUpper(0).line} opacity={0} />
        </g>
        <ellipse className="mlp-s-eyeline" rx={EYE_RX} ry={EYE_RY} />
      </g>
      <path
        ref={(el) => void (L ? (nodesRef.current.shutL = el) : (nodesRef.current.shutR = el))}
        className="mlp-s-lash"
        transform={"translate(" + EYE_X * side + " " + EYE_Y + ")"}
        d={SHUT_D}
        opacity={0}
      />
      </>
    )
  }
  const ear = (side: number) => (
    <g
      ref={(el) => void (side < 0 ? (nodesRef.current.earL = el) : (nodesRef.current.earR = el))}
      transform={side < 0 ? "translate(-126 4) scale(-1 1)" : "translate(126 4)"}
    >
      <path className="mlp-f-fur mlp-s-skinline" d={EAR_D} />
      <path className="mlp-s-earin" d={EAR_IN_D} />
    </g>
  )
  const mouth = mouthD(1, 0.3, 0, 0)
  return (
    <svg ref={(el) => void (nodesRef.current.back = el)} className="mlp-mascot mlp-mascot--back" viewBox="-300 -300 600 600" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={uid + "-eye"}>
          <ellipse rx={EYE_RX} ry={EYE_RY} />
        </clipPath>
        <clipPath id={uid + "-lid"}>
          <ellipse rx={EYE_RX + 2.5} ry={EYE_RY + 2.5} />
        </clipPath>
        <clipPath id={uid + "-mouth"}>
          <path ref={(el) => void (nodesRef.current.mouthClip = el)} d={mouth.fill} />
        </clipPath>
        <linearGradient id={uid + "-visor"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3d45" />
          <stop offset="1" stopColor="#0b0c0f" />
        </linearGradient>
      </defs>
      <g ref={(el) => void (nodesRef.current.body = el)}>
        {/* a farda preta */}
        <path className="mlp-f-shirt" d={BODY_D} />
        <path className="mlp-f-skin2" d={NECK_D} />
        <path className="mlp-f-shirt2" d={COLLAR_L_D} />
        <path className="mlp-f-shirt2" d={COLLAR_R_D} />
        <path className="mlp-s-seam" d="M0 160V340" />
        <circle className="mlp-f-gold" cx={0} cy={290} r={4.5} />
        <circle className="mlp-f-gold" cx={0} cy={326} r={4.5} />
        {/* dragonas douradas nos ombros */}
        <path className="mlp-f-shirt2" d="M-150 150L-92 128L-88 146L-146 170Z" />
        <path className="mlp-f-gold" d="M-140 154L-132 151L-126 165L-134 168Z" />
        <path className="mlp-f-shirt2" d="M150 150L92 128L88 146L146 170Z" />
        <path className="mlp-f-gold" d="M140 154L132 151L126 165L134 168Z" />
        {/* bolso com a plaquinha dourada e o distintivo "Sekron" */}
        <rect className="mlp-f-gold" x={-116} y={180} width={50} height={10} rx={3} />
        <g transform="translate(84 150)">
          <path className="mlp-f-gold" d={CHEST_BADGE_D} />
          <path className="mlp-f-shirt" d="M0 10L19 18C19 37 11 48 0 54C-11 48 -19 37 -19 18Z" />
          <text className="mlp-t-badge" x={0} y={34} textAnchor="middle">SEKRON</text>
          <circle className="mlp-f-gold" cx={0} cy={43} r={3} />
        </g>
        {/* o rádio no ombro */}
        <g transform="translate(-104 150) rotate(-8)">
          <rect className="mlp-s-antenna" x={-4} y={-58} width={8} height={30} rx={4} />
          <rect className="mlp-f-radio" x={-17} y={-32} width={34} height={58} rx={7} />
          <rect className="mlp-f-shirt2" x={-10} y={-22} width={20} height={14} rx={3} />
          <circle className="mlp-f-gold" cx={0} cy={10} r={3} />
        </g>
        <g ref={(el) => void (nodesRef.current.head = el)}>
          {ear(-1)}
          {ear(1)}
          <path className="mlp-f-fur" d={HEAD_D} />
          <path className="mlp-f-hair" d={HAIR_D} />
          <path className="mlp-f-hair" d={HAIR_D} transform="scale(-1 1)" />
          <g ref={(el) => void (nodesRef.current.face = el)}>
            <g ref={(el) => void (nodesRef.current.cheeks = el)} opacity={0}>
              <ellipse className="mlp-f-pink" cx={-84} cy={40} rx={20} ry={11} />
              <ellipse className="mlp-f-pink" cx={84} cy={40} rx={20} ry={11} />
            </g>
            {eye(-1)}
            {eye(1)}
            <path ref={(el) => void (nodesRef.current.browL = el)} className="mlp-s-brow" d={browD(-1, 0, 0, 5)} />
            <path ref={(el) => void (nodesRef.current.browR = el)} className="mlp-s-brow" d={browD(1, 0, 0, 5)} />
            <path className="mlp-s-nose" d={NOSE_D} />
            <path ref={(el) => void (nodesRef.current.mouthFill = el)} className="mlp-f-mouth" d={mouth.fill} opacity={0} />
            <ellipse ref={(el) => void (nodesRef.current.tongue = el)} className="mlp-f-tongue" clipPath={"url(#" + uid + "-mouth)"} cx={0} cy={MOUTH_Y + 40} rx={16} ry={10} opacity={0} />
            <path ref={(el) => void (nodesRef.current.teethClip = el)} className="mlp-s-teeth" clipPath={"url(#" + uid + "-mouth)"} d={mouth.under} />
            <path ref={(el) => void (nodesRef.current.mouthLine = el)} className="mlp-s-mouth" d={mouth.line} />
          </g>
          {/* o quepe por cima da testa: copa preta, faixa e distintivo dourados, aba brilhante */}
          <path className="mlp-f-cap" d={CAP_D} />
          <path className="mlp-s-caplight" d={CAP_TOP_D} />
          <path className="mlp-f-gold" d={BAND_D} />
          <path className="mlp-f-gold" d={BADGE_D} />
          <path className="mlp-f-gold2" d={BADGE_IN_D} />
          <circle className="mlp-f-gold" cx={0} cy={-156} r={5} />
          <path fill={"url(#" + uid + "-visor)"} d={VISOR_D} />
          <path className="mlp-s-caplight" d="M-90 -70C-40 -62 40 -62 90 -70" opacity={0.6} />
        </g>
      </g>
      <path ref={(el) => void (nodesRef.current.armL = el)} className="mlp-s-arm" d="M0 0" />
      <path ref={(el) => void (nodesRef.current.armR = el)} className="mlp-s-arm" d="M0 0" />
    </svg>
  )
})

const MascotFront = React.memo(function MascotFront({ nodesRef }: MascotProps) {
  // a mão: palma, quatro dedos e o polegar, na cor da pele
  const paw = (side: number) => (
    <g ref={(el) => void (side < 0 ? (nodesRef.current.pawL = el) : (nodesRef.current.pawR = el))} transform={"translate(" + 120 * side + " " + EDGE + ")"}>
      <rect className="mlp-f-sleeve" x={-30} y={24} width={60} height={26} rx={8} />
      <rect className="mlp-f-fur mlp-s-skinline" x={-28} y={-12} width={56} height={44} rx={20} />
      <rect className="mlp-f-fur mlp-s-skinline" x={-27} y={-30} width={13} height={32} rx={6.5} />
      <rect className="mlp-f-fur mlp-s-skinline" x={-13.5} y={-36} width={13} height={38} rx={6.5} />
      <rect className="mlp-f-fur mlp-s-skinline" x={0.5} y={-35} width={13} height={37} rx={6.5} />
      <rect className="mlp-f-fur mlp-s-skinline" x={14} y={-28} width={13} height={30} rx={6.5} />
      <rect className="mlp-f-fur" x={-26} y={-6} width={52} height={20} rx={8} />
      <ellipse className="mlp-f-fur mlp-s-skinline" cx={30 * side} cy={10} rx={9} ry={15} transform={"rotate(" + -24 * side + " " + 30 * side + " 10)"} />
    </g>
  )
  return (
    <svg ref={(el) => void (nodesRef.current.front = el)} className="mlp-mascot mlp-mascot--front" viewBox="-300 -300 600 600" aria-hidden="true" focusable="false">
      {paw(-1)}
      {paw(1)}
    </svg>
  )
})

/* ------------------------------------------------------------------------------------------------------------------
 * Ícones (Lucide, ISC, e o G do Google).
 * ---------------------------------------------------------------------------------------------------------------- */

function GoogleIcon() {
  return (
    <svg className="mlp-icon mlp-icon--google" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
      <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
      <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
    </svg>
  )
}

function Icon({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <svg
      className={"mlp-icon" + (className ? " " + className : "")}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

const EyeIcon = ({ off }: { off: boolean }) =>
  off ? (
    <Icon>
      <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49" />
      <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242" />
      <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143" />
      <path d="m2 2 20 20" />
    </Icon>
  ) : (
    <Icon>
      <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
      <circle cx="12" cy="12" r="3" />
    </Icon>
  )

const MailIcon = () => (
  <Icon>
    <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
    <rect x="2" y="4" width="20" height="16" rx="2" />
  </Icon>
)

const ArrowLeftIcon = () => (
  <Icon>
    <path d="m12 19-7-7 7-7" />
    <path d="M19 12H5" />
  </Icon>
)

const CheckIcon = () => (
  <Icon>
    <path d="M20 6 9 17l-5-5" />
  </Icon>
)

const AlertIcon = () => (
  <Icon className="mlp-icon--alert">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" x2="12" y1="8" y2="12" />
    <line x1="12" x2="12.01" y1="16" y2="16" />
  </Icon>
)

const Spinner = () => (
  <svg className="mlp-spinner" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.5" opacity="0.25" />
    <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
)

/* ------------------------------------------------------------------------------------------------------------------
 * O formulário: validação e mensagens.
 * ---------------------------------------------------------------------------------------------------------------- */

type FieldName = "name" | "email" | "password"
type Values = Record<FieldName, string>
type Errors = Partial<Record<FieldName, string>>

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

function validate(mode: MascotLoginMode, v: Values): Errors {
  const e: Errors = {}
  if (mode === "signup" && !v.name.trim()) e.name = "Digite seu nome. Pode ser só o primeiro."
  const cpf = soDigitos(v.email)
  if (!cpf) e.email = "Digite o seu CPF."
  else if (cpf.length < 11) e.email = "O CPF tem 11 números: falta" + (11 - cpf.length > 1 ? "m " + (11 - cpf.length) : " 1") + "."
  else if (!cpfValido(cpf)) e.email = "Esse CPF não existe. Confira os números."
  if (!v.password) e.password = "Digite a sua senha."
  return e
}

const messageOf = (err: unknown) =>
  err instanceof Error && err.message ? err.message : typeof err === "string" && err ? err : "Não deu certo agora. Tente de novo em instantes."

const ORDER: FieldName[] = ["name", "email", "password"]
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)"

const step = (i: number) => ({ "--i": i }) as React.CSSProperties

/* ------------------------------------------------------------------------------------------------------------------
 * A página.
 * ---------------------------------------------------------------------------------------------------------------- */

export function MascotLoginPage({
  brand,
  welcomeTitle = "Que bom que você chegou",
  welcomeText = "Crie sua conta ou entre para continuar de onde parou.",
  signInTitle = "Que bom te ver de novo",
  signInText = "Entre para continuar de onde parou.",
  signUpTitle = "Crie sua conta",
  signUpText = "São só três campos.",
  namePlaceholder = "Como quer ser chamado",
  emailPlaceholder = "voce@email.exemplo",
  defaultMode = "signin",
  onSignIn,
  onSignUp,
  onGoogleSignIn,
  onMagicLink,
  onResetPassword,
  onModeChange,
  onCheckCpf,
  theme = "system",
  className,
}: MascotLoginPageProps) {
  const uid = "mlp" + React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const [mode, setMode] = React.useState<MascotLoginMode>(defaultMode)
  const [screen, setScreen] = React.useState<Screen>("welcome")
  const [wide, setWide] = React.useState(false)
  const [intro, setIntro] = React.useState<"wait" | "play" | "done">("wait")
  const [values, setValues] = React.useState<Values>({ name: "", email: "", password: "" })
  const [touched, setTouched] = React.useState<Partial<Record<FieldName, boolean>>>({})
  const [submitted, setSubmitted] = React.useState(false)
  const [extra, setExtra] = React.useState<Errors>({})
  const [showPassword, setShowPassword] = React.useState(false)
  const [status, setStatus] = React.useState<Status>("idle")
  const [formError, setFormError] = React.useState<string | null>(null)
  const [link, setLink] = React.useState<Status>("idle")
  const [cpfState, setCpfState] = React.useState<"idle" | "checking" | "ok" | "missing" | "fail">("idle")
  const cpfChecked = React.useRef("")

  const rootRef = React.useRef<HTMLDivElement>(null)
  const stageRef = React.useRef<HTMLDivElement>(null)
  const welcomeRef = React.useRef<HTMLElement>(null)
  const sideRef = React.useRef<HTMLElement>(null)
  const cardRef = React.useRef<HTMLDivElement>(null)
  const welcomeSlotRef = React.useRef<HTMLDivElement>(null)
  const faceSlotRef = React.useRef<HTMLDivElement>(null)
  const floodRef = React.useRef<HTMLDivElement>(null)
  const formRef = React.useRef<HTMLFormElement>(null)
  const ghostRef = React.useRef<HTMLDivElement>(null)
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const passwordRef = React.useRef<HTMLInputElement>(null)
  const submitRef = React.useRef<HTMLButtonElement>(null)
  const helloRef = React.useRef<HTMLDivElement>(null)
  const shapeRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const openerRef = React.useRef<HTMLButtonElement | null>(null)
  const nodesRef = React.useRef<Nodes>({} as Nodes)
  const engineRef = React.useRef<MascotEngine | null>(null)
  const flipPrev = React.useRef(new Map<string, number>())
  const cardHeight = React.useRef(0)
  const ghostsRef = React.useRef<{ el: HTMLElement; x: number; y: number; w: number }[]>([])
  const timers = React.useRef<number[]>([])
  const alive = React.useRef(true)

  const later = React.useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }, [])

  const allErrors = validate(mode, values)
  const shown: Errors = {}
  for (const f of ORDER) {
    if (f === "name" && mode !== "signup") continue
    if (f === "password" && cpfState !== "ok") continue
    const msg = extra[f] || ((touched[f] || submitted) && values[f] !== undefined ? allErrors[f] : undefined)
    if (msg) shown[f] = msg
  }
  const hasShown = Object.keys(shown).length > 0
  const emailOk = !allErrors.email
  const busy = status === "sending"
  const cpfDigits = soDigitos(values.email)
  const locked = cpfState !== "ok"

  // o CPF completo e válido vai ao banco antes de liberar a senha
  const checkCpf = React.useCallback(
    async (cpf: string): Promise<boolean> => {
      if (!onCheckCpf) {
        setCpfState("ok")
        return true
      }
      cpfChecked.current = cpf
      setCpfState("checking")
      try {
        const ok = await onCheckCpf(cpf)
        if (!alive.current || cpfChecked.current !== cpf) return false
        setCpfState(ok ? "ok" : "missing")
        if (!ok) {
          setExtra((old) => ({ ...old, email: "Esse CPF não está cadastrado. Confira os números ou fale com o seu supervisor." }))
          engineRef.current?.react("error")
        } else {
          engineRef.current?.react("success")
          window.setTimeout(() => passwordRef.current?.focus(), 380)
        }
        return ok
      } catch (err) {
        if (!alive.current || cpfChecked.current !== cpf) return false
        setCpfState("fail")
        setExtra((old) => ({ ...old, email: messageOf(err) }))
        engineRef.current?.react("error")
        return false
      }
    },
    [onCheckCpf],
  )
  React.useEffect(() => {
    if (cpfDigits.length === 11 && cpfValido(cpfDigits) && cpfChecked.current !== cpfDigits) {
      const t = window.setTimeout(() => void checkCpf(cpfDigits), 250)
      return () => window.clearTimeout(t)
    }
    if (cpfDigits.length < 11 && cpfState !== "idle") {
      cpfChecked.current = ""
      setCpfState("idle")
      setValues((old) => (old.password ? { ...old, password: "" } : old))
    }
  }, [cpfDigits, cpfState, checkCpf])

  /* ---- o motor do esquilo ---- */

  useIsoLayoutEffect(() => {
    alive.current = true
    const root = rootRef.current
    const stage = stageRef.current
    if (!root || !stage || !welcomeRef.current || !sideRef.current || !cardRef.current || !welcomeSlotRef.current || !faceSlotRef.current || !floodRef.current) return
    const engine = new MascotEngine(nodesRef.current, {
      root,
      stage,
      welcome: welcomeRef.current,
      card: cardRef.current,
      welcomeSlot: welcomeSlotRef.current,
      faceSlot: faceSlotRef.current,
      flood: floodRef.current,
      shapes: shapeRefs.current.filter((x): x is HTMLDivElement => !!x),
    })
    engineRef.current = engine
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    engine.reduced = mq.matches
    const onMq = () => engine.set({ reduced: mq.matches })
    mq.addEventListener("change", onMq)
    const isWide = root.clientWidth >= 860
    engine.wide = isWide
    root.toggleAttribute("data-short", !isWide && welcomeRef.current.clientHeight < 760)
    engine.layout("intro")
    engine.draw(performance.now())
    root.setAttribute("data-ready", "")

    // a entrada começa quando a fonte dos títulos chega (ou depois de 700 ms, com a de reserva)
    let cancelled = false
    const go = () => {
      if (cancelled) return
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (cancelled) return
          setIntro("play")
          engine.intro = false
          engine.layout("spring")
          later(() => setIntro("done"), 1300)
        }),
      )
    }
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts
    if (fonts && fonts.load) {
      Promise.race([fonts.load('600 1em "Space Grotesk"').catch(() => null), new Promise((r) => setTimeout(r, 700))]).then(go)
    } else go()

    const ro = new ResizeObserver(() => {
      const w = root.clientWidth >= 860
      const welcome = welcomeRef.current
      if (welcome) root.toggleAttribute("data-short", !w && welcome.clientHeight < 760)
      if (w !== engine.wide) {
        engine.wide = w
        // no largo não há a cor tomando a tela
        if (w && floodRef.current) floodRef.current.style.visibility = "hidden"
        // voltando ao estreito com o foco no formulário, a tela é a do formulário
        const side = sideRef.current
        if (!w && engine.screen === "welcome" && side && side.contains(document.activeElement)) setScreen("form")
      }
      setWide(w)
      if (!engine.intro) engine.layout(engine.screen === "to-form" || engine.screen === "to-welcome" ? "spring" : "snap")
    })
    ro.observe(root)
    ro.observe(stage)
    return () => {
      cancelled = true
      alive.current = false
      ro.disconnect()
      mq.removeEventListener("change", onMq)
      engine.destroy()
      engineRef.current = null
      for (const t of timers.current) clearTimeout(t)
      timers.current = []
    }
  }, [later])

  // o que o motor precisa saber do formulário
  React.useEffect(() => {
    const e = engineRef.current
    if (!e) return
    e.passwordEl = passwordRef.current
    e.submitEl = submitRef.current
    const first = ORDER.find((f) => shown[f])
    e.errorEl = first && formRef.current ? (formRef.current.querySelector("[data-msg='" + first + "']") as HTMLElement | null) : formRef.current?.querySelector(".mlp-alert") ?? null
    e.set({ status, showPassword, worryHint: hasShown || !!formError, wide })
  })

  /* ---- telas: boas-vindas ↔ formulário (só no estreito) ---- */

  // a tela escondida fica inerte (fora do Tab e do leitor de tela)
  React.useEffect(() => {
    const w = welcomeRef.current
    const s = sideRef.current
    if (!w || !s) return
    w.toggleAttribute("inert", !wide && (screen === "form" || screen === "to-form"))
    s.toggleAttribute("inert", !wide && (screen === "welcome" || screen === "to-welcome"))
  }, [screen, wide])

  const openForm = (next: MascotLoginMode, opener: HTMLButtonElement) => {
    if (screen !== "welcome") return
    openerRef.current = opener
    if (next !== mode) {
      setMode(next)
      onModeChange?.(next)
    }
    setSubmitted(false)
    setExtra({})
    setScreen("to-form")
  }

  const closeForm = () => {
    if (screen !== "form") return
    setScreen("to-welcome")
  }

  useIsoLayoutEffect(() => {
    const e = engineRef.current
    const stage = stageRef.current
    const welcome = welcomeRef.current
    const side = sideRef.current
    const card = cardRef.current
    if (!e || !stage || !welcome || !side || !card) return
    e.screen = screen
    if (screen === "to-form") {
      const reduced = e.reduced
      if (!reduced) e.startFlood("in", 620)
      else e.fadeFlood("in", 200)
      e.layout(reduced ? "snap" : "spring")
      const lift = stage.clientHeight - offsetWithin(card, stage).y
      if (!reduced) {
        card.animate([{ transform: "translateY(" + lift + "px)" }, { transform: "none" }], { duration: 620, delay: 120, easing: EASE_OUT, fill: "backwards" })
        if (helloRef.current) helloRef.current.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(14px)" }], { duration: 200, easing: EASE_OUT, fill: "forwards" })
      } else {
        side.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "linear" })
      }
      later(() => {
        if (!alive.current) return
        setScreen("form")
        headingRef.current?.focus({ preventScroll: true })
      }, reduced ? 200 : 760)
    } else if (screen === "to-welcome") {
      const reduced = e.reduced
      const top = stage.getBoundingClientRect().top
      if (top < 0) window.scrollBy({ top, behavior: "instant" as ScrollBehavior })
      if (!reduced) {
        const drop = stage.clientHeight - offsetWithin(card, stage).y
        card.animate([{ transform: "none" }, { transform: "translateY(" + drop + "px)" }], { duration: 360, easing: EASE_OUT, fill: "forwards" })
        e.startFlood("out", 460)
        if (helloRef.current) {
          helloRef.current.getAnimations().forEach((a) => a.cancel())
          helloRef.current.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: 200, easing: EASE_OUT, fill: "backwards" })
        }
      } else {
        e.fadeFlood("out", 200)
        welcome.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: "linear" })
      }
      e.layout(reduced ? "snap" : "spring")
      later(() => {
        if (!alive.current) return
        card.getAnimations().forEach((a) => a.cancel())
        setScreen("welcome")
        openerRef.current?.focus({ preventScroll: true })
      }, reduced ? 200 : 560)
    } else {
      // a saída das boas-vindas fica presa no fim (fill); com a tela assentada ela sai, para o largo mostrar o texto
      if (helloRef.current) helloRef.current.getAnimations().forEach((a) => a.cancel())
      // com a tela assentada o fundo do palco já é a cor (no formulário) ou a cor sumiu (nas boas-vindas)
      if (floodRef.current) floodRef.current.style.visibility = "hidden"
      e.flood = null
      // na montagem quem posiciona é a entrada (o esquilo sobe de trás da borda); aqui só se a tela trocou
      if (!e.intro) e.layout("snap")
    }
  }, [screen, later])

  /* ---- entrar ↔ criar conta: a cópia do campo que sai some por cima, e os de baixo deslizam ---- */

  const switchMode = (next: MascotLoginMode) => {
    if (next === mode || busy) return
    const form = formRef.current
    if (form) {
      const leaving: { el: HTMLElement; x: number; y: number; w: number }[] = []
      form.querySelectorAll<HTMLElement>("[data-only]").forEach((row) => {
        if (row.dataset.only === next) return
        const o = offsetWithin(row, form)
        const clone = row.cloneNode(true) as HTMLElement
        clone.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"))
        clone.removeAttribute("data-flip")
        clone.classList.remove("mlp-rise")
        leaving.push({ el: clone, x: o.x, y: o.y, w: row.offsetWidth })
      })
      ghostsRef.current = leaving
    }
    setMode(next)
    setSubmitted(false)
    setExtra({})
    setFormError(null)
    setTouched({})
    onModeChange?.(next)
  }

  // FLIP: a cada mudança, o que mudou de lugar desliza do lugar antigo; o que entrou aparece
  useIsoLayoutEffect(() => {
    const form = formRef.current
    const card = cardRef.current
    if (!form || !card) return
    const reduced = engineRef.current ? engineRef.current.reduced : false
    const rows = card.querySelectorAll<HTMLElement>("[data-flip]")
    const next = new Map<string, number>()
    rows.forEach((el) => next.set(el.dataset.flip as string, offsetWithin(el, card).y))
    const prev = flipPrev.current
    // só anima com o formulário à mostra (no estreito, enquanto ele entra ou está escondido, só anota)
    const visible = wide || screen === "form"
    if (prev.size && visible) {
      rows.forEach((el) => {
        const key = el.dataset.flip as string
        const before = prev.get(key)
        const after = next.get(key) as number
        if (before === undefined) {
          el.animate(
            reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }],
            { duration: reduced ? 160 : 300, delay: reduced ? 0 : 70, easing: EASE_OUT, fill: "backwards" },
          )
        } else if (!reduced && Math.abs(before - after) > 0.5) {
          el.animate([{ transform: "translateY(" + (before - after) + "px)" }, { transform: "none" }], { duration: 320, easing: EASE_OUT })
        }
      })
    }
    flipPrev.current = next
    // no largo o cartão fica no meio da metade: a altura dele anda junto, senão as bordas pulam
    const h = card.offsetHeight
    const h0 = cardHeight.current
    cardHeight.current = h
    if (wide && visible && !reduced && h0 && Math.abs(h - h0) > 1) {
      card.getAnimations().forEach((a) => {
        if ((a as Animation & { id: string }).id === "mlp-height") a.cancel()
      })
      card.style.overflow = "hidden"
      const a = card.animate([{ height: h0 + "px" }, { height: h + "px" }], { duration: 320, easing: EASE_OUT, id: "mlp-height" } as KeyframeAnimationOptions)
      a.onfinish = a.oncancel = () => {
        if (!card.getAnimations().some((x) => (x as Animation & { id: string }).id === "mlp-height" && x !== a)) card.style.overflow = ""
      }
    }
    // as cópias do que saiu
    const layer = ghostRef.current
    const ghosts = ghostsRef.current
    if (layer && ghosts.length) {
      ghostsRef.current = []
      for (const g of ghosts) {
        g.el.style.position = "absolute"
        g.el.style.left = g.x + "px"
        g.el.style.top = g.y + "px"
        g.el.style.width = g.w + "px"
        g.el.style.margin = "0"
        layer.appendChild(g.el)
        const a = g.el.animate(
          reduced ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-6px) scale(0.98)" }],
          { duration: reduced ? 120 : 180, easing: EASE_OUT, fill: "forwards" },
        )
        a.onfinish = () => g.el.remove()
      }
    }
  })

  // quando a largura muda, a posição nova não é uma mudança: só anota
  React.useEffect(() => {
    const card = cardRef.current
    if (!card) return
    const ro = new ResizeObserver(() => {
      const map = new Map<string, number>()
      card.querySelectorAll<HTMLElement>("[data-flip]").forEach((el) => map.set(el.dataset.flip as string, offsetWithin(el, card).y))
      flipPrev.current = map
      if (!card.getAnimations().length) cardHeight.current = card.offsetHeight
    })
    ro.observe(card)
    return () => ro.disconnect()
  }, [])

  /* ---- campos ---- */

  const setField = (f: FieldName) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = f === "email" ? mascaraCpf(e.target.value) : e.target.value
    setValues((old) => ({ ...old, [f]: v }))
    if (extra[f]) setExtra((old) => ({ ...old, [f]: undefined }))
    if (formError) setFormError(null)
  }
  const blurField = (f: FieldName) => () => {
    if (values[f]) setTouched((old) => ({ ...old, [f]: true }))
  }

  const focusFirstInvalid = (errs: Errors) => {
    const first = ORDER.find((f) => errs[f] && (f !== "name" || mode === "signup"))
    if (!first || !formRef.current) return
    const input = formRef.current.querySelector<HTMLInputElement>("input[name='" + first + "']")
    input?.focus()
  }

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    setSubmitted(true)
    const errs = validate(mode, values)
    if (Object.keys(errs).length) {
      setFormError(null)
      engineRef.current?.react("error")
      focusFirstInvalid(errs)
      return
    }
    setFormError(null)
    if (cpfState !== "ok" && !(await checkCpf(cpfDigits))) return
    setStatus("sending")
    try {
      if (mode === "signin") await onSignIn?.({ email: cpfDigits, password: values.password }, event)
      else await onSignUp?.({ name: values.name.trim(), email: values.email.trim(), password: values.password }, event)
      if (!alive.current) return
      setStatus("sent")
      engineRef.current?.react("success")
      later(() => alive.current && setStatus("idle"), 2600)
    } catch (err) {
      if (!alive.current) return
      setStatus("idle")
      setValues((old) => ({ ...old, password: "" }))
      setFormError(messageOf(err))
      engineRef.current?.react("error")
    }
  }

  const onLink = async () => {
    if (link === "sending" || busy) return
    if (allErrors.email) {
      setExtra((old) => ({ ...old, email: values.email.trim() ? allErrors.email : "Digite seu e-mail para receber o link." }))
      engineRef.current?.react("error")
      formRef.current?.querySelector<HTMLInputElement>("input[name='email']")?.focus()
      return
    }
    setLink("sending")
    try {
      await onMagicLink?.(values.email.trim())
      if (!alive.current) return
      setLink("sent")
      engineRef.current?.react("success")
      later(() => alive.current && setLink("idle"), 2600)
    } catch (err) {
      if (!alive.current) return
      setLink("idle")
      setFormError(messageOf(err))
      engineRef.current?.react("error")
    }
  }

  const onTabKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return
    e.preventDefault()
    const next: MascotLoginMode = e.key === "Home" ? "signin" : e.key === "End" ? "signup" : mode === "signin" ? "signup" : "signin"
    switchMode(next)
    const btn = e.currentTarget.parentElement?.querySelector<HTMLButtonElement>("[data-tab='" + next + "']")
    btn?.focus()
  }

  const describe = (f: FieldName, hint?: boolean) => (shown[f] ? uid + "-" + f + "-msg" : hint ? uid + "-" + f + "-hint" : undefined)

  const submitLabel =
    status === "sending" ? (mode === "signin" ? "Entrando…" : "Criando sua conta…") : status === "sent" ? (mode === "signin" ? "Pronto!" : "Conta criada!") : mode === "signin" ? "Entrar" : "Criar conta"

  return (
    <div
      ref={rootRef}
      className={"mlp" + (className ? " " + className : "")}
      data-theme={theme}
      data-intro={intro}
      data-screen={screen}
      data-mode={mode}
    >
      <MlpStyles />
      <div ref={stageRef} className="mlp-stage">
        <section ref={welcomeRef} className="mlp-welcome" aria-labelledby={uid + "-hello"}>
          <div className="mlp-shapes" aria-hidden="true">
            <div ref={(el) => void (shapeRefs.current[0] = el)} className="mlp-shape mlp-shape--sun">
              <div className="mlp-shape__in" style={step(0)} />
            </div>
            <div ref={(el) => void (shapeRefs.current[1] = el)} className="mlp-shape mlp-shape--pill">
              <div className="mlp-shape__in" style={step(1)} />
            </div>
            <div ref={(el) => void (shapeRefs.current[2] = el)} className="mlp-shape mlp-shape--coin">
              <svg className="mlp-shape__in" style={step(2)} viewBox="0 0 100 100" focusable="false">
                <path d={COIN_D} />
                <circle cx="50" cy="50" r="31" />
              </svg>
            </div>
          </div>
          {brand ? (
            <div className="mlp-brand mlp-in" style={step(0)}>
              {brand}
            </div>
          ) : null}
          <div ref={helloRef} className="mlp-hello">
            <h1 id={uid + "-hello"} className="mlp-hello__title mlp-in" style={step(1)}>
              {welcomeTitle}
            </h1>
            <p className="mlp-hello__text mlp-in" style={step(2)}>
              {welcomeText}
            </p>
            <div className="mlp-hello__actions">
              <button type="button" className="mlp-btn mlp-btn--primary mlp-in" style={step(3)} data-mlp-look onClick={(e) => openForm("signin", e.currentTarget)}>
                Entrar
              </button>
              <button type="button" className="mlp-btn mlp-btn--outline mlp-in" style={step(4)} data-mlp-look onClick={(e) => openForm("signin", e.currentTarget)}>
                Primeiro acesso
              </button>
            </div>
          </div>
          <div ref={welcomeSlotRef} className="mlp-slot" />
        </section>

        <div ref={floodRef} className="mlp-flood" aria-hidden="true" />
        <MascotBack uid={uid} nodesRef={nodesRef} />

        <section ref={sideRef} className="mlp-side" aria-labelledby={uid + "-title"}>
          <div ref={faceSlotRef} className="mlp-faceslot">
            <button type="button" className="mlp-back" aria-label="Voltar" data-mlp-look onClick={closeForm}>
              <ArrowLeftIcon />
            </button>
          </div>
          <div ref={cardRef} className="mlp-card">
            <div className="mlp-tabs mlp-rise" style={step(0)} role="tablist" aria-label="Entrar ou criar conta" data-flip="tabs">
              <span className="mlp-tabs__pill" aria-hidden="true" />
              <button
                type="button"
                role="tab"
                id={uid + "-tab-signin"}
                data-tab="signin"
                aria-selected={mode === "signin"}
                aria-controls={uid + "-panel"}
                tabIndex={mode === "signin" ? 0 : -1}
                className="mlp-tab"
                data-mlp-look
                onClick={() => switchMode("signin")}
                onKeyDown={onTabKey}
              >
                Entrar
              </button>
              <button
                type="button"
                role="tab"
                id={uid + "-tab-signup"}
                data-tab="signup"
                aria-selected={mode === "signup"}
                aria-controls={uid + "-panel"}
                tabIndex={mode === "signup" ? 0 : -1}
                className="mlp-tab"
                data-mlp-look
                onClick={() => switchMode("signup")}
                onKeyDown={onTabKey}
              >
                Criar conta
              </button>
            </div>

            <div id={uid + "-panel"} role="tabpanel" aria-labelledby={uid + (mode === "signin" ? "-tab-signin" : "-tab-signup")}>
              <div className="mlp-heading mlp-rise" style={step(1)} data-flip="heading">
                <h2 key={mode} ref={headingRef} id={uid + "-title"} className="mlp-heading__title" tabIndex={-1}>
                  {mode === "signin" ? signInTitle : signUpTitle}
                </h2>
                <p key={mode + "-t"} className="mlp-heading__text">
                  {mode === "signin" ? signInText : signUpText}
                </p>
              </div>

              <form ref={formRef} className="mlp-form" noValidate onSubmit={onSubmit} aria-busy={busy}>
                <div ref={ghostRef} className="mlp-ghosts" aria-hidden="true" />

                {mode === "signup" ? (
                  <div className="mlp-row mlp-rise" style={step(2)} data-flip="name" data-only="signup">
                    <label className="mlp-label" htmlFor={uid + "-name"}>
                      Nome
                    </label>
                    <div className="mlp-field" data-filled={values.name ? "" : undefined} data-invalid={shown.name ? "" : undefined}>
                      <input
                        id={uid + "-name"}
                        className="mlp-input"
                        name="name"
                        type="text"
                        autoComplete="name"
                        autoCapitalize="words"
                        placeholder={namePlaceholder}
                        required
                        readOnly={busy}
                        value={values.name}
                        onChange={setField("name")}
                        onBlur={blurField("name")}
                        aria-invalid={shown.name ? true : undefined}
                        aria-describedby={describe("name")}
                        data-mlp-field="text"
                      />
                    </div>
                    {shown.name ? (
                      <p className="mlp-msg mlp-msg--error" id={uid + "-name-msg"} data-msg="name">
                        <AlertIcon />
                        {shown.name}
                      </p>
                    ) : null}
                  </div>
                ) : null}

                <div className="mlp-row mlp-rise" style={step(3)} data-flip="email">
                  <label className="mlp-label" htmlFor={uid + "-email"}>
                    CPF
                  </label>
                  <div className="mlp-field" data-filled={values.email ? "" : undefined} data-invalid={shown.email ? "" : undefined} data-ok={cpfState === "ok" ? "" : undefined}>
                    <input
                      id={uid + "-email"}
                      className="mlp-input"
                      name="email"
                      type="text"
                      inputMode="numeric"
                      maxLength={14}
                      autoComplete="username"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      placeholder={emailPlaceholder}
                      required
                      readOnly={busy}
                      value={values.email}
                      onChange={setField("email")}
                      onBlur={blurField("email")}
                      aria-invalid={shown.email ? true : undefined}
                      aria-describedby={describe("email")}
                      data-mlp-field="text"
                    />
                    {cpfState === "ok" && emailOk && !shown.email ? (
                      <span className="mlp-field__ok" aria-hidden="true">
                        <CheckIcon />
                      </span>
                    ) : null}
                  </div>
                  {shown.email ? (
                    <p className="mlp-msg mlp-msg--error" id={uid + "-email-msg"} data-msg="email">
                      <AlertIcon />
                      {shown.email}
                    </p>
                  ) : cpfState === "checking" ? (
                    <p className="mlp-cpfstatus" role="status">
                      <Spinner />
                      Conferindo o CPF…
                    </p>
                  ) : cpfState === "ok" ? (
                    <p className="mlp-cpfstatus" role="status" data-ok="">
                      <CheckIcon />
                      CPF encontrado. Agora digite a sua senha.
                    </p>
                  ) : null}
                </div>

                <div className="mlp-row mlp-rise" style={step(4)} data-flip="password">
                  <div className="mlp-label-row">
                    <label className="mlp-label" htmlFor={uid + "-password"}>
                      Senha
                    </label>
                    <button
                      type="button"
                      className="mlp-link mlp-forgot"
                      data-mlp-look
                      tabIndex={mode === "signin" ? 0 : -1}
                      aria-hidden={mode === "signin" ? undefined : true}
                      onClick={() => onResetPassword?.(cpfDigits)}
                    >
                      Esqueci a senha
                    </button>
                  </div>
                  <div className="mlp-field mlp-field--password" data-filled={values.password ? "" : undefined} data-invalid={shown.password ? "" : undefined} data-locked={locked ? "" : undefined}>
                    <input
                      ref={passwordRef}
                      id={uid + "-password"}
                      className="mlp-input"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={mode === "signin" ? "current-password" : "new-password"}
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      placeholder={locked ? "Digite o CPF primeiro" : "Sua senha"}
                      disabled={locked}
                      minLength={mode === "signup" ? 8 : undefined}
                      required
                      readOnly={busy}
                      value={values.password}
                      onChange={setField("password")}
                      onBlur={blurField("password")}
                      aria-invalid={shown.password ? true : undefined}
                      aria-describedby={describe("password", mode === "signup")}
                      data-mlp-field="password"
                    />
                    <button
                      type="button"
                      className="mlp-eye"
                      data-mlp-look
                      data-mlp-field="password-toggle"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Esconder a senha" : "Mostrar a senha"}
                      aria-pressed={showPassword}
                      aria-controls={uid + "-password"}
                    >
                      <EyeIcon off={showPassword} />
                    </button>
                  </div>
                  {shown.password ? (
                    <p className="mlp-msg mlp-msg--error" id={uid + "-password-msg"} data-msg="password">
                      <AlertIcon />
                      {shown.password}
                    </p>
                  ) : null}
                </div>

                {mode === "signup" && !shown.password ? (
                  <p className="mlp-msg mlp-msg--hint mlp-rise" style={step(5)} id={uid + "-password-hint"} data-flip="hint" data-only="signup">
                    Use 8 caracteres ou mais, com pelo menos um número.
                  </p>
                ) : null}

                {formError ? (
                  <div className="mlp-alert" role="alert" data-flip="alert">
                    <AlertIcon />
                    <span>{formError}</span>
                  </div>
                ) : null}

                <button
                  ref={submitRef}
                  type="submit"
                  className="mlp-btn mlp-btn--primary mlp-submit mlp-rise"
                  style={step(6)}
                  data-flip="submit"
                  data-mlp-look
                  data-status={status}
                  aria-disabled={busy || undefined}
                >
                  <span key={submitLabel} className="mlp-submit__label">
                    {status === "sending" ? <Spinner /> : status === "sent" ? <CheckIcon /> : null}
                    {submitLabel}
                  </span>
                </button>

                <p className="mlp-firsthint mlp-rise" style={step(7)} data-flip="first">
                  <strong>Primeiro acesso?</strong> A sua senha é o seu CPF, só os números. Logo depois você cria uma senha nova.
                </p>
              </form>
            </div>
          </div>
        </section>

        <MascotFront uid={uid} nodesRef={nodesRef} />
      </div>
    </div>
  )
}

const MLP_CSS = `
/* as cores do Grupo Sekron: preto e dourado (um tema só, escuro, como o resto do site) */
.mlp {
  --mlp-skin: #f2c39c;
  --mlp-skin-shade: #dca27a;
  --mlp-skin-line: #c0855e;
  --mlp-hair: #4a2f1e;
  --mlp-iris: #4b2e1c;
  --mlp-cap: #15161a;
  --mlp-shirt: #1b1c21;
  --mlp-shirt-2: #26282f;
  --mlp-gold: #fabe21;
  --mlp-gold-2: #c8921a;
  --mlp-pink: rgba(240, 120, 110, .45);
  --mlp-ink: #1a1410;
  --mlp-eye: #ffffff;
  --mlp-flood: #101216;
  --mlp-base: #07080a;
  --mlp-shape-a: #14171c;
  --mlp-shape-b: rgba(250, 190, 33, .14);
  --mlp-shape-c: #fabe21;
  --mlp-fg: #f3f1ea;
  --mlp-muted: #9b998f;
  --mlp-card: #0f1115;
  --mlp-field: #181b21;
  --mlp-field-empty: #13161b;
  --mlp-line: rgba(255, 255, 255, .09);
  --mlp-line-strong: rgba(255, 255, 255, .2);
  --mlp-ring: rgba(255, 255, 255, .06);
  --mlp-focus: #f3f1ea;
  --mlp-error: #ff7a6e;
  --mlp-error-soft: #2a1513;
  --mlp-ok: #35d07f;
  --mlp-primary: #fabe21;
  --mlp-primary-hover: #ffcb45;
  --mlp-primary-fg: #111111;
  --mlp-soft: #181b21;
  --mlp-soft-hover: #1f232a;
  --mlp-tabs: #181b21;
  --mlp-radius: 15px;
  --mlp-display: "Space Grotesk", system-ui, -apple-system, "Segoe UI", sans-serif;
  --mlp-text: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --mlp-ease-out: cubic-bezier(.23, 1, .32, 1);
  --mlp-ease-io: cubic-bezier(.77, 0, .175, 1);
  --mlp-bounce: cubic-bezier(.34, 1.42, .64, 1);
  color-scheme: dark;
}

/* a página: a altura da tela; a largura do próprio componente decide se é uma tela por vez ou as duas metades */
.mlp {
  box-sizing: border-box;
  position: relative;
  width: 100%;
  min-height: 100svh;
  container-type: inline-size;
  color: var(--mlp-fg);
  font-family: var(--mlp-text);
  font-size: 16px;
  font-weight: 400;
  line-height: 1.5;
  letter-spacing: normal;
  text-align: left;
  -webkit-font-smoothing: antialiased;
  -webkit-tap-highlight-color: transparent;
}
.mlp *, .mlp *::before, .mlp *::after { box-sizing: border-box; }
.mlp-stage {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  min-height: 100svh;
  overflow: hidden;
  isolation: isolate;
  background: var(--mlp-base);
}

/* as boas-vindas */
.mlp-welcome {
  position: relative;
  z-index: 1;
  grid-area: 1 / 1;
  display: flex;
  flex-direction: column;
  min-height: 100svh;
  padding: 20px 24px 0;
}
.mlp-brand { position: relative; z-index: 1; display: flex; align-items: center; min-height: 40px; }
.mlp-hello { position: relative; z-index: 1; display: flex; flex-direction: column; margin-top: clamp(56px, 17cqw, 96px); }
.mlp-hello__title {
  margin: 0;
  max-width: 13ch;
  font-family: var(--mlp-display);
  font-size: clamp(38px, 11.4cqw, 52px);
  font-weight: 600;
  line-height: 1;
  letter-spacing: -.01em;
  color: var(--mlp-fg);
  text-wrap: balance;
}
.mlp-hello__text { margin: 14px 0 0; max-width: 31ch; font-size: 17px; line-height: 1.45; color: var(--mlp-muted); text-wrap: pretty; }
.mlp-hello__actions { display: flex; flex-direction: column; gap: 12px; margin-top: 24px; }
.mlp-slot { flex: 1 1 auto; min-height: 168px; }
/* tela baixa (o componente mede a própria altura): o texto aperta para o esquilo caber */
.mlp[data-short] .mlp-hello { margin-top: 36px; }
.mlp[data-short] .mlp-hello__title { font-size: clamp(34px, 10cqw, 44px); }
.mlp[data-short] .mlp-hello__text { margin-top: 10px; font-size: 16px; }
.mlp[data-short] .mlp-hello__actions { gap: 10px; margin-top: 18px; }
.mlp[data-short] .mlp-hello__actions .mlp-btn { min-height: 50px; }
.mlp[data-short] .mlp-slot { min-height: 150px; }

/* as formas chapadas do fundo: cada uma numa caixa que o ponteiro mexe, com a entrada por dentro */
.mlp-shapes { position: absolute; inset: 0; pointer-events: none; }
.mlp-shape { position: absolute; }
.mlp-shape__in { display: block; width: 100%; height: 100%; }
.mlp-shape--sun { top: 0; right: 6%; width: 34cqw; max-width: 200px; aspect-ratio: 2 / 1; }
.mlp-shape--sun .mlp-shape__in { border-radius: 0 0 999px 999px; background: radial-gradient(120% 100% at 50% 0%, #1c1f25, var(--mlp-shape-a)); }
.mlp-shape--pill { bottom: 15%; left: -9%; width: 32cqw; max-width: 190px; aspect-ratio: 5 / 2; }
.mlp-shape--pill .mlp-shape__in { border-radius: 15px; background: var(--mlp-shape-b); rotate: -28deg; }
.mlp-shape--coin { top: 9cqw; right: 34%; width: 17cqw; max-width: 112px; aspect-ratio: 1; }
.mlp-shape--coin path { fill: var(--mlp-shape-c); }
.mlp-shape--coin circle { fill: none; stroke: #111; stroke-opacity: .25; stroke-width: 3; }

/* o esquilo: duas camadas do mesmo tamanho, posicionadas pelo laço (o centro da cabeça é o centro da caixa) */
.mlp-mascot {
  position: absolute;
  top: 0;
  left: 0;
  width: 600px;
  height: 600px;
  overflow: visible;
  pointer-events: none;
  transform-origin: 50% 50%;
  visibility: hidden;
}
.mlp[data-ready] .mlp-mascot { visibility: visible; }
.mlp-mascot--back { z-index: 3; }
.mlp-mascot--front { z-index: 5; }
.mlp-f-fur { fill: var(--mlp-skin); }
.mlp-f-skin2 { fill: var(--mlp-skin-shade); }
.mlp-f-hair { fill: var(--mlp-hair); }
.mlp-f-pink { fill: var(--mlp-pink); }
.mlp-f-ink { fill: var(--mlp-ink); }
.mlp-f-iris { fill: var(--mlp-iris); }
.mlp-f-eye { fill: var(--mlp-eye); }
.mlp-f-cap { fill: var(--mlp-cap); }
.mlp-f-shirt { fill: var(--mlp-shirt); }
.mlp-f-shirt2 { fill: var(--mlp-shirt-2); }
.mlp-f-sleeve { fill: var(--mlp-shirt); }
.mlp-f-radio { fill: #0c0d10; }
.mlp-f-gold { fill: var(--mlp-gold); }
.mlp-f-gold2 { fill: var(--mlp-gold-2); }
.mlp-f-mouth { fill: #5a1f1a; }
.mlp-f-tongue { fill: #e0727a; }
.mlp-t-badge { fill: var(--mlp-gold); font: 800 8.5px/1 var(--mlp-text); letter-spacing: .02em; }
.mlp-s-teeth { fill: none; stroke: #fff; stroke-width: 16; }
.mlp-s-antenna { fill: #0c0d10; }
.mlp-s-seam { fill: none; stroke: rgba(255, 255, 255, .08); stroke-width: 3; }
.mlp-s-caplight { fill: none; stroke: rgba(255, 255, 255, .16); stroke-width: 4; stroke-linecap: round; }
.mlp-s-skinline { stroke: var(--mlp-skin-line); stroke-width: 3; }
.mlp-s-earin { fill: none; stroke: var(--mlp-skin-line); stroke-width: 4; stroke-linecap: round; }
.mlp-s-eyeline { fill: none; stroke: var(--mlp-ink); stroke-width: 3; opacity: .55; }
.mlp-s-nose { fill: none; stroke: var(--mlp-skin-line); stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; }
.mlp-s-lash { fill: none; stroke: var(--mlp-ink); stroke-width: 5; stroke-linecap: round; }
.mlp-s-brow { fill: none; stroke: var(--mlp-hair); stroke-width: 10; stroke-linecap: round; }
.mlp-s-mouth { fill: none; stroke: #6b2a22; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; }
.mlp-s-arm { fill: none; stroke: var(--mlp-shirt); stroke-width: 42; stroke-linecap: round; }
.mlp-teeth path { fill: var(--mlp-eye); stroke: var(--mlp-ink); stroke-width: 2.5; stroke-linejoin: round; }
.mlp-teeth .mlp-teeth__gap { fill: none; stroke-width: 2; stroke-linecap: round; }

/* a cor que toma a tela (só no estreito): um círculo que o laço cresce a partir da cabeça */
.mlp-flood {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--mlp-flood);
  transform-origin: 50% 50%;
  visibility: hidden;
  pointer-events: none;
}

/* o lado do formulário */
.mlp-side { position: relative; z-index: 4; grid-area: 1 / 1; display: flex; flex-direction: column; min-width: 0; }
.mlp-faceslot { position: relative; flex: none; height: clamp(180px, 52cqw, 236px); }
.mlp-back {
  position: absolute;
  top: 14px;
  left: 14px;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 15px;
  background: rgba(255, 255, 255, .08);
  color: var(--mlp-fg);
  cursor: pointer;
  -webkit-appearance: none;
  appearance: none;
  transition: transform .16s var(--mlp-ease-out), background-color .16s var(--mlp-ease-out);
}
.mlp-back .mlp-icon { width: 22px; height: 22px; }
.mlp-back:active { transform: scale(.94); }
.mlp-back:focus-visible { outline: 2.5px solid var(--mlp-focus); outline-offset: 3px; }
@media (hover: hover) and (pointer: fine) {
  .mlp-back:hover { background: rgba(255, 255, 255, .14); }
  .mlp-back:active { transform: scale(.94); }
}

.mlp-card {
  position: relative;
  flex: 1 0 auto;
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  padding: 22px 24px 32px;
  border-radius: 24px 24px 0 0;
  background: var(--mlp-card);
  isolation: isolate;
  box-shadow: 0 -1px 0 rgba(42, 20, 8, .04);
}

/* as abas: a pílula desliza para a aba escolhida */
.mlp-tabs {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 4px;
  border-radius: 999px;
  background: var(--mlp-tabs);
}
.mlp-tabs__pill {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 4px;
  width: calc(50% - 4px);
  border-radius: 999px;
  background: var(--mlp-field);
  box-shadow: 0 1px 2px rgba(42, 20, 8, .08), 0 4px 10px rgba(42, 20, 8, .07);
  transition: transform .34s var(--mlp-bounce);
}
.mlp[data-mode="signup"] .mlp-tabs__pill { transform: translateX(100%); }
.mlp-tab {
  position: relative;
  z-index: 1;
  height: 44px;
  margin: 0;
  padding: 0 12px;
  border: 0;
  border-radius: 999px;
  background: none;
  color: var(--mlp-muted);
  font-family: var(--mlp-display);
  font-size: 16px;
  font-weight: 600;
  letter-spacing: .005em;
  cursor: pointer;
  -webkit-appearance: none;
  appearance: none;
  transition: color .2s var(--mlp-ease-out), transform .15s var(--mlp-ease-out);
}
.mlp-tab[aria-selected="true"] { color: var(--mlp-fg); }
.mlp-tab:active { transform: scale(.97); }
.mlp-tab:focus-visible { outline: 2.5px solid var(--mlp-focus); outline-offset: -2px; }
@media (hover: hover) and (pointer: fine) {
  .mlp-tab[aria-selected="false"]:hover { color: var(--mlp-fg); }
}

.mlp-tabs { display: none !important; }
.mlp-heading { margin: 6px 0 18px; }
.mlp-firsthint { margin: 0; padding: 12px 14px; border-radius: 14px; background: rgba(250, 190, 33, .07); color: var(--mlp-muted); font-size: 13.5px; line-height: 19px; }
.mlp-firsthint strong { color: var(--mlp-fg); }
.mlp-cpfstatus { display: flex; align-items: center; gap: 6px; margin: 7px 0 0; font-size: 13.5px; line-height: 18px; color: var(--mlp-muted); animation: mlp-swap .26s var(--mlp-ease-out) both; }
.mlp-cpfstatus[data-ok] { color: var(--mlp-ok); }
.mlp-cpfstatus .mlp-icon, .mlp-cpfstatus .mlp-spinner { width: 16px; height: 16px; }
.mlp-heading__title {
  margin: 0;
  font-family: var(--mlp-display);
  font-size: 28px;
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -.005em;
  color: var(--mlp-fg);
  outline: none;
  animation: mlp-swap .32s var(--mlp-ease-out) both;
}
.mlp-heading__text { margin: 6px 0 0; font-size: 15px; line-height: 1.45; color: var(--mlp-muted); animation: mlp-swap .32s var(--mlp-ease-out) 40ms both; }

/* o formulário */
.mlp-form { position: relative; display: flex; flex-direction: column; gap: 14px; margin: 0; }
.mlp-ghosts { position: absolute; inset: 0; z-index: -1; pointer-events: none; }
.mlp-row { display: flex; flex-direction: column; }
.mlp-label-row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.mlp-label { display: block; margin: 0 0 7px; font-size: 14px; font-weight: 600; line-height: 20px; color: var(--mlp-fg); }

.mlp-field {
  position: relative;
  display: flex;
  align-items: center;
  border: 2px solid var(--mlp-line);
  border-radius: var(--mlp-radius);
  background: var(--mlp-field-empty);
  transition: border-color .18s var(--mlp-ease-out), background-color .18s var(--mlp-ease-out), box-shadow .18s var(--mlp-ease-out);
}
.mlp-field[data-filled] { background: var(--mlp-field); border-color: var(--mlp-line-strong); }
.mlp-field:focus-within { background: var(--mlp-field); border-color: var(--mlp-ink); box-shadow: 0 0 0 4px var(--mlp-ring); }
.mlp-field[data-invalid] { border-color: var(--mlp-error); background: var(--mlp-error-soft); }
.mlp-field[data-invalid]:focus-within { box-shadow: 0 0 0 4px color-mix(in srgb, var(--mlp-error) 22%, transparent); background: var(--mlp-field); }
@media (hover: hover) and (pointer: fine) {
  .mlp-field:not(:focus-within):not([data-invalid]):hover { border-color: var(--mlp-line-strong); }
}
.mlp-field:focus-within { border-color: var(--mlp-line-strong); }
.mlp-input:focus-visible { outline: none; }
.mlp-field[data-ok] { border-color: color-mix(in srgb, var(--mlp-ok) 55%, transparent); }
.mlp-field[data-locked] { opacity: .5; }
.mlp-field__ok { color: var(--mlp-ok) !important; }
.mlp-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 50px;
  margin: 0;
  padding: 0 14px;
  border: 0;
  border-radius: calc(var(--mlp-radius) - 2px);
  outline: none;
  background: transparent;
  color: var(--mlp-fg);
  font: inherit;
  font-size: 16px;
  line-height: 20px;
  letter-spacing: normal;
  box-shadow: none;
  -webkit-appearance: none;
  appearance: none;
}
.mlp-input::placeholder { color: var(--mlp-muted); opacity: .62; }
.mlp-input:-webkit-autofill,
.mlp-input:-webkit-autofill:hover,
.mlp-input:-webkit-autofill:focus {
  -webkit-text-fill-color: var(--mlp-fg);
  caret-color: var(--mlp-fg);
  transition: background-color 600000s 0s, color 600000s 0s;
}
.mlp-input::-ms-reveal { display: none; }
.mlp-input[readonly] { color: var(--mlp-muted); }
.mlp-field__ok { display: grid; place-items: center; width: 36px; margin-right: 6px; color: var(--mlp-fg); animation: mlp-pop .3s var(--mlp-bounce) both; }
.mlp-field__ok .mlp-icon { width: 18px; height: 18px; }

.mlp-eye {
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  margin: 0 3px 0 0;
  padding: 0;
  border: 0;
  border-radius: 12px;
  background: none;
  color: var(--mlp-muted);
  cursor: pointer;
  -webkit-appearance: none;
  appearance: none;
  transition: color .15s var(--mlp-ease-out), background-color .15s var(--mlp-ease-out), transform .15s var(--mlp-ease-out);
}
.mlp-eye .mlp-icon { width: 20px; height: 20px; }
.mlp-eye[aria-pressed="true"] { color: var(--mlp-fg); }
.mlp-eye:active { transform: scale(.92); }
.mlp-eye:focus-visible { outline: 2.5px solid var(--mlp-focus); outline-offset: -4px; }
@media (hover: hover) and (pointer: fine) {
  .mlp-eye:hover { color: var(--mlp-fg); background: var(--mlp-tabs); }
}

.mlp-msg { display: flex; align-items: flex-start; gap: 6px; margin: 7px 0 0; font-size: 13.5px; line-height: 18px; color: var(--mlp-muted); }
.mlp-msg--error { color: var(--mlp-error); font-weight: 500; animation: mlp-swap .26s var(--mlp-ease-out) both; }
.mlp-msg--hint { margin-top: -7px; }
.mlp-icon--alert { flex: none; width: 16px; height: 16px; margin-top: 1px; }

.mlp-link {
  margin: 0;
  padding: 2px 0;
  border: 0;
  background: none;
  color: var(--mlp-fg);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
  text-decoration: underline;
  text-decoration-color: color-mix(in srgb, var(--mlp-fg) 30%, transparent);
  text-decoration-thickness: 1.5px;
  text-underline-offset: 3px;
  cursor: pointer;
  -webkit-appearance: none;
  appearance: none;
  transition: text-decoration-color .15s var(--mlp-ease-out), opacity .2s var(--mlp-ease-out), visibility 0s;
}
.mlp-link:focus-visible { outline: 2.5px solid var(--mlp-focus); outline-offset: 3px; border-radius: 4px; }
@media (hover: hover) and (pointer: fine) {
  .mlp-link:hover { text-decoration-color: currentColor; }
}
.mlp[data-mode="signup"] .mlp-forgot { opacity: 0; visibility: hidden; transition: opacity .15s var(--mlp-ease-out), visibility 0s .15s; }

.mlp-alert {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px 14px;
  border-radius: 14px;
  background: var(--mlp-error-soft);
  color: var(--mlp-error);
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  animation: mlp-swap .26s var(--mlp-ease-out) both;
}
.mlp-alert .mlp-icon--alert { margin-top: 2px; }

/* os botões */
.mlp-btn {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  min-height: 54px;
  margin: 0;
  padding: 0 18px;
  border: 2px solid transparent;
  border-radius: var(--mlp-radius);
  font-family: var(--mlp-display);
  font-size: 17px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: .005em;
  text-decoration: none;
  cursor: pointer;
  -webkit-appearance: none;
  appearance: none;
  transition: transform .16s var(--mlp-ease-out), background-color .2s var(--mlp-ease-out), border-color .2s var(--mlp-ease-out), color .2s var(--mlp-ease-out), box-shadow .2s var(--mlp-ease-out);
}
.mlp-btn:active { transform: scale(.97); }
.mlp-btn:focus-visible { outline: 2.5px solid var(--mlp-focus); outline-offset: 3px; }
.mlp-btn:disabled { cursor: default; opacity: .55; }
.mlp-btn:disabled:active { transform: none; }
.mlp-btn--primary { background: var(--mlp-primary); color: var(--mlp-primary-fg); }
.mlp-btn--outline { border-color: rgba(255, 255, 255, .22); background: transparent; color: var(--mlp-fg); }
.mlp-btn--soft { min-height: 52px; padding: 0 10px; gap: 8px; border-color: var(--mlp-line); background: var(--mlp-soft); color: var(--mlp-fg); font-size: 15.5px; white-space: nowrap; }
@media (hover: hover) and (pointer: fine) {
  .mlp-btn--primary:hover { background: var(--mlp-primary-hover); box-shadow: 0 8px 22px -8px rgba(250, 190, 33, .5); }
  .mlp-btn--outline:hover { background: color-mix(in srgb, var(--mlp-fg) 7%, transparent); }
  .mlp-btn--soft:not(:disabled):hover { border-color: var(--mlp-line-strong); background: var(--mlp-soft-hover); }
  .mlp-btn:active { transform: scale(.97); }
}
.mlp-icon { display: block; flex: none; width: 20px; height: 20px; }
.mlp-icon--google { width: 20px; height: 20px; }

.mlp-submit { margin-top: 4px; }
.mlp-submit[data-status="sending"] { cursor: progress; }
.mlp-submit[data-status="sent"] { background: var(--mlp-ok); color: #06140c; }
.mlp-submit__label { display: inline-flex; align-items: center; justify-content: center; gap: 10px; animation: mlp-swap .24s var(--mlp-ease-out) both; }
.mlp-spinner { display: block; width: 20px; height: 20px; animation: mlp-spin .8s linear infinite; }

.mlp-or { display: flex; align-items: center; gap: 14px; color: var(--mlp-muted); font-size: 14px; line-height: 20px; }
.mlp-or::before, .mlp-or::after { content: ""; flex: 1 1 auto; height: 1.5px; border-radius: 2px; background: var(--mlp-line); }
.mlp-social { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
@container (max-width: 359.98px) { .mlp-social { grid-template-columns: 1fr; } }

/* o estreito: uma tela por vez; a que não está à mostra sai do fluxo */
@container (max-width: 859.98px) {
  .mlp[data-screen="welcome"] .mlp-side { position: absolute; inset: 0 0 auto; visibility: hidden; }
  .mlp[data-screen="to-welcome"] .mlp-side { position: absolute; inset: 0 0 auto; }
  .mlp[data-screen="form"] .mlp-welcome { position: absolute; inset: 0 0 auto; visibility: hidden; }
  .mlp[data-screen="to-form"] .mlp-welcome { position: absolute; inset: 0 0 auto; height: 100svh; }
  .mlp[data-screen="form"] .mlp-stage { background: var(--mlp-flood); }
  .mlp[data-screen="welcome"] .mlp-faceslot .mlp-back,
  .mlp[data-screen="to-welcome"] .mlp-faceslot .mlp-back { opacity: 0; }
  .mlp[data-screen="to-form"] .mlp-back { animation: mlp-in .4s var(--mlp-ease-out) .45s both; }
  .mlp[data-screen="to-form"] .mlp-rise { animation: mlp-in .5s var(--mlp-ease-out) calc(260ms + var(--i, 0) * 45ms) both; }
}

/* o estreito mais largo (um tablet em pé): o texto e os botões numa coluna no meio, não esticados */
@container (min-width: 600px) and (max-width: 859.98px) {
  .mlp-welcome { padding-inline: max(24px, calc(50cqw - 250px)); }
}

/* o largo: as duas metades lado a lado */
@container (min-width: 860px) {
  .mlp-stage { grid-template-columns: minmax(0, 1.06fr) minmax(0, 1fr); }
  .mlp-welcome { grid-area: 1 / 1; padding: clamp(28px, 3cqw, 44px) clamp(32px, 3.6cqw, 56px) 0; }
  .mlp-side { grid-area: 1 / 2; align-items: center; justify-content: center; padding: clamp(24px, 3cqw, 48px); background: var(--mlp-flood); }
  .mlp-faceslot { display: none; }
  .mlp-card { flex: none; max-width: 452px; padding: 26px 30px 30px; border-radius: 24px; box-shadow: 0 30px 60px -30px rgba(0, 0, 0, .7), 0 0 0 1px rgba(255, 255, 255, .06); }
  .mlp-hello { margin-top: clamp(40px, 6cqw, 96px); }
  .mlp-hello__title { max-width: 12ch; font-size: clamp(46px, 5.1cqw, 80px); }
  .mlp-hello__text { max-width: 34ch; margin-top: 18px; font-size: clamp(17px, 1.35cqw, 20px); }
  .mlp-hello__actions { display: none; }
  .mlp-shape--sun { right: 7%; width: 13cqw; max-width: 220px; }
  .mlp-shape--pill { top: 41%; bottom: auto; left: auto; right: 6%; width: 9cqw; max-width: 160px; }
  .mlp-shape--coin { top: 17%; right: 7%; width: 6.6cqw; max-width: 110px; }
}

/* a entrada: espera a fonte, depois cada peça sobe e as formas caem no lugar */
.mlp[data-intro="wait"] .mlp-in,
.mlp[data-intro="wait"] .mlp-rise,
.mlp[data-intro="wait"] .mlp-shape__in { opacity: 0; }
@container (min-width: 860px) {
  .mlp[data-intro="wait"] .mlp-card { opacity: 0; }
  .mlp[data-intro="play"] .mlp-card { animation: mlp-card-in .8s var(--mlp-ease-out) 140ms both; }
  .mlp[data-intro="play"] .mlp-rise { animation: mlp-in .7s var(--mlp-ease-out) calc(260ms + var(--i, 0) * 50ms) both; }
}
@keyframes mlp-card-in { from { opacity: 0; transform: translateY(28px) scale(.97); } }
.mlp[data-intro="play"] .mlp-in { animation: mlp-in .7s var(--mlp-ease-out) calc(120ms + var(--i, 0) * 70ms) both; }
.mlp[data-intro="play"] .mlp-shape__in { animation: mlp-drop .9s var(--mlp-bounce) calc(var(--i, 0) * 90ms) both; }
@keyframes mlp-in { from { opacity: 0; transform: translateY(14px); } }
@keyframes mlp-drop { from { opacity: 0; transform: translateY(-28px) scale(.95); } }
@keyframes mlp-swap { from { opacity: 0; transform: translateY(4px); } }
@keyframes mlp-pop { from { opacity: 0; transform: scale(.95); } }
@keyframes mlp-spin { to { transform: rotate(360deg); } }

/* reduzir movimento: nada sobe nem quica; as trocas viram um fade curto */
@media (prefers-reduced-motion: reduce) {
  .mlp[data-intro="play"] .mlp-in,
  .mlp[data-intro="play"] .mlp-rise,
  .mlp[data-intro="play"] .mlp-shape__in,
  .mlp[data-screen="to-form"] .mlp-rise,
  .mlp[data-screen="to-form"] .mlp-back,
  .mlp[data-intro="play"] .mlp-card { animation: mlp-fade .2s linear both; }
  .mlp-heading__title, .mlp-heading__text, .mlp-msg--error, .mlp-alert, .mlp-submit__label, .mlp-field__ok { animation-name: mlp-fade; }
  .mlp-tabs__pill { transition-duration: .01ms; }
  .mlp-spinner { animation: mlp-fade .8s linear infinite alternate; }
}
@keyframes mlp-fade { from { opacity: 0; } }
`
