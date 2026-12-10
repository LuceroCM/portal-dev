const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

const state = {
  planteles: [],
  programas: [],
  quienesSomos: null
};

const VALID_PAGES = [
  "inicio",
  "quienes-somos",
  "direccion",
  "planteles",
  "oferta",
  "difusion",
  "transparencia",
  "unidad-genero"
];

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

async function getJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("No fue posible consultar el servidor.");
  return response.json();
}

function showModal(title, htmlBody) {
  $("#modalTitle").textContent = title;
  $("#modalBody").innerHTML = htmlBody;
  $("#modal").classList.add("open");
  $("#modal").setAttribute("aria-hidden", "false");
}

function closeModal() {
  $("#modal").classList.remove("open");
  $("#modal").setAttribute("aria-hidden", "true");
}

function setActivePage() {
  const page = (location.hash || "#inicio").slice(1);
  const valid = VALID_PAGES.includes(page) ? page : "inicio";
  $("#qsSubNav")?.classList.toggle("open", valid === "quienes-somos");
  $$(".page").forEach(el => el.classList.toggle("active", el.id === `page-${valid}`));
  $$("[data-page]").forEach(el => el.classList.toggle("active", el.dataset.page === valid));
  $("#sidebar").classList.remove("open");
}

window.addEventListener("hashchange", setActivePage);

$("#menuToggle").addEventListener("click", () => {
  const open = $("#sidebar").classList.toggle("open");
  $("#menuToggle").setAttribute("aria-expanded", String(open));
});

$("#headerSearch").addEventListener("click", () => {
  if (location.hash === "#oferta") {
    $("#careerSearch")?.focus();
  } else {
    location.hash = "#planteles";
    setTimeout(() => $("#plantelSearch")?.focus(), 50);
  }
});

document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    const current = (location.hash || "#inicio").slice(1);
    (current === "oferta" ? $("#careerSearch") : current === "planteles" ? $("#plantelSearch") : null)?.focus();
  }
  if (e.key === "Escape") closeModal();
});

$("#modalClose").addEventListener("click", closeModal);
$("#modal").addEventListener("click", e => {
  if (e.target.id === "modal") closeModal();
});

async function init() {
  setActivePage();
  if (typeof initInicio === "function") initInicio();
  if (typeof initQuienesSomos === "function") await initQuienesSomos();
  if (typeof initPlanteles === "function") await initPlanteles();
  if (typeof initOfertaEducativa === "function") await initOfertaEducativa();
  if (typeof initUnidadGenero === "function") initUnidadGenero();
}

init();

