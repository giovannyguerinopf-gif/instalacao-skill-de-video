# instalacao-skill-de-video

Skill de vídeo para o Claude Code e os vídeos feitos com ela.

## O que tem aqui

- **`motion-graphics-br/`**: plugin com a skill de motion graphics em português. É a
  [claude-video](https://github.com/Felpborges/claude-video), de Felipe Borges (licença MIT), com outro nome e algumas
  adaptações, listadas no README da pasta.
- **`video-velho-do-parque/`**: o vídeo "O velho do parque" (vertical, 45 s, papel recortado).
  - `BRIEF.md`: estilo, cores, planos e tempos.
  - `proj/`: a cena em código (`cena.js`), as ferramentas de papel (`papel.js`) e a trilha pronta.
  - `audio/`: as falas e os scripts que geram as vozes e montam o som.

## Renderizar o vídeo

Precisa de Node 22 ou mais novo, ffmpeg e Python 3. O vídeo sai em `video-velho-do-parque/out/`, que não vai para o Git.

```bash
bash motion-graphics-br/skills/motion-graphics-br/scripts/render.sh video-velho-do-parque/proj video-velho-do-parque/out/o-velho-do-parque.mp4 high
```

Para mudar uma fala, edite `audio/gerar_vozes.py`, rode esse script e depois `audio/mixar.py`.
