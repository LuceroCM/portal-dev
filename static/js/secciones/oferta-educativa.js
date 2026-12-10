(() => {
  const { state, utils } = window.PortalDET;
  const { escapeHTML, formatSiteLabel, normalize, schoolForProgram, programsForSchool } = utils;

  function renderPrograms(items) {
    if ($("#careerCount")) $("#careerCount").textContent = `${items.length} ${items.length === 1 ? "PROGRAMA" : "PROGRAMAS"}`;
    if ($("#careerTabCount")) $("#careerTabCount").textContent = state.programas.length;
    if (!$("#careerList")) return;

    $("#careerList").innerHTML = items.length ? items.map(p => {
      const school = schoolForProgram(p);
      return `
        <article class="career-card">
          <div class="career-icon">⌘</div>
          <h3>${escapeHTML(p.carrera)}</h3>
          <div class="career-meta"><span>${escapeHTML(p.nivel || "Nivel no especificado")}</span><span>${escapeHTML(p.area || "Área no especificada")}</span></div>
          <div class="career-plantel">Escuela: ${school ? `<button class="career-school-link" data-open-school="${school.id}">${escapeHTML(school.nombre)} ↗</button>` : `<b>${escapeHTML(p.plantel)}</b>`}</div>
          <span class="modality-tag">${p.modalidad ? escapeHTML(p.modalidad) : "Modalidad no especificada en la fuente"}</span>
        </article>`;
    }).join("") : `<div class="empty-state">No hay carreras que coincidan con estos filtros.</div>`;
  }

  function filterPrograms() {
    const q = normalize($("#careerSearch")?.value);
    const schoolId = $("#careerPlantel")?.value || "";
    const modality = $("#careerModality")?.value || "";
    const results = state.programas.filter(program => {
      const school = schoolForProgram(program);
      const matchesQuery = !q || normalize(`${program.carrera} ${program.plantel} ${program.area} ${program.nivel} ${program.modalidad}`).includes(q);
      const matchesSchool = !schoolId || school?.id === Number(schoolId);
      const matchesModality = !modality || (modality === "__unreported__" ? !program.modalidad : normalize(program.modalidad) === modality);
      return matchesQuery && matchesSchool && matchesModality;
    });
    renderPrograms(results);
  }

  function renderSchools() {
    const query = normalize($("#schoolSearch")?.value);
    const type = $("#schoolType")?.value || "";
    const filtered = state.planteles.filter(school => {
      const matchesQuery = !query || normalize(`${school.nombre} ${school.municipio} ${school.tipo}`).includes(query);
      return matchesQuery && (!type || school.tipo === type);
    });

    if ($("#schoolCount")) $("#schoolCount").textContent = `${filtered.length} ${filtered.length === 1 ? "ESCUELA" : "ESCUELAS"}`;
    if ($("#schoolTabCount")) $("#schoolTabCount").textContent = state.planteles.length;
    if (!$("#schoolList")) return;

    $("#schoolList").innerHTML = filtered.length ? filtered.map(school => {
      const programCount = programsForSchool(school.id).length;
      const selected = school.id === state.selectedSchoolId;
      return `
        <article class="school-card ${selected ? "selected" : ""}">
          <button class="school-card-main" data-school="${school.id}" aria-pressed="${selected}">
            <span class="school-logo-placeholder"><b>${escapeHTML(school.siglas)}</b><small>Identificador institucional</small></span>
            <span class="school-card-type">${escapeHTML(school.tipo)}</span>
            <strong>${escapeHTML(school.nombre)}</strong>
            <span class="school-card-location">⌖ ${escapeHTML(school.municipio)}</span>
            <span class="school-contact-note ${school.sitio ? "school-has-site" : ""}">${school.sitio ? `Sitio oficial: ${escapeHTML(formatSiteLabel(school.sitio))}` : "Sitio oficial no incluido en los datos recibidos"}</span>
          </button>
          <div class="school-card-footer"><span>${programCount} ${programCount === 1 ? "carrera" : "carreras"}</span><div class="school-card-actions">${school.sitio ? `<a class="school-site-link" href="${escapeHTML(school.sitio)}" target="_blank" rel="noopener">Sitio oficial ↗</a>` : ""}<button data-show-careers="${school.id}">Ver carreras →</button></div></div>
        </article>`;
    }).join("") : `<div class="empty-state">No encontramos escuelas con esos criterios.</div>`;
  }

  function selectSchool(schoolId) {
    const school = state.planteles.find(item => item.id === Number(schoolId));
    if (!school || !$("#schoolDetail")) return;
    state.selectedSchoolId = school.id;
    const programs = programsForSchool(school.id);
    $("#schoolDetail").innerHTML = `
      <div class="school-detail-content">
        <span class="eyebrow">ESCUELA SELECCIONADA</span>
        <h3>${escapeHTML(school.nombre)}</h3>
        <p class="school-detail-type">${escapeHTML(school.tipo)}</p>
        <dl>
          <div><dt>Ubicación</dt><dd>${escapeHTML(school.municipio)}, Veracruz</dd></div>
          <div><dt>Sitio oficial</dt><dd>${school.sitio ? `<a href="${escapeHTML(school.sitio)}" target="_blank" rel="noopener">${escapeHTML(formatSiteLabel(school.sitio))} ↗</a>` : "No incluido en los datos recibidos"}</dd></div>
        </dl>
        <div class="school-detail-programs">
          <div><h4>Carreras asociadas</h4><span>${programs.length}</span></div>
          ${programs.length
            ? `<ul>${programs.map(program => `<li><strong>${escapeHTML(program.carrera)}</strong><span>${escapeHTML(program.nivel || "Nivel no especificado")} · ${program.modalidad ? escapeHTML(program.modalidad) : "Modalidad no especificada en la fuente"}</span></li>`).join("")}</ul>`
            : `<p>No hay carreras asociadas a esta escuela en el catálogo recibido.</p>`}
        </div>
        <button class="button button-primary school-detail-action" data-show-careers="${school.id}">Ver en el catálogo de carreras →</button>
      </div>`;
    renderSchools();
  }

  function setOfferTab(tabName) {
    const showSchools = tabName === "schools";
    if ($("#schoolsPanel")) $("#schoolsPanel").hidden = !showSchools;
    if ($("#careersPanel")) $("#careersPanel").hidden = showSchools;
    $("#schoolsTab")?.classList.toggle("active", showSchools);
    $("#careersTab")?.classList.toggle("active", !showSchools);
    $("#schoolsTab")?.setAttribute("aria-selected", String(showSchools));
    $("#careersTab")?.setAttribute("aria-selected", String(!showSchools));
    if ($("#schoolsTab")) $("#schoolsTab").tabIndex = showSchools ? 0 : -1;
    if ($("#careersTab")) $("#careersTab").tabIndex = showSchools ? -1 : 0;
    if (!showSchools) $("#careerSearch")?.focus({ preventScroll: true });
  }

  function showSchoolCareers(schoolId) {
    setOfferTab("careers");
    if ($("#careerPlantel")) $("#careerPlantel").value = String(schoolId);
    filterPrograms();
    $("#careersPanel")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function initData() {
    renderSchools();
    if ($("#careerPlantel")) {
      $("#careerPlantel").innerHTML = `<option value="">Todas las escuelas</option>` +
        state.planteles.map(school => `<option value="${school.id}">${escapeHTML(school.nombre)}</option>`).join("");
    }
    if ($("#careerModality")) {
      const modalities = [...new Set(state.programas.map(program => program.modalidad).filter(Boolean))];
      const missingModalities = state.programas.some(program => !program.modalidad);
      $("#careerModality").innerHTML = `<option value="">Todas las modalidades</option>` +
        modalities.map(item => `<option value="${escapeHTML(normalize(item))}">${escapeHTML(item)}</option>`).join("") +
        (missingModalities ? `<option value="__unreported__">Sin modalidad reportada</option>` : "");
    }
    filterPrograms();
  }

  $("#schoolSearch")?.addEventListener("input", renderSchools);
  $("#schoolType")?.addEventListener("change", renderSchools);
  $("#careerSearch")?.addEventListener("input", filterPrograms);
  $("#careerPlantel")?.addEventListener("change", filterPrograms);
  $("#careerModality")?.addEventListener("change", filterPrograms);

  $$(".topic-chip").forEach(btn => btn.addEventListener("click", () => {
    if ($("#careerSearch")) {
      $("#careerSearch").value = btn.dataset.query;
      filterPrograms();
    }
  }));

  $$("[data-offer-tab]").forEach(tab => tab.addEventListener("click", () => setOfferTab(tab.dataset.offerTab)));

  $(".offer-switcher")?.addEventListener("keydown", e => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const target = e.key === "Home" || e.key === "ArrowLeft" ? "schools" : "careers";
    setOfferTab(target);
    $(`[data-offer-tab="${target}"]`)?.focus();
  });

  document.addEventListener("click", e => {
    const school = e.target.closest("[data-school]");
    if (school) selectSchool(school.dataset.school);
    const schoolCareers = e.target.closest("[data-show-careers]");
    if (schoolCareers) showSchoolCareers(schoolCareers.dataset.showCareers);
    const openSchool = e.target.closest("[data-open-school]");
    if (openSchool) {
      setOfferTab("schools");
      selectSchool(openSchool.dataset.openSchool);
      $("#schoolsPanel")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  window.PortalDET.oferta = { renderPrograms, filterPrograms, renderSchools, selectSchool, initData };
})();