# Microleads para a VSL de 47 min (PRIORIDADE, entrega até amanhã, 30/12)

Pedido de 29/12:
- 3 microleads novas para entrar na frente da VSL de 47 min; cada uma com no máximo 5 a 6 minutos.
- Primeiro passo: analisar a VSL inteira (identificar a lead ou microlead atual, estrutura, ritmo e estilo de edição). Só depois montar as microleads, combinando com ela.
- Seguir à risca o briefing e a copy.
- Edição profissional, pegada cinematográfica: transições bem pensadas, efeitos sonoros e trilhas diferentes, que façam sentido com o vídeo. O usuário vai mandar uma pasta de efeitos e trilhas.
- Dinamismo, clímax e retenção, sem nada acelerado ou exagerado. Coerência e revisão antes de entregar.

Falta chegar: a VSL, a pasta de efeitos e trilhas, o briefing e a copy.

Pausado a pedido do usuário (não retomar sem ele pedir): Feira H317-H319 (H317 e H318 renderizados, H319 não), Bengala H269-H271 (vozes e 6 imagens geradas), Unboxing H314-H316 (vozes e 2 a 4 imagens geradas).

# Análise (29/12)

Recebidos: VSL (`play_480p.mp4`, 640x854, 3:4, 29,97 fps, 47:26) e briefing da MCLD 01 (`MCLD01_briefing.docx`). O briefing pede cerca de 2 min, teto de 3:00.

Mapa da VSL:
- 0:00-0:30 mulher com faixa amarela + depoimentos do chá · 0:30-3:50 microlead atual (senhor japonês e médico), 129 palavras/min
- 3:55 lead do Dr. Rogério, 205 palavras/min · 5:58-8:00 depoimentos · 8:40 apresentação · 9:30-13:50 história da mãe
- 13:50-17:00 Okinawa e Dr. Tanaka · 17:12-21:20 mecanismo (proteína da dor) · 22:00-28:30 quatro compostos e estudos
- 29:40-32:45 criação da fórmula · 33:00 produto Artro100 · 33:20 oferta · 41:33 preço · 42:20 bônus · 44:50 garantia · 45:55 dois caminhos
- cerca de 811 mudanças de imagem, média de 3 a 4 s. Volume: -10,5 LUFS nos 90 s iniciais, perto de -20 depois.

Emenda: MCLD 01 entra na frente do 0:00, corte seco, música some no corte, lead original fica inteira (observação do editor vale sobre o cabeçalho).
Os tempos citados no briefing estão de 15 a 40 s adiantados em relação a este arquivo.

Pendente de decisão do usuário: avatar, voz, produto (VSL diz Artro100, briefing cita Cartilax), frases de risco, estilo caseiro x cinematográfico, referência 05 (link do Drive fechado). Nada em produção ainda.

# Decisões do usuário (29/12)
- Copy 100% igual ao documento, sem suavizar nem trocar palavra.
- A VSL recebida é só referência; as microleads são para Cartilax (nesta peça não aparece produto).
- Duração livre: ritmo ágil, sem pausas longas.
- Aprovar avatar e voz ANTES da edição. Opções enviadas: avatares A e B, vozes A, B e C (`renders/microleads/aprovacao/`).
- Pronúncia em português do Brasil: revisar antes de gerar. "Vicron Cera" se fala "Céra", com E aberto (usar o dicionário de pronúncia, /ˈsɛɾɐ/).
- Revisar imagem, prompt e texto antes de cada geração no Higgsfield e no HeyGen.

## MCLD 01 · montagem
- Avatar B + voz C, fala igual à copy. Comp `MCLD-01` (`src/mcld/`), 1080x1440 (3:4 como a VSL), 30 fps, ~82 s.
- Texto na tela de cada bloco como no briefing; legenda no estilo da VSL (Montserrat branca com sombra).
- Som: quintal no gancho, violão nas perguntas, batida seca em "E volta", música some no teste da mão (2 s só com respiração), volta mais firme na virada, some antes do corte.
- Trilhas e efeitos são provisórios até chegar a pasta do usuário.
- V1.1: efeitos trocados pelos do usuário (`public/sfx_heitor/`); música ainda provisória. Vídeo igual ao V1.0.

