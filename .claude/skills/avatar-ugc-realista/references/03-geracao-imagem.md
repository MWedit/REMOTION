# Etapa 4 — Geração da imagem

## Por que 1K / medium

Contraintuitivo e central: **resolução alta mata o realismo**. Em 4K/Max o modelo tem
pixels sobrando e os gasta em micro-detalhe limpo — poros perfeitos, fios individuais,
pele uniforme. O resultado fica nítido e falso.

Em 1K/medium o modelo é obrigado a borrar, agrupar e comprimir — exatamente o que um
frame de vídeo de celular faz. O artefato é o realismo.

| Objetivo | quality | resolution |
|---|---|---|
| Avatar UGC realista (padrão) | `medium` | `1k` |
| Produto / packshot limpo | `high` | `2k` |
| Nunca para avatar | `max` | `4k` |

## Parâmetros Higgsfield — GPT Image 2.5

```json
{
  "model": "gpt_image_2_5",
  "variant": "sunburst",
  "aspect_ratio": "9:16",
  "quality": "medium",
  "resolution": "1k",
  "prompt": "<os 3 parágrafos>",
  "negative_prompt": "<negative completo>",
  "medias": [{ "role": "image_references", "value": "<media_id>" }]
}
```

- `variant`: `sunburst` (padrão) ou `flare`
- `quality`: `low` | `medium` | `high` | `xhigh` | `max`
- `resolution`: `1k` | `2k` | `4k`
- role de referência: **`image_references`**

## Parâmetros Higgsfield — Nano Banana Pro

Usar para imagens de hook com texto/pergunta na tela e para variações rápidas.
Aceita `4k`, mas para avatar manter `1k`.

## Subir a imagem de referência

Nunca descrever o personagem em texto e esperar consistência. Subir a foto real:

1. `media_upload` → `curl PUT` → `media_confirm` (se o arquivo está legível no sandbox)
2. Ou `media_upload_widget` como **única tool da chamada** (se não está)
3. Guardar o `media_id` e reusar em **todas** as gerações daquele personagem

## Aviso de preset

A Higgsfield às vezes detecta um preset no prompt e devolve um aviso em vez de gerar
("IN THE DARK", "ELEVATE" etc). Reenviar a mesma chamada com:

```json
{ "declined_preset_id": "<id devolvido no aviso>" }
```

## Variação sem perder o personagem

Quando o usuário pedir "mais três de ângulos diferentes" ou "outra roupa":

- Manter o **mesmo `media_id`** como `image_references`
- Trocar no prompt: ângulo da câmera, pose, cenário, roupa
- Manter a linha `reference used only for face and hair, not for head position or pose`
- Não deixar ela olhando fixo pro lado em todas — variar o alvo do olhar

## Equivalente em outras plataformas

| Conceito | Higgsfield | Genérico |
|---|---|---|
| Referência de rosto | `medias: [{role: "image_references"}]` | image-to-image / IP-Adapter / character reference |
| Proporção vertical | `aspect_ratio: "9:16"` | 1080×1920 |
| Qualidade baixa de propósito | `quality: medium`, `resolution: 1k` | menos steps, resolução base, sem upscale |
| Negative | `negative_prompt` | negative prompt / exclude |

O prompt e o negative deste pipeline são portáveis sem mudança. Só os nomes de parâmetro
mudam.
