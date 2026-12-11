---
name: avatar-ugc-realista
description: >-
  Gera avatares UGC hiper-realistas (imagem + vídeo falando) indistinguíveis de print
  de TikTok real. Use quando o usuário enviar uma foto de referência, pedir "avatar",
  "foto iPhone bruta", "JSON da foto", "decupagem em blocos", "Character Reference",
  ou pedir para animar um avatar falando um script de anúncio. Cobre o pipeline
  completo — Print, JSON, Prompt iPhone, Geração de imagem, Validação e Vídeo com fala.
---

# Avatar UGC Realista — Pipeline Completo

Pipeline de produção de avatares para anúncios UGC de Direct Response. O objetivo não é
beleza: é **realismo bruto**. O entregável correto parece um print de vídeo pausado no
TikTok, não uma foto profissional.

## Princípio central

> Realismo vem de **degradação**, não de resolução.

Modelo de imagem bonito = IA detectável. O caminho é descrever **primeiro** como a imagem
foi capturada (codec, lente, exposição estourada, foco errado, timing ruim) e só depois
descrever a pessoa. Resolução baixa (1K/medium) produz avatares mais reais que 4K/Max.

## As 6 etapas

Sempre nesta ordem. Nunca pule a etapa 2 (JSON) nem a 5 (validação).

| # | Etapa | Saída |
|---|-------|-------|
| 1 | Print de referência | foto recebida do usuário |
| 2 | JSON fiel da foto | bloco JSON com `capture` primeiro |
| 3 | Prompt iPhone bruto | 3 parágrafos de prosa + negative |
| 4 | Geração da imagem | 9:16, quality medium, 1K |
| 5 | Validação | aprovar ou regerar |
| 6 | Vídeo com fala | ref da imagem aprovada + fala literal |

Detalhe de cada etapa nos arquivos de referência:

- `references/01-json-estrutura.md` — schema completo do JSON, com o bloco `capture`
- `references/02-prompt-iphone.md` — template dos 3 parágrafos + negative prompt completo
- `references/03-geracao-imagem.md` — parâmetros de modelo, por que 1K/medium
- `references/04-video-fala.md` — template de vídeo, Character Reference, blocos de fala
- `references/05-decupagem-blocos.md` — como quebrar um script em blocos de 9–10s
- `references/06-erros-correcoes.md` — registro de bugs reais e as correções que funcionam
- `references/07-formatos-anuncio.md` — os 4 formatos de anúncio e quando usar cada um

## Fluxo operacional

### Quando o usuário manda uma foto

Faça as 4 coisas, nesta ordem, na mesma resposta:

1. **Comando de foto** — uma linha descrevendo o que é
2. **JSON da foto** — fiel, posicional, não genérico
3. **Prompt iPhone** aplicado com a estrutura aprovada
4. **Gerar** a imagem

Não pergunte se pode gerar. Gere.

### Quando o usuário manda um script

1. Decupagem em blocos de 9–10s (`references/05`)
2. Character Reference fixo (`references/04`)
3. Gerar imagem do bloco 1 (hook), mostrar para aprovação
4. Aprovado → gerar os demais blocos mantendo consistência
5. Animar bloco por bloco com a fala literal

### Regra de fidelidade da fala

A fala do bloco é **copiada literalmente** do script. Nada de reescrever, resumir,
"melhorar" ou cortar. Se o modelo engolir palavras, veja `references/06`.

## Regras invioláveis

1. **Nunca gerar vídeo a partir de texto puro.** Sempre passar a imagem aprovada como
   referência. Sem referência, o personagem muda.
2. **Character Reference inteiro em cada chamada.** Os modelos não têm memória entre
   chamadas. Repetir o documento completo (header + Character Reference + Negative +
   Fala + Prompt) no campo `prompt`, não só a linha final.
3. **Referência governa rosto e cabelo, não pose.** Escrever explicitamente:
   `reference used only for face and hair, not for head position or pose`.
4. **Objeto indesejado: apague do prompt positivo.** Negative não resolve. Se não quer
   celular na mão, não mencione celular em lugar nenhum — nem para dizer que não deve
   aparecer.
5. **Pose se resolve declarando o alvo do olhar.** "eyes clearly looking down at the
   note, genuinely absorbed in reading" funciona. Ângulo de pescoço em graus não funciona.
6. **JSON tem que ser posicional.** "cabelo caindo sobre o ombro esquerdo, brilho na
   bochecha direita, armário atrás à esquerda do quadro" — não "cabelo castanho,
   iluminação natural, cozinha".
7. **Sem pele de porcelana.** Parágrafo dedicado de defeitos concretos + negative
   anti-porcelana. Nunca escrever "dewy", "glossy", "radiant", "flawless".
8. **Nunca replicar o rosto de uma pessoa real identificável.** Se o print for de um
   criador real reconhecível, oferecer um avatar com a mesma vibe, não a mesma pessoa.

## Checklist antes de aprovar uma imagem

- [ ] Pele tem poros, manchas, textura irregular visível
- [ ] Algo está levemente fora de foco ou com blur de movimento
- [ ] Alguma área está estourada (highlight clipado)
- [ ] White balance levemente errado (puxado pra azul/amarelo/verde)
- [ ] Timing ruim: boca meio aberta numa sílaba, olho piscando
- [ ] Sem texto, logo legível ou watermark
- [ ] Mãos corretas (sem dedos extras)
- [ ] Enquadramento desajeitado, não composto
- [ ] Não parece que alguém escolheria esse frame

Se tudo marcado: aprovado. Se qualquer item falhar: veja `references/06`.

## Portabilidade

O pipeline é agnóstico de plataforma. As estruturas de JSON, prompt e negative funcionam
em qualquer modelo de imagem/vídeo. `references/03` e `references/04` listam os parâmetros
exatos da Higgsfield (Seedance 2.0/2.5, Kling 3.0, GPT Image 2.5, Nano Banana Pro) e o
equivalente genérico para outras plataformas.
