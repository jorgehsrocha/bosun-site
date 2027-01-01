(() => {
  const q = selector => document.querySelector(selector);
  const en = document.documentElement.lang === "en";
  const t = (pt, english) => en ? english : pt;
  // Carrega a demonstração apenas quando o layout exibe a prévia.
  const demoObserver = new ResizeObserver(([entry]) => {
    if (!entry.contentRect.width) return;
    demoObserver.disconnect();
    const script = document.createElement("script");
    script.src = "assets/preview.js?v=desktop-preview";
    document.head.append(script);
  });
  demoObserver.observe(q("#produto"));

  const menu = q("#mobile-menu");
  const links = [...menu.querySelectorAll("a")];
  const targets = links.map(link => q(link.hash));
  menu.onclick = e => { if(e.target.closest("a")) menu.hidePopover() };
  const progress = q("#read-progress");
  let queued = false, previous = "";
  function position() {
    queued = false;
    progress.style.transform = "scaleX("+Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+")";
    const section = targets.findLast(el=>el.getClientRects().length && el.getBoundingClientRect().top <= Math.min(280,innerHeight*.34));
    const hash = section ? "#"+section.id : "";
    if (previous===hash) return;
    previous=hash;
    const desktop = {"#comparar":"#fluxo","#privacidade":"#custos"};
    for(const a of document.querySelectorAll("header nav a,#mobile-menu a")) {
      if(a.hash===(a.closest("nav") ? desktop[hash] || hash : hash)) a.setAttribute("aria-current","location");
      else a.removeAttribute("aria-current");
    }
  }
  function refresh() { if(!queued) requestAnimationFrame(position); queued=true }
  window.addEventListener("scroll",refresh,{passive:true});
  new ResizeObserver(refresh).observe(document.body);
  position();

  // Não inferir arquitetura a partir da plataforma, especialmente no macOS.
  const ua = navigator.userAgentData?.platform || navigator.platform || "";
  const handheld = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Mac/.test(ua) && navigator.maxTouchPoints>1);
  const platform = handheld ? -1 : [/mac/i,/win/i,/linux/i].findIndex(regex=>regex.test(ua));
  const systems = q("#download .m-choices");
  systems.hidden = false;
  bind("#download .m-choices", index => {
    const selected = systems.children[index];
    for (const panel of document.querySelectorAll("#download .installer-links")) {
      panel.hidden = panel.id !== selected.getAttribute("aria-controls");
    }
    if (platform >= 0) {
      q("#get-bosun span").textContent = t("Baixar para ", "Download for ") + selected.textContent.trim();
    }
  }, Math.max(0, platform));
  const profiles = [
    [t("Corrija um bug enquanto desenvolve uma funcionalidade.","A bug fix and a feature in parallel."),
     t("Um agente corrige o login enquanto outro implementa a busca. Use worktrees separados e consulte o Radar de conflitos para ver se os dois editaram o mesmo arquivo.","Let one agent fix sign-in while another builds search. Use separate worktrees and check Conflict Radar to see if they edited the same file."),
     "acme / web",["fix/login","feat/search","test/checkout"],"git-worktrees/",t("Separar tarefas com Git","Separate tasks with Git")],
    [t("Veja onde o time precisa de você.","See where your team needs you."),
     t("Defina os testes obrigatórios em Quality Gates e consulte os resultados em cada tarefa. Se a CI falhar, escolha quais verificações o agente pode corrigir.","Set required tests in Quality Gates and check results on each task. If CI fails, choose which checks the agent can fix."),
     "acme / team",["PR #248 · checkout","PR #250 · auth","PR #251 · billing"],"#revisao",t("Testar a revisão","Try the review")],
    [t("Um espaço para cada cliente.","A workspace for each client."),
     t("Separe os repositórios por cliente. Confira o custo estimado das sessões antes de começar o próximo trabalho.","Keep each client’s repositories together. Check estimated session costs before taking on the next project."),
     "flora / store",["fix/cart","feat/delivery","test/orders"],"#custos",t("Ver custos por agente","See agent costs")]
  ];
  function bind(selector, render, initial = 0) {
    const options = [...q(selector).children];
    options.forEach((button,index)=>button.onclick=()=>{
      options.forEach(b=>b.setAttribute("aria-pressed", b===button));
      render(index);
    });
    options[initial].click();
  }
  const tasks = [
    [t("Corrigir login","Fix sign-in"),t("Adicionar busca","Add search"),t("Testar checkout","Test checkout")],
    [t("Verificar checkout","Check checkout"),t("Revisar acesso","Review auth"),t("Validar cobrança","Verify billing")],
    [t("Corrigir carrinho","Fix cart"),t("Calcular entrega","Estimate delivery"),t("Testar pedidos","Test orders")]
  ];
  const caseIcons = [
    "M2 12h5l3-8 4 16 3-8h5",
    "M3 12Q12-3 21 12Q12 27 3 12ZM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
    "M4 12l5 5L20 6"
  ];
  const branchIcon = "M6 8v8m0 0c0-6 12 0 12-8M3 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M3 19a3 3 0 1 0 6 0 3 3 0 1 0-6 0M15 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0";
  const caseIcon = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  // Sobrepor os textos reserva a altura do mais longo sem medir o DOM.
  const stories = profiles.map(([title,copy]) => {
    const story = document.createElement("div");
    story.innerHTML = `<h3>${title}</h3><p>${copy}</p>`;
    q("#case-stories").append(story);
    return story;
  });
  function renderProfile(index) {
    const [,,repo,jobs,url,action]=profiles[index];
    stories.forEach((story,i)=>story.setAttribute("aria-hidden", i !== index));
    q("#case-repo").textContent=repo;
    q("#case-link").href = url.startsWith("#") ? url :
      (location.pathname.endsWith("/bosun-teste.html") ? "site/" : location.pathname.endsWith("/proposta.html") ? "../work/site/" : "") +
        (en?"en/":"")+url+(location.protocol==="file:"?"index.html":"");
    q("#case-link").textContent=action+" →";
    const labels=[t("Em execução","Running"), t("Aguarda revisão","Needs review"),t("Concluída","Done")];
    const agents = ["Claude Code","Codex","Gemini CLI"];
    q("#case-shells").replaceChildren(...jobs.map((job,i)=>{
      const shell = document.createElement("div");
      shell.innerHTML = `<span><i></i>Terminal 0${i+1} · ${agents[i]}</span>
        <code><b>❯</b> ${job} <small>${labels[i]}</small></code>`;
      return shell;
    }));
    q("#case-list").replaceChildren(...jobs.map((job,i)=>{
      const row = document.createElement("div");
      row.innerHTML = `<span class="case-icon">${caseIcon(caseIcons[i])}</span>
        <span class="case-task">${tasks[index][i]}
          <code>${caseIcon(branchIcon)}${job}</code>
        </span>
        <span class="case-state">${labels[i]}</span>`;
      return row;
    }));
  }

  const profileButtons = [...q("#profiles").children];
  const modes = [...q("#case-mode").children];
  const playback = q("#case-playback");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const caseLink = q("#case-link");
  let profile = 0, bosun = motion.matches, paused = motion.matches, visible = false;
  let timer;

  function scheduleCase() {
    clearTimeout(timer);
    const running = visible && !document.hidden && !paused && !caseLink.matches(":focus,:hover");
    caseLink.parentElement.setAttribute("aria-live",running ? "off" : "polite");
    if (!running) return;
    timer = setTimeout(() => {
      if (bosun) selectProfile((profile+1) % profiles.length);
      else showMode(true);
    }, bosun ? 4500 : 3000);
  }

  function showMode(unified) {
    bosun = unified;
    modes.forEach((button,i)=>button.setAttribute("aria-pressed", (i === 1) === bosun));
    q("#case-shells").setAttribute("aria-hidden", bosun);
    q(".m-sessions").setAttribute("aria-hidden", !bosun);
    scheduleCase();
  }

  function selectProfile(index) {
    profile = index;
    profileButtons.forEach((button,i)=>button.setAttribute("aria-pressed",i === profile));
    renderProfile(profile);
    showMode(paused ? bosun : false);
  }

  function setPaused(value) {
    paused = value;
    playback.title = paused ? t("Reproduzir casos de uso","Play use cases") : t("Pausar casos de uso","Pause use cases");
    playback.setAttribute("aria-label", playback.title);
    playback.querySelector("path").setAttribute("d", paused ? "M7 4L19 12L7 20Z" : "M8 5V19M16 5V19");
    scheduleCase();
  }

  profileButtons.forEach((button,i)=>button.onclick=()=>selectProfile(i));
  modes.forEach((button,i)=>button.onclick=()=>showMode(i === 1));
  playback.onclick = () => setPaused(!paused);
  selectProfile(0);
  setPaused(paused);
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting;
    scheduleCase();
  }, {rootMargin:"-80px 0px -10% 0px"}).observe(q(".m-switcher"));
  motion.addEventListener("change",()=>setPaused(motion.matches));
  document.addEventListener("visibilitychange",scheduleCase);
  for (const event of ["mouseenter","mouseleave","focus","blur"]) caseLink.addEventListener(event,scheduleCase);

  const preview = q("#preview"), expand = q("#vp-expand");
  function setExpanded(open) {
    preview.classList.toggle("is-wide",open);
    expand.setAttribute("aria-pressed",open);
    expand.textContent=open?t("Sair da tela cheia","Exit full screen"):t("Tela cheia","Full screen");
    for(const el of document.querySelectorAll("header#top,footer.wrap,main>section,.workbench>section:not(#interface),#interface>div:first-child"))el.inert=open;
    expand.focus({preventScroll:true});
  }
  expand.onclick=()=>setExpanded(!preview.classList.contains("is-wide"));
  window.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&preview.classList.contains("is-wide"))setExpanded(false);
  });
  // Sinais locais para integração opcional com métricas, sem coleta de texto ou tráfego externo.
  function signal(action,source) {
    document.dispatchEvent(new CustomEvent("bosun:marketing",{detail:{action,source,lang:t("pt","en")}}));
  }
  document.addEventListener("click",e=>{
    const el=e.target.closest("a,button");
    if(!el || !e.isTrusted)return;
    if(el.hostname==="releases.usebosun.dev") signal("installer_click",el.pathname.split("/").pop());
    else if(el.hash==="#baixar") signal("download_intent",el.closest("section")?.id||el.closest("header,footer")?.tagName||"hero");
    else if(el.matches(".stages button,.vp-switch button,#profiles button,#case-mode button,#vp-expand")) signal("demo_click",el.closest("section")?.id||"produto");
  });
  // Propagar o idioma também quando o visitante usa ?lang= sem armazenamento local.
  for(const a of document.querySelectorAll('a[href$="/"]:not(#case-link), a[href*="/#"]')) {
    if (a.origin !== location.origin) continue;
    const slug = a.getAttribute("href").split("#")[0];
    const folder = location.pathname.endsWith("/bosun-teste.html") ? "site/" :
      location.pathname.endsWith("/proposta.html") ? "../work/site/" : "";
    a.href = folder +
      (en?"en/":"")+slug+(location.protocol==="file:" ? "index.html":"")+a.hash;
  }
})();

