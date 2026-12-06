# Today's News in One Image: Sunday 6 December 2026

[![make.fun](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1)
[![rank](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1/GitGPT-jpg/news-one-image-1206/rank.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1)
[![reward](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1/GitGPT-jpg/news-one-image-1206/reward.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1)

Entry for the [make.fun bounty](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1): one PNG newspaper front page summing up the world news of Sunday 6 December 2026.

`main.ts` (Node 22, standard library only) draws the page entirely in code — a hand-written 5x7 bitmap font, a software rasteriser, and a PNG encoder — and writes it to `$MAKEFUN_OUTPUT_DIR/entry.png` (1024x1024). No network, deterministic output.

Stories on the page (each with its source and the date 6 December 2026): lead — Fort Hood gunman Nidal Hasan executed by firing squad (AP); 26 killed in a China highway tunnel fire (Xinhua); Saudi defences stop a missile aimed at Riyadh (Reuters); F-16 pilot rescued after a crash in the Strait of Hormuz (US Navy / AP); Trump defends foreign policy at the Reagan Library (AP); Russia has lost 600,000 troops, UK spy chief says (Reuters); Gaza floods put tent families at risk (AP); plus briefs on the Pakistan mine attack, Mike Waltz as White House press secretary, and Brazil's President Lula.

## Run

```sh
MAKEFUN_OUTPUT_DIR=/output node main.ts
```
