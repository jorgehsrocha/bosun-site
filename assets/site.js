(() => {
  const q = selector => document.querySelector(selector);
  const en = document.documentElement.lang === "en";
  const t = (pt, english) => en ? english : pt;
  const menu = q("#mobile-menu");
  const links = [...menu.querySelectorAll("a")];
  const targets = links.map(link => q(link.hash));
  menu.onclick = e => { if(e.target.closest("a")) menu.hidePopover() };
  const progress = q("#read-progress");
  let queued = false, previous = "";
  function position() {
    queued = false;
    progress.style.transform = "scaleX("+Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+")";
    const section = targets.findLast(el=>el.getBoundingClientRect().top <= Math.min(280,innerHeight*.34));
    const hash = section ? "#"+section.id : "";
    if (previous===hash) return;
    previous=hash;
    const desktop = {"#comparar":"#fluxo","#revisao":"#interface","#privacidade":"#custos"};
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
     t("Um agente corrige o login enquanto outro implementa a busca. Cada um trabalha em seu próprio worktree. Revise os dois diffs na mesma janela.","Let one agent fix sign-in while another builds search. Use separate worktrees and review both diffs in one window."),
     "acme / web",["fix/login","feat/search","test/checkout"],"git-worktrees/",t("Separar tarefas com Git","Separate tasks with Git")],
    [t("Veja onde o time precisa de você.","See where your team needs you."),
     t("Encontre a revisão que bloqueia o merge, devolva o erro da CI ao agente e confira quais PRs já podem avançar.","Find the review blocking a merge, return the CI failure to the agent and check which PRs are ready to move forward."),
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
  bind("#profiles",index=>{
    const [title,copy,repo,jobs,url,action]=profiles[index];
    q("#case-title").textContent=title;
    q("#case-copy").textContent=copy;
    q("#case-repo").textContent=repo;
    q("#case-link").href = url.startsWith("#") ? url :
      (location.pathname.endsWith("/bosun-teste.html") ? "site/" : location.pathname.endsWith("/proposta.html") ? "../work/site/" : "") +
        (en?"en/":"")+url+(location.protocol==="file:"?"index.html":"");
    q("#case-link").textContent=action+" →";
    const labels=[t("Em execução","Running"), t("Aguarda revisão","Needs review"),t("Concluída","Done")];
    q("#case-shells").replaceChildren(...jobs.map((job,i)=>{
      const shell = document.createElement("div");
      const title = document.createElement("span");
      const command = document.createElement("code");
      title.textContent = "●  ●  ●     Terminal "+(i+1);
      command.textContent = "$ "+job;
      shell.append(title,command);
      return shell;
    }));
    q("#case-list").replaceChildren(...jobs.map((job,i)=>{
      const row=document.createElement("div");
      const name=document.createElement("code"),state=document.createElement("span");
      name.textContent=job;
      state.textContent=labels[i];
      row.append(name,state);
      return row;
    }));
  });
  const switches = [...q("#case-mode").children];
  switches.forEach((button,index)=>button.onclick=()=>{
    switches.forEach(b=>b.setAttribute("aria-pressed",b===button));
    q("#case-shells").hidden = index === 1;
    q(".m-sessions").hidden = index === 0;
  });
  const preview = q("#preview"), expand = q("#vp-expand");
  function setExpanded(open) {
    preview.classList.toggle("is-wide",open);
    expand.setAttribute("aria-pressed",open);
    expand.textContent=open?t("Sair da tela cheia","Exit full screen"):t("Tela cheia","Full screen");
    for(const el of document.querySelectorAll("header#top,footer.wrap,main>section:not(#interface),#interface>div:first-child"))el.inert=open;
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
  for(const a of document.querySelectorAll('a[href$="/"]:not(#case-link)')) {
    if (a.origin !== location.origin || a.hash) continue;
    const slug = a.getAttribute("href");
    const folder = location.pathname.endsWith("/bosun-teste.html") ? "site/" :
      location.pathname.endsWith("/proposta.html") ? "../work/site/" : "";
    a.href = folder +
      (en?"en/":"")+slug+(location.protocol==="file:" ? "index.html":"");
  }
})();