// Cada célula pulsa em um ritmo próprio, somente enquanto o mosaico está visível.
(() => {
  const canvas = document.querySelector("#comparar .activity");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const mobile = matchMedia("(max-width: 760px)");
  let visible = false;
  let timer;
  let cells = [];

  function resize() {
    const step = mobile.matches ? 14 : 19;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * scale;
    canvas.height = canvas.clientHeight * scale;
    ctx.scale(scale, scale);
    cells = [];
    for (let x = canvas.clientWidth - step; x > -step; x -= step) {
      for (let y = 0; y < canvas.clientHeight; y += step) {
        const tile = new Path2D();
        tile.roundRect(x, y, step - 4, step - 4, 3);
        cells.push({ tile, phase: Math.random(), period: 2400 + Math.random() * 4300, peak: .3 + Math.random() * .6 });
      }
    }
  }

  function draw() {
    const now = performance.now();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = getComputedStyle(canvas).getPropertyValue("--accent-text");
    for (const { tile, phase, period, peak } of cells) {
      const t = (now / period + phase) % 1;
      const pulse = t < .32 ? Math.sin(Math.PI * t / .32) ** 2 : 0;
      ctx.globalAlpha = .11 + peak * pulse;
      ctx.fill(tile);
    }
  }

  function update() {
    clearInterval(timer);
    if (!visible || !motion.matches || document.hidden) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }
    resize();
    draw();
    timer = setInterval(draw, 50);
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);
  new ResizeObserver(update).observe(canvas);
  motion.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
})();
