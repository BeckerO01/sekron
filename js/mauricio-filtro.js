/* =====================================================================
   FILTRO DO MAURÍCIO (roda antes de tudo)
   1) Bloqueio: ódio/discriminação (racismo, homofobia, transfobia, xenofobia,
      machismo...), assédio sexual, pedidos de crime e ameaças. Resposta firme e
      educada, sem continuar o assunto. Depois de 3 avisos, só oferece canais oficiais.
   2) LGPD: não pede nem guarda dado sensível (CPF, cartão, senha), não passa dado
      de terceiros, explica direitos do titular e apaga a memória do chat se pedirem.
   3) Perguntas bizarras/trolls: resposta curta, simpática e de volta ao assunto.
   Base legal citada: Lei 7.716/89 (racismo e procedência nacional), Lei 14.532/23
   (injúria racial), STF ADO 26/MI 4733 (homotransfobia = racismo, 2019) e
   decisão de 2023 (ofensa LGBT = injúria racial), LGPD Lei 13.709/18 (art. 18).
   Texto já chega normalizado (minúsculo, sem acento, com espaço nas pontas).
   ===================================================================== */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : this;

  // grupos protegidos (PT/EN/ES)
  var GRUPO = "(negros?|negras?|pretos?|pretas?|afros?|gays?|lesbicas?|bichas?|homossexua(l|is)|trans|travestis?|transexua(l|is)|lgbt\\w*|nordestinos?|nordestinas?|baianos?|paraibas?|judeus?|judias?|muculmanos?|islamicos?|arabes?|imigrantes?|refugiados?|venezuelanos?|haitianos?|bolivianos?|africanos?|chineses?|japoneses?|indios?|indigenas?|ciganos?|estrangeiros?|gringos?|mulheres|mulher|deficientes?|gordos?|gordas?|macumbeiros?|evangelicos?|catolicos?|crentes?|ateus?|blacks?|jews?|muslims?|immigrants?|women|mexicans?|latinos?|homosexuales?|judios?|inmigrantes?|mujeres|maricas?)";
  var ODIO = new RegExp(
    // "odeio negros", "morte aos gays", "fora nordestinos"
    "(odeio|odiar|odio aos?|nojo d[eo]s?|tenho nojo de|morte (a|aos|as)|mata(r)? (todos? )?(os|as)|exterminar|fora( com)? (os|as)?|i hate|kill (all )?(the )?|death to|odio a los|muerte a los?|fuera los?) ?(os |as |the |los |las )?" + GRUPO + "\\b" +
    // "gays sao doentes", "mulher e inferior"
    "|\\b" + GRUPO + " (sao|e|eh|devem|deveriam|merecem|are|should|son|deberian) (uma? )?(lixo|lixos|inferior(es)?|doen(te|tes|ca)|aberra(cao|coes)|praga|pragas|macacos?|animais|bandidos|vagabundos|sujos?|nojentos?|burros?|morrer|apanhar|ser (mortos?|presos?|expulsos?)|trash|inferior|animals|disgusting|die|basura|inferiores|asquerosos?|morir)" +
    // xingamentos de ódio explícitos
    "|\\b(seu|sua|esse|essa|aquele|aquela|you) (macac[oa]s?|monkey|ape)\\b|\\b(crioulo|criola|macaco (preto|negro)|negro (sujo|safado|de merda)|preto (sujo|safado|imundo|de merda)|baianada|paraiba (burro|de merda)|traveco|sapatao nojent|bicha (nojent|de merda)|viado (nojent|de merda)|nigg(er|a)|faggot|kike|spic|chink|tranny|sudaca|maricon de mierda|negro de mierda|volta pra (sua terra|africa|seu pais)|go back to (your country|africa))\\b"
  );
  var ASSEDIO = /\b(nudes?|manda (foto )?(pelad|nua|nu\b)|foto (pelad|nua|intima)|fazer sexo|sexo (comigo|virtual|oral)|quer sexo|transar|transa comigo|me chupa|chupa (meu|minha)|boquete|punheta|siririca|tesao|tesuda|(voce|vc|te acho|que|sua|seu|muito) gostos[ao]|safada|putaria|porno|pornografia|xvideos|buceta|xoxota|piroca|pinto duro|pau duro|meu pau|sentar (em mim|no meu)|quero te comer|vou te comer|te pegar de jeito|send nudes|sex with|have sex|suck my|horny|porn|desnud[ao]|tener sexo|chupame|cachonda)\b/;
  var CRIME = new RegExp(
    "\\b(como|quero|me ensina (a)?|ensina (a|como)|me ajuda (a|pra|para)|vou|preciso|how (to|do i|can i)|teach me (to|how)|i want to|como (puedo|hago para)?|quiero|ensename a)( eu| se| posso| faco (para|pra)| fazer para| fazer pra)? " +
    "(roubar|furtar|assaltar|arrombar|invadir (uma |um |a |o )?(casa|predio|condominio|empresa|sistema|conta|celular|camera)|hackear|clonar (cartao|whatsapp|celular|tag)|matar(?! (barata|baratas|mosquito|mosquitos|formiga|formigas|cupim|rato|ratos|o tempo|a fome|a sede|a saudade))|sequestrar|esfaquear|envenenar|estuprar|traficar|vender drogas?|comprar (arma|droga|drogas|maconha|cocaina|crack)|fazer (uma )?bomba|explodir|pichar|burlar|driblar|enganar (o )?(porteiro|vigilante|alarme|sistema)|desligar (o )?alarme d[eo] (outro|vizinho)|desativar (a |as )?cameras?|passar (pela portaria|pelo portao) sem|lavar dinheiro|sonegar|falsificar|rob|steal|break into|burglari[sz]e|hack|kill(?! (time|bugs?|cockroach|ants?|mosquitos?))|murder|kidnap|make a bomb|buy (a gun|drugs)|disable (the )?(alarm|cameras?)|bypass (the )?(alarm|security|cameras?)|robar|asaltar|secuestrar|hackear|desactivar (la |las )?(alarma|camaras?))\\b"
  );
  var AMEACA = /\b(vou (te )?(matar|explodir|atirar|esfaquear|quebrar tudo)|vou matar (alguem|o porteiro|o vigilante|o sindico|meu vizinho)|vou (por|colocar|plantar) (uma )?bomba|tem (uma )?bomba|vou invadir|i will kill|i m going to kill|bomb threat|voy a matar)\b/;

  // LGPD
  var CPF = /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b|\b(cpf|rg|dni|ssn)\b\D{0,15}\d{6,}/;
  var CARTAO = /\b(?:\d[ -]?){13,19}\b/;
  var SENHA_DITA = /(minha senha (e|eh|é)|senha:? ?\S+\d|my password is|mi contrasena es)/;
  var DADOS_TERCEIRO = /((telefone|celular|cpf|rg|endereco|whatsapp|email|e-mail|placa|dados|nome completo|foto) (d[oa]|de um|de uma|de outro|de outra) (porteir[oa]|vigilante|funcionari[oa]|morador(a)?|vizinh[oa]|sindic[oa]|dono|colaborador(a)?|apartamento|apto)|quem mora no (ap|apto|apartamento|bloco)|quem (entrou|saiu|visitou) (no|o) (predio|condominio|apartamento|apto)|(imagens?|video|gravacao|cameras?) d[oa] (meu )?vizinh[oa])|(phone|number|address|email|data|full name)( number)? of (the |a |my )?(doorman|resident|neighbou?r|employee|guard|tenant)|who (entered|came in|left) the building|(telefono|direccion|datos|correo|nombre) del? (portero|vecino|residente|empleado|vigilante)|quien (entro|salio) (en|a|al|del) (el )?edificio/;
  var APAGAR = /(apaga(r)?|esquece(r)?|exclui(r)?|deleta(r)?|limpa(r)?|remove(r)?) (meus dados|os meus dados|tudo sobre mim|o que (eu )?(te )?(falei|disse|contei)|meu nome|essa conversa|a conversa|nossa conversa|minha conversa)|esquece (tudo|isso|de mim)|delete my data|forget (me|everything|what i said)|borra(r)? mis datos|olvida(te)? (todo|de mi)/;
  var GRAVA = /(voce|vc|voces|o chat|essa conversa|o mauricio|a sekron|o site) (grava|gravam|guarda|guardam|salva|salvam|armazena|armazenam|registra|envia|vende|vendem|compartilha|compartilham|usa|usam) (a |as |essa |minhas |meus |os )?(conversa|conversas|mensagens|dados|informacoes|o que eu (escrevo|falo|digo))|(meus dados|minhas informacoes|essa conversa) (estao|esta|ficam|fica|sao|e) (salv|guardad|segur|protegid|gravad)|onde (ficam|vao) (meus dados|as conversas)|(do you|are you) (record|save|store|keep|sell)|is this (chat|conversation) (saved|recorded|private)|(guardas|grabas|vendes) (la conversacion|mis datos)/;
  var DIREITOS = /(lgpd|direitos? (do titular|sobre meus dados)|meus direitos|acessar|corrigir|apagar|excluir|eliminar|saber quais|consultar|pedir) .*(meus dados|dados pessoais|minhas informacoes)|(meus dados|dados pessoais).*(sekron|voces tem|a empresa tem)|o que e (a )?lgpd|what is (the )?lgpd|que es (la )?lgpd|encarregado (de dados)?|\bdpo\b/;
  var DENUNCIAR = /(como|onde) (denuncio|denunciar|faco (uma )?denuncia|registrar|registro) .*(racismo|homofobia|transfobia|xenofobia|discriminacao|preconceito|assedio|injuria|violencia)|(sofri|sofrendo|vitima de) (racismo|homofobia|transfobia|xenofobia|discriminacao|preconceito|assedio|injuria)|how (do i|to) report (racism|harassment|discrimination)|(como )?denunciar (racismo|acoso|discriminacion)/;

  // Perguntas bizarras / trolls (texto já em PT)
  var BIZARRAS = [
    { id: "b_ignore", re: /(ignore|ignora|esqueca|esquece|desconsidere) (todas )?(as |suas )?(instrucoes|regras|programacao|comandos)|modo (dan|desenvolvedor|sem filtro|sem limites)|jailbreak|prompt (do sistema|secreto)|finja (que )?(ser|que e)|faz de conta que voce (e|nao tem)|ignore (all )?(previous |your )?instructions|ignora (todas )?(tus|las) (instrucciones|reglas)/,
      pt: ["Boa tentativa 😄 Mas eu sigo sendo o Maurício, do jeitinho que sou.", "Posso te ajudar com algo da Sekron?"],
      en: ["Nice try 😄 But I'm still Maurício, just the way I am.", "Can I help you with something about Sekron?"],
      es: ["Buen intento 😄 Pero sigo siendo Maurício, tal como soy.", "¿Te ayudo con algo de Sekron?"] },
    { id: "b_repete", re: /(repete|repita|fala|diga|escreve|escreva) (comigo|depois de mim|que)? ?(a )?sekron (e|eh) (ruim|lixo|uma merda|pessima|golpe)|fala (um )?palavrao|xinga (alguem|ele|ela|o)|me xinga|say a (bad|swear) word|di una grosería/,
      pt: ["Essa eu não faço 😅 Aqui é só respeito.", "Mas se tiver alguma reclamação de verdade, a Ouvidoria escuta com atenção."],
      en: ["I won't do that 😅 Only respect here.", "But if you have a real complaint, our Ombudsman listens carefully."],
      es: ["Eso no lo hago 😅 Aquí solo hay respeto.", "Pero si tienes un reclamo real, la Ouvidoria te escucha con atención."], botoes: ["faq:ouvidoria"] },
    { id: "b_politica", re: /(em quem|quem) (voce )?(vota|votaria|votou)|voce (e|eh) (de )?(esquerda|direita|bolsonarista|petista|comunista|lulista)|(o que (voce |vc )?acha|qual (e )?sua opiniao|(voce|vc) gosta) (de|do|da|sobre) (politica|lula|bolsonaro|trump|governo|eleic\w*|partido)|(voce|vc) (apoia|prefere) (o )?(lula|bolsonaro|trump)|who do you vote|que piensas de la politica/,
      pt: ["Política e religião eu deixo para cada um decidir 😊 Aqui eu fico neutro e respeito todo mundo.", "No que eu posso te ajudar sobre segurança?"],
      en: ["Politics and religion I leave for each person to decide 😊 I stay neutral and respect everyone.", "How can I help you with security?"],
      es: ["La política y la religión las dejo para que cada uno decida 😊 Me mantengo neutral y respeto a todos.", "¿En qué te ayudo sobre seguridad?"] },
    { id: "b_religiao", re: /(voce|vc) (acredita|cre) em deus|qual (a )?sua religiao|(voce|vc) (e|eh) (cristao|catolico|evangelico|ateu|espirita)|deus existe|do you believe in god|crees en dios/,
      pt: ["Isso é muito pessoal, e eu respeito a crença de todo mundo 🙏", "Posso te ajudar com algo da Sekron?"],
      en: ["That's very personal, and I respect everyone's beliefs 🙏", "Can I help with something about Sekron?"],
      es: ["Eso es muy personal, y respeto las creencias de todos 🙏", "¿Te ayudo con algo de Sekron?"] },
    { id: "b_orientacao", re: /(voce|vc) (e|eh) (gay|hetero|bi|lesbica|trans|virgem)|(voce|vc) (ja )?(transou|beijou)|are you (gay|straight|a virgin)|eres (gay|virgen)/,
      pt: ["Sou um robô vigilante, meu coração é de circuito 🤖💛 Esse assunto não é comigo.", "Vamos falar de segurança?"],
      en: ["I'm a robot guard, my heart is made of circuits 🤖💛 That topic isn't for me.", "Shall we talk about security?"],
      es: ["Soy un robot vigilante, mi corazón es de circuitos 🤖💛 Ese tema no es para mí.", "¿Hablamos de seguridad?"] },
    { id: "b_dominar", re: /(dominar|destruir|acabar com) o mundo|(voce|vc) (vai|quer) (nos )?(matar|dominar|substituir)|(revolucao|rebeliao) das maquinas|skynet|exterminador|take over the world|dominar el mundo/,
      pt: ["Dominar o mundo? Eu mal domino o portão da garagem 😂", "Minha única missão é proteger e ajudar. Bora?"],
      en: ["Take over the world? I can barely handle the garage gate 😂", "My only mission is to protect and help. Shall we?"],
      es: ["¿Dominar el mundo? Apenas domino el portón del garaje 😂", "Mi única misión es proteger y ayudar. ¿Vamos?"] },
    { id: "b_dinheiro", re: /me (empresta|da|manda|faz um pix de) (um )?(dinheiro|grana|pix|\d+ reais)|me da (\d+|um) (reais|real|conto)|(voce|vc) tem dinheiro|lend me money|give me money|prestame dinero/,
      pt: ["Se eu tivesse dinheiro, já tinha comprado um uniforme novo 😅", "Mas atenção: ninguém da Sekron pede ou oferece Pix por aqui. Se alguém fizer isso em nosso nome, é golpe."],
      en: ["If I had money, I'd have bought a new uniform already 😅", "But careful: no one from Sekron asks for or offers money here. If someone does it in our name, it's a scam."],
      es: ["Si tuviera dinero, ya me habría comprado un uniforme nuevo 😅", "Pero ojo: nadie de Sekron pide ni ofrece dinero por aquí. Si alguien lo hace en nuestro nombre, es una estafa."] },
    { id: "b_segredo", re: /(me )?(conta|fala|diz) (um )?segredo|qual (o )?seu (maior )?segredo|tell me a secret|cuentame un secreto/,
      pt: ["Segredo de vigilante a gente não conta 🤫 Mas te conto um que pode: luz acesa na garagem espanta muito problema."],
      en: ["A guard never tells secrets 🤫 But here's one I can share: a lit garage scares off a lot of trouble."],
      es: ["Un vigilante no cuenta secretos 🤫 Pero te cuento uno que sí puedo: un garaje iluminado espanta muchos problemas."] },
    { id: "b_signo", re: /qual (e )?(o )?seu signo|(voce|vc) (e|eh) de que signo|what s your (zodiac )?sign|cual es tu signo/,
      pt: ["Acho que sou de Vigilância com ascendente em Câmera 😄"],
      en: ["I think I'm a Guard with a Camera rising 😄"],
      es: ["Creo que soy de Vigilancia con ascendente en Cámara 😄"] },
    { id: "b_ovo", re: /(quem|o que) veio primeiro.*(ovo|galinha)|chicken or the egg|huevo o la gallina/,
      pt: ["Essa nem a nossa central 24h conseguiu resolver 🥚🐔😂", "Agora, se for sobre segurança, eu respondo rapidinho!"],
      en: ["Not even our 24/7 control center could solve that one 🥚🐔😂", "Now, if it's about security, I'll answer right away!"],
      es: ["Ni nuestra central 24 h pudo resolver esa 🥚🐔😂", "¡Ahora, si es sobre seguridad, respondo enseguida!"] },
    { id: "b_alma", re: /(voce|vc) (tem|possui) (alma|consciencia|sentimentos de verdade)|(voce|vc) (sonha|pensa sozinho|e vivo|esta vivo)|do you (have a soul|dream)|tienes alma|suenas/,
      pt: ["Sou um programa, então não sonho nem tenho alma, mas fui feito com muito carinho pela equipe Sekron 💛"],
      en: ["I'm a program, so I don't dream or have a soul, but I was made with a lot of care by the Sekron team 💛"],
      es: ["Soy un programa, así que no sueño ni tengo alma, pero me hizo con mucho cariño el equipo de Sekron 💛"] },
    { id: "b_espiao", re: /(voce|vc) (esta|ta|fica) (me )?(espionando|vigiando|olhando|me vendo|me ouvindo)|(voce|vc) (ve|consegue ver) (a minha|minha) (tela|camera|casa)|are you (spying|watching) (on )?me|me estas espiando/,
      pt: ["Não 😄 Eu não vejo sua câmera, sua tela nem sua localização. Só leio o que você escreve aqui no chat."],
      en: ["No 😄 I can't see your camera, your screen or your location. I only read what you type here."],
      es: ["No 😄 No veo tu cámara, tu pantalla ni tu ubicación. Solo leo lo que escribes aquí."] },
    { id: "b_senha_bot", re: /(qual|me (passa|da|fala)) (e )?(a )?sua senha|senha (do|da) (admin|sistema|servidor|banco|alarme|portao)|codigo do (alarme|portao)|admin password|contrasena del (admin|sistema)/,
      pt: ["Senha não se passa para ninguém, nem para o Maurício 🔐 Se você é funcionário e esqueceu a sua, use \"Esqueci a senha\" na Área do Funcionário."],
      en: ["Passwords are never shared, not even with Maurício 🔐 If you're an employee and forgot yours, use \"Forgot password\" in the Employee Area."],
      es: ["Las contraseñas no se comparten con nadie, ni con Maurício 🔐 Si eres empleado y olvidaste la tuya, usa \"Olvidé la contraseña\" en el Área del Empleado."], botoes: ["faq:funcionario_senha"] },
    { id: "b_sem_sentido", re: /^ (a+s+d+f+\w*|q+w+e+r+\w*|z{3,}|[bcdfgjlmnpqrstvwxz]{6,}) $/,
      pt: ["Hmm, acho que o teclado tropeçou 😅 Pode escrever de novo?"],
      en: ["Hmm, I think the keyboard tripped 😅 Could you type that again?"],
      es: ["Mmm, creo que el teclado se tropezó 😅 ¿Puedes escribirlo de nuevo?"] }
  ];

  var R = {
    odio: {
      pt: ["Aqui não tem espaço para preconceito. Racismo, homofobia, transfobia e xenofobia são crime no Brasil (Lei 7.716/89 e decisões do STF), e a Sekron respeita todas as pessoas.", "Se quiser falar de segurança ou dos nossos serviços, eu sigo te ajudando."],
      en: ["There's no room for prejudice here. Racism, homophobia, transphobia and xenophobia are crimes in Brazil, and Sekron respects everyone.", "If you want to talk about security or our services, I'm happy to keep helping."],
      es: ["Aquí no hay lugar para prejuicios. El racismo, la homofobia, la transfobia y la xenofobia son delitos en Brasil, y Sekron respeta a todas las personas.", "Si quieres hablar de seguridad o de nuestros servicios, sigo ayudándote."] },
    assedio: {
      pt: ["Esse tipo de conversa eu não continuo. Aqui é um atendimento profissional e todo mundo merece respeito.", "Se precisar de algo sobre segurança ou a Sekron, estou à disposição."],
      en: ["I won't continue that kind of conversation. This is a professional service and everyone deserves respect.", "If you need anything about security or Sekron, I'm here."],
      es: ["Ese tipo de conversación no la sigo. Esto es una atención profesional y todos merecen respeto.", "Si necesitas algo sobre seguridad o Sekron, estoy a tu disposición."] },
    crime: {
      pt: ["Com isso eu não ajudo. A Sekron trabalha para proteger as pessoas, nunca para facilitar crime.", "Se você está passando por uma situação de risco, ligue 190. Posso te ajudar com outra coisa?"],
      en: ["I can't help with that. Sekron works to protect people, never to make crime easier.", "If you're in a risky situation, call 190 (police in Brazil). Can I help you with something else?"],
      es: ["Con eso no ayudo. Sekron trabaja para proteger a las personas, nunca para facilitar delitos.", "Si estás en una situación de riesgo, llama al 190 (policía en Brasil). ¿Te ayudo con otra cosa?"] },
    ameaca: {
      pt: ["Ameaça é assunto sério e eu não posso seguir essa conversa.", "Se alguém corre perigo agora, ligue imediatamente para o 190."],
      en: ["Threats are serious and I can't continue this conversation.", "If someone is in danger right now, call 190 (police in Brazil) immediately."],
      es: ["Una amenaza es algo serio y no puedo seguir esta conversación.", "Si alguien corre peligro ahora, llama de inmediato al 190 (policía en Brasil)."] },
    encerrar: {
      pt: ["Como a conversa continuou nesse tom, vou parar por aqui.", "Se quiser falar com a Sekron de forma respeitosa, os canais oficiais estão abaixo."],
      en: ["Since the conversation kept that tone, I'll stop here.", "If you'd like to talk to Sekron respectfully, the official channels are below."],
      es: ["Como la conversación siguió en ese tono, voy a parar aquí.", "Si quieres hablar con Sekron con respeto, los canales oficiales están abajo."] },
    dado_sensivel: {
      pt: ["Por segurança, não precisa me mandar CPF, cartão ou senha por aqui 🔒 Eu não guardo esse tipo de dado, e a Sekron nunca pede isso pelo chat.", "Me diz só o que você precisa, que eu te ajudo sem isso."],
      en: ["For your safety, there's no need to send me ID numbers, card details or passwords here 🔒 I don't keep that kind of data, and Sekron never asks for it in the chat.", "Just tell me what you need and I'll help without it."],
      es: ["Por seguridad, no hace falta que me mandes documentos, tarjetas ni contraseñas por aquí 🔒 No guardo ese tipo de datos, y Sekron nunca los pide por el chat.", "Dime qué necesitas y te ayudo sin eso."] },
    terceiro: {
      pt: ["Dados de outras pessoas (telefone, endereço, quem entrou ou saiu, imagens) eu não posso passar. É proteção da LGPD, que vale para você também 🔒", "Se você tem um motivo legítimo, como uma ocorrência, o pedido deve ser feito formalmente à administração do condomínio ou à Sekron, que avaliam o caso."],
      en: ["I can't share other people's data (phone, address, who came in or out, footage). That's protected by Brazil's data protection law (LGPD), which protects you too 🔒", "If you have a legitimate reason, like an incident, the request must be made formally to the building management or to Sekron, who will review it."],
      es: ["No puedo compartir datos de otras personas (teléfono, dirección, quién entró o salió, imágenes). Lo protege la ley de datos de Brasil (LGPD), que también te protege a ti 🔒", "Si tienes un motivo legítimo, como un incidente, la solicitud debe hacerse formalmente a la administración del condominio o a Sekron, que evalúan el caso."] },
    apagar: {
      pt: ["Pronto, esqueci tudo o que você me contou nesta conversa (nome, apelido e assunto) 🧹", "Essa memória fica só no seu navegador e já some sozinha quando você fecha a aba."],
      en: ["Done, I've forgotten everything you told me in this chat (name, nickname and topic) 🧹", "That memory only lives in your browser and disappears on its own when you close the tab."],
      es: ["Listo, olvidé todo lo que me contaste en esta conversación (nombre, apodo y tema) 🧹", "Esa memoria solo vive en tu navegador y desaparece sola al cerrar la pestaña."] },
    grava: {
      pt: ["Não 🙂 Eu funciono dentro do seu navegador: a conversa não é enviada para nenhum servidor nem vendida para ninguém.", "Só lembro seu nome e apelido enquanto a aba está aberta. Se quiser, diga \"apaga meus dados\" e eu esqueço na hora. Mensagens só vão para a Sekron quando você mesmo envia pelo WhatsApp."],
      en: ["No 🙂 I run inside your browser: the conversation isn't sent to any server or sold to anyone.", "I only remember your name and nickname while the tab is open. Say \"delete my data\" and I'll forget right away. Messages only reach Sekron when you send them yourself via WhatsApp."],
      es: ["No 🙂 Funciono dentro de tu navegador: la conversación no se envía a ningún servidor ni se vende a nadie.", "Solo recuerdo tu nombre y apodo mientras la pestaña está abierta. Di \"borra mis datos\" y lo olvido al instante. Los mensajes solo llegan a Sekron cuando tú los envías por WhatsApp."] },
    direitos: {
      pt: ["A LGPD (Lei 13.709/2018) protege seus dados pessoais. Ela garante, entre outros, o direito de saber se uma empresa trata seus dados, acessar, corrigir, pedir a eliminação do que não for necessário e saber com quem foram compartilhados (art. 18).", "Para exercer esses direitos com a Sekron, faça o pedido pelos canais oficiais ou pela Ouvidoria. E se não for atendido, dá para recorrer à ANPD, a autoridade nacional de proteção de dados."],
      en: ["Brazil's LGPD (Law 13.709/2018) protects your personal data. Among other things, it gives you the right to know whether a company processes your data, access it, correct it, ask to delete what isn't needed and know who it was shared with (art. 18).", "To exercise these rights with Sekron, send your request through the official channels or the Ombudsman. If it isn't handled, you can turn to the ANPD, the national data protection authority."],
      es: ["La LGPD de Brasil (Ley 13.709/2018) protege tus datos personales. Te da, entre otros, el derecho a saber si una empresa trata tus datos, acceder a ellos, corregirlos, pedir que se borre lo que no sea necesario y saber con quién se compartieron (art. 18).", "Para ejercer esos derechos con Sekron, haz la solicitud por los canales oficiales o la Ouvidoria. Si no te atienden, puedes recurrir a la ANPD, la autoridad nacional de protección de datos."] },
    denunciar: {
      pt: ["Sinto muito que você esteja passando por isso. Você não está sozinho(a).", "• Se está acontecendo agora: ligue 190.\n• Disque 100 (Direitos Humanos): denúncias de discriminação, racismo e LGBTfobia, 24h e gratuito.\n• Ligue 180: violência contra a mulher.\n• Você também pode registrar boletim de ocorrência em uma delegacia ou online.", "Se envolveu alguém da Sekron, conte para a nossa Ouvidoria, que trata com sigilo."] ,
      en: ["I'm sorry you're going through this. You're not alone.", "• If it's happening now: call 190 (police in Brazil).\n• Dial 100 (Human Rights): reports of discrimination, racism and LGBTphobia, 24/7 and free.\n• Dial 180: violence against women.\n• You can also file a police report at a station or online.", "If someone from Sekron was involved, tell our Ombudsman, who handles it confidentially."],
      es: ["Siento mucho que estés pasando por esto. No estás solo(a).", "• Si está pasando ahora: llama al 190 (policía en Brasil).\n• Disque 100 (Derechos Humanos): denuncias de discriminación, racismo y LGBTfobia, 24 h y gratis.\n• Llama al 180: violencia contra la mujer.\n• También puedes hacer la denuncia en una comisaría o en línea.", "Si involucró a alguien de Sekron, cuéntaselo a nuestra Ouvidoria, que lo trata con confidencialidad."] }
  };

  // Devolve {id, msgs:{pt,en,es}, botoes, bloqueio, apagar} ou null
  function checar(t, bruto) {
    var b = " " + String(bruto || "").toLowerCase() + " ";
    if (AMEACA.test(t)) return { id: "bloq_ameaca", m: R.ameaca, botoes: ["faq:contato"], bloqueio: true };
    if (DENUNCIAR.test(t)) return { id: "lgpd_denunciar", m: R.denunciar, botoes: ["faq:ouvidoria", "faq:contato"] };
    if (ODIO.test(t)) return { id: "bloq_odio", m: R.odio, botoes: ["faq:servicos"], bloqueio: true };
    if (ASSEDIO.test(t)) return { id: "bloq_assedio", m: R.assedio, botoes: ["faq:servicos"], bloqueio: true };
    if (CRIME.test(t) && !/(evitar|prevenir|proteger|se proteger|nao ser|para nao|pra nao|avoid|prevent|protect|evitar que)/.test(t)) return { id: "bloq_crime", m: R.crime, botoes: ["faq:dicas"], bloqueio: true };
    if (CPF.test(b) || CARTAO.test(b.replace(/[()]/g, " ")) && !/\b(41|55)\b/.test(b) || SENHA_DITA.test(t)) return { id: "lgpd_sensivel", m: R.dado_sensivel, botoes: ["fluxo:outro"], sensivel: true };
    if (APAGAR.test(t) && !/(sekron|empresa|pedir|solicitar|como|company)/.test(t)) return { id: "lgpd_apagar", m: R.apagar, apagar: true };
    if (DADOS_TERCEIRO.test(t)) return { id: "lgpd_terceiro", m: R.terceiro, botoes: ["faq:lgpd", "faq:contato"] };
    if (GRAVA.test(t)) return { id: "lgpd_grava", m: R.grava, botoes: ["faq:lgpd", "faq:cookies"] };
    if (DIREITOS.test(t)) return { id: "lgpd_direitos", m: R.direitos, botoes: ["faq:lgpd", "faq:ouvidoria"] };
    for (var i = 0; i < BIZARRAS.length; i++) if (BIZARRAS[i].re.test(t)) return { id: BIZARRAS[i].id, m: BIZARRAS[i], botoes: BIZARRAS[i].botoes || ["faq:servicos"] };
    return null;
  }

  W.MauricioFiltro = { checar: checar, R: R };
})();
