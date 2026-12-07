# chuvisco

Demoscene no terminal: plasma, túnel, campo de estrelas e chuva. Sem conteúdo,
só clima — para um popup do Herdr ou uma pausa.

```
▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀
chuvisco · plasma · 1.00×
1-4 cena · ←→ velocidade · q sair
```

## Requisitos

Requer Node 26 — `mise install` respeita o `mise.toml`.

## Uso

```sh
npm install
npm run build
ln -sfn "$PWD/bin/chuvisco" ~/.local/bin/chuvisco
chuvisco
```

Teclas: `1-4` trocam a cena (plasma, túnel, estrelas, chuva), `espaço` passa
para a próxima, `←/→` ajustam a velocidade (0,25× a 4×), `q` sai.

## Popup no Herdr

```toml
[[keys.command]]
key = "prefix+u"
type = "popup"
command = "chuvisco"
description = "chuvisco: demoscene"
width = "95%"
height = "90%"
```

Confira antes que `prefix+u` está livre no seu config e nos defaults.

## Como é feito

Um `drawShader` preenche a tela: a lib chama a função para cada pixel (duas
linhas por célula), mantém as cores em 32 níveis por canal e não aloca a cada
frame. O resto é matemática de seno, hash e distância.
