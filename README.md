# Bosun — site

Landing page do [Bosun](https://usebosun.dev), o app desktop para coordenar agentes de código em paralelo, do backlog à produção.

Site estático em HTML, CSS e JS, sem etapa de compilação. Textos em inglês e português, com seletor de idioma.

## Rodar localmente

```bash
python3 -m http.server 8080
```

Abra http://localhost:8080.

## Estrutura

- `index.html` contém a página inicial, as demonstrações e os links dos instaladores.
- `assets/` reúne scripts, estilos, ilustrações, imagens e fontes com suas licenças.
- Os guias em português ficam em pastas na raiz. As versões em inglês ficam em `en/`. Ao incluir uma página, atualize também `sitemap.xml`.

## Prévia do app

A seção `#produto` usa telas do Bosun com dados fictícios, em português e inglês, em telas acima de 895 px. Em telas menores, a página segue diretamente para as integrações. O arquivo `assets/preview.js` inclui as telas e controla o avanço automático e a seleção de etapas. A demonstração funciona sem conexão com o backend do app.

## Publicação

A cada push na `main`, a Action `.github/workflows/deploy.yml` publica o site no Cloudflare Pages (projeto `bosun-site`, em https://usebosun.dev e https://bosun-site-93p.pages.dev; o subdomínio sem sufixo já era de outra conta). Ela usa dois secrets do repositório:

- `CLOUDFLARE_API_TOKEN`: token de API com a permissão **Account › Cloudflare Pages › Edit**.
- `CLOUDFLARE_ACCOUNT_ID`: o ID da conta no Cloudflare.

Sem eles, a Action pula o deploy. O mesmo conteúdo também está no GitHub Pages, em https://jorgehsrocha.github.io/bosun-site/.

## Instaladores

Os botões de download baixam o arquivo direto de `https://releases.usebosun.dev/<arquivo>` (links na seção `#download` do `index.html`): o bucket R2 `buson-releases`, o mesmo do feed de atualização do app. O release local do app (`npm run release -- <versão>` no `bosun-app`, JOR-348) grava ali cópias com nome fixo, sem a versão, para o link não mudar:

| Arquivo | Sistema |
|---|---|
| `Bosun-mac-arm64.dmg` | macOS, Apple silicon |
| `Bosun-mac-x64.dmg` | macOS, Intel |
| `Bosun-windows-x64.exe` | Windows x64 |
| `Bosun-linux-x86_64.AppImage` | Linux x64 |
| `Bosun-linux-amd64.deb` | Debian, Ubuntu |

## Histórico de versões

A cada release do app, registre a versão no site:

```bash
node scripts/changelog.mjs 0.5.9 --pt "Texto em português." --en "English text." [--date 2026-12-22]
```

O script inclui a versão no topo de `changelog/` e `en/changelog/` e renumera as seções. Os textos aceitam HTML (links) e também `@arquivo`. Linhas iniciadas por `- ` viram uma lista de novidades. Sem `--date`, vale a data de hoje. Confira localmente e faça commit e push na `main`.
