# Etapa 6 — Vídeo com fala

## Regra zero

**Nunca gerar vídeo a partir de descrição de texto.** Sempre passar a imagem aprovada
como referência. Sem isso o personagem muda entre blocos e o vídeo é descartável.

## Template de prompt de vídeo (usar sempre este)

Uma frase corrida, preenchendo os campos entre colchetes:

> Handheld iPhone selfie video, vertical, filmed [LOCAL/HORA]. [SUJEITO] [POSIÇÃO]
> talking to the camera, phone held at [ALTURA] looking [ÂNGULO] at them. [CABELO].
> [PELE, ONDE O BRILHO BATE], [MAQUIAGEM], [SOBRANCELHAS], [OLHOS]. They are
> mid-sentence, [TOM], eyes on the camera, [GESTO]. Wearing [ROUPA], [ACESSÓRIOS].
> Behind them [FUNDO], [LUZ, O QUE ESTÁ ESTOURADO]. Subtle handheld shake, natural
> micro-movements, blinking, mouth moving as they speak. Raw unedited phone footage
> look, slight compression, no color grading, no retouching, nothing cinematic.

### Exemplo preenchido

> Handheld iPhone selfie video, vertical, filmed in a home kitchen during overcast
> daylight. A woman in her early 30s standing chest-up slightly left of frame talking to
> the camera, phone held just above eye level looking down at her. Dark brown center-part
> hair falling over her left shoulder with a frizzy halo at the crown. Ordinary matte
> skin with visible pores, shine on the nose bridge and left cheekbone, day-old makeup
> with mascara smudged under the right eye, uneven natural eyebrows, brown eyes slightly
> unfocused. She is mid-sentence, casual and a little rushed, eyes on the camera, free
> hand drifting in and out of the lower frame. Wearing a plain black crew-neck t-shirt
> with a stretched collar, a thin gold chain barely visible. Behind her white upper
> cabinets fill the top-right of the frame, overcast window light from camera-left clips
> her nose bridge to white. Subtle handheld shake, natural micro-movements, blinking,
> mouth moving as she speaks. Raw unedited phone footage look, slight compression, no
> color grading, no retouching, nothing cinematic.

## Movimento — não deixar estático

Se o clipe parecer tripé travado, adicionar:

> subtle natural camera shake, the frame drifting a few pixels, like a real phone
> recording her, not a locked tripod shot

## Alvo do olhar

Pose e olhar se resolvem **declarando o alvo**, não com ângulos técnicos:

- Certo: `eyes clearly looking down at the note, genuinely absorbed in reading`
- Errado: `head rotated 15 degrees downward, neck angled forward`

## Parâmetros Higgsfield por modelo

### Seedance 2.5 — padrão atual

```json
{
  "model": "seedance_2_5",
  "mode": "omni_reference",
  "aspect_ratio": "9:16",
  "resolution": "1080p",
  "prompt": "<documento completo>",
  "medias": [{ "role": "image_references", "value": "<media_id>" }]
}
```

`mode: "t2v"` **rejeita** mídia de referência. Para usar referência é `omni_reference`.

### Seedance 2.0

```json
{
  "model": "seedance_2_0",
  "mode": "std",
  "resolution": "720p",
  "medias": [{ "role": "image_references", "value": "<media_id>" }]
}
```

### Kling 3.0

```json
{
  "model": "kling_3_0",
  "mode": "std",
  "duration": 10,
  "medias": [{ "role": "start_image", "value": "<media_id>" }]
}
```

- `duration` padrão é **5s** — precisa ser passado explicitamente em toda chamada
- Aceita 3–15s
- Aceita **uma só** imagem de referência
- Role é `start_image` (não `image_references`)
- **Não usar `end_image`** — ele cria uma transição de cena indesejada. Para mostrar
  um produto na mão no final, descrever no texto.

## Character Reference — bloco fixo

O modelo não tem memória entre chamadas. O bloco inteiro vai no campo `prompt` de
**cada** geração, não só a linha final.

```
PROJETO: [cliente] — [nome do anúncio]
BLOCO: [n] de [total]

=== CHARACTER REFERENCE ===
[descrição completa e idêntica em todos os blocos: sujeito, rosto, pele com defeitos,
cabelo com lado, roupa, voz/tom, nota de que a referência governa só rosto e cabelo]

=== NEGATIVE ===
[negative completo]

=== FALA ===
"[texto literal do script, sem alterar uma palavra]"

=== PROMPT ===
[template de vídeo preenchido para este bloco]
```

Erro clássico: mandar só a linha `Prompt:`. O Character Reference não entra e o
personagem muda. Mandar o documento inteiro.

## Fidelidade da fala

Modelos engolem e inventam palavras. Mitigações, em ordem de eficácia:

1. Adicionar ao prompt:
   `speaking slowly and clearly, enunciating every single word without skipping any part`
2. Nomear no prompt a frase em risco (normalmente a mais longa ou com nome de produto)
3. Encurtar a duração do bloco
4. Adicionar ao negative: `no skipped words, no omitted words`
5. Auditar o áudio contra o script e regerar só o bloco que falhou

## Equivalente em outras plataformas

| Conceito | Higgsfield | Genérico |
|---|---|---|
| Imagem → vídeo | `mode: omni_reference` + `image_references` | image-to-video / first frame |
| Primeiro frame | Kling `start_image` | init image |
| Duração | `duration` | length / frames |
| Vertical | `aspect_ratio: 9:16` | 1080×1920 |
