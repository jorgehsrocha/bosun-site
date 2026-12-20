# Bosun — site

Landing page do [Bosun](https://usebosun.dev), o app desktop para coordenar agentes de código em paralelo, do backlog à produção.

Página estática: HTML, CSS e JS num único `index.html`, sem build. Textos em inglês e português, com seletor de idioma.

## Rodar localmente

```bash
python3 -m http.server 8080
```

Abra http://localhost:8080.

## Estrutura

- `index.html`: a página inteira (estilos, textos dos dois idiomas e demonstrações interativas e links dos instaladores).
- `assets/`: ilustração do farol, ícones, imagens, fontes e suas licenças.

## Prévia do app

A seção `#produto` usa capturas do Bosun no modo mock, com dados de exemplo em português e inglês. As interações alternam imagens em `assets/demo/{pt,en}/`. A prévia funciona sem conexão com o backend do app.

Para atualizar as capturas, use o tema escuro e escala de dispositivo 2×. Em uma janela de 1344 × 820 px, capture a barra lateral (336 px), a conversa (591 px) e o painel da direita (417 px) separadamente. A conversa compacta usa uma janela de 390 × 720 px. Se a interface mudar, confira as áreas clicáveis das sessões, tarefas e abas em ambos os idiomas. Use apenas contas e repositórios fictícios.

## Publicação

A cada push na `main`, a Action `.github/workflows/deploy.yml` publica o site no Cloudflare Pages (projeto `bosun-site`, em https://usebosun.dev e https://bosun-site-93p.pages.dev; o subdomínio sem sufixo já era de outra conta). Ela usa dois secrets do repositório:

- `CLOUDFLARE_API_TOKEN`: token de API com a permissão **Account › Cloudflare Pages › Edit**.
- `CLOUDFLARE_ACCOUNT_ID`: o ID da conta no Cloudflare.

Sem eles, a Action pula o deploy. O mesmo conteúdo também está no GitHub Pages, em https://jorgehsrocha.github.io/bosun-site/.

## Instaladores

Os botões de download baixam o arquivo direto de `https://releases.usebosun.dev/<arquivo>` (links na seção `#download` do `index.html`): o bucket R2 `buson-releases`, o mesmo do feed de atualização do app. O CI do app (`desktop-release`, a cada tag `v*`) grava ali cópias com nome fixo, sem a versão, para o link não mudar:

| Arquivo | Sistema |
|---|---|
| `Bosun-mac-arm64.dmg` | macOS, Apple silicon |
| `Bosun-mac-x64.dmg` | macOS, Intel |
| `Bosun-windows-x64.exe` | Windows x64 |
| `Bosun-linux-x86_64.AppImage` | Linux x64 |
| `Bosun-linux-amd64.deb` | Debian, Ubuntu |
