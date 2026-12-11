# Etapa 2 — JSON fiel da foto

O JSON é a ponte entre o print recebido e o prompt. Ele existe para forçar precisão
posicional. Sem ele, o prompt sai genérico e a imagem sai com cara de IA.

## Regra de ouro

O JSON precisa ser **quase idêntico ao print**. Não categoriza — localiza.

| Errado (genérico) | Certo (posicional) |
|---|---|
| "cabelo castanho ondulado" | "dark brown hair, center part, falling over the left shoulder, right side tucked behind the ear, frizzy strands catching light at the crown" |
| "iluminação natural" | "overcast daylight from a window at camera-left, lighting the left side of her face, right cheek in shadow, nose highlight clipped to white" |
| "cozinha ao fundo" | "kitchen behind her, white upper cabinets occupying the top-right third of the frame, a dark kettle on the counter at lower-right edge, doorway visible as a vertical dark strip at the far left" |
| "camiseta preta" | "plain black cotton crew-neck t-shirt, slightly stretched collar, one fold creasing diagonally across the right shoulder" |

## O bloco `capture` vem primeiro

Esse é o bloco que resolve o realismo. Ele descreve a **câmera e o arquivo**, não a
pessoa. Colocar primeiro no JSON e primeiro no prompt.

```json
{
  "capture": {
    "source": "screenshot of a paused TikTok video, vertical 1080p iPhone front-camera recording",
    "codec_artifacts": "low-bitrate H.264: blocky detail in shadows, visible banding on flat walls, mild sensor noise in midtones, individual hair strands smeared into clumps",
    "lens": "wide-angle front camera, noticeable barrel distortion, soft corners, slight vignetting",
    "exposure": "auto-exposure, highlights clipped to pure white near the window, shadows crushed to flat black under the chin",
    "white_balance": "auto white balance, slightly off toward blue",
    "focus": "slightly soft overall, focus not locked on the eyes, sharpest point is on the shoulder",
    "motion": "mild motion blur on the hand and jaw, subtle handheld shake visible as a soft double edge",
    "timing": "mouth caught half-open mid-syllable, eyes unfocused and mid-blink",
    "contrast": "flat phone-camera contrast, no color grading, no HDR, no tone mapping",
    "smudge": "faint lens haze from a fingerprint, washing out the lower-left corner"
  }
}
```

### Variáveis do `capture` a trocar por foto

- `white_balance` → `toward blue` / `toward yellow` / `toward green`
- `exposure` → nomear **a fonte real** que estoura (janela, lâmpada do teto, céu na porta)
- `motion` → nomear **o elemento que se move** (mão, mandíbula, cabelo, cachorro)
- `focus` → nomear onde o foco errou e caiu
- `smudge` → opcional, usar em ~1 de 3 imagens para não virar padrão

## Schema completo

```json
{
  "capture": { /* como acima — SEMPRE primeiro */ },

  "subject": "woman, early 30s, ordinary appearance, not model-looking",

  "face": {
    "shape": "oval, slightly asymmetric jaw, left side fuller",
    "skin": "visible coarse pores across the nose and inner cheeks, pink blotchiness on the chin and around the nostrils, a healing blemish near the left jaw, faint under-eye darkness, light peach fuzz along the jawline catching the light",
    "makeup": "worn-off day-old makeup, mascara slightly smudged under the right eye, no lipstick, dry skin flaking at the lip edges",
    "eyebrows": "natural, uneven, a few stray hairs above the left brow",
    "eyes": "brown, slightly unfocused, lower lid shadow visible",
    "expression": "mid-word, mouth half-open on a syllable, eyebrows slightly raised"
  },

  "hair": {
    "color": "dark brown with warmer roots",
    "style": "center part, loose waves",
    "position": "falling over the LEFT shoulder in front, right side pushed behind the ear",
    "flaws": "frizzy halo at the crown, a few strands stuck to the cheek, flyaways catching the window light"
  },

  "clothing": {
    "top": "plain black cotton crew-neck t-shirt",
    "condition": "slightly stretched collar, a diagonal crease across the right shoulder",
    "accessories": "thin gold chain, barely visible at the collarbone"
  },

  "pose": {
    "framing": "chest-up, head slightly off-center toward the LEFT of the frame",
    "head": "tilted a few degrees right, chin slightly down",
    "gaze": "eyes on the camera lens",
    "hands": "right hand entering frame at the lower-right edge, blurred",
    "note": "reference used only for face and hair, not for head position or pose"
  },

  "setting": {
    "location": "home kitchen, daytime",
    "background_layout": "white upper cabinets in the top-right third, a dark kettle at the lower-right edge, a vertical dark doorway strip at the far left, countertop clutter out of focus",
    "depth": "background softly out of focus but not creamy — cheap phone bokeh with hard edges"
  },

  "camera": {
    "device": "iPhone front camera, handheld",
    "height": "slightly above eye level, angled down",
    "distance": "arm's length, roughly 50cm",
    "aspect": "9:16 vertical"
  },

  "lighting": {
    "source": "overcast window daylight at camera-left",
    "quality": "flat, uneven, unflattering",
    "clipping": "nose bridge and left cheekbone clipped to white",
    "shadow": "right side of face falls into muddy shadow"
  },

  "image_quality": {
    "resolution_feel": "1080p video frame, not a photograph",
    "sharpness": "soft, no micro-detail",
    "grade": "none — raw camera output"
  }
}
```

## Como extrair o JSON de um print

1. Olhe o print e liste **onde** cada coisa está no quadro (esquerda/direita/alto/baixo).
2. Procure o que está **errado** na foto: estourado, desfocado, torto, cortado. Isso vai
   pro `capture`.
3. Procure defeitos de pele específicos e nomeie a **localização** deles.
4. Nomeie de que lado o cabelo cai e onde o brilho bate.
5. Descreva o fundo por **posição no quadro**, não por nome do ambiente.
6. Nunca escreva adjetivo de beleza. Nunca "linda", "radiante", "perfeita", "dewy".
