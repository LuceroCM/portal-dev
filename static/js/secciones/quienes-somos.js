(() => {
  const { utils } = window.PortalDET;
  const { escapeHTML, getJSON } = utils;

  const fallbackData = {
    mision: {
      titulo: "Misión",
      resumen: "Impulsar la educación tecnológica en el estado de Veracruz con calidad, pertinencia social e innovación.",
      ejes: ["Calidad académica", "Pertinencia regional", "Inclusión"]
    },
    vision: {
      titulo: "Visión",
      resumen: "Consolidar una red de educación tecnológica referente por su vinculación, investigación y formación integral.",
      ejes: ["Liderazgo educativo", "Vinculación", "Desarrollo sustentable"]
    },
    historia: [
      {
        descripcion: "En 1999 la Coordinación General de Educación Tecnológica coordinó las actividades y los objetivos del \"Instituto de Capacitación para el Trabajo en el Estado de Veracruz\", y alcanzó un total de 10 planteles bajo su coordinación, siendo los siguientes: Tecnológicos, Superiores de Cosamaloapan, Pánuco, Poza Rica, Xalapa, Coatzacoalcos, Tierra Blanca y Álamo Temapache, más los anteriores: San Andrés Tuxtla, Misantla y Tantoyuca.\n\nEn el año 2004 la Coordinación General de Educación Tecnológica cambió su estructura organizacional y su objetivo primordial se vuelve, el dirigir las actividades inherentes a la Educación Superior Tecnológica en el Estado de Veracruz, alcanzando la coordinación de 18 planteles, dentro de los cuales se incrementa con la apertura de los Institutos Tecnológicos Superiores de: Las Choapas, Acayucan, Huatusco, Alvarado, Panuco, Zongolica y por primera vez las Universidades Tecnológicas desde de Veracruz y del Centro de Veracruz, con una matrícula de 15,977 alumnos.\n\nAsí en el año 2006 pasa a ser una \"Dirección de Educación Tecnológica\" con las mismas funciones de dirigir y coordinar las actividades de los diferentes planteles de Educación Tecnológica, para lograr el éxito de los Institutos y Universidades Tecnológicas que vuelven a enlazar educativo con todos los sectores de la sociedad, permitiendo evaluar los contenidos de los programas con la finalidad de formar profesionales con los perfiles congruentes al mercado laboral. Y con la apertura de la Universidad de Gutiérrez Zamora se alcanza un total de 16 Institutos Tecnológicos Superiores y 3 Universidades Tecnológicas, incrementando para el ciclo escolar 2008-2009 la matrícula a 23,808 alumnos.\n\nActualmente la Dirección de Educación Tecnológica dirige y coordina las actividades de 21 Institutos Tecnológicos Descentralizados, 3 Universidades Tecnológicas y 1 Universidad Politécnica en el Estado de Veracruz, además de ostentar ser además de contar con diferentes acciones, programas, acciones y metas emanadas de la Secretaría de Educación de Veracruz."
      }
    ],
    manuales: [
      {
        categoria: "ORGANIZACIÓN",
        titulo: "Manual específico de organización",
        descripcion: "Documento de referencia organizacional de la Dirección de Educación Tecnológica.",
        url: "/documentos/manual-organizacion-det-2023.pdf"
      }
    ]
  };

  function renderChips(container, items) {
    if (!container) return;
    const list = Array.isArray(items) && items.length ? items : [];
    container.innerHTML = list.map(item => `<span class="qs-chip">${escapeHTML(item)}</span>`).join("");
  }

  function renderTimeline(etapas = []) {
    const tabsEl = $("#qsTimelineTabs");
    const panelEl = $("#qsTimelinePanel");
    if (!tabsEl || !panelEl) return;

    if (!etapas.length) {
      tabsEl.innerHTML = "";
      panelEl.innerHTML = `<p>No hay etapas históricas registradas por el momento.</p>`;
      return;
    }

    if (etapas.length === 1 && !etapas[0].etapa && !etapas[0].titulo) {
      tabsEl.innerHTML = "";
      tabsEl.hidden = true;
      const paragraphs = String(etapas[0].descripcion || "")
        .split(/\n\s*\n/)
        .map(paragraph => paragraph.trim())
        .filter(Boolean);

      const renderHistoryState = () => {
        const fullView = location.hash === "#quienes-somos/historia-completa";
        const visible = fullView ? paragraphs : paragraphs.slice(0, 1);
        panelEl.innerHTML = `
          ${fullView ? `<button type="button" class="qs-detail-back" aria-label="Volver a la pantalla general de Quiénes somos" title="Volver">←</button>` : ""}
          ${visible.map(paragraph => `<p>${escapeHTML(paragraph)}</p>`).join("")}
          ${!fullView && paragraphs.length > 1 ? `<button type="button" class="timeline-more" aria-expanded="false">Ver más <span aria-hidden="true">+</span></button>` : ""}
        `;
      };

      renderHistoryState();
      window.addEventListener("hashchange", renderHistoryState);
      return;
    }

    let activeIndex = 0;

    function showStage(index) {
      activeIndex = index;
      const current = etapas[activeIndex];
      tabsEl.querySelectorAll(".timeline-tab").forEach((tab, idx) => {
        const selected = idx === activeIndex;
        tab.classList.toggle("active", selected);
        tab.setAttribute("aria-selected", String(selected));
      });
      panelEl.innerHTML = `
        <span class="eyebrow">${escapeHTML(current.etapa || `ETAPA ${activeIndex + 1}`)}</span>
        <h3>${escapeHTML(current.titulo || "")}</h3>
        <p>${escapeHTML(current.descripcion || "")}</p>
      `;
    }

    tabsEl.innerHTML = etapas.map((stage, idx) => `
      <button type="button" class="timeline-tab ${idx === 0 ? "active" : ""}" role="tab" aria-selected="${idx === 0}" data-qs-stage="${idx}">
        ${escapeHTML(stage.etapa || `Etapa ${idx + 1}`)}
      </button>
    `).join("");

    tabsEl.addEventListener("click", e => {
      const btn = e.target.closest("[data-qs-stage]");
      if (!btn) return;
      showStage(Number(btn.dataset.qsStage));
    });

    showStage(0);
  }

  function renderManuales(manuales = []) {
    const grid = $("#qsManualesGrid");
    if (!grid || !Array.isArray(manuales) || !manuales.length) return;
    grid.innerHTML = manuales.map((doc, index) => `
      <article class="resource-card" data-document-card="${index}">
        <button type="button" class="qs-detail-back" aria-label="Volver a la pantalla general de Quiénes somos" title="Volver">←</button>
        <span>${escapeHTML(doc.categoria || "DOCUMENTO")}</span>
        <h3>${escapeHTML(doc.titulo || "Documento institucional")}</h3>
        <p>${escapeHTML(doc.descripcion || "")}</p>
        ${doc.url ? `<a class="resource-link" href="${escapeHTML(doc.url)}" target="_blank" rel="noopener">Abrir documento ↗</a>` : ""}
        <button type="button" class="resource-more" data-document-more="${index}">Ver más <span aria-hidden="true">+</span></button>
      </article>
    `).join("");
    updateManualView();
  }

  function updateManualView() {
    const grid = $("#qsManualesGrid");
    if (!grid) return;
    const match = location.hash.match(/^#quienes-somos\/documento\/(\d+)$/);
    const selectedIndex = match ? Number(match[1]) : null;
    grid.querySelectorAll("[data-document-card]").forEach(card => {
      const selected = selectedIndex !== null && Number(card.dataset.documentCard) === selectedIndex;
      card.hidden = selectedIndex !== null && !selected;
      card.classList.toggle("document-active", selected);
    });
  }
  window.addEventListener("hashchange", updateManualView);

  function applyData(data) {
    const info = data && typeof data === "object" ? data : fallbackData;
    const mision = info.mision || fallbackData.mision;
    const vision = info.vision || fallbackData.vision;

    if ($("#qsMisionTexto")) $("#qsMisionTexto").textContent = mision.resumen || mision.texto || fallbackData.mision.resumen;
    if ($("#qsVisionTexto")) $("#qsVisionTexto").textContent = vision.resumen || vision.texto || fallbackData.vision.resumen;

    renderChips($("#qsMisionChips"), mision.ejes || mision.chips || fallbackData.mision.ejes);
    renderChips($("#qsVisionChips"), vision.ejes || vision.chips || fallbackData.vision.ejes);
    renderTimeline(Array.isArray(info.historia) && info.historia.length ? info.historia : fallbackData.historia);
    renderManuales(Array.isArray(info.manuales) && info.manuales.length ? info.manuales : fallbackData.manuales);
  }

  function handleSubHash() {
    const hash = location.hash || "";
    if (!hash.startsWith("#quienes-somos/")) return;
    if (hash.endsWith("-completa") || hash.endsWith("-completos") || hash.includes("/documento/")) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const targetId = hash.replace("#quienes-somos/", "qs-");
    document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  document.addEventListener("click", e => {
    if (e.target.closest(".qs-detail-back")) {
      location.hash = "#quienes-somos";
    }
    if (e.target.closest(".timeline-more")) {
      location.hash = "#quienes-somos/historia-completa";
    }
    const identityButton = e.target.closest("[data-identity-more]");
    if (identityButton) {
      location.hash = `#quienes-somos/${identityButton.dataset.identityMore}-completa`;
    }
    const documentButton = e.target.closest("[data-document-more]");
    if (documentButton) {
      location.hash = `#quienes-somos/documento/${documentButton.dataset.documentMore}`;
    }
  });

  async function init() {
    try {
      const remoteData = await getJSON("/api/quienes-somos");
      applyData(remoteData);
    } catch {
      applyData(fallbackData);
    }
    handleSubHash();
  }

  window.addEventListener("hashchange", handleSubHash);
  document.addEventListener("DOMContentLoaded", init);
  window.PortalDET.quienesSomos = { init, applyData };
})();