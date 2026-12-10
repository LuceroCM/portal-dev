const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

window.PortalDET = window.PortalDET || {};
const state = {
  planteles: [],
  programas: [],
  visiblePlanteles: [],
  selectedSchoolId: null
};
window.PortalDET.state = state;

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function formatSiteLabel(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return "Sitio oficial";
  }
}

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es-MX")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function schoolForProgram(program) {
  const name = normalize(program.plantel);
  return state.planteles.find(school => normalize(school.nombre) === name) || null;
}

function programsForSchool(schoolId) {
  const school = state.planteles.find(item => item.id === Number(schoolId));
  return school ? state.programas.filter(program => schoolForProgram(program)?.id === school.id) : [];
}

async function getJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("No fue posible consultar el servidor.");
  return response.json();
}

function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove("show"), 2500);
}

function setActivePage() {
  const rawHash = (location.hash || "#inicio").slice(1);
  const page = rawHash.split("/")[0];
  const valid = [
    "inicio",
    "quienes-somos",
    "direccion",
    "planteles",
    "oferta",
    "genero",
    "difusion",
    "transparencia"
  ].includes(page)
    ? page
    : "inicio";

  $$(".page").forEach(el => el.classList.toggle("active", el.id === `page-${valid}`));
  $$("[data-page]").forEach(el => el.classList.toggle("active", el.dataset.page === valid));
  $("#sidebar")?.classList.remove("open");
}

window.PortalDET.utils = {
  escapeHTML,
  formatSiteLabel,
  normalize,
  schoolForProgram,
  programsForSchool,
  getJSON,
  showToast,
  setActivePage
};

window.addEventListener("hashchange", setActivePage);

$("#menuToggle")?.addEventListener("click", () => {
  const open = $("#sidebar").classList.toggle("open");
  $("#menuToggle").setAttribute("aria-expanded", String(open));
});

$("#headerSearch")?.addEventListener("click", () => {
  if (location.hash === "#oferta") {
    const input = $("#schoolsPanel")?.hidden ? $("#careerSearch") : $("#schoolSearch");
    input?.focus();
  } else {
    location.hash = "#planteles";
    $("#plantelSearch")?.focus();
  }
});

document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    const current = (location.hash || "#inicio").slice(1).split("/")[0];
    (current === "oferta"
      ? ($("#schoolsPanel")?.hidden ? $("#careerSearch") : $("#schoolSearch"))
      : current === "planteles"
        ? $("#plantelSearch")
        : null)?.focus();
  }
});

async function init() {
  setActivePage();
  try {
    const [planteles, programas] = await Promise.all([
      getJSON("/api/planteles"),
      getJSON("/api/oferta")
    ]);
    state.planteles = planteles;
    state.programas = programas;

    if (window.PortalDET.planteles?.renderPlanteles) {
      window.PortalDET.planteles.renderPlanteles(state.planteles);
    }

    if (window.PortalDET.oferta?.initData) {
      window.PortalDET.oferta.initData();
    }
  } catch (e) {
    if ($("#plantelList")) $("#plantelList").innerHTML = `<div class="empty-state">No se pudo conectar con el servidor.</div>`;
    if ($("#schoolList")) $("#schoolList").innerHTML = `<div class="empty-state">No se pudo cargar la lista de escuelas.</div>`;
    if ($("#careerList")) $("#careerList").innerHTML = `<div class="empty-state">No se pudo cargar el catálogo de carreras.</div>`;
  }
}

window.PortalDET.init = init;
document.addEventListener("DOMContentLoaded", init);