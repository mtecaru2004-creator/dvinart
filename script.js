
/* ===== DVINART - script.js (curățat + stabil) =====
   - Afișează listele pe paginile de categorie (#products)
   - Căutare (doar unde există #searchInput)
   - Selectare model -> saint.html (alegere tehnică) -> configurare.html
   - Coș în dreapta (localStorage)
*/

(function () {
  "use strict";

  /* ---------- Utils ---------- */

  function stripDiacritics(str) {
    return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function toFileName(name) {
    // "Sf. Andrei" -> "Sf_Andrei.jpg"
    // elimină diacritice, punctuație, spații multiple
    let s = stripDiacritics(name || "");
    s = s.replace(/[’'`]/g, "");
    s = s.replace(/[„”"]/g, "");
    s = s.replace(/[.,:;!?()\-]/g, " ");
    s = s.trim().replace(/\s+/g, "_");
    return s + ".jpg";
  }

  function qs(sel) { return document.querySelector(sel); }
  function money(ron){
    try{ return (window.DVINART_CURRENCY && window.DVINART_CURRENCY.formatRon) ? window.DVINART_CURRENCY.formatRon(Number(ron||0)) : (Number(ron||0).toFixed(2) + " RON"); }
    catch{ return (Number(ron||0).toFixed(2) + " RON"); }
  }

  function qsa(sel) { return Array.from(document.querySelectorAll(sel)); }

  /* ---------- Data ---------- */

  const LISTS = {
    sfinti: ["Sf. Andrei", "Sf. Antonie cel Mare", "Sf. Alexandru", "Sf. Alexandra", "Sf. Ana", "Sf. Atanasie cel Mare", "Sf. Anastasia", "Sf. Arsenie", "Sf. Antipa", "Sf. Aaron", "Sf. Avacum", "Sf. Agata", "Sf. Ioachim si Ana", "Sf. Artemie", "Sf. Alexie", "Sf. Anastasia Romana", "Sf. Alexandru Nevsky", "Sf. Alexie Mitrop. Moscovei", "Sf. Proorocita Ana", "Sf. Arsenie Capadocianul", "Sf. Atanasie Atonitul", "Sf. Epictet si Astion", "Sf. Martiri Brancoveni", "Sf. Bartolomeu", "Sf. Boris si Gleb", "Sf. Constantin", "Sf. Constantin si Elena", "Sf. Calinic de la Cernica", "Sf. Maria Magdalena si Chiriachi", "Sf. Corneliu Sutasul", "Sf. Claudia", "Sf. Iosif si Chiriac de la Bisericani", "Sf. Chiriachi", "Sf. Ciprian si Iustina", "Sf. Ciprian", "Sf. Hristina", "Sf. Spiridon, Ioil si Chiril", "Sf. Cosma si Damian", "Sf. Chesarie", "Sf. Cosma", "Sf. Cuthbert", "Sf. Dimitrie", "Sf. Dimitrie din Basarabov", "Sf. Daniel", "Sf. Dionisie Exiguul", "Sf. David", "Sf. Damian", "Sf. Dorotei", "Sf. Daria", "Sf. Diomid", "Sf. Domnica", "Sf. Ecaterina", "Sf. Elena", "Sf. Elisabeta", "Sf. Efrem cel Nou", "Sf. Efrem Sirul", "Sf. Evanghelist Matei", "Sf. Evanghelist Marcu", "Sf. Evanghelist Luca", "Sf. Evanghelist Ioan", "Sf. Eufrosina", "Sf. Emilia", "Sf. Fanurie", "Sf. Filofteia", "Sf. Fevronia", "Sf. Fotini", "Sf. Gabriel", "Sf. Gheorghe", "Sf. Gherasim din Iordan", "Sf. Grigorie de Nyssa", "Sf. Grigorie Palama", "Sf. Grigorie Teologul", "Sf. Glicheria", "Sf. Haralambie", "Sf. Herman din Alaska", "Sf. Hristofor", "Sf. Iosif cel Nou de la Partos", "Sf. Ilie", "Sf. Ioan Botezatorul", "Sf. Ioan Gura de Aur", "Sf. Ioan Rusu", "Sf. Ioan Iacob Hozevitul", "Sf. Irodion de la Lainici", "Sf. Iustina", "Sf. Iuda Tadeul", "Sf. Iosif de Arimateea", "Sf. Iuliana", "Sf. Irina", "Sf. Ilarion", "Sf. Ignatie Teoforul", "Sf. Laurentiu", "Sf. Luca al Crimeei", "Sf. Lidia", "Sf. Mihail si Gavriil", "Sf. Maria Egipteanca", "Sf. Mucenita Varvara", "Sf. Mina", "Sf. Marina", "Sf. Maxim Marturisitorul", "Sf. Mc. Pantelimon", "Sf. Nectarie", "Sf. Nicolae", "Sf. Onufrie", "Sf. Paisie Aghioritul", "Sf. Pantelimon", "Sf. Parascheva", "Sf. Petru si Pavel", "Sf. Porfirie", "Sf. Rafael", "Sf. Sava", "Sf. Serafim de Sarov", "Sf. Siluan Atonitul", "Sf. Spiridon", "Sf. Stelian", "Sf. Stefan", "Sf. Teodor Tiron", "Sf. Teodor Stratilat", "Sf. Toma", "Sf. Vasile cel Mare", "Sf. Varvara", "Sf. Vladimir", "Sf. Xenia"],
    scene_biblice: ["Rastignirea Domnului", "Sf. Treime", "Izvorul Tamaduirii", "Cina cea de Taina", "Spalarea picioarelor", "Tanguirea Maicii Domnului", "Fuga in Egipt", "Jertfa lui Avraam", "Rugul aprins"],
    praznice: ["Rastignirea Domnului", "Sf. Treime", "Izvorul Tamaduirii", "Cina cea de Taina", "Spalarea picioarelor", "Tanguirea Maicii Domnului", "Fuga in Egipt", "Jertfa lui Avraam", "Rugul aprins"],
    hristos_arhiereu: ["Isus Mare Arhiereu", "Hristos Imparat si Arhiereu"],
    hristos_invatator: ["Hristos Invatator", "Pantocrator", "Hristos Binecuvantand"],
    hristos_pe_tron: ["Hristos pe Tron", "Hristos Judecator"],
    hristos_mahrama: ["Sfanta Mahrama", "Chipul Nefacut de Mana"],
    maica_pe_tron: ["const maicaPeTron = [\n    ", ", \n    ", ", \n    ", ", \n    "],
    maica_cu_pruncul: ["const maicaCuPruncul = [\n    ", ", ", ", ", ", ", ",\n    ", ", ", ", ", ", ", ",\n    ", ", ", ", ", ", ", ",\n    ", ", ", ", ", ", ", ",\n    ", ", ", ", ", ", ", ",\n    ", ", ", ", ", ", ", ",\n    ", ", ", ", ", ", ", ",\n    ", ", ", ", ", ", ", ",\n    ", ", ", ", ", ", ", ",\n    ", ", ", ", ", ", ", ",\n    ", ", ", ", ", ", ", ",\n    ", ", ", ", ", ", ", ",\n    ", ", ", ", ", ", ", ",\n    ", ", ", ", ", ", ", ",\n    ", ", ", ", ", ", ", ",\n    ", ", ", ", ", ", ", ",\n    ", ", ", ", ", ", ", ",\n    ", ", ", ", ", ", ", ",\n    "],
    maica_acoperamant: ["const maicaAcoperamant = [\n    ", ", \n    ", ", \n    ", ", \n    ", ", \n    "],
    maica_alte_reprezentari: ["const maicaAlteReprezentari = [\n    ", ", \n    ", ", \n    "],
  };

  const FOLDERS = {
    sfinti: "images/sfinti/",
    scene_biblice: "images/scene_biblice/",
    praznice: "images/praznice/",
    hristos_arhiereu: "images/hristos/",
    hristos_invatator: "images/hristos/",
    hristos_pe_tron: "images/hristos/",
    hristos_mahrama: "images/hristos/",
    maica_pe_tron: "images/maica/",
    maica_cu_pruncul: "images/maica/",
    maica_acoperamant: "images/maica/",
    maica_alte_reprezentari: "images/maica/",
  };

  const TECH = {
    "Tehnica Mixta": {
      title: "Tehnică Mixtă",
      desc: "Foiță de aur/argint, detalii pictate manual și antichizare."
    },
    "Icoana Printata": {
      title: "Icoană Printată",
      desc: "Reproducere fidelă pe lemn, tratată cu lac protector UV."
    },
    "Icoana Pictata": {
      title: "Icoană Pictată",
      desc: "Pictură manuală în stil bizantin tradițional."
    }
  };

  /* ---------- Cart ---------- */

  const CART_KEY = "dvinart_cart_v1";

  function loadCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); }
    catch { return []; }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  function calcTotal(cart) {
    return cart.reduce((s, it) => s + (it.price || 0) * (it.qty || 1), 0);
  }

  function updateCartUI() {
    const cartItemsEl = qs("#cartItems");
    const cartTotalEl = qs("#cartTotal");
    if (!cartItemsEl || !cartTotalEl) return;

    const cart = loadCart();
    cartItemsEl.innerHTML = "";

    if (!cart.length) {
      cartItemsEl.innerHTML = `<div class="cart-empty">Coșul este gol.</div>`;
      cartTotalEl.textContent = "0";
      return;
    }

    cart.forEach((it, idx) => {
      const row = document.createElement("div");
      row.className = "cart-row";
      row.innerHTML = `
        <div class="cart-row-main">
          <div class="cart-row-title">${escapeHtml(it.name || "Produs")}</div>
          <div class="cart-row-meta">${escapeHtml(it.tech || "")} • ${escapeHtml(it.size || "")} • ${escapeHtml(it.frame || "")}</div>
          <div class="cart-row-meta">Cantitate: ${it.qty || 1}</div>
        </div>
        <div class="cart-row-actions">
          <div class="cart-row-price">${money(it.price || 0)}</div>
          <button class="cart-remove" data-idx="${idx}" aria-label="Șterge">✕</button>
        </div>
      `;
      cartItemsEl.appendChild(row);
    });

    cartTotalEl.textContent = String(calcTotal(cart));

    qsa(".cart-remove").forEach(btn => {
      btn.addEventListener("click", () => {
        const i = Number(btn.getAttribute("data-idx"));
        const cart = loadCart();
        cart.splice(i, 1);
        saveCart(cart);
        updateCartUI();
      });
    });
  }

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, s => ({
      "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
    }[s]));
  }

  /* ---------- Rendering lists ---------- */

  function makePlaceholder(name) {
    const div = document.createElement("div");
    div.className = "thumb-placeholder";
    div.innerHTML = `<span>${escapeHtml(name)}</span>`;
    return div;
  }

  function renderProducts(listKey) {
    const grid = qs("#products");
    if (!grid) return;

    const list = LISTS[listKey] || [];
    const folder = FOLDERS[listKey] || "images/";
    grid.innerHTML = "";

    list.forEach((name) => {
      const card = document.createElement("div");
      card.className = "product-card";
      card.setAttribute("tabindex", "0");

      const img = document.createElement("img");
      img.alt = name;
      img.className = "product-img";
      img.src = folder + toFileName(name);

      img.addEventListener("error", () => {
        // fără poze generate: înlocuim cu un placeholder text
        if (img && img.parentNode) img.parentNode.replaceChild(makePlaceholder(name), img);
      });

      const title = document.createElement("div");
      title.className = "product-title";
      title.textContent = name;

      card.appendChild(img);
      card.appendChild(title);

      const go = () => selectModel(name);
      card.addEventListener("click", go);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
      });

      grid.appendChild(card);
    });
  }

  function selectModel(name) {
    localStorage.setItem("selectedSaint", name);
    window.location.href = "saint.html";
  }

  /* ---------- Page-specific ---------- */

  function detectListKey() {
    const path = (window.location.pathname || "").toLowerCase();
    // map pages
    if (path.includes("sfinti.html")) return "sfinti";
    if (path.includes("scene_biblice.html")) return "scene_biblice";
    if (path.includes("praznice.html")) return "praznice";
    if (path.includes("hristos_arhiereu.html")) return "hristos_arhiereu";
    if (path.includes("hristos_invatator.html")) return "hristos_invatator";
    if (path.includes("hristos_pe_tron.html")) return "hristos_pe_tron";
    if (path.includes("hristos_mahrama.html")) return "hristos_mahrama";
    if (path.includes("maica_pe_tron.html")) return "maica_pe_tron";
    if (path.includes("maica_cu_pruncul.html")) return "maica_cu_pruncul";
    if (path.includes("maica_acoperamant.html")) return "maica_acoperamant";
    if (path.includes("maica_alte_reprezentari.html")) return "maica_alte_reprezentari";
    return null;
  }

  function setupSearch(listKey) {
    const input = qs("#searchInput");
    if (!input) return;

    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      const all = LISTS[listKey] || [];
      const folder = FOLDERS[listKey] || "images/";
      const filtered = !q ? all : all.filter(n => n.toLowerCase().includes(q));
      // render filtered
      const grid = qs("#products");
      if (!grid) return;
      grid.innerHTML = "";
      filtered.forEach((name) => {
        const card = document.createElement("div");
        card.className = "product-card";
        const img = document.createElement("img");
        img.alt = name;
        img.className = "product-img";
        img.src = folder + toFileName(name);
        img.addEventListener("error", () => {
          if (img && img.parentNode) img.parentNode.replaceChild(makePlaceholder(name), img);
        });
        const title = document.createElement("div");
        title.className = "product-title";
        title.textContent = name;
        card.appendChild(img);
        card.appendChild(title);
        card.addEventListener("click", () => selectModel(name));
        grid.appendChild(card);
      });
    });
  }

  /* ---------- Technique selection page ---------- */

  function goToConfig(techName) {
    localStorage.setItem("selectedTech", techName);
    window.location.href = "configurare.html";
  }
  window.goToConfig = goToConfig; // used by onclick in HTML

  function setupSaintPage() {
    const name = localStorage.getItem("selectedSaint") || "";
    const titleEl = qs("#displaySaintName");
    if (titleEl) titleEl.textContent = name || "Sfânt selectat";

    // set previews (same image) – dacă nu există, va deveni placeholder prin onerror din HTML/JS
    const file = toFileName(name);
    // allow clicking anywhere on the technique card
    qsa('.tech-card').forEach(card => {
      const tech = card.getAttribute('data-tech');
      if (!tech) return;
      card.addEventListener('click', (e) => {
        // if the user clicked the button, let the button handler run
        if (e.target && (e.target.closest && e.target.closest('button'))) return;
        goToConfig(tech);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goToConfig(tech);
        }
      });
    });

    qsa(".dynamic-img").forEach(img => {
      img.src = "images/sfinti/" + file;
      img.addEventListener("error", () => {
        // înlocuiește cu placeholder text
        const ph = makePlaceholder(name);
        ph.style.height = "250px";
        if (img.parentNode) img.parentNode.replaceChild(ph, img);
      });
    });
  }

  /* ---------- Config page ---------- */

  const A_SIZES_CM = [
    { key: "A5", label: "A5 (14.8×21 cm)", w: 14.8, h: 21.0 },
    { key: "A4", label: "A4 (21×29.7 cm)", w: 21.0, h: 29.7 },
    { key: "A3", label: "A3 (29.7×42 cm)", w: 29.7, h: 42.0 },
    { key: "A2", label: "A2 (42×59.4 cm)", w: 42.0, h: 59.4 },
    { key: "A1", label: "A1 (59.4×84.1 cm)", w: 59.4, h: 84.1 },
  ];

  function makeSelectField({ id, name, label, options, required = true }) {
    const wrap = document.createElement("div");
    wrap.className = "field";
    const lab = document.createElement("label");
    lab.setAttribute("for", id);
    lab.textContent = label;
    const sel = document.createElement("select");
    sel.id = id;
    if (name) sel.name = name;
    if (required) sel.required = true;

    options.forEach(opt => {
      const o = document.createElement("option");
      o.value = opt.value;
      o.textContent = opt.text;
      sel.appendChild(o);
    });

    wrap.appendChild(lab);
    wrap.appendChild(sel);
    return { wrap, sel };
  }

  function makeInputField({ id, name, label, placeholder = "", type = "text" }) {
    const wrap = document.createElement("div");
    wrap.className = "field";
    const lab = document.createElement("label");
    lab.setAttribute("for", id);
    lab.textContent = label;
    const inp = document.createElement("input");
    inp.id = id;
    if (name) inp.name = name;
    inp.type = type;
    inp.placeholder = placeholder;
    wrap.appendChild(lab);
    wrap.appendChild(inp);
    return { wrap, inp };
  }

  function makeCheckboxField({ id, name, label }) {
    const wrap = document.createElement("div");
    wrap.className = "field";
    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.alignItems = "center";
    row.style.gap = "10px";
    const inp = document.createElement("input");
    inp.type = "checkbox";
    inp.id = id;
    if (name) inp.name = name;
    inp.value = "da";
    const lab = document.createElement("label");
    lab.setAttribute("for", id);
    lab.textContent = label;
    lab.style.margin = "0";
    row.appendChild(inp);
    row.appendChild(lab);
    wrap.appendChild(row);
    return { wrap, inp };
  }

  function buildSizesSection({ prefixId, namePrefix }) {
    const container = document.createElement("div");

    const sizeOptions = [
      ...A_SIZES_CM.map(s => ({ value: s.key, text: s.label })),
      { value: "custom", text: "La alegere (cm)" }
    ];

    const { wrap: sizeWrap, sel: sizeSel } = makeSelectField({
      id: `${prefixId}_size`,
      name: `${namePrefix}size`,
      label: "Dimensiune",
      options: sizeOptions
    });

    const customRow = document.createElement("div");
    customRow.style.display = "none";
    customRow.style.gridTemplateColumns = "1fr 1fr";
    customRow.style.gap = "12px";
    customRow.style.marginTop = "10px";

    const { wrap: wWrap, inp: wInp } = makeInputField({
      id: `${prefixId}_w`,
      name: `${namePrefix}custom_w_cm`,
      label: "Lățime (cm)",
      placeholder: "ex: 20",
      type: "number"
    });
    const { wrap: hWrap, inp: hInp } = makeInputField({
      id: `${prefixId}_h`,
      name: `${namePrefix}custom_h_cm`,
      label: "Înălțime (cm)",
      placeholder: "ex: 30",
      type: "number"
    });

    customRow.appendChild(wWrap);
    customRow.appendChild(hWrap);

    sizeSel.addEventListener("change", () => {
      const isCustom = sizeSel.value === "custom";
      customRow.style.display = isCustom ? "grid" : "none";
      wInp.required = isCustom;
      hInp.required = isCustom;
    });

    container.appendChild(sizeWrap);
    container.appendChild(customRow);

    return { container, sizeSel, wInp, hInp };
  }

  function estimatePrice({ tech, sizeKey, frame, glass, background, support }) {
    const baseTech = {
      "Icoana Pictata": 450,
      "Icoana Printata": 160,
      "Tehnica Mixta": 280
    }[tech] || 0;

    const sizeMult = {
      "A5": 1.0,
      "A4": 1.35,
      "A3": 1.75,
      "A2": 2.35,
      "A1": 3.2,
      "custom": 1.6
    }[sizeKey] || 1.0;

    let extra = 0;
    if (frame && frame !== "fara") extra += 80;
    if (glass === "cu_sticla") extra += 60;
    if (background && (background.includes("24k") || background.includes("combinat"))) extra += 90;
    if (support && (support.includes("perete") || support.includes("sticla"))) extra += 120;

    return Math.round((baseTech * sizeMult) + extra);
  }

  function buildTechniqueFields(tech, containerEl, { mode }) {
    containerEl.innerHTML = "";
    const prefix = mode === "request" ? "req" : "cfg";

    const fields = {};

    if (mode === "request") {
      const { wrap, sel } = makeSelectField({
        id: `${prefix}_tech`,
        name: "technique",
        label: "Tehnică",
        options: [
          { value: "Icoana Pictata", text: "Icoană pictată" },
          { value: "Icoana Printata", text: "Icoană printată" },
          { value: "Tehnica Mixta", text: "Tehnică mixtă" },
        ]
      });
      sel.value = tech;
      containerEl.appendChild(wrap);
      fields.techSel = sel;
    }

    function addFrameSection({ allowGlass }) {
      const { wrap: frameWrap, sel: frameSel } = makeSelectField({
        id: `${prefix}_frame`,
        name: "frame",
        label: "Ramă",
        options: [
          { value: "fara", text: "Fără ramă" },
          { value: "cu_rama", text: "Cu ramă" },
        ]
      });

      const frameTypeWrap = document.createElement("div");
      frameTypeWrap.style.display = "none";

      const { wrap: frameTypeField, sel: frameTypeSel } = makeSelectField({
        id: `${prefix}_frame_type`,
        name: "frame_type",
        label: "Tip ramă",
        options: [
          { value: "cu_sipet", text: "Cu șipet (cu săpătură)" },
          { value: "aurie", text: "Aurie" },
          { value: "aurie_antichizata", text: "Aurie antichizată" },
          { value: "maronie", text: "Maronie" },
        ]
      });
      frameTypeWrap.appendChild(frameTypeField);

      let glassWrap = null;
      let glassSel = null;
      if (allowGlass) {
        const glass = makeSelectField({
          id: `${prefix}_glass`,
          name: "glass",
          label: "Sticlă",
          options: [
            { value: "fara_sticla", text: "Fără sticlă" },
            { value: "cu_sticla", text: "Cu sticlă" },
          ]
        });
        glassWrap = glass.wrap;
        glassSel = glass.sel;
        glassWrap.style.display = "none";
      }

      frameSel.addEventListener("change", () => {
        const withFrame = frameSel.value === "cu_rama";
        frameTypeWrap.style.display = withFrame ? "block" : "none";
        if (glassWrap) glassWrap.style.display = withFrame ? "block" : "none";
      });

      containerEl.appendChild(frameWrap);
      containerEl.appendChild(frameTypeWrap);
      if (glassWrap) containerEl.appendChild(glassWrap);

      fields.frameSel = frameSel;
      fields.frameTypeSel = frameTypeSel;
      fields.glassSel = glassSel;
    }

    function addGiftBox() {
      const { wrap, inp } = makeCheckboxField({
        id: `${prefix}_gift`,
        name: "gift_box",
        label: "Cutie cadou personalizată"
      });
      containerEl.appendChild(wrap);
      fields.giftInp = inp;
    }

    if (tech === "Icoana Pictata") {
      const support = makeSelectField({
        id: `${prefix}_support`,
        name: "support",
        label: "Suport",
        options: [
          { value: "lemn_tei", text: "Lemn de tei" },
          { value: "lemn_stratificat", text: "Lemn stratificat" },
          { value: "panel", text: "Panel" },
          { value: "panza", text: "Pânză" },
          { value: "perete", text: "Perete" },
        ]
      });
      containerEl.appendChild(support.wrap);
      fields.supportSel = support.sel;

      const bg = makeSelectField({
        id: `${prefix}_background`,
        name: "background",
        label: "Fundal",
        options: [
          { value: "fundal_auriu", text: "Fundal auriu" },
          { value: "foita_22k_mata", text: "Fundal foiță aur 22K (mată)" },
          { value: "foita_24k_lucioasa", text: "Fundal foiță aur 24K (lucioasă)" },
          { value: "fundal_combinat_22k_24k", text: "Fundal combinat (22K mat + 24K lucios)" },
          { value: "culoare_aureola_aurita", text: "Fundal cu culoare + aureolă aurită" },
        ]
      });
      containerEl.appendChild(bg.wrap);
      fields.bgSel = bg.sel;

      const filWrap = document.createElement("div");
      filWrap.style.display = "none";
      const fil = makeSelectField({
        id: `${prefix}_filigree`,
        name: "filigree",
        label: "Ornament tip filigram",
        options: [
          { value: "pe_aureola", text: "Pe aureolă" },
          { value: "pe_aureola_si_margini", text: "Pe aureolă + margini" },
        ]
      });
      filWrap.appendChild(fil.wrap);
      containerEl.appendChild(filWrap);
      fields.filigreeSel = fil.sel;

      bg.sel.addEventListener("change", () => {
        const show = (bg.sel.value === "foita_24k_lucioasa" || bg.sel.value === "fundal_combinat_22k_24k");
        filWrap.style.display = show ? "block" : "none";
      });

      const sizes = buildSizesSection({ prefixId: `${prefix}`, namePrefix: "" });
      containerEl.appendChild(sizes.container);
      fields.sizeSel = sizes.sizeSel;
      fields.wInp = sizes.wInp;
      fields.hInp = sizes.hInp;

      addFrameSection({ allowGlass: false });
      addGiftBox();
    }

    if (tech === "Icoana Printata") {
      const printType = makeSelectField({
        id: `${prefix}_print_type`,
        name: "print_type",
        label: "Tip imprimare",
        options: [
          { value: "carton_folio", text: "Carton cu folie aurie (Folio)" },
          { value: "carton_laminat_simplu", text: "Carton laminat (simplu)" },
          { value: "carton_laminat_pe_suport", text: "Carton laminat (pe suport)" },
        ]
      });
      containerEl.appendChild(printType.wrap);
      fields.printTypeSel = printType.sel;

      const supportWrap = document.createElement("div");
      supportWrap.style.display = "none";
      const support = makeSelectField({
        id: `${prefix}_support`,
        name: "support",
        label: "Suport",
        options: [
          { value: "pal_laminat", text: "PAL laminat" },
          { value: "mdf_vopsit", text: "MDF vopsit" },
          { value: "lemn_tei", text: "Lemn de tei" },
          { value: "lemn_stratificat", text: "Lemn stratificat" },
          { value: "mdf", text: "MDF" },
          { value: "tego", text: "Tego" },
          { value: "panel", text: "Panel" },
          { value: "panza", text: "Pânză" },
          { value: "panza_aurita", text: "Pânză aurită" },
          { value: "forex", text: "Forex" },
          { value: "sticla", text: "Sticlă" },
        ]
      });
      supportWrap.appendChild(support.wrap);
      containerEl.appendChild(supportWrap);
      fields.supportSel = support.sel;

      const canvasSubWrap = document.createElement("div");
      canvasSubWrap.style.display = "none";
      const canvasSub = makeSelectField({
        id: `${prefix}_canvas_sub`,
        name: "canvas_sub",
        label: "Subcategorie (pânză)",
        options: [
          { value: "panza_simpla", text: "Pânză simplă" },
          { value: "pal_laminat", text: "PAL laminat" },
          { value: "mdf_vopsit", text: "MDF vopsit" },
          { value: "cadru_lemn_sasiu", text: "Cadru lemn (șasiu)" },
        ]
      });
      canvasSubWrap.appendChild(canvasSub.wrap);
      containerEl.appendChild(canvasSubWrap);
      fields.canvasSubSel = canvasSub.sel;

      printType.sel.addEventListener("change", () => {
        const showSupport = printType.sel.value === "carton_laminat_pe_suport";
        supportWrap.style.display = showSupport ? "block" : "none";
        canvasSubWrap.style.display = "none";
      });

      support.sel.addEventListener("change", () => {
        const v = support.sel.value;
        const show = (v === "panza" || v === "panza_aurita");
        canvasSubWrap.style.display = show ? "block" : "none";
      });

      const sizes = buildSizesSection({ prefixId: `${prefix}`, namePrefix: "" });
      containerEl.appendChild(sizes.container);
      fields.sizeSel = sizes.sizeSel;
      fields.wInp = sizes.wInp;
      fields.hInp = sizes.hInp;

      addFrameSection({ allowGlass: true });
      addGiftBox();
    }

    if (tech === "Tehnica Mixta") {
      const support = makeSelectField({
        id: `${prefix}_support`,
        name: "support",
        label: "Suport",
        options: [
          { value: "lemn_tei", text: "Lemn de tei" },
          { value: "lemn_brad", text: "Lemn de brad" },
          { value: "lemn_stratificat", text: "Lemn stratificat" },
          { value: "mdf", text: "MDF" },
          { value: "tego", text: "Tego" },
          { value: "panel", text: "Panel" },
          { value: "forex", text: "Forex" },
          { value: "panza", text: "Pânză" },
          { value: "panza_pe_pal", text: "Pânză aplicată pe suport (PAL melaminat)" },
          { value: "mdf_vopsit", text: "MDF vopsit" },
          { value: "cadru_lemn_sasiu", text: "Cadru lemn (șasiu)" },
          { value: "sticla_securizata", text: "Sticlă securizată" },
        ]
      });
      containerEl.appendChild(support.wrap);
      fields.supportSel = support.sel;

      const woodFinishWrap = document.createElement("div");
      woodFinishWrap.style.display = "none";
      const woodFinish = makeSelectField({
        id: `${prefix}_wood_finish`,
        name: "wood_finish",
        label: "Finisaj lemn",
        options: [
          { value: "baituit_lacuit", text: "Băituit + lăcuit" },
          { value: "vopsit_lacuit", text: "Vopsit + lăcuit" },
        ]
      });
      woodFinishWrap.appendChild(woodFinish.wrap);
      containerEl.appendChild(woodFinishWrap);
      fields.woodFinishSel = woodFinish.sel;

      support.sel.addEventListener("change", () => {
        const v = support.sel.value;
        const show = (v === "lemn_tei" || v === "lemn_brad" || v === "lemn_stratificat");
        woodFinishWrap.style.display = show ? "block" : "none";
      });

      const bg = makeSelectField({
        id: `${prefix}_background`,
        name: "background",
        label: "Fundal",
        options: [
          { value: "integral_auriu", text: "Fundal integral auriu aplicat manual" },
          { value: "aureole_aurite", text: "Aureole aurite" },
          { value: "colorat_lacuit", text: "Fundal colorat lăcuit" },
        ]
      });
      containerEl.appendChild(bg.wrap);
      fields.bgSel = bg.sel;

      const goldTypeWrap = document.createElement("div");
      goldTypeWrap.style.display = "none";
      const goldType = makeSelectField({
        id: `${prefix}_gold_type`,
        name: "gold_type",
        label: "Tip aur (fundal integral)",
        options: [
          { value: "imitatie", text: "Imitație de aur" },
          { value: "aur_22k", text: "Aur 22K" },
        ]
      });
      goldTypeWrap.appendChild(goldType.wrap);
      containerEl.appendChild(goldTypeWrap);
      fields.goldTypeSel = goldType.sel;

      bg.sel.addEventListener("change", () => {
        goldTypeWrap.style.display = (bg.sel.value === "integral_auriu") ? "block" : "none";
      });

      const sizes = buildSizesSection({ prefixId: `${prefix}`, namePrefix: "" });
      containerEl.appendChild(sizes.container);
      fields.sizeSel = sizes.sizeSel;
      fields.wInp = sizes.wInp;
      fields.hInp = sizes.hInp;

      addFrameSection({ allowGlass: true });

      const redEdgeWrap = document.createElement("div");
      redEdgeWrap.style.display = "none";
      const redEdge = makeCheckboxField({
        id: `${prefix}_red_edge`,
        name: "red_edge",
        label: "Margine roșie trasată manual (fără ramă)"
      });
      redEdgeWrap.appendChild(redEdge.wrap);
      containerEl.appendChild(redEdgeWrap);
      fields.redEdgeInp = redEdge.inp;

      if (fields.frameSel) {
        fields.frameSel.addEventListener("change", () => {
          const show = fields.frameSel.value === "fara";
          redEdgeWrap.style.display = show ? "block" : "none";
        });
        redEdgeWrap.style.display = fields.frameSel.value === "fara" ? "block" : "none";
      }

      addGiftBox();
    }

    return fields;
  }

  function readSelections(fields, tech) {
    const out = { tech };

    function val(sel) { return sel ? sel.value : ""; }
    function checked(inp) { return inp ? !!inp.checked : false; }

    out.support = val(fields.supportSel);
    out.background = val(fields.bgSel);
    out.filigree = val(fields.filigreeSel);
    out.print_type = val(fields.printTypeSel);
    out.canvas_sub = val(fields.canvasSubSel);
    out.wood_finish = val(fields.woodFinishSel);
    out.gold_type = val(fields.goldTypeSel);

    out.sizeKey = val(fields.sizeSel) || "";
    if (out.sizeKey === "custom") {
      out.custom_w_cm = fields.wInp ? fields.wInp.value : "";
      out.custom_h_cm = fields.hInp ? fields.hInp.value : "";
      out.sizeLabel = `Custom ${out.custom_w_cm}×${out.custom_h_cm} cm`;
    } else {
      const found = A_SIZES_CM.find(s => s.key === out.sizeKey);
      out.sizeLabel = found ? found.label : out.sizeKey;
    }

    out.frame = val(fields.frameSel);
    out.frame_type = val(fields.frameTypeSel);
    out.glass = fields.glassSel ? val(fields.glassSel) : "";
    out.red_edge = checked(fields.redEdgeInp) ? "da" : "nu";
    out.gift_box = checked(fields.giftInp) ? "da" : "nu";

    return out;
  }

  function setupConfigPage() {
    const saint = localStorage.getItem("selectedSaint") || "";
    const tech = localStorage.getItem("selectedTech") || "Tehnica Mixta";

    const saintEl = qs("#displaySaint");
    if (saintEl) saintEl.textContent = saint;

    const titleEl = qs("#configTitle");
    if (titleEl) titleEl.textContent = TECH[tech]?.title || tech;

    const detailsEl = qs("#techDetails");
    if (detailsEl) {
      detailsEl.innerHTML = `
        <div class="tech-chip">${escapeHtml(TECH[tech]?.title || tech)}</div>
        <p class="tech-desc">${escapeHtml(TECH[tech]?.desc || "")}</p>
      `;
    }

    const img = qs("#configImg");
    if (img) {
      img.src = "images/sfinti/" + toFileName(saint);
      img.addEventListener("error", () => {
        const ph = makePlaceholder(saint);
        ph.classList.add("thumb-placeholder-large");
        if (img.parentNode) img.parentNode.replaceChild(ph, img);
      });
    }

    const dyn = qs("#dynamicFields");
    const priceEl = qs("#computedPrice");
    const qtySel = qs("#qty");
    if (!dyn) return;

    const fields = buildTechniqueFields(tech, dyn, { mode: "config" });

    function refreshPrice() {
      if (!priceEl) return;
      const qty = qtySel ? Number(qtySel.value) : 1;
      const sel = readSelections(fields, tech);
      const unit = estimatePrice({
        tech,
        sizeKey: sel.sizeKey,
        frame: sel.frame,
        glass: sel.glass,
        background: sel.background,
        support: sel.support
      });
      priceEl.textContent = money(unit * qty);
      return unit;
    }

    dyn.addEventListener("change", refreshPrice);
    if (qtySel) qtySel.addEventListener("change", refreshPrice);
    refreshPrice();

    const addBtn = qs("#addToCartBtn");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        const qty = qtySel ? Number(qtySel.value) : 1;
        const sel = readSelections(fields, tech);
        const unit = estimatePrice({
          tech,
          sizeKey: sel.sizeKey,
          frame: sel.frame,
          glass: sel.glass,
          background: sel.background,
          support: sel.support
        });

        const optionsParts = [];
        if (sel.support) optionsParts.push("Suport: " + sel.support);
        if (sel.background) optionsParts.push("Fundal: " + sel.background);
        if (sel.filigree) optionsParts.push("Filigram: " + sel.filigree);
        if (sel.print_type) optionsParts.push("Imprimare: " + sel.print_type);
        if (sel.canvas_sub) optionsParts.push("Pânză: " + sel.canvas_sub);
        if (sel.wood_finish) optionsParts.push("Finisaj: " + sel.wood_finish);
        if (sel.gold_type) optionsParts.push("Aur: " + sel.gold_type);
        if (sel.glass) optionsParts.push("Sticlă: " + sel.glass);
        if (sel.red_edge === "da") optionsParts.push("Margine roșie: da");
        if (sel.gift_box === "da") optionsParts.push("Cutie cadou: da");

        const cart = loadCart();
        cart.push({
          name: saint,
          tech,
          size: sel.sizeLabel,
          frame: sel.frame === "cu_rama" ? (sel.frame_type || "Cu ramă") : "Fără ramă",
          options: optionsParts.join(" • "),
          qty,
          price: unit
        });
        saveCart(cart);
        updateCartUI();

        addBtn.textContent = "Adăugat ✓";
        setTimeout(() => (addBtn.textContent = "Adaugă în coș"), 900);
      });
    }
  }

  function setupCustomRequestPage() {
    const form = qs("#customRequestForm");
    const container = qs("#requestDynamicFields");
    if (!form || !container) return;

    let tech = "Icoana Pictata";
    const fields = buildTechniqueFields(tech, container, { mode: "request" });

    if (fields.techSel) {
      fields.techSel.addEventListener("change", () => {
        tech = fields.techSel.value;
        buildTechniqueFields(tech, container, { mode: "request" });
      });
    }
  }


  /* ---------- Checkout ---------- */

  function checkout() {
    window.location.href = "checkout.html";
  }
  window.checkout = checkout;

  function setupCheckoutPage() {
    const listEl = qs("#checkoutList");
    const totalEl = qs("#checkoutTotal");
    if (!listEl || !totalEl) return;

    const cart = loadCart();
    if (!cart.length) {
      listEl.innerHTML = `<div class="panel">Coșul este gol.</div>`;
      totalEl.textContent = "0";
      return;
    }

    listEl.innerHTML = cart.map(it => `
      <div class="checkout-row">
        <div>
          <div class="checkout-title">${escapeHtml(it.name)}</div>
          <div class="checkout-meta">${escapeHtml(it.tech)} • ${escapeHtml(it.size)} • ${escapeHtml(it.frame)} • x${it.qty}</div>
        </div>
        <div class="checkout-price">${money(it.price * it.qty)}</div>
      </div>
    `).join("");

    totalEl.textContent = String(calcTotal(cart));
  }

  function sendWhatsAppOrder() {
    const cart = loadCart();
    const phoneInput = qs("#phone");
    const nameInput = qs("#fullname");
    const addrInput = qs("#address");
    const waBtn = qs("#whatsappBtn");

    const fullName = nameInput ? nameInput.value.trim() : "";
    const phone = phoneInput ? phoneInput.value.trim() : "";
    const address = addrInput ? addrInput.value.trim() : "";

    if (!cart.length) { alert("Coșul este gol."); return; }
    if (!fullName || !phone) { alert("Completează numele și telefonul."); return; }

    const lines = [];
    lines.push("Comandă DVINART");
    lines.push("Nume: " + fullName);
    lines.push("Telefon: " + phone);
    if (address) lines.push("Adresă: " + address);
    lines.push("");
    cart.forEach((it, i) => {
      lines.push(`${i+1}. ${it.name} | ${it.tech} | ${it.size} | ${it.frame} | x${it.qty} | ${(it.price*it.qty)} RON`);
    });
    lines.push("");
    lines.push("TOTAL: " + money(calcTotal(cart)));

    const msg = encodeURIComponent(lines.join("\n"));
    // Înlocuiește cu numărul tău real:
    const waNumber = "40700000000";
    window.open(`https://wa.me/${waNumber}?text=${msg}`, "_blank");

    if (waBtn) {
      waBtn.textContent = "Trimis ✓";
      setTimeout(() => (waBtn.textContent = "Trimite pe WhatsApp"), 1200);
    }
  }
  window.sendWhatsAppOrder = sendWhatsAppOrder;

  /* ---------- Boot ---------- */

  document.addEventListener("DOMContentLoaded", () => {
    updateCartUI();

    const key = detectListKey();
    if (key) {
      renderProducts(key);
      setupSearch(key);
    }

    const path = (window.location.pathname || "").toLowerCase();
    if (path.includes("saint.html")) setupSaintPage();
    if (path.includes("configurare.html")) setupConfigPage();
    if (path.includes("checkout.html")) setupCheckoutPage();
    if (path.includes("cerere_icoana.html")) setupCustomRequestPage();
  });

})();