## MCLD 02 · plano (copy recebida em 29/12: `MCLD02_briefing.docx`)
Nome: `MCLD 02 - VSL V1.0 {CTX-KIT-VSL-RIP-ARTRO100}`. Mulher de 60, cozinha simples, avental. Copy palavra por palavra. Avatar e voz em aprovação antes de produzir.
1. GANCHO: ela força a tampa e não gira, sem corte. Card NÃO É FALTA DE FORÇA. Sem música na 1ª frase, só tampa e respiração; piano baixo depois.
2. A MÃO: close dos dedos que não envolvem a tampa, xícara tremendo, botão da blusa. Cards A TAMPA / A XÍCARA / O BOTÃO.
3. JÁ TENTOU: cartela, bisnaga, caixa, guia, um por um ao lado do pote, toque seco em cada. Card ALIVIA… E VOLTA.
4. LEITE: plano contínuo sem corte: sobe, derrama, pano, sobe e derrama de novo; ela sempre ao lado do fogão, fogo baixo. Cards O REMÉDIO LIMPA O QUE DERRAMOU / O FOGO CONTINUA ACESO. Som real de fervura e pano.
5. NA SUA MÃO É IGUAL: botão do fogão gira, chama apaga, leite baixa; volta ao pote; animação da junta da mão com chama que se apaga. Card É PRECISO FECHAR O GÁS LÁ DENTRO. Música sobe um pouco.
6. POTE NA MESA: ela põe o pote e sai do quadro; câmera parada. Card UM POTE FECHADO. Música quase some, voz mais baixa. Não mostrar mãe nem pesquisador.
7. EMENDA: mar de Okinawa ao amanhecer; música some; corte seco no 0:00.
Regras: mesmo pote do começo ao fim; remédios sem marca; nada de suplemento, cápsula, Cartilax, preço, Dr. Rogério, jaleco, nome ou profissão. SFX e trilhas da biblioteca do usuário.
Antes de entregar: até 3 min falados; última frase emenda na VSL; corpo da VSL intocado. O link do card é tarefa da equipe.
MCLD 02 escolhas: usuário ficou com a AVATAR B e pediu voz menos genérica e com a cara dela. Rodada 2 de vozes (HeyGen, seed 21, speed 0.95): D = Lourdes do catálogo `8514c9f3863c454d80cb32d1488d4e63`; E = `364557979f0e459a9626a7ab6c1a5953` com pitchShift -4; F = `ad9dd61cfd1d466595c8e67c7bedf620` com pitchShift -3. Avatar B = project_file `03a31d10-4790-4767-8dd1-788302b78c37`.

## MCLD 02 (pote na cozinha), V1.0
- Avatar B, voz F. Texto igual ao briefing. Código: `src/mcld/Mcld02.tsx`; cenas e som: `public/mcld2/`.
- Trilha do usuário: `sharon_mansur_piano_tales` (entra depois da 1ª frase, sobe quando o gás fecha, quase some no pote, acaba antes do corte). SFX do usuário em `public/sfx_heitor/`; leite, pano, toques e botão são o som das próprias cenas ou de foley.
- Letreiro próprio (pedido: cada microlead com um visual diferente): Fraunces com glow, sem caixas. Brasa = dor, branco = alívio, azul = gás. Legenda em Outfit com a palavra falada acesa. A MCLD 03 deve ter um terceiro estilo.

## MCLD 03 (relógio da câmera de casa) · plano
Copy: `MCLD03_briefing.docx`, palavra por palavra. A senhora de 72 não fala; voz feminina em off, 50 e poucos.
- Senhoras (HeyGen project_file): A `1040e80a-5402-4d0e-92ce-e41f76c93273` (quarto azul, chão vermelho), B `552463ad-fdcd-4452-85c6-f5939deb10bc` (trança, quarto creme).
- Vozes (seed 21, speed 0.95, boost 0.8): A `2494eb526ef345c69c24df3b3b741e32`, B `09d6b97bf8074414ba34dff0b363fcd0`, C `dfc03a5da0834f6880ebb3fd4b34d716`.
- Terceiro estilo de texto: letra e relógio de câmera (o usuário liberou a identidade visual); Okinawa limpa, sem relógio.
- Relógio: 06:02, 06:04, 06:07, 06:11 (mesmo ângulo) · 07:40 degrau · 10:15 joelho · 14:30 cartela · Okinawa sem hora · 06:02 · mar.
- Som: sem música no gancho, despertador longe; tique a cada salto; piano entra no teste; toque sutil por sinal; abre em Okinawa; some no corte.
- Em aprovação: senhora e voz.
- Vozes rodada 2 (seed 21, speed 0.95; D/E/F criadas a partir de um rosto): D `6674ecb2b2534bb59f5f90fd2e8e9f02` pitchShift -4; E `c3f4e002d6a444b1bf01dceac993b8d0` pitchShift -2; F `bde90e6e2fe643b285fa4838831eec44` pitchShift -2; G `e808da2329754929803c8bd98dc36857` (catálogo, Lucilene).

## MCLD 03 - producao
- Voz D, senhora A (escolha da producao; so a voz foi definida na aprovacao).
- Estilo: camera de casa + despertador de LED (Handjet / DSEG7 / Chakra Petch); Okinawa sem relogio, letra limpa com luz de amanhecer.
- Composicao `MCLD-03` em `src/mcld/Mcld03.tsx`; SFX e trilha da pasta do editor (tales_of_the_mind).
- Sons licenciados ficam fora do repositorio (ver .gitignore).
