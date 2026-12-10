# Bosun — site

Landing page do [Bosun](https://jorgehsrocha.github.io/bosun-site/), o app desktop em que um tech lead comanda uma tripulação de agentes de código (Claude Code, Codex e outros) da tarefa ao pull request mergeado.

Página estática: HTML, CSS e JS num único `index.html`, sem build. Textos em inglês e português, com seletor de idioma.

## Rodar localmente

```bash
python3 -m http.server 8080
```

Abra http://localhost:8080.

## Estrutura

- `index.html`: a página inteira (estilos, textos dos dois idiomas e scripts do carrossel e do download).
- `assets/`: telas reais do app (dados de exemplo), mascotes, ícone e favicon. A origem de cada imagem está gravada no próprio PNG ou no `.json` ao lado dela.

## Publicação

O site é servido pelo GitHub Pages a partir da branch `main`. O endereço dos instaladores fica na constante `RELEASES`, no script do `index.html`.
