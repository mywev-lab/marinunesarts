(() => {
  "use strict";

  const CONTACT_EMAIL = "mawebcontent@gmail.com";

  /* ---------- Cabeçalho: fica sólido ao rolar (só na home) ---------- */
  const header = document.querySelector(".site-header");
  if (header && header.classList.contains("site-header--overlay")) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Menu no celular ---------- */
  const navToggle = document.getElementById("nav-toggle");
  const mainNav = document.getElementById("main-nav");
  function setMenu(open) {
    if (!navToggle || !mainNav) return;
    mainNav.classList.toggle("is-open", open);
    header && header.classList.toggle("menu-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    // textos do botão no idioma da página (data-label-open / data-label-close)
    navToggle.setAttribute("aria-label", open ? navToggle.dataset.labelClose || "Fechar menu" : navToggle.dataset.labelOpen || "Abrir menu");
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => setMenu(!mainNav.classList.contains("is-open")));
    mainNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mainNav.classList.contains("is-open")) {
        setMenu(false);
        navToggle.focus();
      }
    });
    window.matchMedia("(min-width: 901px)").addEventListener("change", (e) => e.matches && setMenu(false));
  }

  /* ---------- Aviso de cookies (LGPD) e modo de consentimento do Google ---------- */
  const COOKIE_KEY = "efugio-cookies";
  const cookieBanner = document.getElementById("cookie-banner");
  const readChoice = () => { try { return localStorage.getItem(COOKIE_KEY); } catch (e) { return null; } };
  function setConsent(choice) {
    try { localStorage.setItem(COOKIE_KEY, choice); } catch (e) {}
    const value = choice === "aceito" ? "granted" : "denied";
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", { ad_storage: value, ad_user_data: value, ad_personalization: value, analytics_storage: value });
    }
    window.dataLayer.push({ event: "consentimento_cookies", consentimento: choice });
    if (cookieBanner) cookieBanner.hidden = true;
  }
  if (cookieBanner) {
    if (!readChoice()) cookieBanner.hidden = false;
    cookieBanner.querySelectorAll("[data-cookie-choice]").forEach((b) =>
      b.addEventListener("click", () => setConsent(b.getAttribute("data-cookie-choice")))
    );
  }
  document.querySelectorAll("[data-cookie-prefs]").forEach((b) =>
    b.addEventListener("click", () => {
      if (!cookieBanner) return;
      cookieBanner.hidden = false;
      const first = cookieBanner.querySelector("[data-cookie-choice]");
      if (first) first.focus();
    })
  );

  /* ---------- Filtros do portfólio ---------- */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const galleryCards = document.querySelectorAll("#gallery .card");
  const galleryEmpty = document.getElementById("gallery-empty");
  function applyFilter(filter) {
    let visible = 0;
    galleryCards.forEach((card) => {
      const cats = (card.dataset.categories || "").split(" ");
      const match = filter === "todas" || cats.includes(filter);
      card.hidden = !match;
      if (match) visible++;
    });
    filterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === filter)));
    if (galleryEmpty) galleryEmpty.hidden = visible > 0;
  }
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFilter(btn.dataset.filter);
      history.replaceState(null, "", btn.dataset.filter === "todas" ? location.pathname : "#" + btn.dataset.filter);
    });
  });
  if (filterBtns.length) {
    const fromHash = location.hash.replace("#", "");
    if (fromHash && document.querySelector(`.filter-btn[data-filter="${CSS.escape(fromHash)}"]`)) applyFilter(fromHash);
  }

  /* ---------- Filtros das vitrines de quadros decorativos (técnica, tipo, orientação) ---------- */
  document.querySelectorAll("[data-shop-filters]").forEach((box) => {
    const grid = document.querySelector(`[data-shop-grid="${CSS.escape(box.dataset.shopFilters)}"]`);
    if (!grid) return;
    const cards = grid.querySelectorAll(".card");
    const empty = box.querySelector("[data-filter-empty]");
    const chosen = {};
    function apply() {
      let visible = 0;
      cards.forEach((card) => {
        const match = Object.entries(chosen).every(([key, value]) => !value || card.dataset[key] === value);
        card.hidden = !match;
        if (match) visible++;
      });
      if (empty) empty.hidden = visible > 0;
    }
    box.querySelectorAll("[data-filter-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.filterKey;
        chosen[key] = btn.dataset.filterValue;
        box.querySelectorAll(`[data-filter-key="${key}"]`).forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        apply();
      });
    });
  });

  /* ---------- Eventos de e-commerce do GA4 (dataLayer; as tags ficam no GTM) ----------
     view_item_list: vitrine com obras na tela; select_item: clique numa obra; view_item: página da obra;
     generate_lead: clique no WhatsApp ou no contato de uma obra ou vitrine. Sem carrinho no site:
     add_to_cart, begin_checkout e purchase não existem (a venda é fechada na conversa). */
  window.dataLayer = window.dataLayer || [];
  const track = (event, ecommerce, extra) => {
    if (ecommerce) window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push(Object.assign({ event }, ecommerce ? { ecommerce } : {}, extra || {}));
  };
  const itemOf = (el, index) => ({
    item_id: el.dataset.itemId || el.dataset.viewItem,
    item_name: el.dataset.itemName,
    item_category: el.dataset.itemCategory,
    item_brand: "Efúgio Atelier",
    ...(index ? { index } : {}),
  });
  document.querySelectorAll("[data-item-list]:not(a)").forEach((list) => {
    const links = list.querySelectorAll("a[data-item-id]");
    if (!links.length) return;
    track("view_item_list", {
      item_list_id: list.dataset.itemList,
      item_list_name: list.dataset.itemListName || list.dataset.itemList,
      items: [...links].map((a, i) => itemOf(a, i + 1)),
    });
  });
  document.addEventListener("click", (e) => {
    const card = e.target.closest("a[data-item-id]");
    if (card) {
      track("select_item", {
        item_list_id: card.dataset.itemList,
        items: [itemOf(card, Number(card.dataset.itemIndex) || undefined)],
      });
    }
    const lead = e.target.closest("[data-lead]");
    if (lead) track("generate_lead", null, { lead_source: lead.dataset.lead, lead_item: lead.dataset.leadItem || document.title });
  });
  const viewed = document.querySelector("[data-view-item]");
  if (viewed) track("view_item", { currency: "BRL", items: [itemOf(viewed)] });

  /* ---------- Galeria do produto ---------- */
  document.querySelectorAll("[data-gallery]").forEach((gallery) => {
    const mainImg = gallery.querySelector(".product-main img");
    const mainSource = gallery.querySelector(".product-main source");
    gallery.querySelectorAll(".product-thumbs button").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (mainSource) mainSource.srcset = btn.dataset.fullWebp;
        mainImg.srcset = btn.dataset.full;
        mainImg.src = btn.dataset.full;
        mainImg.alt = btn.dataset.alt;
        gallery.querySelectorAll(".product-thumbs button").forEach((b) => b.setAttribute("aria-current", String(b === btn)));
      });
    });
  });

  /* ---------- Formulário de contato ---------- */
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    const params = new URLSearchParams(location.search);
    const setSelect = (id, value) => {
      const el = document.getElementById(id);
      if (!el || !value) return;
      const has = Array.from(el.options).some((o) => o.value === value);
      if (has) el.value = value;
    };
    setSelect("assunto", params.get("assunto"));
    setSelect("obra", params.get("obra"));
    setSelect("moldura", params.get("moldura"));

    const formNote = document.getElementById("form-note");
    // textos no idioma da página (atributos data-* do formulário)
    let labels = { name: "Nome", email: "E-mail", subject: "Assunto", work: "Obra ou produto", frame: "Moldura", message: "Mensagem" };
    try { labels = Object.assign(labels, JSON.parse(contactForm.dataset.labels || "{}")); } catch (e) {}
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        formNote.textContent = contactForm.dataset.missing || "Preencha nome, e-mail, assunto e mensagem para enviar.";
        formNote.classList.add("is-error");
        return;
      }
      const data = new FormData(contactForm);
      const obra = data.get("obra");
      const subject = encodeURIComponent(`[Site] ${data.get("assunto")}${obra ? " — " + obra : ""}`);
      const body = encodeURIComponent(
        `${labels.name}: ${data.get("nome")}\n${labels.email}: ${data.get("email")}\n${labels.subject}: ${data.get("assunto")}\n${labels.work}: ${obra || "—"}\n${labels.frame}: ${data.get("moldura") || "—"}\n\n${labels.message}:\n${data.get("mensagem")}`
      );
      window.location.href = `mailto:${contactForm.dataset.email || CONTACT_EMAIL}?subject=${subject}&body=${body}`;
      formNote.textContent = contactForm.dataset.opening || "Abrindo o seu aplicativo de e-mail para concluir o envio.";
      formNote.classList.remove("is-error");
    });
  }

  /* ---------- Newsletter (ainda sem serviço de e-mail conectado) ---------- */
  const newsletterForm = document.getElementById("newsletter-form");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      // TODO: conectar a um serviço de e-mail (Mailchimp, Brevo, ConvertKit...)
      document.getElementById("newsletter-note").textContent = newsletterForm.dataset.thanks || "Inscrição recebida. Obrigada!";
      newsletterForm.reset();
    });
  }

  /* ---------- Site aberto direto do arquivo (sem servidor) ----------
     Os endereços do blog terminam em "/" (ex.: blog/). No site publicado o
     servidor abre o index.html da pasta; aberto do computador, o navegador
     mostraria a lista de arquivos. Aqui completamos esses links com index.html. */
  if (location.protocol === "file:") {
    document.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      if (/^(?:[a-z]+:|#)/i.test(href)) return;
      const [path, hash] = href.split("#");
      if (path.endsWith("/")) a.setAttribute("href", `${path}index.html${hash !== undefined ? `#${hash}` : ""}`);
    });
  }

  /* ---------- Ano no rodapé ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Carrossel do topo (página de Natal) ---------- */
  document.querySelectorAll(".hero-carousel").forEach((root) => {
    const track = root.querySelector(".hc-track");
    const slides = track ? Array.from(track.children) : [];
    const dots = Array.from(root.querySelectorAll(".hc-dot"));
    if (!track || slides.length < 2) return;
    let current = 0;
    const go = (i) => {
      current = (i + slides.length) % slides.length;
      // sem behavior: "smooth" aqui: o CSS (scroll-behavior) já anima, e no iPhone (WebKit) as duas coisas juntas
      // com scroll-snap podem travar o carrossel
      track.scrollTo({ left: current * track.clientWidth });
    };
    const mark = () => dots.forEach((d, i) => d.setAttribute("aria-current", String(i === current)));
    mark();
    // ao arrastar no celular, descobre qual imagem ficou à vista
    let t;
    track.addEventListener("scroll", () => {
      clearTimeout(t);
      t = setTimeout(() => {
        current = Math.round(track.scrollLeft / track.clientWidth);
        mark();
      }, 80);
    }, { passive: true });
    root.querySelector(".hc-prev")?.addEventListener("click", () => { stop(); go(current - 1); });
    root.querySelector(".hc-next")?.addEventListener("click", () => { stop(); go(current + 1); });
    dots.forEach((d, i) => d.addEventListener("click", () => { stop(); go(i); }));
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); stop(); go(current + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); stop(); go(current - 1); }
    });
    // passa sozinho a cada 5 s; para quando a pessoa interage e não roda para quem pediu menos movimento
    let timer = null;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() { if (!reduce && !timer) timer = setInterval(() => go(current + 1), 5000); }
    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", start);
    root.addEventListener("focusin", stop);
    track.addEventListener("pointerdown", stop, { passive: true });
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    start();
  });
})();
