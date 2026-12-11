# Etapa 3 — Prompt iPhone bruto

O prompt é **prosa corrida**, não lista de atributos. Três parágrafos, nesta ordem fixa.
A ordem importa: o modelo pesa mais o que vem primeiro, então a degradação da captura
precisa abrir o prompt.

## Estrutura dos 3 parágrafos

### Parágrafo 1 — Captura (abre o prompt)

Descreve o arquivo e a câmera. Termina sempre com a frase-âncora.

> A screenshot from a paused TikTok video — a vertical 1080p clip recorded on an iPhone
> front camera. Low-bitrate H.264 compression: blocky detail in the shadows, visible
> banding across the flat wall, mild sensor noise in the midtones, hair strands smeared
> into clumps instead of individual hairs. Wide-angle front lens with noticeable barrel
> distortion and soft corners. Auto-exposure has clipped the highlights to pure white
> near the window and crushed the shadows under her chin to flat black. Auto white
> balance is slightly off toward blue. Focus is soft and never locked on her eyes.
> Mild motion blur on her jaw and a subtle handheld double-edge. Flat phone-camera
> contrast, no color grading, no HDR. **Nothing about this looks professional.**

### Parágrafo 2 — Pele (o parágrafo anti-porcelana)

Este parágrafo existe só para destruir a pele de boneca. Sempre defeitos **concretos e
localizados**. Nunca "textura natural" ou "pele realista" — isso não faz nada.

> Her skin is ordinary human skin seen in flat daylight, not a beauty shot. Coarse
> visible pores across the nose and inner cheeks. Pink blotchiness on the chin and
> around the nostrils. A small healing spot near the left jaw and a faint older mark on
> the forehead. Faint under-eye darkness and fine creases at the outer corners. Light
> peach fuzz along the jawline catching the window light. Day-old makeup, mascara
> slightly smudged under the right eye, no lipstick, dry flaking skin at the lip edges.
> The texture is matte and slightly rough, uneven in tone from the cheeks to the neck.

### Parágrafo 3 — Cena

Cabelo (com lado), expressão (mid-word), roupa, fundo (com posições no quadro),
iluminação (com o que estoura). Termina com a frase-âncora de timing.

> Dark brown hair with a center part, falling over her left shoulder in front and pushed
> behind her right ear, with a frizzy halo at the crown and a few strands stuck to her
> cheek. She is mid-sentence, mouth half-open on a syllable, eyebrows slightly raised,
> eyes on the lens but unfocused. Plain black cotton crew-neck t-shirt with a stretched
> collar and a diagonal crease across the right shoulder. Behind her, white upper
> cabinets fill the top-right third of the frame, a dark kettle sits at the lower-right
> edge, and a vertical dark doorway strip runs down the far left. Overcast window
> daylight from camera-left lights her left cheek and clips her nose bridge to white,
> while the right side of her face falls into muddy shadow. Chest-up framing, head
> slightly left of center, phone held just above eye level and angled down.
> **Awkward mid-motion timing, the kind of unflattering frame nobody would choose on purpose.**

## Negative prompt (imagem) — usar completo

```
no porcelain skin, no doll-like face, no airbrushed skin, no smooth flawless complexion,
no poreless skin, no waxy skin, no plastic skin, no glass skin, no beauty filter,
no skin smoothing, no glowing dewy highlight, no editorial makeup, no symmetrical features,
no retouching, no text, no watermark, no captions, no readable logos, no studio lighting,
no professional photography, no posed portrait, no sharp crisp high-resolution detail,
no cinematic look, no DSLR quality, no even skin tone, no corrected white balance, no HDR,
no distorted hands, no extra fingers
```

## Palavras proibidas no prompt positivo

Estas palavras puxam o modelo direto pra estética de beauty shot:

`dewy`, `glossy`, `radiant`, `glowing`, `flawless`, `smooth`, `luminous`, `porcelain`,
`sculpted`, `striking`, `beautiful`, `stunning`, `pristine`, `crisp`, `cinematic`,
`high-resolution`, `4K`, `professional`, `studio`, `editorial`

## Objetos indesejados

Se o usuário não quer um objeto na cena (celular na mão, por exemplo): **apagar toda
menção ao objeto do prompt positivo**. Inclusive frases que explicam que ele não deve
aparecer ou como não deve ser segurado. Mencionar o objeto — mesmo negando — faz ele
aparecer. Negative prompt sozinho não resolve.

## Quando o usuário pede "prompt bruto esqueleto"

Ele quer o template sem negative embutido e sem enfeite. Entregar assim:

```
A photorealistic iPhone photo of [SUJEITO], [IDADE], [LOCAL/HORA].
[CAPTURA: compressão, lente, exposição, white balance, foco, motion, contraste].
[PELE: defeitos concretos e localizados].
[CABELO: cor, risca, de que lado cai, defeitos].
[EXPRESSÃO: mid-word, o que a boca e os olhos estão fazendo].
[ROUPA: peça, condição, acessório].
[FUNDO: o que está em cada parte do quadro].
[LUZ: fonte, de que lado, o que estoura, onde cai a sombra].
[ENQUADRAMENTO: altura do celular, ângulo, distância].
Awkward mid-motion timing, the kind of unflattering frame nobody would choose on purpose.
```
