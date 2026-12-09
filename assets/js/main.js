/* =========================================================
   E Lá Vamos Nós Viagens — monta as páginas a partir dos
   arquivos da pasta /data (editados pelo painel /admin).
   ========================================================= */
(function () {
  "use strict";

  const pagina = document.body.dataset.pagina;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

  // ---------- utilidades ----------
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const md = (s) => (window.marked ? window.marked.parse(String(s || "")) : esc(s));
  const brl = (v) => Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  const brlCentavos = (v) => Number(v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const param = (n) => new URLSearchParams(location.search).get(n);
  const cache = {};
  const carregar = (nome) => (cache[nome] ||= fetch(`data/${nome}.json`, { cache: "no-cache" }).then((r) => {
    if (!r.ok) throw new Error(`Não foi possível carregar data/${nome}.json (erro ${r.status}).`);
    return r.json();
  }));
  // api.whatsapp.com/send preserva o texto também no WhatsApp Web e no aplicativo de computador
  const linkWhats = (cfg, msg) => `https://api.whatsapp.com/send?phone=${cfg.whatsapp}&text=${encodeURIComponent(msg || cfg.whatsapp_mensagem || "")}`;
  // abre o link como um clique normal (não é bloqueado como pop-up no celular)
  const abrirLink = (url) => {
    const a = document.createElement("a");
    a.href = url; a.target = "_blank"; a.rel = "noopener";
    document.body.appendChild(a); a.click(); a.remove();
  };

  // ---------- cabeçalho e rodapé (iguais em todas as páginas) ----------
  const MENU = [
    ["home", "index.html", "Home"],
    ["destinos", "destinos.html", "Destinos"],
    ["novidades", "novidades.html", "Novidades"],
    ["sobre", "sobre.html", "Sobre nós"],
    ["servico", "nosso-servico.html", "Nosso Serviço"],
    ["contato", "contato.html", "Fale conosco"],
  ];

  function marcaHTML(cfg, logo) {
    return `<a class="marca" href="index.html" aria-label="${esc(cfg.nome)} ${esc(cfg.subtitulo)} – página inicial">
      <img src="${logo}" alt="" width="40" height="54">
      <span class="marca-texto"><span class="marca-nome">${esc(cfg.nome)}</span><span class="marca-sub">${esc(cfg.subtitulo)}</span></span>
    </a>`;
  }

  function montarCabecalho(cfg) {
    const itens = MENU.map(([id, href, txt]) =>
      `<li class="nav-item"><a class="nav-link${id === pagina ? " active" : ""}" href="${href}"${id === pagina ? ' aria-current="page"' : ""}>${txt}</a></li>`).join("");
    $("#topo").innerHTML = `
      <header class="cabecalho" id="cabecalho">
      <div class="topbar d-none d-md-block">
        <div class="container d-flex justify-content-between align-items-center py-2">
          <div class="d-flex gap-4">
            <a href="${linkWhats(cfg)}" target="_blank" rel="noopener"><i class="bi bi-whatsapp me-1"></i>${esc(cfg.whatsapp_exibicao)}</a>
            <a href="mailto:${esc(cfg.email)}"><i class="bi bi-envelope me-1"></i>${esc(cfg.email)}</a>
          </div>
          <div class="redes">
            <a href="${esc(cfg.instagram)}" target="_blank" rel="noopener" aria-label="Instagram"><i class="bi bi-instagram"></i></a>
            <a href="${esc(cfg.facebook)}" target="_blank" rel="noopener" aria-label="Facebook"><i class="bi bi-facebook"></i></a>
          </div>
        </div>
      </div>
      <nav class="navbar navbar-expand-lg navbar-site">
        <div class="container">
          ${marcaHTML(cfg, "images/brand/logo-icone.png")}
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu" aria-controls="menu" aria-expanded="false" aria-label="Abrir menu"><i class="bi bi-list"></i></button>
          <div class="collapse navbar-collapse" id="menu">
            <ul class="navbar-nav ms-auto align-items-lg-center">${itens}
              <li class="nav-item ms-lg-3 mt-2 mt-lg-0"><a class="btn btn-marca btn-sm px-3" href="${linkWhats(cfg)}" target="_blank" rel="noopener"><i class="bi bi-whatsapp me-1"></i> Orçamento</a></li>
            </ul>
          </div>
        </div>
      </nav>
      </header>`;

    // Menu transparente sobre o banner; fica branco ao rolar a página (ou com o menu do celular aberto)
    const cab = $("#cabecalho");
    const atualizar = () => cab.classList.toggle("solido", scrollY > 40 || $("#menu").classList.contains("show") || $("#menu").classList.contains("collapsing"));
    addEventListener("scroll", atualizar, { passive: true });
    $("#menu").addEventListener("show.bs.collapse", () => cab.classList.add("solido"));
    $("#menu").addEventListener("hidden.bs.collapse", atualizar);
    atualizar();
  }

  function montarRodape(cfg) {
    const ano = new Date().getFullYear();
    $("#rodape").innerHTML = `
      <footer class="rodape-site">
        <div class="container">
          <div class="row g-5">
            <div class="col-lg-5">
              ${marcaHTML(cfg, "images/brand/logo-branco.png")}
              <p class="mt-3 mb-4">${esc(cfg.slogan)}</p>
              <div class="redes-rodape">
                <a href="${esc(cfg.instagram)}" target="_blank" rel="noopener" aria-label="Instagram"><i class="bi bi-instagram"></i></a>
                <a href="${esc(cfg.facebook)}" target="_blank" rel="noopener" aria-label="Facebook"><i class="bi bi-facebook"></i></a>
                <a href="${linkWhats(cfg)}" target="_blank" rel="noopener" aria-label="WhatsApp"><i class="bi bi-whatsapp"></i></a>
              </div>
            </div>
            <div class="col-sm-5 col-lg-3">
              <h4>Navegue</h4>
              <ul>${MENU.map(([, href, txt]) => `<li><a href="${href}">${txt}</a></li>`).join("")}</ul>
            </div>
            <div class="col-sm-7 col-lg-4">
              <h4>Fale conosco</h4>
              <ul>
                <li><i class="bi bi-whatsapp"></i><a href="${linkWhats(cfg)}" target="_blank" rel="noopener">${esc(cfg.whatsapp_exibicao)}</a></li>
                <li><i class="bi bi-envelope"></i><a href="mailto:${esc(cfg.email)}">${esc(cfg.email)}</a></li>
                <li><i class="bi bi-geo-alt"></i><a href="${esc(cfg.mapa_link)}" target="_blank" rel="noopener">${esc(cfg.endereco)}</a></li>
                ${cfg.horario ? `<li><i class="bi bi-clock"></i><span>${esc(cfg.horario)}</span></li>` : ""}
              </ul>
            </div>
          </div>
        </div>
        <div class="copy">
          <div class="container d-flex flex-column flex-md-row justify-content-between gap-2">
            <span>${ano} © ${esc(cfg.nome)} ${esc(cfg.subtitulo)} | Todos os direitos reservados</span>
            <span>Cabo Frio · RJ</span>
          </div>
        </div>
      </footer>
      <a class="whats-flutuante" href="${linkWhats(cfg)}" target="_blank" rel="noopener" aria-label="Fale conosco pelo WhatsApp"><i class="bi bi-whatsapp"></i></a>
      <button class="voltar-topo" type="button" aria-label="Voltar ao topo"><i class="bi bi-arrow-up"></i></button>`;

    const voltar = $(".voltar-topo");
    addEventListener("scroll", () => voltar.classList.toggle("visivel", scrollY > 600), { passive: true });
    voltar.addEventListener("click", () => scrollTo({ top: 0 }));
  }

  // ---------- componentes ----------
  function cardPacote(p, ocasioes) {
    const icones = (p.ocasioes || []).map((slug) => ocasioes.find((o) => o.slug === slug)).filter(Boolean)
      .map((o) => `<span title="${esc(o.nome)}"><i class="bi ${esc(o.icone)}"></i></span>`).join("");
    const url = `pacote.html?id=${encodeURIComponent(p.id)}`;
        const parcela = p.parcelas > 1
      ? `<div class="parcelas">${p.valor_parcela ? `ou ${p.parcelas}x de ${brlCentavos(p.valor_parcela)}` : `Parcele em até ${p.parcelas}x`}</div>`
      : "";
    return `<article class="card-pacote">
      <a class="foto" href="${url}" tabindex="-1" aria-hidden="true">
        <img src="${esc(p.imagem)}" alt="" loading="lazy">
        ${p.novidade ? '<span class="selo">Novidade</span>' : ""}
        ${p.regiao ? `<span class="selo-regiao"><i class="bi bi-geo-alt-fill me-1"></i>${esc(p.regiao)}</span>` : ""}
      </a>
      <div class="corpo">
        <h3><a href="${url}">${esc(p.titulo)}</a></h3>
        <div class="info"><i class="bi bi-moon-stars"></i>${esc(p.duracao)}${p.datas ? ` · ${esc(p.datas)}` : ""}</div>
        <div class="icones-ocasiao">${icones}</div>
      </div>
      <div class="rodape">
        <div>
          <span class="preco-label">A partir de</span>
          ${p.preco_antigo ? `<span class="preco-antigo">${brl(p.preco_antigo)}</span>` : ""}
          <div class="preco">${brl(p.preco)}</div>
          ${parcela}
        </div>
        <a class="btn btn-marca" href="${url}">Saiba mais</a>
      </div>
    </article>`;
  }

  function trilho(id, cards) {
    return `<div class="trilho-wrap">
      <div class="trilho" id="${id}">${cards}</div>
      <div class="trilho-nav">
        <button class="btn-seta" type="button" data-trilho="${id}" data-dir="-1" aria-label="Anterior"><i class="bi bi-arrow-left"></i></button>
        <button class="btn-seta" type="button" data-trilho="${id}" data-dir="1" aria-label="Próximo"><i class="bi bi-arrow-right"></i></button>
      </div>
    </div>`;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-trilho]");
    if (!b) return;
    const t = document.getElementById(b.dataset.trilho);
    t.scrollBy({ left: t.clientWidth * 0.9 * Number(b.dataset.dir), behavior: "smooth" });
  });

  function cabecalhoPagina(titulo, texto, imagem, migalha) {
    return `<header class="page-header" style="background-image:url('${esc(imagem)}')">
      <div class="container">
        <div class="breadcrumb-site"><a href="index.html">Home</a> / ${esc(migalha || titulo)}</div>
        <h1>${esc(titulo)}</h1>
        ${texto ? `<p>${esc(texto)}</p>` : ""}
      </div>
    </header>`;
  }

  function ativarRevelar() {
    const els = $$(".revelar:not(.visivel)");
    if (!("IntersectionObserver" in window)) return els.forEach((el) => el.classList.add("visivel"));
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("visivel"); io.unobserve(en.target); }
    }), { threshold: 0.12 });
    els.forEach((el) => io.observe(el));
  }

  // ---------- páginas ----------
  const paginas = {
    async home(cfg) {
      const [home, { pacotes }, { ocasioes }] = await Promise.all([carregar("home"), carregar("pacotes"), carregar("ocasioes")]);
      const banners = home.banners || [];
      const exps = home.experiencias || [];
      const destaques = pacotes.filter((p) => p.destaque);
      return `
      <section class="hero" aria-label="Destinos em destaque">
        <div id="heroCarousel" class="carousel slide carousel-fade" data-bs-ride="carousel" data-bs-interval="6000" data-bs-pause="false">
          <div class="carousel-indicators">${banners.map((_, i) => `<button type="button" data-bs-target="#heroCarousel" data-bs-slide-to="${i}" ${i === 0 ? 'class="active" aria-current="true"' : ""} aria-label="Banner ${i + 1}">${i + 1}</button>`).join("")}</div>
          <div class="carousel-inner">
            ${banners.map((b, i) => `<div class="carousel-item${i === 0 ? " active" : ""}">
              <img src="${esc(b.imagem)}" alt="${esc(b.titulo)}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>
              <div class="hero-conteudo">
                <h2>${esc(b.titulo)}</h2>
                ${b.subtitulo ? `<p>${esc(b.subtitulo)}</p>` : ""}
                ${b.botao_texto ? `<div><a class="btn btn-amarelo btn-lg" href="${esc(b.link || "destinos.html")}">${esc(b.botao_texto)} <i class="bi bi-arrow-right ms-1"></i></a></div>` : ""}
              </div>
            </div>`).join("")}
          </div>
          <button class="carousel-control-prev" type="button" data-bs-target="#heroCarousel" data-bs-slide="prev" aria-label="Anterior"><i class="bi bi-chevron-left"></i></button>
          <button class="carousel-control-next" type="button" data-bs-target="#heroCarousel" data-bs-slide="next" aria-label="Próximo"><i class="bi bi-chevron-right"></i></button>
        </div>
      </section>

      ${exps.length ? `<section class="experiencias" aria-label="${esc(home.experiencias_titulo)}">
        <div id="expCarousel" class="carousel slide" data-bs-ride="carousel" data-bs-interval="10000" data-bs-pause="false">
          <div class="carousel-inner">
            ${exps.map((x, i) => `<div class="carousel-item${i === 0 ? " active" : ""}">
              <div class="row g-0 h-100">
                <div class="col-lg-6"><div class="exp-img"><img src="${esc(x.imagem)}" alt="${esc(x.titulo)}" loading="lazy"></div></div>
                <div class="col-lg-6"><div class="exp-texto">
                  <span class="kicker">${esc(home.experiencias_titulo)}</span>
                  <h2>${esc(x.titulo)}</h2>
                  <p>${esc(x.texto)}</p>
                  <div class="d-flex flex-wrap align-items-center gap-3 mt-2">
                    <a class="btn btn-amarelo" href="${esc(x.link || "destinos.html")}">Saiba mais</a>
                    ${exps.length > 1 ? `<div class="exp-controles mt-0">
                      <button class="btn-seta" type="button" data-bs-target="#expCarousel" data-bs-slide="prev" aria-label="Anterior"><i class="bi bi-arrow-left"></i></button>
                      <button class="btn-seta" type="button" data-bs-target="#expCarousel" data-bs-slide="next" aria-label="Próximo"><i class="bi bi-arrow-right"></i></button>
                    </div>` : ""}
                  </div>
                </div></div>
              </div>
            </div>`).join("")}
          </div>
        </div>
      </section>` : ""}

      <section class="secao bg-claro">
        <div class="container">
          <div class="text-center mb-5 revelar">
            <h2 class="titulo-secao">${esc(home.ocasioes_titulo)}</h2>
            <p class="text-suave mb-0">${esc(home.ocasioes_texto)}</p>
          </div>
          <div class="row g-3 g-lg-4 justify-content-center">
            ${ocasioes.map((o) => `<div class="col-6 col-md-4 col-xl revelar">
              <a class="ocasiao" href="destinos.html?ocasiao=${encodeURIComponent(o.slug)}">
                <div class="ocasiao-icone"><i class="bi ${esc(o.icone)}"></i></div>
                <h3>${esc(o.nome)}</h3>
                <p>${esc(o.descricao)}</p>
              </a>
            </div>`).join("")}
          </div>
        </div>
      </section>

      <section class="secao">
        <div class="container">
          <div class="text-center mb-4 revelar">
            <span class="kicker">${esc(home.destaques_kicker)}</span>
            <h2 class="titulo-secao">${esc(home.destaques_titulo)}</h2>
          </div>
          <div class="revelar">${trilho("trilhoDestaques", destaques.map((p) => cardPacote(p, ocasioes)).join(""))}</div>
          <div class="text-center mt-4"><a class="btn btn-contorno" href="destinos.html">Ver todos os destinos</a></div>
        </div>
      </section>

      ${(home.depoimentos || []).length ? `<section class="secao depoimentos">
        <div class="container">
          <div class="text-center mb-4 revelar">
            <span class="kicker">${esc(home.depoimentos_kicker || "Quem viajou, recomenda")}</span>
            <h2 class="titulo-secao">${esc(home.depoimentos_titulo || "O que dizem nossos clientes")}</h2>
          </div>
          <div id="depCarousel" class="carousel slide revelar" data-bs-touch="true" data-bs-interval="false">
            <div class="carousel-inner">
              ${home.depoimentos.map((d, i) => `<div class="carousel-item${i === 0 ? " active" : ""}">
                <figure class="depoimento">
                  <i class="bi bi-quote aspas" aria-hidden="true"></i>
                  <blockquote><p>${esc(d.texto)}</p></blockquote>
                  <figcaption><strong>${esc(d.nome)}</strong>${d.viagem ? `<span>${esc(d.viagem)}</span>` : ""}</figcaption>
                </figure>
              </div>`).join("")}
            </div>
            ${home.depoimentos.length > 1 ? `<div class="dep-nav">
              <button class="btn-seta" type="button" data-bs-target="#depCarousel" data-bs-slide="prev" aria-label="Depoimento anterior"><i class="bi bi-arrow-left"></i></button>
              <div class="dep-pontos">${home.depoimentos.map((_, i) => `<button type="button" data-bs-target="#depCarousel" data-bs-slide-to="${i}"${i === 0 ? ' class="active" aria-current="true"' : ""} aria-label="Depoimento ${i + 1}"></button>`).join("")}</div>
              <button class="btn-seta" type="button" data-bs-target="#depCarousel" data-bs-slide="next" aria-label="Próximo depoimento"><i class="bi bi-arrow-right"></i></button>
            </div>` : ""}
          </div>
        </div>
      </section>` : ""}

      ${home.faixa_titulo ? `<section class="faixa">
        <div class="container">
          <div class="row align-items-center g-3">
            <div class="col-auto d-none d-sm-block"><i class="bi bi-shield-check icone-grande"></i></div>
            <div class="col"><h2>${esc(home.faixa_titulo)}</h2><p>${esc(home.faixa_texto)}</p></div>
            <div class="col-12 col-md-auto"><a class="btn btn-marca" href="nosso-servico.html">${esc(home.faixa_botao || "Saiba mais")}</a></div>
          </div>
        </div>
      </section>` : ""}`;
    },

    async destinos(cfg, opcoes = {}) {
      const [{ pacotes }, { ocasioes }] = await Promise.all([carregar("pacotes"), carregar("ocasioes")]);
      const base = opcoes.somenteNovidades ? pacotes.filter((p) => p.novidade) : pacotes;
      // regiões sempre na mesma ordem; outras que forem criadas no painel aparecem no fim
      const ORDEM = ["Nordeste", "Sudeste", "Sul", "Rio"];
      const regioes = [...new Set([...ORDEM, ...pacotes.map((p) => p.regiao).filter(Boolean)])];
      const estado = { ocasiao: param("ocasiao") || "", regiao: param("regiao") || "" };
      const chips = (tipo, lista) => [`<button class="chip" data-tipo="${tipo}" data-valor="">Todos</button>`]
        .concat(lista.map(([v, t]) => `<button class="chip" data-tipo="${tipo}" data-valor="${esc(v)}">${esc(t)}</button>`)).join("");
      const titulo = opcoes.somenteNovidades ? "Novidades" : "Destinos";
      const texto = opcoes.somenteNovidades
        ? "Viagens inéditas que acabaram de chegar ao nosso portfólio. Seja um dos primeiros a conhecer!"
        : "Escolha o seu próximo destino entre os roteiros mais encantadores do Brasil";
      const img = opcoes.somenteNovidades ? "/images/uploads/por-do-sol.jpg" : "/images/uploads/maragogi.jpg";

      setTimeout(() => {
        const grade = $("#grade");
        const desenhar = () => {
          $$(".chip").forEach((c) => c.classList.toggle("ativo", estado[c.dataset.tipo] === c.dataset.valor));
          const lista = base.filter((p) => (!estado.ocasiao || (p.ocasioes || []).includes(estado.ocasiao)) && (!estado.regiao || p.regiao === estado.regiao));
          grade.innerHTML = lista.length
            ? lista.map((p) => `<div class="col-sm-6 col-lg-4 col-xl-3">${cardPacote(p, ocasioes)}</div>`).join("")
            : `<div class="col-12 text-center py-5 text-suave">Nenhum roteiro encontrado com esse filtro. <a href="${linkWhats(cfg, "Olá! Não encontrei o destino que procuro no site. Podem me ajudar?")}" target="_blank" rel="noopener">Fale com a gente</a> que montamos para você!</div>`;
          $("#contagem").textContent = `${lista.length} ${lista.length === 1 ? "roteiro encontrado" : "roteiros encontrados"}`;
        };
        $$(".chip").forEach((c) => c.addEventListener("click", () => {
          estado[c.dataset.tipo] = c.dataset.valor;
          const u = new URL(location.href);
          ["ocasiao", "regiao"].forEach((k) => (estado[k] ? u.searchParams.set(k, estado[k]) : u.searchParams.delete(k)));
          history.replaceState(null, "", u);
          desenhar();
        }));
        desenhar();
      });

      return `${cabecalhoPagina(titulo, texto, img)}
      <section class="secao bg-claro">
        <div class="container">
          <div class="mb-4">
            <div class="filtro-label">Ocasião</div>
            <div class="filtros">${chips("ocasiao", ocasioes.map((o) => [o.slug, o.nome]))}</div>
          </div>
          ${regioes.length ? `<div class="mb-4">
            <div class="filtro-label">Região</div>
            <div class="filtros">${chips("regiao", regioes.map((r) => [r, r]))}</div>
          </div>` : ""}
          <p class="text-center text-suave small mb-4" id="contagem" aria-live="polite"></p>
          <div class="row g-4" id="grade"></div>
        </div>
      </section>`;
    },

    novidades(cfg) { return paginas.destinos(cfg, { somenteNovidades: true }); },

    async pacote(cfg) {
      const [{ pacotes }, { ocasioes }] = await Promise.all([carregar("pacotes"), carregar("ocasioes")]);
      const p = pacotes.find((x) => x.id === param("id"));
      if (!p) {
        return `${cabecalhoPagina("Roteiro não encontrado", "Esse roteiro pode ter sido encerrado.", "/images/uploads/maragogi.jpg")}
          <div class="container text-center secao"><a class="btn btn-marca" href="destinos.html">Ver todos os destinos</a></div>`;
      }
      document.title = `${p.titulo} | ${cfg.nome} ${cfg.subtitulo}`;
      const msg = `Olá! Tenho interesse no pacote "${p.titulo}" (a partir de ${brl(p.preco)}). Podem me passar mais informações?`;
      const tags = (p.ocasioes || []).map((s) => ocasioes.find((o) => o.slug === s)).filter(Boolean);
      const relacionados = pacotes.filter((x) => x.id !== p.id && (x.ocasioes || []).some((s) => (p.ocasioes || []).includes(s))).slice(0, 4);
      const fato = (ic, rot, val) => (val ? `<div class="fato"><i class="bi ${ic}"></i><div><small>${rot}</small><strong>${esc(val)}</strong></div></div>` : "");
      return `
      <header class="pacote-hero" style="background-image:url('${esc(p.imagem)}')">
        <div class="container">
          <div class="breadcrumb-site"><a href="index.html">Home</a> / <a href="destinos.html">Destinos</a> / ${esc(p.destino || p.titulo)}</div>
          ${p.novidade ? '<span class="selo">Novidade</span>' : ""}
          <h1>${esc(p.titulo)}</h1>
          <p class="mb-0 fs-5 opacity-75"><i class="bi bi-geo-alt-fill me-1"></i>${esc(p.destino)}${p.regiao ? ` · ${esc(p.regiao)}` : ""}</p>
        </div>
      </header>
      <section class="secao">
        <div class="container">
          <div class="row g-5">
            <div class="col-lg-8">
              <div class="fatos mb-5">
                ${fato("bi-moon-stars", "Duração", p.duracao)}
                ${fato("bi-calendar-event", "Datas", p.datas)}
                ${fato("bi-geo-alt", "Saída", p.saida)}
              </div>
              ${tags.length ? `<div class="d-flex flex-wrap gap-2 mb-4">${tags.map((o) => `<a class="chip" href="destinos.html?ocasiao=${o.slug}"><i class="bi ${esc(o.icone)} me-1"></i>${esc(o.nome)}</a>`).join("")}</div>` : ""}
              <h2 class="titulo-secao esq h3">Sobre a viagem</h2>
              <div class="conteudo-md mb-5">${md(p.descricao || p.resumo)}</div>

              ${(p.roteiro || []).length ? `<h2 class="titulo-secao esq h3">Roteiro dia a dia</h2>
              <div class="accordion mb-5" id="roteiro">
                ${p.roteiro.map((d, i) => `<div class="accordion-item">
                  <h3 class="accordion-header"><button class="accordion-button${i ? " collapsed" : ""}" type="button" data-bs-toggle="collapse" data-bs-target="#dia${i}" aria-expanded="${!i}" aria-controls="dia${i}"><span class="dia-tag">${esc(d.dia)}</span>${esc(d.titulo)}</button></h3>
                  <div id="dia${i}" class="accordion-collapse collapse${i ? "" : " show"}" data-bs-parent="#roteiro"><div class="accordion-body conteudo-md">${md(d.texto)}</div></div>
                </div>`).join("")}
              </div>` : ""}

              <div class="row g-4 mb-5">
                ${(p.inclui || []).length ? `<div class="col-md-6"><h2 class="h5">O que está incluído</h2><ul class="lista-check">${p.inclui.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}
                ${(p.nao_inclui || []).length ? `<div class="col-md-6"><h2 class="h5">Não está incluído</h2><ul class="lista-check lista-x">${p.nao_inclui.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}
              </div>

              ${(p.galeria || []).length ? `<h2 class="titulo-secao esq h3">Galeria</h2><div class="galeria">${p.galeria.map((g) => `<img src="${esc(g)}" alt="${esc(p.titulo)}" loading="lazy">`).join("")}</div>` : ""}
            </div>
            <div class="col-lg-4">
              <aside class="caixa-preco">
                <span class="preco-label">Valor por pessoa, a partir de</span>
                ${p.preco_antigo ? `<span class="preco-antigo">${brl(p.preco_antigo)}</span>` : ""}
                <div class="preco">${brl(p.preco)}</div>
                ${p.parcelas > 1 ? `<p class="text-suave mb-3">${p.valor_parcela ? `ou <strong>${p.parcelas}x de ${brlCentavos(p.valor_parcela)}</strong>` : `Parcele em até <strong>${p.parcelas}x</strong>`}</p>` : '<div class="mb-3"></div>'}
                <a class="btn btn-whats w-100 mb-2" href="${linkWhats(cfg, msg)}" target="_blank" rel="noopener"><i class="bi bi-whatsapp me-2"></i>Quero reservar</a>
                <a class="btn btn-contorno w-100" href="contato.html?pacote=${encodeURIComponent(p.id)}">Pedir orçamento</a>
                <hr>
                <p class="small text-suave mb-0"><i class="bi bi-shield-check text-success me-1"></i>Seguro viagem incluso. Valores sujeitos a alteração e disponibilidade.</p>
              </aside>
            </div>
          </div>
        </div>
      </section>
      ${relacionados.length ? `<section class="secao bg-claro">
        <div class="container">
          <div class="text-center mb-4"><span class="kicker">Você também pode gostar</span><h2 class="titulo-secao">Outros roteiros</h2></div>
          ${trilho("trilhoRel", relacionados.map((x) => cardPacote(x, ocasioes)).join(""))}
        </div>
      </section>` : ""}`;
    },

    async sobre() {
      const s = await carregar("sobre");
      return `${cabecalhoPagina(s.titulo, s.subtitulo, s.imagem)}
      <section class="secao">
        <div class="container">
          <div class="row g-5 align-items-center">
            <div class="col-lg-6 revelar"><div class="moldura"><img class="img-arredondada" src="${esc(s.imagem)}" alt="" style="aspect-ratio:4/3"></div></div>
            <div class="col-lg-6 revelar">
              <span class="kicker">Quem somos</span>
              <h2 class="titulo-secao esq">${esc(s.subtitulo)}</h2>
              <div class="conteudo-md text-suave">${md(s.texto)}</div>
            </div>
          </div>
        </div>
      </section>
      ${(s.numeros || []).length ? `<section class="py-4 bg-claro"><div class="container"><div class="row">
        ${s.numeros.map((n) => `<div class="col-6 col-md-3 numero revelar"><strong>${esc(n.valor)}</strong><span>${esc(n.legenda)}</span></div>`).join("")}
      </div></div></section>` : ""}
      ${s.dono && s.dono.nome ? `<section class="secao">
        <div class="container">
          <div class="row g-5 align-items-center">
            <div class="col-lg-5 order-lg-2 revelar">
              <div class="foto-dono moldura"><img class="img-arredondada" src="${esc(s.dono.foto)}" alt="${esc(s.dono.nome)}" loading="lazy"></div>
            </div>
            <div class="col-lg-7 order-lg-1 revelar">
              <span class="kicker">${esc(s.dono.chamada || "Prazer, sou eu quem cuida da sua viagem")}</span>
              <h2 class="titulo-secao esq mb-1">${esc(s.dono.nome)}</h2>
              ${s.dono.cargo ? `<p class="cargo-dono">${esc(s.dono.cargo)}</p>` : ""}
              <div class="conteudo-md text-suave mb-4">${md(s.dono.texto)}</div>
              ${(s.dono.credenciais || []).length ? `<div class="credenciais">${s.dono.credenciais.map((c) => `<div class="credencial"><i class="bi bi-patch-check-fill"></i><div><strong>${esc(c.titulo)}</strong>${c.detalhe ? `<small>${esc(c.detalhe)}</small>` : ""}</div></div>`).join("")}</div>` : ""}
            </div>
          </div>
        </div>
      </section>` : ""}
      ${(s.valores || []).length ? `<section class="secao bg-claro"><div class="container">
        <div class="text-center mb-5"><h2 class="titulo-secao">Por que viajar com a gente</h2></div>
        <div class="row g-4">${s.valores.map((v) => `<div class="col-md-4 revelar"><div class="card-icone"><div class="ic"><i class="bi ${esc(v.icone)}"></i></div><h3>${esc(v.titulo)}</h3><p>${esc(v.texto)}</p></div></div>`).join("")}</div>
      </div></section>` : ""}`;
    },

    async servico(cfg) {
      const s = await carregar("servico");
      return `${cabecalhoPagina(s.titulo, s.subtitulo, s.imagem)}
      <section class="secao">
        <div class="container">
          <div class="row g-5 align-items-center">
            <div class="col-lg-6 revelar">
              <span class="kicker">Viaje protegido</span>
              <h2 class="titulo-secao esq">${esc(s.seguro_titulo)}</h2>
              <div class="conteudo-md text-suave">${md(s.seguro_texto)}</div>
            </div>
            <div class="col-lg-6 revelar">
              <div class="tabela-cobertura">
                <div class="linha topo"><span><i class="bi bi-shield-check me-2"></i>Cobertura</span><strong>Valor</strong></div>
                ${(s.coberturas || []).map((c) => `<div class="linha"><span>${esc(c.titulo)}</span><strong>${esc(c.valor)}</strong></div>`).join("")}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section class="secao bg-claro">
        <div class="container">
          <div class="text-center mb-5"><span class="kicker">Benefícios</span><h2 class="titulo-secao">Tudo isso está incluso</h2></div>
          <div class="row g-4">${(s.beneficios || []).map((b) => `<div class="col-sm-6 col-lg-4 revelar"><div class="card-icone"><div class="ic"><i class="bi ${esc(b.icone)}"></i></div><h3>${esc(b.titulo)}</h3><p>${esc(b.texto)}</p></div></div>`).join("")}</div>
        </div>
      </section>
      ${(s.faq || []).length ? `<section class="secao"><div class="container" style="max-width:820px">
        <div class="text-center mb-5"><h2 class="titulo-secao">Perguntas frequentes</h2></div>
        <div class="accordion" id="faq">${s.faq.map((f, i) => `<div class="accordion-item">
          <h3 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#faq${i}" aria-expanded="false" aria-controls="faq${i}">${esc(f.pergunta)}</button></h3>
          <div id="faq${i}" class="accordion-collapse collapse" data-bs-parent="#faq"><div class="accordion-body text-suave">${esc(f.resposta)}</div></div>
        </div>`).join("")}</div>
        <div class="text-center mt-5"><a class="btn btn-whats" href="${linkWhats(cfg)}" target="_blank" rel="noopener"><i class="bi bi-whatsapp me-2"></i>Tirar outras dúvidas</a></div>
      </div></section>` : ""}`;
    },

    async contato(cfg) {
      const { pacotes } = await carregar("pacotes");
      const escolhido = param("pacote");
      // ouvinte no documento: funciona mesmo que o formulário seja desenhado depois
      document.addEventListener("submit", (e) => {
        if (e.target.id !== "formContato") return;
        e.preventDefault();
        const f = new FormData(e.target);
        const v = (k) => String(f.get(k) || "").trim();
        const linhas = [
          `Olá! Meu nome é ${v("nome")} e gostaria de um orçamento.`,
          v("destino") ? `Destino de interesse: ${v("destino")}` : "Destino de interesse: ainda não sei / outro destino",
          v("pessoas") ? `Quantidade de pessoas: ${v("pessoas")}` : "",
          v("email") ? `E-mail: ${v("email")}` : "",
          v("mensagem") ? `Mensagem: ${v("mensagem")}` : "",
        ].filter(Boolean).join("\n");
        abrirLink(linkWhats(cfg, linhas));
      });
      return `${cabecalhoPagina("Fale conosco", "Conte para a gente qual viagem você está sonhando. Respondemos rapidinho!", "/images/uploads/ilha-grande.jpg")}
      <section class="secao">
        <div class="container">
          <div class="row g-3 mb-5">
            <div class="col-md-6 col-lg-3"><a class="card-contato" href="${linkWhats(cfg)}" target="_blank" rel="noopener"><i class="bi bi-whatsapp"></i><div><small>WhatsApp</small><strong>${esc(cfg.whatsapp_exibicao)}</strong></div></a></div>
            <div class="col-md-6 col-lg-3"><a class="card-contato" href="mailto:${esc(cfg.email)}"><i class="bi bi-envelope"></i><div><small>E-mail</small><strong>${esc(cfg.email)}</strong></div></a></div>
            <div class="col-md-6 col-lg-3"><a class="card-contato" href="${esc(cfg.instagram)}" target="_blank" rel="noopener"><i class="bi bi-instagram"></i><div><small>Instagram</small><strong>${esc(cfg.instagram_usuario)}</strong></div></a></div>
            <div class="col-md-6 col-lg-3"><a class="card-contato" href="${esc(cfg.facebook)}" target="_blank" rel="noopener"><i class="bi bi-facebook"></i><div><small>Facebook</small><strong>${esc(cfg.facebook_usuario)}</strong></div></a></div>
          </div>
          <div class="row g-5">
            <div class="col-lg-6">
              <h2 class="titulo-secao esq h3">Peça seu orçamento</h2>
              <p class="text-suave">Preencha os campos e sua mensagem será enviada direto para o nosso WhatsApp.</p>
              <form id="formContato" class="row g-3">
                <div class="col-12"><label class="form-label" for="nome">Nome</label><input class="form-control" id="nome" name="nome" required autocomplete="name"></div>
                <div class="col-sm-7"><label class="form-label" for="email">E-mail <span class="text-suave">(opcional)</span></label><input class="form-control" id="email" name="email" type="email" autocomplete="email"></div>
                <div class="col-sm-5"><label class="form-label" for="pessoas">Pessoas</label><input class="form-control" id="pessoas" name="pessoas" type="number" min="1" value="2"></div>
                <div class="col-12"><label class="form-label" for="destino">Destino de interesse</label>
                  <select class="form-select" id="destino" name="destino">
                    <option value="">Ainda não sei / outro destino</option>
                    ${pacotes.map((p) => `<option${p.id === escolhido ? " selected" : ""}>${esc(p.titulo)}</option>`).join("")}
                  </select></div>
                <div class="col-12"><label class="form-label" for="mensagem">Mensagem</label><textarea class="form-control" id="mensagem" name="mensagem" rows="4" placeholder="Datas, dúvidas, preferências..."></textarea></div>
                <div class="col-12"><button class="btn btn-whats btn-lg w-100" type="submit"><i class="bi bi-whatsapp me-2"></i>Enviar pelo WhatsApp</button></div>
              </form>
            </div>
            <div class="col-lg-6">
              <h2 class="titulo-secao esq h3">Onde estamos</h2>
              <p class="text-suave"><i class="bi bi-geo-alt-fill text-primary me-1"></i>${esc(cfg.endereco)}${cfg.horario ? `<br><i class="bi bi-clock me-1"></i>${esc(cfg.horario)}` : ""}</p>
              <iframe class="mapa" title="Mapa com a localização da agência" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
                src="https://maps.google.com/maps?q=${encodeURIComponent(cfg.endereco)}&z=15&output=embed"></iframe>
            </div>
          </div>
        </div>
      </section>`;
    },
  };

  // ---------- inicialização ----------
  const mostrarErro = (err) => {
    console.error(err);
    const msg = location.protocol === "file:"
      ? "O site foi aberto direto do arquivo. Ele precisa ser aberto por um servidor (veja o LEIA-ME.md)."
      : esc(err && err.message ? err.message : err) + "<br>Se você acabou de atualizar os arquivos, reinicie o servidor e recarregue com Ctrl+F5.";
    $("#conteudo").innerHTML = `<div class="container carregando text-center">${msg}</div>`;
  };
  carregar("config").then(async (cfg) => {
    montarCabecalho(cfg);
    montarRodape(cfg);
    $("#conteudo").innerHTML = await paginas[pagina](cfg);
    // inicia carrosséis do Bootstrap inseridos dinamicamente
    $$('.carousel[data-bs-ride="carousel"]').forEach((c) => bootstrap.Carousel.getOrCreateInstance(c).cycle());
    ativarRevelar();
  }).catch(mostrarErro);
})();
