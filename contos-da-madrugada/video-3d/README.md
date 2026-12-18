# O Poste 13 — vídeo em 3D (Contos da Madrugada)

Conto original em animação 3D toon: cidade à noite, poste que pisca três vezes, uma coisa magra
que escuta nas janelas. Mesmo jeito de fazer dos shorts "Na Minha Cidade": mundo em three.js com
contorno de tinta e personagens 2D de cabeça de feijão em cartões.

- **Ferramentas:** Remotion 4 + `@remotion/three` + three.js 0.170 + `postprocessing`.
- **Base (MIT):** `src/toon.ts` e `src/ink.ts` vêm de mromidev/claude-animated-shorts (licença em `src/LICENSE-claude-animated-shorts.txt`).
- **Voz:** Kokoro (`pm_alex`, velocidade 1.1) com `como-funciona/ferramentas/falar.py`; tempos das palavras em `src/words.json` (`alinhar.py`).
- **Sons:** `sfx/gerar_sfx.py` sintetiza passos, estalo do poste, latido, grilos, toque e susto; drone, batidas e coração vêm de `../video/public/sfx`.

## Arquivos

| Arquivo | O que tem |
|---|---|
| `narracao.txt` | texto falado (com as grafias para o Kokoro: "frésta", "línqui da bío") |
| `src/timeline.ts` | momentos da história presos às palavras da narração, passos, piscadas do poste |
| `src/world.ts` | rua, casas, sala da avó, casa do seu Tião, postes, fios, árvores |
| `src/monster.ts` | a coisa (rig de grupos: pernas que agacham de aranha, braço que entra na janela, sorriso) |
| `src/cards.ts` | menino, avó e cachorro em 2D (cartões que olham para a câmera) |
| `src/story.ts` | os 19 planos de câmera e o estado do mundo a cada instante |
| `src/Video.tsx` | cena 3D + pós-processamento, legenda, fresta da cortina, celular, cartões finais, sons |

## Como rodar

```bash
npm install
npx tsc --noEmit -p .
node scripts/stills.mjs /tmp/st_ 3,39,62.6 0.4   # fotos de conferência (segundos, escala)
npx remotion render Poste13 out/poste13-bruto.mp4 --concurrency=3   # ~40 min na nuvem
ffmpeg -i out/poste13-bruto.mp4 -c:v libx264 -crf 24 -preset slow -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 160k out/poste13.mp4
```

`POST='{"ink":false}'` (ou `bloom`, `composer`) desliga partes do pós nas fotos; `POST='{"cam":{"pos":[x,y,z],"look":[x,y,z],"fov":50}}'` olha a cena de outro ponto.

## Pegadinhas

- O `<EffectComposer>` do `@react-three/postprocessing` sai **preto** no render do Remotion com swangle. O composer é montado à mão (`postprocessing` direto) e renderizado num `useFrame(..., 1)`.
- O monstro escuro some contra as casas à noite: corpo cinza-azulado médio (#5a5d6b), não preto.
- Plano pela fresta olhando rente à fachada: a veneziana da própria janela tapa a vista. A câmera fica 0,2 m para fora da parede.
