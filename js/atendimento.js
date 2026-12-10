/* Assistente de atendimento Sekron.
   Responde sozinho com base no contexto abaixo (palavras-chave, sem IA e sem servidor)
   e faz a triagem antes de mandar para o WhatsApp com a mensagem pronta.
   Para ajustar: edite WHATSAPP, CONTEXTO (respostas) e FLUXOS (perguntas da triagem). */
(function () {
  "use strict";
  var WHATSAPP = "5541998750995"; // DDI + DDD + número, só dígitos
  var WHATSAPP_VAGAS = "5541986166693"; // WhatsApp de vagas e currículos

  var SERVICOS = ["Portaria remota", "Identificação facial", "Monitoramento 24h", "Software condominial",
    "Vigilância armada", "Portaria 24 horas", "Vigia e ronda", "Limpeza e conservação", "Outro / não sei"];

  /* ---------- CONTEXTO: o que o bot sabe responder ----------
     chaves: palavras ou trechos que ativam a resposta (sem acento, minúsculas)
     resposta: texto (pode ser lista de frases, uma por balão)
     botoes: próximos passos sugeridos (fluxo:xxx abre a triagem, faq:xxx abre outra resposta) */
  var CONTEXTO = [
    /* ===== Conversa ===== */
    { id: "saudacao", conversa: true, chaves: ["oi", "ola", "bom dia", "boa tarde", "boa noite", "e ai", "opa", "eae", "salve", "hello", "hey"],
      resposta: ["Olá! Tudo bem? 😊", "Sou o Maurício, assistente virtual do Grupo Sekron. Posso tirar dúvidas sobre segurança, portaria, monitoramento, limpeza, vagas ou te passar para a equipe. Em que posso ajudar?"],
      botoes: ["fluxo:orcamento", "faq:servicos", "fluxo:cliente", "fluxo:vagas"] },
    { id: "tudo_bem", conversa: true, chaves: ["tudo bem", "tudo bom", "como vai", "como voce esta", "beleza", "suave", "td bem", "blz"],
      resposta: "Tudo ótimo por aqui, obrigado por perguntar! E com você? Me conta como posso ajudar.",
      botoes: ["faq:servicos", "fluxo:orcamento"] },
    { id: "quem_e_voce", conversa: true, chaves: ["mauricio", "boneco", "personagem", "mascote", "esse guarda", "esse seguranca do canto", "quem e voce", "voce e um robo", "voce e robo", "e um bot", "e humano", "e uma pessoa", "seu nome", "como voce se chama", "voce e real", "inteligencia artificial voce"],
      resposta: "Sou o Maurício, assistente virtual do Grupo Sekron. Sou um robô que responde as dúvidas mais comuns na hora. Quando precisar de uma pessoa, eu te encaminho para a equipe pelo WhatsApp, com a mensagem pronta.",
      botoes: ["fluxo:outro", "faq:servicos"] },
    { id: "obrigado", conversa: true, chaves: ["obrigado", "obrigada", "valeu", "agradeco", "brigado", "vlw", "obg", "grato", "grata"],
      resposta: "Imagina! Precisando, é só chamar. 😊",
      botoes: ["fluxo:orcamento", "fluxo:outro"] },
    { id: "tchau", conversa: true, chaves: ["tchau", "ate mais", "ate logo", "falou", "flw", "adeus", "boa noite pra voce", "ate amanha"],
      resposta: "Até mais! Se precisar, a Sekron está aqui 24 horas. 👋" },
    { id: "elogio", conversa: true, chaves: ["legal", "massa", "top", "perfeito", "otimo", "excelente", "muito bom", "gostei", "parabens"],
      resposta: "Que bom! 😄 Posso ajudar em mais alguma coisa?",
      botoes: ["faq:servicos", "fluxo:orcamento"] },
    { id: "risada", conversa: true, chaves: ["kkk", "kkkk", "haha", "hahaha", "rsrs", "kk", "hehe"],
      resposta: "😄 Posso ajudar em algo sobre segurança ou serviços da Sekron?",
      botoes: ["faq:servicos", "fluxo:orcamento"] },
    { id: "ofensa", conversa: true, chaves: ["burro", "idiota", "lixo", "inutil", "otario", "porcaria", "merda", "droga de", "nao serve"],
      resposta: "Poxa, sinto muito se não ajudei como devia. Quer falar direto com alguém da equipe? Eles resolvem rapidinho.",
      botoes: ["fluxo:outro", "faq:contato"] },
    { id: "piada", conversa: true, chaves: ["piada", "me conta uma", "conta algo", "me faz rir"],
      resposta: "Lá vai: por que o porteiro levou um lápis para o trabalho? Para desenhar a linha de segurança! 😅 Agora, posso ajudar com algo da Sekron?",
      botoes: ["faq:servicos"] },
    { id: "teste", conversa: true, chaves: ["teste", "testando", "123", "alo", "alguem ai", "tem alguem"],
      resposta: "Estou aqui! 👋 Pode mandar sua dúvida.",
      botoes: ["faq:servicos", "fluxo:orcamento"] },

    /* ===== Sobre a Sekron ===== */
    { id: "sobre", chaves: ["sekron", "quem sao", "quem somos", "postos", "quantos clientes", "quantos funcionarios", "colaboradores", "tradicao", "tecnologia", "quem e a sekron", "sobre a empresa", "historia", "quanto tempo a sekron", "sekron existe", "existe ha", "quantos anos", "tempo de mercado", "fundada", "fundacao", "familia", "experiencia", "conhecer voces"],
      resposta: ["O Grupo Sekron é uma empresa familiar de Curitiba com 23 anos de mercado em segurança patrimonial e terceirização de portaria, vigias, limpeza e conservação.",
        "Já são mais de 240 postos atendidos. Unimos a tradição de família à gestão da nova geração, com tecnologia, análise de dados e inteligência artificial na central 24h."],
      botoes: ["faq:servicos", "faq:diferenciais", "link:quem"] },
    { id: "diferenciais", chaves: ["diferencial", "diferenciais", "por que a sekron", "porque a sekron", "por que contratar", "porque contratar", "vantagem", "melhor que", "concorrente", "confiavel", "confianca", "e boa", "sao bons", "qualidade"],
      resposta: ["Nossos diferenciais: equipes próprias, com recrutamento criterioso e treinamento contínuo; supervisão constante; e uma central 24h que une operadores e inteligência artificial para confirmar ocorrências em segundos.",
        "Também somos uma empresa de família, com atendimento próximo e soluções sob medida para cada cliente."],
      botoes: ["faq:legalidade", "fluxo:orcamento"] },
    { id: "legalidade", chaves: ["policia federal", "autorizada", "autorizacao", "legalizada", "regularizada", "certificada", "certificado", "alvara", "registro", "licenca", "cnpj", "empresa seria"],
      resposta: "Sim, a Sekron Vigilância e Segurança Privada é uma empresa regularizada e trabalha seguindo as normas da Polícia Federal para segurança privada. Nossos vigilantes são formados e certificados, com reciclagem em dia.",
      botoes: ["faq:diferenciais", "fluxo:orcamento"] },
    { id: "valores", chaves: ["missao", "visao", "valores", "proposito", "dna", "dna da sekron", "d n a", "identidade", "o que guia", "principios", "etica"],
      resposta: "Nossa missão é atender com excelência em serviços terceirizados. A visão é oferecer soluções em segurança que superem as expectativas dos clientes. E os valores incluem ética, comprometimento, bem-estar de clientes e colaboradores, respeito e inovação.",
      botoes: ["faq:servicos"] },
    { id: "clientes", chaves: ["clientes", "quem atendem", "para quem", "atendem condominio", "atendem empresa", "atendem residencia", "atendem casa", "comercio", "loja", "industria", "galpao", "obra", "escola", "hospital", "clinica", "igreja", "shopping"],
      resposta: "Atendemos condomínios residenciais e comerciais, empresas, lojas, indústrias, obras, eventos e residências. Cada proposta é montada de acordo com o tipo de local e a necessidade.",
      botoes: ["fluxo:orcamento", "faq:servicos"] },
    { id: "depoimentos", chaves: ["avaliacao", "avaliacoes", "depoimento", "opiniao", "recomendam", "reclame aqui", "referencia", "referencias", "google"],
      resposta: "Nossos clientes avaliam bem o atendimento, a organização e a qualidade dos profissionais. Você pode ver alguns depoimentos na página inicial do site. Se quiser referências de clientes, a equipe comercial pode passar.",
      botoes: ["fluxo:orcamento"] },

    /* ===== Serviços ===== */
    { id: "servicos", chaves: ["servico", "servicos", "o que voces fazem", "o que fazem", "trabalham com", "oferecem", "solucoes", "o que vendem", "quais sao"],
      resposta: "Temos 8 serviços, todos integrados à nossa central 24h: portaria remota, identificação facial, monitoramento 24h, software condominial, vigilância armada, portaria 24 horas, vigia e ronda, e limpeza e conservação. Sobre qual quer saber mais?",
      botoes: ["faq:portaria_remota", "faq:facial", "faq:monitoramento", "faq:armada", "faq:portaria24", "faq:ronda", "faq:software", "faq:limpeza"] },
    { id: "portaria_remota", chaves: ["portaria remota", "porteiro remoto", "portaria virtual", "portaria a distancia", "central de portaria", "portaria terceirizada remota", "sem porteiro"],
      resposta: ["Na portaria remota, a nossa central 24h controla a entrada e saída de visitantes, prestadores e entregas, com áudio, vídeo e liberação segura à distância.",
        "Uma equipe acompanha as imagens em tempo real e toda movimentação fica registrada em histórico. É uma forma de ter controle total de acesso, geralmente com custo menor que a portaria presencial."],
      botoes: ["faq:remota_vs_presencial", "fluxo:orcamento"] },
    { id: "remota_vs_presencial", chaves: ["remota ou presencial", "presencial ou remota", "diferenca entre portaria", "qual portaria", "qual e melhor", "vale a pena portaria remota", "portaria remota e segura", "remota e segura", "portaria remota funciona"],
      resposta: ["A portaria presencial tem um porteiro no local o tempo todo: ideal para prédios com muito movimento, recebimento de encomendas e quem prefere atendimento pessoal.",
        "A remota é operada pela central, costuma sair mais em conta e evita falhas humanas comuns, com tudo gravado. Muitos condomínios usam um modelo híbrido. A equipe ajuda a escolher o melhor para o seu caso."],
      botoes: ["fluxo:orcamento"] },
    { id: "facial", chaves: ["facial", "reconhecimento", "biometria", "biometrico", "rosto", "sem chave", "controle de acesso", "tag", "cartao de acesso", "senha eletronica", "fechadura"],
      resposta: "Com a identificação facial, moradores, visitantes e prestadores entram por reconhecimento do rosto, biometria ou senha, sem chave, tag ou cartão. Tudo é registrado em tempo real, o que diminui o risco de cópias e acessos não autorizados. Funciona em condomínios residenciais e comerciais.",
      botoes: ["faq:lgpd", "fluxo:orcamento"] },
    { id: "lgpd", chaves: ["lgpd", "privacidade", "meus dados", "dados pessoais", "imagem", "gravacao", "quem ve as cameras", "proteção de dados"],
      resposta: "Os dados e imagens são usados só para segurança e controle de acesso, com acesso restrito à equipe autorizada, seguindo a LGPD. Detalhes de política e contrato a equipe passa na proposta.",
      botoes: ["fluxo:outro"] },
    { id: "monitoramento", chaves: ["monitoramento", "monitorar", "camera", "cameras", "cftv", "alarme", "alarmes", "sensor", "sensores", "central 24", "ronda virtual", "disparo"],
      resposta: ["No monitoramento 24h, uma equipe especializada acompanha câmeras e alarmes dia e noite, inclusive com rondas virtuais pelo CFTV.",
        "Se um alarme dispara ou algo suspeito aparece, a central confirma o evento em segundos, aciona o protocolo de segurança e envia apoio imediato, com registro completo para você."],
      botoes: ["faq:como_funciona", "fluxo:orcamento"] },
    { id: "como_funciona", chaves: ["como funciona", "funciona como", "inteligencia artificial", "alarme falso", "tempo de resposta", "o que acontece se", "quando dispara"],
      resposta: "Cada posto, câmera e acesso fica ligado à nossa central. Funciona em 3 passos: detectar (câmeras, sensores e facial percebem algo fora do padrão), analisar (a central confirma em segundos, evitando alarme falso) e agir (equipe tática e autoridades acionadas na hora).",
      botoes: ["fluxo:orcamento"] },
    { id: "armada", chaves: ["armada", "armado", "armados", "vigilante", "vigilantes", "seguranca armada", "escolta", "arma", "seguranca pessoal", "guarda"],
      resposta: "Na vigilância armada, nossos vigilantes são selecionados com rigor, formados e certificados conforme as normas da Polícia Federal. Trabalham uniformizados, com equipamentos de comunicação e táticos, fazendo patrulhamento e resposta planejada a incidentes.",
      botoes: ["faq:vigia_vs_vigilante", "fluxo:orcamento"] },
    { id: "vigia_vs_vigilante", chaves: ["vigia ou vigilante", "vigilante ou vigia", "diferenca entre vigia", "diferenca de vigia", "vigia e vigilante"],
      resposta: "O vigilante tem curso de formação, registro na Polícia Federal e pode atuar armado, para locais de risco maior. O vigia faz a prevenção e as rondas sem arma, sendo uma opção mais econômica para observar e controlar movimentações. A equipe indica o mais adequado para o seu local.",
      botoes: ["fluxo:orcamento"] },
    { id: "portaria24", chaves: ["porteiro", "porteiros", "portaria 24", "portaria presencial", "recepcao", "recepcionista", "controlador de acesso", "portaria fisica", "zelador e porteiro"],
      resposta: "Na portaria 24 horas, porteiros capacitados e uniformizados ficam no local, controlando a entrada de pessoas e veículos, conferindo visitantes e prestadores, registrando ocorrências e seguindo as regras definidas por você.",
      botoes: ["faq:remota_vs_presencial", "fluxo:orcamento"] },
    { id: "ronda", chaves: ["ronda", "rondas", "vigia", "vigias", "patrulha", "vigia noturno", "guarda noturno"],
      resposta: "Nossos vigias fazem rondas periódicas pelo perímetro, inspecionando pontos vulneráveis e acessos. Cada movimentação é registrada e comunicada à supervisão, e eles são treinados para agir em emergências.",
      botoes: ["faq:vigia_vs_vigilante", "fluxo:orcamento"] },
    { id: "software", chaves: ["software", "sistema", "gestao do condominio", "reserva", "reservas", "salao de festas", "churrasqueira", "mudanca", "encomenda", "encomendas", "comunicado", "enquete"],
      resposta: ["O app Sekron Condomínios é integrado à portaria e facilita o dia a dia: reserva de áreas comuns (salão de festas, churrasqueira, quadra), agendamento de mudanças, autorização de visitantes, controle de encomendas, comunicados e enquetes.",
        "Se você já é cliente, o acesso é pelo app.gruposekron.com."],
      botoes: ["fluxo:orcamento", "fluxo:cliente"] },
    { id: "limpeza", chaves: ["limpeza", "conservacao", "faxina", "faxineira", "zeladoria", "zelador", "servicos gerais", "higienizacao", "jardinagem", "auxiliar de limpeza"],
      resposta: "Nossa equipe de limpeza e conservação cuida de corredores, halls, elevadores, áreas de lazer, garagens e demais áreas comuns, preservando o patrimônio e mantendo tudo organizado e agradável.",
      botoes: ["fluxo:orcamento"] },
    { id: "eventos", chaves: ["seguranca para evento", "seguranca de evento", "seguranca no evento", "festa", "casamento", "formatura", "feira", "show", "evento particular", "evento corporativo", "seguranca para festa", "contratar para evento"],
      resposta: "Atendemos eventos com equipe de segurança e controle de acesso. Me conta o tipo de evento, a data e o local no pedido de orçamento que a equipe monta a proposta.",
      botoes: ["fluxo:orcamento"] },

    /* ===== Contratação ===== */
    { id: "preco", peso: 8, chaves: ["preco", "precos", "valor", "valores", "quanto custa", "quanto fica", "quanto sai", "quanto e", "custo", "mensalidade", "tabela", "orcamento", "cotacao", "proposta", "contratar", "barato", "caro", "quanto cobram"],
      resposta: "O valor depende do serviço, do tamanho do local e da escala (horários e número de postos). Por isso a equipe monta uma proposta sob medida, sem compromisso. Quer que eu já encaminhe seu pedido de orçamento?",
      botoes: ["fluxo:orcamento", "faq:servicos"] },
    { id: "visita", chaves: ["visita tecnica", "visita", "avaliacao do local", "vistoria", "ir ate", "conhecer o local", "analise de risco"],
      resposta: "Sim, a equipe pode fazer uma visita para entender o local e montar a proposta certa. É só pedir o orçamento que eles combinam o melhor horário.",
      botoes: ["fluxo:orcamento"] },
    { id: "prazo", chaves: ["prazo", "quanto tempo", "quando comeca", "comecar", "implantacao", "instalar", "instalacao", "urgente", "rapido", "imediato"],
      resposta: "O prazo de início depende do serviço e do local. Postos com equipe costumam ser montados rápido, e instalações como facial e portaria remota dependem de uma avaliação técnica. Se for urgente, avise no pedido que a equipe prioriza.",
      botoes: ["fluxo:orcamento"] },
    { id: "trocar_empresa", chaves: ["trocar de empresa", "mudar de empresa", "ja tenho empresa", "empresa atual", "insatisfeito", "contrato atual", "migrar"],
      resposta: "Fazemos a transição com cuidado para o condomínio ou empresa não ficar descoberto. A equipe avalia o contrato atual, os postos e combina a data de início. Quer pedir uma proposta?",
      botoes: ["fluxo:orcamento"] },
    { id: "contrato", chaves: ["contrato", "multa", "fidelidade", "rescisao", "cancelar", "cancelamento", "aviso previo", "reajuste", "forma de pagamento", "pagar"],
      resposta: "Prazo de contrato, reajuste, forma de pagamento e condições de cancelamento ficam definidos na proposta, de acordo com o serviço. A equipe comercial explica tudo antes de você fechar.",
      botoes: ["fluxo:orcamento", "fluxo:cliente"] },
    { id: "sindico", chaves: ["sindico", "sindica", "assembleia", "administradora", "conselho", "aprovar"],
      resposta: "Trabalhamos muito com síndicos e administradoras. Podemos enviar uma proposta detalhada para apresentar em assembleia e tirar as dúvidas do conselho.",
      botoes: ["fluxo:orcamento"] },
    { id: "area", chaves: ["atendem", "atende", "regiao", "cidade", "cidades", "sao jose", "pinhais", "colombo", "araucaria", "fazenda rio grande", "campo largo", "almirante tamandare", "piraquara", "quatro barras", "campina grande do sul", "litoral", "outra cidade", "outro estado", "parana", "santa catarina", "sao paulo"],
      resposta: "Atendemos Curitiba e região metropolitana, e avaliamos outras localidades. Me passa a cidade e o bairro no pedido de orçamento que a equipe confirma o atendimento.",
      botoes: ["fluxo:orcamento"] },

    /* ===== Contato e empresa ===== */
    { id: "endereco", chaves: ["endereco", "onde fica", "onde voces ficam", "localizacao", "sede", "escritorio", "base", "bases", "visitar voces", "ir ai", "boqueirao", "hauer"],
      resposta: "Temos duas bases em Curitiba: Rua Vicente Costa, 55, no Alto Boqueirão, e Rua Oliveira Viana, 932, no Hauer.",
      botoes: ["faq:contato"] },
    { id: "contato", chaves: ["telefone", "contato", "ligar", "numero", "whatsapp", "zap", "email", "e mail", "falar com alguem", "atendente", "humano", "pessoa", "vendedor", "comercial"],
      resposta: "Você pode ligar no (41) 3344-1642 ou falar no WhatsApp (41) 99875-0995. A central funciona 24h, todos os dias. Se quiser, eu já monto sua mensagem para o WhatsApp.",
      botoes: ["fluxo:orcamento", "fluxo:cliente", "fluxo:outro"] },
    { id: "redes", chaves: ["instagram", "insta", "facebook", "linkedin", "redes sociais", "rede social"],
      resposta: "Estamos no Instagram como @gruposekronseg, e também no Facebook e no LinkedIn como Grupo Sekron.",
      botoes: ["faq:contato"] },
    { id: "horario", chaves: ["horario", "que horas", "aberto", "abre", "fecha", "funcionam", "fim de semana", "sabado", "domingo", "feriado", "24 horas", "natal", "ano novo"],
      resposta: "Nossa central funciona 24 horas, todos os dias, inclusive fins de semana e feriados. O atendimento comercial responde pelo WhatsApp o mais rápido possível.",
      botoes: ["faq:contato"] },
    { id: "ouvidoria", peso: 2, chaves: ["ouvidoria", "denuncia", "denunciar", "reclamacao anonima", "anonimo", "anonima", "sugestao", "sugestoes", "elogio para", "elogiar", "quero elogiar", "quero reclamar", "falar com a direcao", "diretoria", "sigilo"],
      resposta: ["Na página Ouvidoria você manda elogio, sugestão, reclamação ou denúncia direto para a direção do Grupo Sekron, com sigilo. Pode até enviar sem se identificar.",
        "Funciona em 3 passos: você registra, a direção analisa com cuidado e, se deixou contato, a equipe retorna com o andamento."],
      botoes: ["link:ouvidoria", "fluxo:outro"] },
    { id: "administrativo", chaves: ["imprensa", "jornalista", "parceria", "parcerias", "fornecedor", "fornecedores", "administrativo", "proposta comercial para a sekron", "vender para"],
      resposta: "Para assuntos administrativos, imprensa, parcerias ou fornecedores, me passa seu nome e o assunto que eu encaminho para a equipe certa.",
      botoes: ["fluxo:outro", "link:contato"] },

    /* ===== Vagas ===== */
    { id: "vagas", peso: 4, chaves: ["vaga", "vagas", "vaga de", "vagas de", "vaga para", "emprego", "empregos", "trabalhar", "trabalho", "curriculo", "trabalhe conosco", "contratando", "selecao", "processo seletivo", "entrevista", "oportunidade", "rh", "recursos humanos", "estao precisando", "quero trabalhar", "mandar curriculo", "enviar curriculo"],
      resposta: ["Que bom que quer fazer parte da Sekron! Contratamos para portaria, vigilância, vigia e ronda, monitoramento, limpeza e administrativo.",
        "Na página Trabalhe conosco você preenche seus dados e o WhatsApp do RH, (41) 98616-6693, abre com a mensagem pronta. Depois é só anexar o currículo em PDF. Se preferir, eu mesmo te encaminho por aqui."],
      botoes: ["fluxo:vagas", "link:vagas", "faq:vagas_req"] },
    { id: "vagas_req", chaves: ["requisito", "requisitos", "precisa ter", "experiencia para", "salario", "beneficio", "beneficios", "vale alimentacao", "escala", "12x36", "curso de vigilante", "reciclagem", "cnv"],
      resposta: "Os requisitos e benefícios mudam conforme a vaga. Para vigilante é preciso o curso de formação e a reciclagem em dia. As escalas mais comuns são 12x36, diurnas ou noturnas. O RH passa salário e benefícios de cada vaga.",
      botoes: ["fluxo:vagas"] },

    /* ===== Clientes ===== */
    { id: "cliente", chaves: ["sou cliente", "ja sou cliente", "boleto", "nota fiscal", "segunda via", "financeiro", "pagamento", "fatura", "cobranca", "supervisor", "reclamacao", "reclamar", "problema", "suporte", "nao esta funcionando", "nao funciona", "defeito", "quebrou", "atendimento ao cliente"],
      resposta: "Certo! Para clientes, eu encaminho direto para o setor certo. Me conta rapidinho do que precisa.",
      botoes: ["fluxo:cliente", "link:cliente"] },
    { id: "emergencia", peso: 6, chaves: ["emergencia", "socorro", "assalto", "roubo", "invasao", "invadiram", "arrombaram", "furto", "ladrao", "tiro", "agora urgente", "esta acontecendo", "chama a policia", "estao invadindo", "estao roubando"],
      resposta: ["Se for uma emergência acontecendo agora, ligue imediatamente para a Polícia Militar no 190.", "Se você é cliente Sekron, ligue também para a nossa central 24h no (41) 3344-1642."],
      botoes: ["faq:contato"] },


    /* ===== Páginas novas do site (dez/2026) ===== */
    { id: "area_cliente", peso: 4, chaves: ["area do cliente", "area de cliente", "app do cliente", "aplicativo", "app", "apps", "baixar o app", "baixar aplicativo", "app store", "play store", "google play", "iphone", "android", "qr code", "login do app", "senha do app", "acessar o app", "versao web"],
      resposta: ["Na Área do cliente você escolhe o seu app e a gente leva direto para a loja: Sekron Condomínios (moradores e síndicos), Sekron Portaria (portaria remota e acessos) e Sekron SAT (rastreamento de veículos).",
        "No computador aparece um QR code para abrir no celular. O Sekron Condomínios também tem versão web em app.gruposekron.com."],
      botoes: ["link:cliente", "faq:app_condominios", "fluxo:cliente"] },
    { id: "app_condominios", chaves: ["sekron condominios", "app do condominio", "app condominio", "app do morador", "app do sindico", "vida de sindico", "app gruposekron"],
      resposta: "O Sekron Condomínios é o app de moradores e síndicos: reservas de áreas comuns, mudanças, visitantes, encomendas, comunicados e enquetes. Tem para iPhone, Android e na web em app.gruposekron.com.",
      botoes: ["link:cliente", "faq:software"] },
    { id: "app_portaria", chaves: ["sekron portaria", "app da portaria", "app portaria", "liberar visitante pelo app", "abrir portao pelo app"],
      resposta: "O Sekron Portaria é o app da portaria remota e dos acessos do seu condomínio. Você baixa pela Área do cliente, para iPhone ou Android.",
      botoes: ["link:cliente", "faq:portaria_remota"] },
    { id: "app_sat", chaves: ["sekron sat", "sat", "rastreamento", "rastreador", "rastrear", "veiculo", "veiculos", "carro", "frota", "localizar carro"],
      resposta: "O Sekron SAT é o app de rastreamento de veículos. Ele está na Área do cliente, para iPhone e Android.",
      botoes: ["link:cliente", "fluxo:orcamento"] },
    { id: "funcionario", peso: 4, chaves: ["area do funcionario", "area de funcionario", "sou funcionario", "sou colaborador", "funcionario", "funcionarios", "colaborador sekron", "tutorial", "tutoriais", "treinamento online", "trilha", "videos de treinamento", "portal do funcionario", "entrar como funcionario"],
      resposta: ["A Área do funcionário é o espaço dos colaboradores da Sekron, com uma trilha de tutoriais em vídeo e texto, etapa por etapa, para o dia a dia no posto. Cada etapa libera a seguinte quando você conclui.",
        "O acesso é individual, com CPF e senha. No primeiro acesso a senha é o seu próprio CPF (só os números) e logo depois você cria uma senha nova."],
      botoes: ["link:funcionario", "faq:funcionario_senha"] },
    { id: "funcionario_senha", peso: 30, chaves: ["esqueci a senha", "esqueci minha senha", "esqueci senha", "recuperar senha", "trocar senha", "mudar senha", "nova senha", "primeiro acesso", "senha inicial", "senha e o cpf", "bloqueado", "bloqueada", "nao consigo entrar", "nao consigo acessar", "codigo no email", "codigo por email", "nao chegou o codigo", "cpf e senha", "confirmar email", "confirmar e mail", "codigo de confirmacao", "nao chegou o email", "nao recebi o codigo", "reenviar codigo"],
      resposta: ["Primeiro acesso: entre com o seu CPF e use o CPF (só números) como senha. O site pede uma senha nova na hora: pelo menos 8 caracteres, com letras e números, e diferente do CPF. Depois ele pede o seu e-mail e manda um código de 6 números para confirmar (vale 15 minutos; se não chegar, olhe o spam e clique em \"Reenviar código\").",
        "Esqueceu a senha? Clique em \"Esqueci a minha senha\", digite o CPF e o código chega no e-mail cadastrado na sua conta. Se você não tem e-mail cadastrado, fale com o seu supervisor ou com o RH para resetar.",
        "Depois de muitas tentativas erradas o acesso fica bloqueado por alguns minutos, por segurança. É só esperar e tentar de novo."],
      botoes: ["link:funcionario", "fluxo:outro"] },
    { id: "funcionario_conta", chaves: ["meu email", "meu e mail", "cadastrar email", "cadastrar e mail", "trocar email", "meu celular", "atualizar cadastro", "minha conta", "meus dados de funcionario"],
      resposta: "Dentro da Área do funcionário, na página Minha conta, cada pessoa cadastra o próprio e-mail e celular e troca a senha. Só você e a administração veem os seus dados.",
      botoes: ["link:funcionario"] },
    { id: "eventos_internos", chaves: ["eventos da sekron", "acoes", "outubro rosa", "maio amarelo", "natal sekron", "papai noel", "confraternizacao", "evento dos colaboradores", "eventos internos", "cuidado com a equipe", "eventos", "evento"],
      resposta: ["Na página Eventos mostramos as ações que reúnem os nossos colaboradores: o Outubro Rosa (2 edições, sobre prevenção ao câncer de mama e do colo do útero), o Maio Amarelo (cuidado com a vida no trânsito, com as equipes Delta e Alfa) e o Natal Sekron.",
        "Se o que você procura é segurança para o seu evento, também fazemos: é só pedir um orçamento."],
      botoes: ["link:eventos", "faq:eventos", "fluxo:orcamento"] },
    { id: "cookies", chaves: ["cookie", "cookies", "aceitar cookies", "rastreamento do site", "propaganda", "dados para propaganda", "anuncios", "politica de privacidade", "privacidade do site", "o site guarda"],
      resposta: ["Os cookies do site são usados somente para melhorar o site. Não usamos propaganda nem rastreamento.",
        "O essencial é só o login da Área do funcionário e lembrar a sua escolha. Se você escolher \"Só os essenciais\", o site não guarda mais nada além disso."],
      botoes: ["faq:lgpd"] },
    { id: "site_seguro", chaves: ["site e seguro", "site seguro", "site confiavel", "e golpe esse site", "site oficial", "senha segura", "hacker", "invadir o site", "https", "cadeado"],
      resposta: "Sim, este é o site oficial do Grupo Sekron. Ele usa conexão segura (HTTPS), as senhas ficam guardadas criptografadas e o login bloqueia tentativas em excesso. Mesmo assim, nunca passe a sua senha para ninguém, nem para alguém que diga ser da Sekron.",
      botoes: ["faq:golpe"] },
    { id: "contato_form", chaves: ["formulario", "preencher formulario", "pagina de contato", "mandar mensagem pelo site", "como chegar", "mapa"],
      resposta: "Na página Contato você preenche o formulário de orçamento, vagas ou outros assuntos e o WhatsApp abre com a mensagem pronta. Lá também tem o mapa das duas bases com o botão Como chegar.",
      botoes: ["link:contato", "fluxo:orcamento"] },

    /* ===== Dicas gerais de segurança ===== */
    { id: "dicas", chaves: ["dica", "dicas", "como me proteger", "como proteger", "deixar mais seguro", "evitar assalto", "evitar roubo", "mais seguranca", "seguranca em casa", "seguranca no condominio", "mais seguro", "mais segura", "deixar seguro", "proteger meu", "proteger minha"],
      resposta: ["Algumas dicas rápidas: controle quem entra (visitantes sempre identificados), mantenha câmeras cobrindo entradas e garagem, use boa iluminação, não deixe portões abertos e combine regras claras para entregas.",
        "Para um plano sob medida, a equipe da Sekron pode fazer uma avaliação do seu local."],
      botoes: ["fluxo:orcamento", "faq:monitoramento"] },
    { id: "golpe", chaves: ["golpe", "falso entregador", "falso funcionario", "engenharia social", "golpe do", "se passando"],
      resposta: "Um cuidado importante: nunca libere a entrada de entregadores ou técnicos sem confirmar com o morador ou a administração. Na Sekron, todo acesso é conferido e registrado justamente para evitar esse tipo de golpe.",
      botoes: ["faq:portaria_remota", "faq:facial"] }
  ];

  // Quando a pergunta foge do assunto: respostas simpáticas que trazem a conversa de volta.
  var FORA_DO_TEMA = [
    "Haha, essa eu fico devendo 😄 Sou especialista só em segurança e serviços da Sekron. Posso te ajudar com algo disso?",
    "Hmm, essa foge do que eu sei. Aqui eu entendo de portaria, vigilância, monitoramento e limpeza. Quer saber de algum?",
    "Hmm, disso eu não entendo muito 😅 Mas se for sobre segurança para sua casa, empresa ou condomínio, estou por aqui!",
    "Eu adoraria ajudar com isso, mas meu negócio é segurança. Quer ver nossos serviços ou falar com a equipe?"
  ];
  var NAO_SEI = "Essa eu não sei responder com certeza, mas a equipe da Sekron te responde rapidinho. Quer que eu encaminhe sua pergunta?";
  var PALAVRAS_DO_TEMA = ["funcionario", "senha", "app", "cliente", "vaga", "ouvidoria", "seguranca", "condominio", "empresa", "portaria", "porteiro", "vigil", "monitor", "camera", "alarme", "contrato", "sekron", "servico", "limpeza", "acesso", "predio", "apartamento", "loja", "casa"];

  /* ---------- FLUXOS: triagem antes do WhatsApp ---------- */
  var FLUXOS = {
    orcamento: {
      label: "Quero um orçamento",
      passos: [
        { k: "servico", p: "Ótimo! Qual serviço você procura?", op: SERVICOS },
        { k: "local", p: "Para que tipo de local?", op: ["Condomínio", "Empresa", "Residência", "Evento", "Outro"] },
        { k: "nome", p: "Qual é o seu nome?", texto: "Seu nome" },
        { k: "cidade", p: "Em qual cidade e bairro?", texto: "Ex.: Curitiba, Batel" }
      ],
      msg: function (d) {
        return "Olá! Vim pelo site e quero um *orçamento*.\n• Serviço: " + d.servico + "\n• Local: " + d.local +
          "\n• Nome: " + d.nome + "\n• Cidade: " + d.cidade;
      }
    },
    cliente: {
      label: "Já sou cliente",
      passos: [
        { k: "assunto", p: "Sobre o que você precisa falar?", op: ["Suporte técnico", "Financeiro / boletos", "Falar com supervisor", "Outro assunto"] },
        { k: "nome", p: "Qual é o seu nome?", texto: "Seu nome" },
        { k: "local", p: "Qual condomínio ou empresa?", texto: "Nome do condomínio ou empresa" }
      ],
      msg: function (d) {
        return "Olá! Sou *cliente* e vim pelo site.\n• Assunto: " + d.assunto + "\n• Nome: " + d.nome + "\n• Condomínio/empresa: " + d.local;
      }
    },
    vagas: {
      label: "Trabalhe conosco", numero: WHATSAPP_VAGAS,
      passos: [
        { k: "area", p: "Qual área te interessa?", op: ["Portaria", "Vigilância", "Vigia", "Monitoramento", "Limpeza", "Outra"] },
        { k: "nome", p: "Qual é o seu nome?", texto: "Seu nome" },
        { k: "cidade", p: "Em qual cidade você mora?", texto: "Sua cidade" }
      ],
      msg: function (d) {
        return "Olá! Vim pelo site e tenho interesse em *trabalhar na Sekron*. Vou enviar meu currículo em PDF.\n• Área: " + d.area + "\n• Nome: " + d.nome + "\n• Cidade: " + d.cidade;
      }
    },
    outro: {
      label: "Falar com a equipe",
      passos: [
        { k: "nome", p: "Qual é o seu nome?", texto: "Seu nome" },
        { k: "texto", p: "Em poucas palavras, como podemos ajudar?", texto: "Escreva sua mensagem" }
      ],
      msg: function (d) { return "Olá! Vim pelo site.\n• Nome: " + d.nome + "\n• Mensagem: " + d.texto; }
    }
  };

  var ROTULOS_FAQ = { servicos: "Ver serviços", portaria_remota: "Portaria remota", facial: "Identificação facial",
    monitoramento: "Monitoramento 24h", armada: "Vigilância armada", portaria24: "Portaria 24h", limpeza: "Limpeza",
    ronda: "Vigia e ronda", como_funciona: "Como funciona?", contato: "Telefone e WhatsApp", software: "App do condomínio",
    diferenciais: "Por que a Sekron?", legalidade: "É autorizada pela PF?", remota_vs_presencial: "Remota ou presencial?", vigia_vs_vigilante: "Vigia ou vigilante?",
    lgpd: "E meus dados?", vagas_req: "Requisitos e benefícios", app_condominios: "App Sekron Condomínios",
    funcionario_senha: "Senha e primeiro acesso", eventos: "Segurança para eventos", golpe: "Cuidado com golpes",
    cookies: "Cookies do site", dicas: "Dicas de segurança", ouvidoria: "Ouvidoria", contato: "Telefone e WhatsApp" };

  /* ---------- Busca da resposta ---------- */
  function norm(s) {
    return (" " + String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ") + " ");
  }
  function quase(a, b) { // distância de edição <= 1
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0, j = 0, d = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++d > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return d + (a.length - i) + (b.length - j) <= 1;
  }
  function bate(t, c) {
    if (t.indexOf(" " + c + " ") >= 0 || (c.length > 4 && t.indexOf(" " + c) >= 0)) return true;
    if (c.length < 6 || c.indexOf(" ") >= 0) return false;
    return t.trim().split(" ").some(function (w) { return w.length >= 5 && quase(w, c); });
  }
  function buscar(texto) {
    var t = norm(texto), melhor = null, nota = 0, melhorConv = null, notaConv = 0;
    CONTEXTO.forEach(function (item) {
      var n = 0;
      item.chaves.forEach(function (c) { if (t.indexOf(" " + c + " ") >= 0 || (c.length > 4 && t.indexOf(" " + c) >= 0)) n += c.length; });
      // erro de digitação só conta quando nada bateu certinho
      if (!n) item.chaves.forEach(function (c) { if (bate(t, c)) n = Math.max(n, c.length - 2); });
      if (n && item.peso) n += item.peso;
      if (item.conversa) { if (n > notaConv) { notaConv = n; melhorConv = item; } }
      else if (n > nota) { nota = n; melhor = item; }
    });
    // assunto da Sekron tem prioridade sobre conversa (oi, obrigado, tudo bem...)
    return melhor || melhorConv;
  }

  /* ---------- Interface ---------- */
  var el, body, ops, form, input, estado = null, iniciou = false, ultimo = 0, enviadas = 0, ultimaPergunta = "", foraIdx = 0;

  var BASE = (document.currentScript && document.currentScript.src.replace(/js\/atendimento\.js.*$/, "")) || "/";
  var ICONES = {
    orcamento: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>',
    servicos: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    cliente: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    vagas: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    outro: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>',
    contato: '<path d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    link: '<path d="M7 17L17 7M9 7h8v8"/>',
    faq: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>'
  };
  function icone(nome) {
    var sv = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    sv.setAttribute("viewBox", "0 0 24 24"); sv.setAttribute("aria-hidden", "true"); sv.setAttribute("class", "sk-op__ic");
    sv.innerHTML = ICONES[nome] || ICONES.faq; return sv;
  }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function montar() {
    el = h("div", "sk-bot"); el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Maurício, assistente virtual da Sekron"); el.hidden = true;
    el.setAttribute("data-lenis-prevent", "");
    var head = h("div", "sk-bot__head");
    var av = h("img", "sk-bot__av"); av.src = BASE + "assets/img/mascote-rosto.png?v=2"; av.alt = ""; av.width = 44; av.height = 44;
    var t = h("div", "sk-bot__t"); t.appendChild(h("strong", null, "Maurício")); t.appendChild(h("span", null, "Assistente virtual Sekron · online"));
    var x = h("button", "sk-bot__x", "×"); x.type = "button"; x.setAttribute("aria-label", "Fechar"); x.onclick = fechar;
    head.appendChild(av); head.appendChild(t); head.appendChild(x);
    body = h("div", "sk-bot__body"); body.setAttribute("aria-live", "polite");
    var foot = h("div", "sk-bot__foot");
    ops = h("div", "sk-ops");
    form = h("form", "sk-in"); input = h("input"); input.maxLength = 300; input.placeholder = "Escreva sua dúvida...";
    input.setAttribute("aria-label", "Mensagem");
    var b = h("button", null, "Enviar"); b.type = "submit";
    form.appendChild(input); form.appendChild(b);
    var priv = h("p", "sk-priv", "🔒 A conversa fica só no seu navegador. Não envie CPF, senha ou cartão.");
    foot.appendChild(ops); foot.appendChild(form); foot.appendChild(priv);
    el.appendChild(head); el.appendChild(body); el.appendChild(foot);
    document.body.appendChild(el);
    form.onsubmit = function (e) { e.preventDefault(); enviarTexto(); };
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !el.hidden) fechar(); });
  }

  function rolar() { body.scrollTop = body.scrollHeight; }
  var fila = Promise.resolve();
  function bot(txt) {
    var lista = Array.isArray(txt) ? txt : [txt];
    lista.forEach(function (frase) {
      fila = fila.then(function () {
        var m = h("div", "sk-msg sk-msg--bot"); m.appendChild(h("span", "sk-dots")); body.appendChild(m); rolar();
        return new Promise(function (r) { setTimeout(function () { m.textContent = frase; rolar(); r(); }, Math.min(1100, 350 + frase.length * 6)); });
      });
    });
    return fila;
  }
  function eu(txt) { body.appendChild(h("div", "sk-msg sk-msg--eu", txt)); rolar(); }

  // Botões do chat: cartões sem ícone, sempre no mesmo visual. comMenu = mostra também "Ver opções".
  function botoes(lista, comMenu) {
    ops.innerHTML = ""; ops.classList.add("sk-ops--grade");
    lista.forEach(function (o) {
      var b = h("button", "sk-op"); b.appendChild(h("span", null, o.label)); b.type = "button";
      b.onclick = function () { ops.innerHTML = ""; eu(o.label); o.acao(); };
      ops.appendChild(b);
    });
    if (comMenu) {
      var v = h("button", "sk-op sk-op--mais"); v.type = "button"; v.appendChild(h("span", null, "Ver opções"));
      v.setAttribute("aria-expanded", "false"); v.onclick = verOpcoes; ops.appendChild(v);
    }
  }
  function verOpcoes() { botoes(acoes(["fluxo:cliente", "fluxo:vagas", "faq:servicos", "fluxo:orcamento"])); var p = ops.querySelector(".sk-op"); if (p) p.focus(); }
  function acoes(ids) {
    return ids.map(function (id) {
      var p = id.split(":");
      if (p[0] === "url") { var U = id.slice(4).split("|"); return { ic: "link", label: U[1], acao: function () { location.href = U[0]; } }; }
      if (p[0] === "link") { var L = LINKS[p[1]]; return { ic: "link", label: L[1], acao: function () { location.href = L[0]; } }; }
      if (p[0] === "fluxo") return { ic: p[1], label: FLUXOS[p[1]].label, acao: function () { iniciarFluxo(p[1]); } };
      return { ic: p[1] === "servicos" || p[1] === "contato" ? p[1] : "faq", label: ROTULOS_FAQ[p[1]] || p[1], acao: function () { responder(CONTEXTO.filter(function (i) { return i.id === p[1]; })[0]); } };
    });
  }
  var LINKS = { cliente: ["/area-do-cliente", "Abrir Área do cliente"], funcionario: ["/funcionarios/", "Abrir Área do funcionário"],
    vagas: ["/trabalhe-conosco", "Ver Trabalhe conosco"], ouvidoria: ["/ouvidoria", "Abrir Ouvidoria"], contato: ["/contato", "Abrir Contato"],
    servicos: ["/servicos", "Ver página de serviços"], quem: ["/quem-somos", "Ver Quem somos"], eventos: ["/eventos", "Ver Eventos"] };
  function menu() { botoes([], true); }

  function responder(item) {
    estado = null; input.placeholder = "Escreva sua dúvida...";
    if (!item) {
      var t = norm(ultimaPergunta), doTema = PALAVRAS_DO_TEMA.some(function (w) { return t.indexOf(w) >= 0; });
      if (doTema) { bot(NAO_SEI).then(function () { botoes(acoes(["fluxo:outro", "fluxo:orcamento", "faq:contato"]), true); }); return; }
      bot(FORA_DO_TEMA[foraIdx++ % FORA_DO_TEMA.length]).then(function () { botoes(acoes(["faq:servicos", "fluxo:orcamento", "fluxo:outro"]), true); });
      return;
    }
    bot(item.resposta).then(function () { botoes(acoes(item.botoes || []), true); });
  }

  function enviarTexto() {
    var v = input.value.replace(/[\u0000-\u001f\u007f]/g, "").trim();
    if (!v) return;
    var agora = Date.now(); if (agora - ultimo < 800) return; ultimo = agora;
    input.value = ""; ops.innerHTML = ""; eu(v); enviadas++;
    if (estado && estado.esperaTexto) { var p = estado.esperaTexto; estado.esperaTexto = null; p(v); return; }
    if (enviadas > 40) { bot("Para continuar, é melhor falar direto com a equipe.").then(function () { botoes(acoes(["fluxo:outro"]), true); }); return; }
    // durante uma pergunta com opções, aceita a opção digitada
    if (estado && estado.opcoes) {
      var achou = estado.opcoes.filter(function (o) { return norm(o).indexOf(norm(v).trim()) >= 0 || norm(v).indexOf(norm(o).trim()) >= 0; })[0];
      if (achou) { var f = estado.escolher; estado.opcoes = null; f(achou); return; }
    }
    ultimaPergunta = v;
    // Cérebro (js/mauricio-cerebro.js): conversa, memória e busca no conteúdo do site
    var r = window.MauricioCerebro ? window.MauricioCerebro.pensar(v) : null;
    if (r) { mostrar(r); return; }
    responder(buscar(v));
  }
  function mostrar(r) {
    estado = null; input.placeholder = "Escreva sua dúvida...";
    if (r.fluxo && FLUXOS[r.fluxo]) return iniciarFluxo(r.fluxo);
    bot(r.msgs).then(function () { if (r.menu && !(r.botoes && r.botoes.length)) menu(); else botoes(acoes(r.botoes || []), true); });
  }

  function iniciarFluxo(k) { estado = { fluxo: FLUXOS[k], i: 0, dados: {} }; passo(); }
  function passo() {
    var f = estado.fluxo, p = f.passos[estado.i];
    if (!p) return fim();
    bot(p.p).then(function () {
      var seguir = function (v) { estado.dados[p.k] = v; estado.i++; passo(); };
      if (p.op) {
        estado.opcoes = p.op; estado.escolher = seguir; input.placeholder = "Escolha ou escreva...";
        botoes(p.op.map(function (o) { return { label: o, acao: function () { estado.opcoes = null; seguir(o); } }; }));
      } else {
        estado.esperaTexto = seguir; input.placeholder = p.texto; input.focus();
      }
    });
  }
  function fim() {
    var d = estado.dados, txt = estado.fluxo.msg(d);
    var url = "https://wa.me/" + (estado.fluxo.numero || WHATSAPP) + "?text=" + encodeURIComponent(txt);
    estado = null; input.placeholder = "Escreva sua dúvida...";
    bot("Perfeito, " + String(d.nome || "").split(" ")[0] + "! Já deixei sua mensagem pronta. É só enviar no WhatsApp:").then(function () {
      ops.innerHTML = "";
      var a = h("a", "sk-wa", "Enviar no WhatsApp"); a.href = url; a.target = "_blank"; a.rel = "noopener";
      var r = h("button", "sk-re", "Voltar ao início"); r.type = "button"; r.onclick = function () { ops.innerHTML = ""; bot("Posso ajudar em mais alguma coisa?").then(menu); };
      ops.appendChild(a); ops.appendChild(r);
    });
  }

  // abrir(msg): abre o chat; com msg, já manda essa mensagem como se a pessoa tivesse escrito.
  // Se o chat já está aberto, não fecha: só manda a mensagem (ou foca o campo).
  function abrir(msg) {
    if (!el) montar();
    if (!el.hidden && typeof msg !== "string") return fechar();
    var jaAberto = !el.hidden;
    clearTimeout(timerFecha);
    if (!jaAberto) { el.hidden = false; requestAnimationFrame(function () { el.classList.add("is-open"); }); }
    if (typeof msg === "string" && msg) {
      iniciou = true;
      fila.then(function () { input.value = msg; ultimo = 0; enviarTexto(); });
    } else if (!iniciou) { iniciou = true; bot(["Olá! 👋 Eu sou o Maurício, assistente virtual do Grupo Sekron.", "Pode perguntar sobre nossos serviços, orçamento, vagas ou o que precisar."]).then(menu); }
    setTimeout(function () { input.focus(); }, 300);
  }
  // Mensagem pronta conforme o botão do site que foi clicado
  function mensagemDoLink(a) {
    var m = /[?&]text=([^&]+)/.exec(a.getAttribute("href") || "");
    if (m) { try { return decodeURIComponent(m[1].replace(/\+/g, " ")); } catch (e) {} }
    var t = norm(a.textContent || "");
    if (/orcament|solicitar|contratar|proposta/.test(t)) return "Olá, tudo bem? Quero um orçamento.";
    if (/trabalh|vaga|curricul/.test(t)) return "Olá, tudo bem? Quero trabalhar na Sekron.";
    return "";
  }
  var timerFecha;
  function fechar() { el.classList.remove("is-open"); clearTimeout(timerFecha); timerFecha = setTimeout(function () { el.hidden = true; }, 250); mascoteVolta(); }

  /* Mascote: ao clicar, dá tchau e some num "puf" de vento (com barulhinho); volta quando o chat fecha */
  var audioCtx;
  function somPuf() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var c = audioCtx, t = c.currentTime + 0.42, dur = 0.45;
      // vento: ruído com filtro que varre do grave ao agudo
      var buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      var n = c.createBufferSource(); n.buffer = buf;
      var f = c.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.2;
      f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(3200, t + dur);
      var g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      n.connect(f); f.connect(g); g.connect(c.destination); n.start(t); n.stop(t + dur);
      // "puf": um toque grave e curtinho
      var o = c.createOscillator(), go = c.createGain(); o.type = "sine";
      o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.16);
      go.gain.setValueAtTime(0.25, t); go.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(go); go.connect(c.destination); o.start(t); o.stop(t + 0.2);
    } catch (e) {}
  }
  function mascoteTchau(depois) {
    var fab = document.querySelector(".wa-float");
    if (!fab) return depois(); // o dono pediu o tchau sempre, mesmo com "animações do Windows" desligadas
    if (fab.classList.contains("is-tchau")) return;
    fab.classList.remove("is-volta"); fab.classList.add("is-tchau"); somPuf();
    setTimeout(function () { fab.classList.add("is-fora"); fab.classList.remove("is-tchau"); depois(); }, 900);
  }
  function mascoteVolta() {
    var fab = document.querySelector(".wa-float"); if (!fab || !fab.classList.contains("is-fora")) return;
    fab.classList.remove("is-fora"); fab.classList.add("is-volta");
    setTimeout(function () { fab.classList.remove("is-volta"); }, 700);
  }

  // Todo link de WhatsApp do site abre o assistente antes.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if (!a || a.classList.contains("sk-wa") || a.hasAttribute("data-wa-direto") || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    if (a.classList.contains("wa-float")) { if (!el || el.hidden) mascoteTchau(function () { abrir(); }); else abrir(); return; }
    var msg = mensagemDoLink(a);
    if (msg) return abrir(msg);
    if (!el || el.hidden) abrir(); else input.focus(); // já aberto: não fecha
  });
  // Balão "Como posso ajudar?" do mascote some depois do primeiro clique (na sessão)
  (function () {
    var fab = document.querySelector(".wa-float"); if (!fab) return;
    try { if (sessionStorage.getItem("sekron_balao")) fab.classList.add("is-visto"); } catch (e) {}
    fab.addEventListener("click", function () { fab.classList.add("is-visto"); try { sessionStorage.setItem("sekron_balao", "1"); } catch (e) {} });
  })();
  window.SekronBot = { abrir: abrir, buscar: buscar, contexto: CONTEXTO };
})();
