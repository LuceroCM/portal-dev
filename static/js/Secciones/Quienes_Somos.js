function renderTimeline(hitos, activeIdx = 0) {
  if (!hitos?.length) return;
  $("#qsTimelineTabs").innerHTML = hitos.map((h, i) => `
    <button type="button" class="timeline-tab ${i === activeIdx ? "active" : ""}" role="tab" aria-selected="${i === activeIdx}" data-qs-hito="${i}">
      ${escapeHTML(h.periodo)}
    </button>`).join("");

  const actual = hitos[activeIdx] || hitos[0];
  $("#qsTimelinePanel").innerHTML = `
    <span class="eyebrow">${escapeHTML(actual.periodo)}</span>
    <h3>${escapeHTML(actual.titulo)}</h3>
    <p>${escapeHTML(actual.descripcion)}</p>`;
}

function renderQuienesSomos(data) {
  if (!data) return;
  const { mision, vision, historia = [], manuales = [] } = data;

  $("#qsMisionResumen").textContent = mision.resumen;
  $("#qsMisionEjes").innerHTML = (mision.ejes || [])
    .map(e => `<span class="qs-chip">${escapeHTML(e)}</span>`)
    .join("");
  $("#btnVerMision").onclick = () => showModal(
    mision.titulo,
    `<p>${escapeHTML(mision.detalle)}</p>`
  );

  $("#qsVisionResumen").textContent = vision.resumen;
  $("#qsVisionEjes").innerHTML = (vision.ejes || [])
    .map(e => `<span class="qs-chip">${escapeHTML(e)}</span>`)
    .join("");
  $("#btnVerVision").onclick = () => showModal(
    vision.titulo,
    `<p>${escapeHTML(vision.detalle)}</p>`
  );

  renderTimeline(historia, 0);
  $("#qsTimelineTabs").onclick = e => {
    const tab = e.target.closest("[data-qs-hito]");
    if (tab) renderTimeline(historia, Number(tab.dataset.qsHito));
  };

  $("#qsDocsCount").textContent = `${manuales.length} ${manuales.length === 1 ? "DOCUMENTO" : "DOCUMENTOS"}`;
  $("#qsManualesGrid").innerHTML = manuales.map(doc => `
    <article class="resource-card">
      <span>${escapeHTML(doc.categoria)}</span>
      <h3>${escapeHTML(doc.titulo)}</h3>
      <p>${escapeHTML(doc.descripcion)}</p>
      <a class="resource-link" href="${escapeHTML(doc.archivo)}" target="_blank" rel="noopener">Abrir documento ↗</a>
    </article>`).join("");
}

document.addEventListener("click", e => {
  const anchor = e.target.closest("[data-qs-anchor]");
  if (!anchor) return;
  const targetId = anchor.dataset.qsAnchor;
  location.hash = "#quienes-somos";
  setTimeout(() => {
    document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
    $("#sidebar").classList.remove("open");
  }, 60);
});

async function initQuienesSomos() {
  try {
    state.quienesSomos = await getJSON("/api/quienes-somos");
    renderQuienesSomos(state.quienesSomos);
  } catch (e) {
    $("#qsTimelinePanel").innerHTML = `<div class="empty-state">No se pudo cargar la información institucional.</div>`;
  }
}