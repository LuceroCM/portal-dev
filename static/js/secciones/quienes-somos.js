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
        etapa: "Origen",
        titulo: "Consolidación de la educación tecnológica",
        descripcion: "Etapa inicial de articulación y crecimiento de las instituciones tecnológicas en el estado."
      },
      {
        etapa: "Expansión",
        titulo: "Cobertura regional en Veracruz",
        descripcion: "Ampliación de la red estatal para acercar estudios tecnológicos a distintas regiones."
      },
      {
        etapa: "Actualidad",
        titulo: "Modernización y vinculación",
        descripcion: "Fortalecimiento académico, investigación, igualdad de género y vinculación con los sectores productivos."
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
    grid.innerHTML = manuales.map(doc => `
      <article class="resource-card">
        <span>${escapeHTML(doc.categoria || "DOCUMENTO")}</span>
        <h3>${escapeHTML(doc.titulo || "Documento institucional")}</h3>
        <p>${escapeHTML(doc.descripcion || "")}</p>
        ${doc.url ? `<a class="resource-link" href="${escapeHTML(doc.url)}" target="_blank" rel="noopener">Abrir documento ↗</a>` : ""}
      </article>
    `).join("");
  }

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
    const targetId = hash.replace("#quienes-somos/", "qs-");
    document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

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