/* =====================================================================
   GUIA DE SEGURANÇA DO MAURÍCIO
   Perguntas comuns sobre segurança que as pessoas fazem na internet (pesquisa de
   dez/2026: SíndicoNet, Polícia Federal, guias de segurança residencial, FAQs de
   alarme e câmeras). Respostas gerais e corretas, em PT, EN e ES.
   Regra: nada de preço, prazo ou número da Sekron que não esteja no site.
   re: palavras da pergunta (texto sem acento, minúsculo; vale português, inglês e espanhol)
   ===================================================================== */
(function () {
  "use strict";
  var W = typeof window !== "undefined" ? window : this;
  W.MauricioGuia = [
    { id: "g_proteger_casa", botoes: ["faq:monitoramento", "fluxo:orcamento"],
      re: /(proteger|deixar (mais )?segur[ao]|aumentar a seguranca|evitar (assalto|roubo|furto|arrombamento|invasao)|dicas de seguranca).*(casa|residencia|lar|sobrado)|(casa|residencia).*(mais segura|protegida)|protect my (house|home)|make my (house|home) (safe|safer|secure)|home security tips|prevent (a )?(burglary|break in)|proteger mi casa|evitar robos? en (mi )?casa/,
      pt: ["Algumas medidas que mais fazem diferença em casa:", "• portas e fechaduras de boa qualidade (ou fechadura eletrônica);\n• boa iluminação na frente e nos fundos;\n• câmeras cobrindo entrada e garagem, e alarme com sensores;\n• não deixar portão aberto nem chave escondida \"embaixo do tapete\";\n• conhecer os vizinhos e combinar de um olhar pelo outro.", "Se quiser, a equipe da Sekron avalia sua casa e indica o que vale a pena."],
      en: ["The measures that make the biggest difference at home:", "• good-quality doors and locks (or a smart lock);\n• good lighting at the front and back;\n• cameras on the entrance and garage, plus an alarm with sensors;\n• never leave the gate open or a key \"under the mat\";\n• know your neighbors and look out for each other.", "If you want, Sekron's team can evaluate your home and recommend what's worth it."],
      es: ["Las medidas que más ayudan en casa:", "• puertas y cerraduras de buena calidad (o cerradura electrónica);\n• buena iluminación adelante y atrás;\n• cámaras en la entrada y el garaje, y alarma con sensores;\n• no dejar el portón abierto ni la llave \"debajo del felpudo\";\n• conocer a los vecinos y cuidarse entre todos.", "Si quieres, el equipo de Sekron evalúa tu casa y te indica lo que vale la pena."] },

    { id: "g_apartamento", botoes: ["faq:portaria24", "faq:facial"],
      re: /(seguranca|seguro|proteger).*(apartamento|apto|ape)|(apartamento|apto).*(seguro|seguranca)|apartment (security|safety)|safe(r)? apartment|make my (apartment|flat) (safe|safer|secure)|seguridad (en|de|del) (el |mi )?(departamento|apartamento)/,
      pt: ["Para apartamento, o básico que funciona:", "• fechadura de qualidade ou eletrônica e olho mágico (ou interfone com câmera);\n• nunca abrir a porta sem saber quem é, nem liberar alguém pelo interfone sem confirmar;\n• cofre para documentos e objetos de valor;\n• e um prédio com portaria e câmeras bem operadas, que é a primeira barreira."],
      en: ["For apartments, the basics that work:", "• a good lock or smart lock and a peephole (or video intercom);\n• never open the door without knowing who it is, or buzz someone in without checking;\n• a safe for documents and valuables;\n• and a building with a well-run concierge and cameras, which is the first barrier."],
      es: ["Para departamentos, lo básico que funciona:", "• buena cerradura o electrónica y mirilla (o portero con cámara);\n• nunca abrir sin saber quién es ni dejar entrar a alguien sin confirmar;\n• una caja fuerte para documentos y objetos de valor;\n• y un edificio con portería y cámaras bien operadas, que es la primera barrera."] },

    { id: "g_viagem", botoes: ["faq:monitoramento", "fluxo:orcamento"],
      re: /(viajar|viagem|ferias|ficar fora|casa vazia|casa sozinha).*(casa|seguranca|segura|cuidado|proteger)|(casa|seguranca).*(viagem|ferias|viajar)|going on (vacation|holiday|a trip)|while (i m |i am )?away|empty house|vacaciones|viaje.*casa/,
      pt: ["Antes de viajar:", "• não poste a viagem nas redes enquanto estiver fora;\n• peça para alguém de confiança recolher correspondência e encomendas;\n• use timer nas luzes para a casa parecer ocupada;\n• tranque tudo, ligue o alarme e avise a portaria (ou a central de monitoramento) que a casa vai ficar vazia."],
      en: ["Before traveling:", "• don't post about the trip while you're away;\n• ask someone you trust to collect mail and packages;\n• use light timers so the house looks occupied;\n• lock everything, set the alarm and tell the concierge (or monitoring center) the house will be empty."],
      es: ["Antes de viajar:", "• no publiques el viaje en redes mientras estés fuera;\n• pide a alguien de confianza que recoja la correspondencia y los paquetes;\n• usa temporizadores en las luces para que la casa parezca ocupada;\n• cierra todo, activa la alarma y avisa a la portería (o a la central de monitoreo) que la casa estará vacía."] },

    { id: "g_falso_tecnico", botoes: ["faq:portaria_remota", "faq:facial"],
      re: /(falso|falsa|se passando|fingindo).*(tecnico|funcionario|policial|entregador|carteiro|leiturista|agente)|golpe do (falso|entregador|tecnico|motoboy)|fake (delivery|technician|police)|someone pretending|falso (tecnico|repartidor|policia)/,
      pt: ["Esse golpe é comum: alguém se passa por técnico, entregador ou até policial para entrar.", "O certo é: confirmar com o morador ou a administração antes de liberar, pedir identificação e, na dúvida, ligar para a empresa pelo número oficial (não pelo que a pessoa passar). Na Sekron, todo acesso é conferido e registrado justamente por isso."],
      en: ["That's a common scam: someone pretends to be a technician, delivery person or even police to get in.", "The right move: check with the resident or management before letting them in, ask for ID and, if in doubt, call the company on its official number (not the one the person gives). At Sekron, every entry is checked and logged for exactly this reason."],
      es: ["Esa estafa es común: alguien se hace pasar por técnico, repartidor o hasta policía para entrar.", "Lo correcto: confirmar con el residente o la administración antes de dejar pasar, pedir identificación y, ante la duda, llamar a la empresa por su número oficial (no el que te den). En Sekron, cada acceso se verifica y registra justamente por eso."] },

    { id: "g_internet_cai", botoes: ["faq:portaria_remota", "fluxo:orcamento"],
      re: /(internet|conexao|rede|sinal).*(cai|cair|caiu|falha|falhar|parar|sem)|(sem|falta de) internet|(cai|cair|caiu) a internet|internet (goes|is) down|internet fails|if the internet|se cae (el )?internet|sin internet/,
      pt: ["Boa pergunta, é uma das primeiras que os síndicos fazem sobre portaria remota.", "Em geral, um bom projeto tem link de internet dedicado ou redundante (dois caminhos), nobreak para os equipamentos e um plano de contingência para liberar acessos se tudo falhar. Como isso varia de prédio para prédio, a equipe da Sekron explica o plano certinho para o seu caso."],
      en: ["Good question, it's one of the first things building managers ask about remote concierge.", "In general, a good setup has a dedicated or redundant internet link (two paths), a UPS for the equipment and a contingency plan to handle access if everything fails. Since it varies from building to building, Sekron's team will explain the exact plan for your case."],
      es: ["Buena pregunta, es de las primeras que hacen los administradores sobre la portería remota.", "En general, un buen proyecto tiene enlace de internet dedicado o redundante (dos caminos), UPS para los equipos y un plan de contingencia para los accesos si todo falla. Como varía de edificio a edificio, el equipo de Sekron te explica el plan exacto para tu caso."] },

    { id: "g_falta_luz", botoes: ["faq:portaria_remota", "fluxo:orcamento"],
      re: /(falta|queda|corte|acabar|acaba|faltar|sem) (de )?(luz|energia)|(luz|energia) (cai|cair|caiu|acabar|acabou)|apagao|blecaute|power (outage|cut|goes out)|blackout|se va la luz|corte de (luz|energia)/,
      pt: ["Na falta de energia, o que segura o sistema é o nobreak (bateria) dos equipamentos e, em alguns prédios, um gerador. Portões e fechaduras também precisam de um modo de abertura manual seguro.", "Quanto tempo aguenta depende do projeto de cada local, por isso a equipe da Sekron avalia isso na visita."],
      en: ["During a power outage, what keeps the system running is the equipment's UPS (battery) and, in some buildings, a generator. Gates and locks also need a safe manual opening mode.", "How long it lasts depends on each site's setup, so Sekron's team checks this during the visit."],
      es: ["Cuando se corta la luz, lo que mantiene el sistema es la UPS (batería) de los equipos y, en algunos edificios, un generador. Portones y cerraduras también necesitan un modo de apertura manual seguro.", "Cuánto aguanta depende del proyecto de cada lugar; por eso el equipo de Sekron lo evalúa en la visita."] },

    { id: "g_encomendas", botoes: ["faq:portaria_remota", "faq:software"],
      re: /(encomenda|encomendas|entrega|entregas|pacote|pacotes|correspondencia|ifood|delivery).*(portaria remota|portaria virtual|sem porteiro|remota|quem recebe)|(portaria remota|portaria virtual|sem porteiro).*(encomenda|entrega|pacote|delivery)|packages.*(remote|virtual)|paquetes.*(remota|virtual)/,
      pt: ["Na portaria remota, as entregas costumam seguir uma regra combinada com o condomínio: o entregador é atendido pelo interfone, a central confirma com o morador e libera, ou a encomenda vai para um local definido (como armários inteligentes).", "O app Sekron Condomínios também tem controle de encomendas. A equipe ajuda a montar a regra que funciona melhor no seu prédio."],
      en: ["With remote concierge, deliveries usually follow a rule agreed with the building: the courier is answered on the intercom, the control center checks with the resident and lets them in, or the package goes to a set place (like smart lockers).", "The Sekron Condomínios app also tracks packages. The team helps set up the rule that works best for your building."],
      es: ["En la portería remota, las entregas siguen una regla acordada con el condominio: al repartidor lo atienden por el intercomunicador, la central confirma con el residente y libera, o el paquete va a un lugar definido (como lockers inteligentes).", "La app Sekron Condomínios también controla paquetes. El equipo ayuda a armar la regla que mejor funciona en tu edificio."] },

    { id: "g_empresa_legal", botoes: ["faq:legalidade", "fluxo:orcamento"],
      re: /(como (saber|verificar|conferir|consultar)|saber se).*(empresa|seguranca).*(legal|autorizada|regular|registrada|clandestina|confiavel)|empresa (de seguranca )?clandestina|(check|verify) (if )?(a )?security company|empresa de seguridad (es )?(legal|autorizada)|empresa de seguranca (e |eh |esta )?(legal|autorizada|regularizada|clandestina)/,
      pt: ["No Brasil, empresa de segurança privada precisa de autorização da Polícia Federal, renovada periodicamente, e os vigilantes precisam do curso de formação e da Carteira Nacional de Vigilante (CNV).", "Na dúvida, peça os documentos de autorização à empresa e confira com a Polícia Federal. Contratar empresa clandestina é um risco para o seu patrimônio e para você."],
      en: ["In Brazil, a private security company needs authorization from the Federal Police, renewed periodically, and its guards need the training course and the National Security Guard Card (CNV).", "If in doubt, ask the company for its authorization documents and check with the Federal Police. Hiring an unlicensed company is a risk to your property and to you."],
      es: ["En Brasil, una empresa de seguridad privada necesita autorización de la Policía Federal, renovada periódicamente, y sus vigilantes necesitan el curso de formación y la Cédula Nacional de Vigilante (CNV).", "Ante la duda, pide los documentos de autorización a la empresa y confírmalos con la Policía Federal. Contratar una empresa ilegal es un riesgo para tu patrimonio y para ti."] },

    { id: "g_ser_vigilante", botoes: ["fluxo:vagas", "link:vagas"],
      re: /(como|quero|requisitos? (para|pra)|o que precisa (para|pra)) (ser|virar|me tornar|trabalhar como) vigilante|curso de vigilante|como tirar (a )?cnv|become a security guard|requirements? (to be|for) (a )?security guard|ser vigilante|requisitos para (ser )?vigilante/,
      pt: ["Para ser vigilante no Brasil, a lei pede: ter pelo menos 21 anos, ser aprovado no curso de formação em escola autorizada pela Polícia Federal, passar nos exames de saúde física e psicológico e não ter antecedentes criminais.", "Depois vem a CNV (Carteira Nacional de Vigilante) e a reciclagem periódica do curso. Se já tem o curso, a Sekron está sempre recebendo currículos!"],
      en: ["To be a security guard in Brazil, the law requires: being at least 21, passing the training course at a school authorized by the Federal Police, passing physical and psychological exams and having no criminal record.", "Then comes the CNV (National Security Guard Card) and periodic refresher courses. If you already have the course, Sekron is always receiving resumes!"],
      es: ["Para ser vigilante en Brasil, la ley pide: tener al menos 21 años, aprobar el curso de formación en una escuela autorizada por la Policía Federal, pasar los exámenes de salud física y psicológico y no tener antecedentes penales.", "Luego viene la CNV (Cédula Nacional de Vigilante) y el reciclaje periódico del curso. Si ya tienes el curso, ¡Sekron siempre recibe currículums!"] },

    { id: "g_cnv", botoes: ["faq:legalidade"],
      re: /o que e (a )?cnv|carteira nacional de vigilante|what is (the )?cnv|que es (la )?cnv/,
      pt: ["CNV é a Carteira Nacional de Vigilante, emitida pela Polícia Federal. Ela comprova que o profissional fez o curso de formação e está habilitado para trabalhar como vigilante."],
      en: ["CNV is the National Security Guard Card, issued by Brazil's Federal Police. It proves the professional completed the training course and is qualified to work as a security guard."],
      es: ["La CNV es la Cédula Nacional de Vigilante, emitida por la Policía Federal de Brasil. Prueba que el profesional hizo el curso de formación y está habilitado para trabajar como vigilante."] },

    { id: "g_arma_folga", botoes: ["faq:armada"],
      re: /vigilante.*(arma|armado).*(fora|folga|casa|depois do (servico|trabalho))|(leva|levar) a arma (pra|para) casa|guard.*(gun|weapon).*(off duty|home)|vigilante.*arma.*(fuera|casa)/,
      pt: ["Não. O vigilante só usa a arma em serviço, no posto de trabalho. A arma é da empresa de segurança e fica sob controle dela, não vai para casa com o profissional."],
      en: ["No. A security guard only carries the weapon on duty, at the post. The weapon belongs to the security company and stays under its control; it doesn't go home with the guard."],
      es: ["No. El vigilante solo usa el arma en servicio, en su puesto. El arma es de la empresa de seguridad y queda bajo su control; no se la lleva a casa."] },

    { id: "g_cftv", botoes: ["faq:monitoramento"],
      re: /o que (e|significa) (o )?cftv|cftv significa|what (is|does) cctv|que es (el )?cctv|que significa cftv/,
      pt: ["CFTV quer dizer Circuito Fechado de TV: é o sistema de câmeras de segurança com gravação, que pode ser acompanhado no local ou por uma central de monitoramento, como a da Sekron."],
      en: ["CCTV (CFTV in Portuguese) means closed-circuit television: the security camera system with recording, watched on site or by a monitoring center, like Sekron's."],
      es: ["CFTV significa Circuito Cerrado de Televisión (CCTV): el sistema de cámaras de seguridad con grabación, que se sigue en el lugar o desde una central de monitoreo, como la de Sekron."] },

    { id: "g_seg_patrimonial", botoes: ["faq:servicos"],
      re: /o que e seguranca patrimonial|seguranca patrimonial (e|significa) o que|what is (asset|property) security|que es (la )?seguridad patrimonial/,
      pt: ["Segurança patrimonial é o conjunto de ações para proteger um local, as pessoas e os bens que estão nele: vigilância, controle de acesso, portaria, câmeras, alarmes e rondas.", "É exatamente o que a Sekron faz há 23 anos."],
      en: ["Property (asset) security is the set of measures that protect a place, its people and its assets: guards, access control, concierge, cameras, alarms and patrols.", "That's exactly what Sekron has been doing for 23 years."],
      es: ["La seguridad patrimonial es el conjunto de acciones para proteger un lugar, a las personas y los bienes que hay en él: vigilancia, control de acceso, portería, cámaras, alarmas y rondas.", "Es justo lo que hace Sekron desde hace 23 años."] },

    { id: "g_controle_acesso", botoes: ["faq:facial", "faq:portaria_remota"],
      re: /o que e (o )?controle de acesso|controle de acesso (e|significa) o que|what is access control|que es (el )?control de acceso/,
      pt: ["Controle de acesso é decidir e registrar quem entra e sai de um lugar: por porteiro, tag, senha, biometria ou reconhecimento facial. Quanto melhor o controle, menor o risco de alguém entrar sem autorização."],
      en: ["Access control means deciding and logging who comes in and out of a place: by doorman, tag, PIN, biometrics or facial recognition. The better the control, the lower the risk of unauthorized entry."],
      es: ["El control de acceso es decidir y registrar quién entra y sale de un lugar: por portero, tag, clave, biometría o reconocimiento facial. Cuanto mejor el control, menor el riesgo de que alguien entre sin autorización."] },

    { id: "g_imagens_tempo", botoes: ["faq:monitoramento", "faq:lgpd"],
      re: /(quanto tempo|por quanto tempo|quantos dias).*(gravac|imagens|grava|video|cameras?)|(imagens|gravacoes).*(ficam guardadas|sao guardadas|apagam)|how long.*(footage|recordings?|video).*(kept|stored|saved)|cuanto tiempo.*(grabacion|imagenes|video)/,
      pt: ["Depende do sistema: o tempo de gravação guardado varia com a quantidade de câmeras e o espaço de armazenamento (normalmente de alguns dias a algumas semanas).", "Se precisar de uma imagem, peça logo, antes que seja sobrescrita. E as imagens só podem ser usadas para segurança, seguindo a LGPD."],
      en: ["It depends on the system: how long recordings are kept varies with the number of cameras and storage space (usually from a few days to a few weeks).", "If you need footage, ask for it quickly before it gets overwritten. And images may only be used for security, following Brazil's data protection law (LGPD)."],
      es: ["Depende del sistema: el tiempo de grabación guardado varía con la cantidad de cámaras y el espacio de almacenamiento (normalmente de unos días a unas semanas).", "Si necesitas una imagen, pídela pronto, antes de que se sobrescriba. Y las imágenes solo pueden usarse para seguridad, según la ley de protección de datos (LGPD)."] },

    { id: "g_camera_hacker", botoes: ["faq:monitoramento"],
      re: /(camera|cameras).*(hacker|hackead|invadid|invadir|senha)|(proteger|seguranca d[ao]s?) (minha |minhas )?cameras? (de|contra)|camera.*(hacked|hack)|camaras?.*(hackead|hacker)/,
      pt: ["Para câmeras não serem invadidas: troque a senha padrão por uma forte, mantenha o aparelho atualizado, use uma rede Wi-Fi protegida e não compartilhe o acesso com quem não precisa."],
      en: ["To keep cameras from being hacked: change the default password to a strong one, keep the device updated, use a protected Wi-Fi network and don't share access with people who don't need it."],
      es: ["Para que no hackeen tus cámaras: cambia la contraseña de fábrica por una fuerte, mantén el equipo actualizado, usa una red Wi-Fi protegida y no compartas el acceso con quien no lo necesita."] },

    { id: "g_camera_vizinho", botoes: ["faq:lgpd", "faq:monitoramento"],
      re: /(posso|pode) (instalar|colocar|por) (uma )?camera.*(vizinho|area comum|corredor|condominio|rua|banheiro)|camera.*(apontada|virada) (para|pro|pra) (o )?vizinho|can i (install|put) (a )?camera|puedo (instalar|poner) (una )?camara/,
      pt: ["Em geral, câmera no próprio imóvel pode, desde que não invada a privacidade de ninguém (nada apontado para dentro da casa do vizinho, nem em banheiros).", "Em áreas comuns de condomínio, a instalação precisa ser aprovada pelo condomínio, com aviso de \"ambiente monitorado\". Na dúvida, vale consultar o síndico ou um advogado."],
      en: ["In general, a camera on your own property is fine as long as it doesn't invade anyone's privacy (nothing pointing into a neighbor's home, and never in bathrooms).", "In a building's common areas, it has to be approved by the building, with a \"monitored area\" sign. If in doubt, check with the building manager or a lawyer."],
      es: ["En general, una cámara en tu propio inmueble se puede, siempre que no invada la privacidad de nadie (nada apuntando a la casa del vecino, ni en baños).", "En áreas comunes de un condominio, debe aprobarla el condominio, con aviso de \"área monitoreada\". Ante la duda, consulta al administrador o a un abogado."] },

    { id: "g_cerca", botoes: ["faq:monitoramento", "fluxo:orcamento"],
      re: /cerca eletrica|concertina|ofendiculo|electric fence|cerca electrica|cerco electrico/,
      pt: ["Barreiras físicas como cerca elétrica e concertina ajudam a afastar invasores, mas precisam ser instaladas por profissional, seguir as normas e ter placas de aviso.", "Elas funcionam melhor junto com câmeras, alarme e alguém de olho, como uma central de monitoramento."],
      en: ["Physical barriers like electric fences and razor wire help keep intruders out, but they must be installed by a professional, follow regulations and have warning signs.", "They work best together with cameras, an alarm and someone watching, like a monitoring center."],
      es: ["Barreras físicas como el cerco eléctrico y la concertina ayudan a alejar intrusos, pero deben instalarlas profesionales, cumplir las normas y tener carteles de aviso.", "Funcionan mejor junto con cámaras, alarma y alguien vigilando, como una central de monitoreo."] },

    { id: "g_assalto_reagir", botoes: ["faq:contato"],
      re: /o que fazer (em|num|durante|se (eu )?for vitima de) (um )?(assalto|roubo|sequestro)|devo reagir|reagir a (um )?assalto|what (should i do|to do) (in|during) a robbery|should i react|que hacer (en|durante) un (asalto|robo)/,
      pt: ["Num assalto, o mais importante é a sua vida: não reaja, mantenha a calma, evite movimentos bruscos e obedeça sem discutir.", "Assim que estiver em segurança, ligue 190 e registre o boletim de ocorrência. Se for cliente Sekron, avise também a nossa central 24h."],
      en: ["In a robbery, your life comes first: don't react, stay calm, avoid sudden movements and comply without arguing.", "As soon as you're safe, call 190 (Military Police in Brazil) and file a police report. If you're a Sekron client, also tell our 24/7 control center."],
      es: ["En un asalto, lo más importante es tu vida: no reacciones, mantén la calma, evita movimientos bruscos y obedece sin discutir.", "Cuando estés a salvo, llama al 190 (Policía Militar en Brasil) y haz la denuncia. Si eres cliente de Sekron, avisa también a nuestra central 24 h."] },

    { id: "g_numeros", botoes: ["faq:contato"],
      re: /(numero|numeros|telefone|telefones) (de|da|das) (emergencia|policia|bombeiros?|samu|ambulancia)|qual (o )?numero (da|do) (policia|bombeiros?|samu)|emergency numbers?|police number|numero de (emergencia|la policia|bomberos)/,
      pt: ["Números de emergência no Brasil:", "• 190: Polícia Militar\n• 192: SAMU (ambulância)\n• 193: Corpo de Bombeiros", "Clientes Sekron também contam com a nossa central 24h: (41) 3344-1642."],
      en: ["Emergency numbers in Brazil:", "• 190: Military Police\n• 192: SAMU (ambulance)\n• 193: Fire Department", "Sekron clients can also call our 24/7 control center: +55 (41) 3344-1642."],
      es: ["Números de emergencia en Brasil:", "• 190: Policía Militar\n• 192: SAMU (ambulancia)\n• 193: Bomberos", "Los clientes de Sekron también cuentan con nuestra central 24 h: +55 (41) 3344-1642."] },

    { id: "g_garagem", botoes: ["faq:portaria_remota", "faq:monitoramento"],
      re: /(seguranca|cuidado|cuidados|dicas).*(garagem|portao|carro)|(entrar|entrou|entram) (junto|atras|na carona) (com|do) (o )?carro|carona no portao|garage (safety|security)|tailgat|seguridad (en|del) (el )?garaje/,
      pt: ["Na garagem e no portão:", "• espere o portão fechar por completo antes de seguir, para ninguém entrar \"de carona\";\n• olhe ao redor antes de abrir, principalmente à noite;\n• não deixe objetos à vista dentro do carro;\n• se notar alguém suspeito, não abra: dê uma volta e avise a portaria ou a polícia."],
      en: ["At the garage and gate:", "• wait for the gate to close completely before moving on, so no one slips in behind you;\n• look around before opening, especially at night;\n• don't leave valuables visible in the car;\n• if you notice someone suspicious, don't open: drive around and alert the concierge or police."],
      es: ["En el garaje y el portón:", "• espera a que el portón cierre del todo antes de seguir, para que nadie entre detrás de ti;\n• mira alrededor antes de abrir, sobre todo de noche;\n• no dejes objetos a la vista en el auto;\n• si ves a alguien sospechoso, no abras: da una vuelta y avisa a la portería o a la policía."] },

    { id: "g_alarme_vale", botoes: ["faq:monitoramento", "fluxo:orcamento"],
      re: /(vale a pena|compensa|preciso de|devo ter|e bom ter) (ter )?(um )?(alarme|camera|cameras|monitoramento)|alarme (funciona|resolve|adianta)|is (an )?alarm (worth it|necessary)|are cameras worth it|vale la pena (tener )?(una )?(alarma|camara)/,
      pt: ["Vale, mas o que faz diferença é ter alguém reagindo quando o alarme toca. Alarme sozinho só faz barulho; com monitoramento, a central confirma o que está acontecendo e aciona apoio na hora.", "Câmeras também ajudam a inibir e a esclarecer ocorrências."],
      en: ["It is, but what really matters is having someone react when the alarm goes off. An alarm alone just makes noise; with monitoring, the control center confirms what's happening and sends help right away.", "Cameras also help deter and clarify incidents."],
      es: ["Sí, pero lo que marca la diferencia es que alguien reaccione cuando suena la alarma. Sola, la alarma solo hace ruido; con monitoreo, la central confirma qué pasa y envía apoyo al instante.", "Las cámaras también ayudan a disuadir y a aclarar incidentes."] },

    { id: "g_porteiro_regras", botoes: ["faq:portaria24", "fluxo:cliente"],
      re: /(porteiro|portaria) (pode|deve|tem que|e obrigado a) (abrir|liberar|receber|subir|deixar entrar|sair do posto|guardar)|(o )?porteiro pode|can the doorman|el portero puede/,
      pt: ["O que o porteiro pode ou não fazer depende das regras do condomínio (regimento interno) e dos procedimentos combinados com a empresa. Em geral, ele não deve liberar ninguém sem confirmação nem deixar o posto desguarnecido.", "Se for cliente Sekron e quiser ajustar alguma regra, eu te encaminho para o supervisor."],
      en: ["What the doorman can or can't do depends on the building's internal rules and the procedures agreed with the company. In general, they shouldn't let anyone in without confirmation or leave the post unattended.", "If you're a Sekron client and want to adjust a rule, I'll forward you to the supervisor."],
      es: ["Lo que el portero puede o no hacer depende del reglamento del condominio y de los procedimientos acordados con la empresa. En general, no debe dejar entrar a nadie sin confirmación ni dejar el puesto sin cubrir.", "Si eres cliente de Sekron y quieres ajustar alguna regla, te paso con el supervisor."] },

    { id: "g_seguro", botoes: ["faq:dicas"],
      re: /seguro residencial|seguro (da|de) casa|seguro contra (roubo|furto)|home insurance|seguro de hogar/,
      pt: ["Seguro residencial a Sekron não vende, mas ajuda: muitas seguradoras valorizam imóveis com alarme, câmeras e monitoramento. Vale consultar seu corretor sobre isso."],
      en: ["Sekron doesn't sell home insurance, but it helps: many insurers value properties with alarms, cameras and monitoring. It's worth asking your broker about it."],
      es: ["Sekron no vende seguros de hogar, pero ayuda: muchas aseguradoras valoran los inmuebles con alarma, cámaras y monitoreo. Vale la pena consultarlo con tu corredor."] }
  ];
})();
