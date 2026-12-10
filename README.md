# Bosun — site

Landing page do [Bosun](https://usebosun.dev), o app desktop em que um tech lead comanda uma tripulação de agentes de código (Claude Code, Codex e outros) da tarefa ao pull request mergeado.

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

A cada push na `main`, a Action `.github/workflows/deploy.yml` publica o site no Cloudflare Pages (projeto `bosun-site`, em https://usebosun.dev e https://bosun-site-93p.pages.dev; o subdomínio sem sufixo já era de outra conta). Ela usa dois secrets do repositório:

- `CLOUDFLARE_API_TOKEN`: token de API com a permissão **Account › Cloudflare Pages › Edit**.
- `CLOUDFLARE_ACCOUNT_ID`: o ID da conta no Cloudflare.

Sem eles, a Action pula o deploy. O mesmo conteúdo também está no GitHub Pages, em https://jorgehsrocha.github.io/bosun-site/.

## Instaladores

Os botões de download baixam o arquivo direto de `https://releases.usebosun.dev/<arquivo>` (constante `DL` no script do `index.html`): o bucket R2 `buson-releases`, o mesmo do feed de atualização do app. O CI do app (`desktop-release`, a cada tag `v*`) grava ali cópias com nome fixo, sem a versão, para o link não mudar:

| Arquivo | Sistema |
|---|---|
| `Bosun-mac-arm64.dmg` | macOS, Apple silicon |
| `Bosun-mac-x64.dmg` | macOS, Intel |
| `Bosun-windows-x64.exe` | Windows x64 |
| `Bosun-linux-x86_64.AppImage` | Linux x64 |
| `Bosun-linux-amd64.deb` | Debian, Ubuntu |
