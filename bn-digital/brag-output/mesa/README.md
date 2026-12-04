# Vídeos "mesa" da BN Digital

Feitos a partir de dois TikToks de referência (só as ideias, texto e imagens são nossos). Vertical 1080×1920, 30 fps, texto e trilha original (sem voz).

| Arquivo | O que é |
|---|---|
| `cardapio-na-mesa.mp4` (19,2 s) + `.jpg` | a placa de cardápio na mesa: encosta o celular, o cardápio abre, sem aplicativo, a placa continua a mesma quando o preço muda |
| `cliente-chama-equipe-atende.mp4` (25,4 s) + `.jpg` | placa por mesa que abre o WhatsApp do restaurante com a mensagem pronta (cardápio, chamar o garçom, pedir a conta) |
| `share-copy-mesa.txt` | legendas prontas |

A placa e a tela do WhatsApp são **exemplos** (marcadas no vídeo). A placa por mesa com mensagem pronta funciona assim: a placa abre `wa.me/<número do restaurante>?text=Mesa 5: chamar o garçom`; o restaurante precisa acompanhar o WhatsApp. Confirme com o cliente antes de prometer.

Fonte em `../fonte/mesa/` (`build_mesa.py` gera as duas composições, `capture_mesa.cjs` captura os quadros, `synth_mesa.py` + `cfg_a.json`/`cfg_b.json` geram a trilha). Para refazer: na pasta `bn-digital`, `python3 -m http.server 8765`; copie `fonte/mesa/*` para `brag-output/work/`, rode `python3 build_mesa.py`, `node capture_mesa.cjs a frames 30 19.2 mesa-a/frames` (e `b ... 25.4`), `python3 ../synth_mesa.py ../cfg_a.json` dentro de cada `mesa-x` e o `ffmpeg`.
