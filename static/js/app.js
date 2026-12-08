const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const state = { planteles: [], programas: [] };

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
async function getJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("No fue posible consultar el servidor.");
  return response.json();
}
function setActivePage() {
  const page = (location.hash || "#inicio").slice(1);
  const valid = ["inicio","planteles","oferta","genero"].includes(page) ? page : "inicio";
  $$(".page").forEach(el => el.classList.toggle("active", el.id === `page-${valid}`));
  $$("[data-page]").forEach(el => el.classList.toggle("active", el.dataset.page === valid));
  $("#sidebar").classList.remove("open");
}
function renderPlanteles(items) {
  $("#plantelCount").textContent = `${items.length} ${items.length===1?"PLANTEL":"PLANTELES"}`;
  $("#plantelList").innerHTML = items.length ? items.map(p => `
    <article class="plantel-item">
      <div class="plantel-badge">${escapeHTML(p.siglas)}</div>
      <div class="plantel-info"><h3>${escapeHTML(p.nombre)}</h3>
      <p>${escapeHTML(p.municipio)} · <span class="plantel-type">${escapeHTML(p.tipo)}</span></p></div>
      <button class="arrow-link" title="Ver información" data-plantel="${p.id}">↗</button>
    </article>`).join("") : `<div class="empty-state">No encontramos planteles con esos criterios.</div>`;
}
async function loadPlanteles() {
  const q = $("#plantelSearch").value.trim();
  const tipo = $("#plantelType").value;
  const params = new URLSearchParams({q,tipo});
  try { renderPlanteles(await getJSON(`/api/planteles?${params}`)); }
  catch(e) { $("#plantelList").innerHTML = `<div class="empty-state">${escapeHTML(e.message)}</div>`; }
}
function renderPrograms(items) {
  $("#careerCount").textContent = `${items.length} ${items.length===1?"PROGRAMA":"PROGRAMAS"}`;
  $("#careerList").innerHTML = items.length ? items.map(p => `
    <article class="career-card">
      <div class="career-icon">⌘</div>
      <h3>${escapeHTML(p.carrera)}</h3>
      <div class="career-meta"><span>${escapeHTML(p.nivel)}</span><span>${escapeHTML(p.modalidad)}</span></div>
      <div class="career-plantel">Plantel: <b>${escapeHTML(p.plantel)}</b></div>
    </article>`).join("") : `<div class="empty-state">No hay programas que coincidan con tu búsqueda.</div>`;
}
async function loadPrograms() {
  const q = $("#careerSearch").value.trim();
  const plantel = $("#careerPlantel").value;
  const params = new URLSearchParams({q,plantel});
  try { renderPrograms(await getJSON(`/api/oferta?${params}`)); }
  catch(e) { $("#careerList").innerHTML = `<div class="empty-state">${escapeHTML(e.message)}</div>`; }
}
const modalContent = {
  prevencion:["Prevención y sensibilización","Sección informativa para difundir actividades, talleres y campañas de prevención. Los calendarios y materiales oficiales se agregarán cuando sean proporcionados por la institución."],
  orientacion:["Orientación y canalización","Este espacio debe mostrar los canales oficiales de orientación, el procedimiento de atención y las instancias responsables. No sustituye los servicios institucionales ni la atención de emergencia."],
  formacion:["Formación y cultura institucional","Consulta aquí actividades formativas, materiales de capacitación y acciones para fortalecer una cultura institucional basada en la igualdad y el respeto."],
  protocolos:["Protocolos y lineamientos","Área destinada a publicar protocolos, lineamientos y documentos vigentes. Agrega aquí archivos oficiales validados por la Unidad de Género."],
  guias:["Guías de sensibilización","Material de consulta para identificar conductas discriminatorias, promover relaciones respetuosas y conocer los principios de igualdad."],
  campanas:["Campañas institucionales","Espacio para publicar campañas, carteles, convocatorias y actividades de sensibilización de la comunidad tecnológica."],
  contacto:["Directorio de orientación","Los datos de contacto oficiales deben ser incorporados y verificados por la institución antes de habilitar este canal."]
};
function openModal(key) {
  const [title,body] = modalContent[key] || ["Información","Contenido institucional."];
  $("#modalTitle").textContent = title;
  $("#modalBody").innerHTML = `<p>${escapeHTML(body)}</p>`;
  $("#modal").classList.add("open");
  $("#modal").setAttribute("aria-hidden","false");
}
function closeModal() { $("#modal").classList.remove("open"); $("#modal").setAttribute("aria-hidden","true"); }

window.addEventListener("hashchange",setActivePage);
$("#menuToggle").addEventListener("click",()=>{
  const open=$("#sidebar").classList.toggle("open");
  $("#menuToggle").setAttribute("aria-expanded",String(open));
});
$("#headerSearch").addEventListener("click",()=>{
  location.hash==="#oferta"?$("#careerSearch").focus():($("#plantelSearch").focus(),location.hash="#planteles");
});
const slides=$$(".carousel-slide"),dots=$("#carouselDots");
let slideIndex=0,slideTimer;
function showSlide(index){
  slideIndex=(index+slides.length)%slides.length;
  slides.forEach((slide,i)=>slide.classList.toggle("active",i===slideIndex));
  dots.querySelectorAll("button").forEach((dot,i)=>{dot.classList.toggle("active",i===slideIndex);dot.setAttribute("aria-pressed",String(i===slideIndex));});
}
slides.forEach((_,i)=>{const dot=document.createElement("button");dot.type="button";dot.setAttribute("aria-label",`Ver destacado ${i+1}`);dot.addEventListener("click",()=>{showSlide(i);restartSlideTimer();});dots.append(dot);});
function restartSlideTimer(){clearInterval(slideTimer);slideTimer=setInterval(()=>showSlide(slideIndex+1),6500);}
$("#prevSlide").addEventListener("click",()=>{showSlide(slideIndex-1);restartSlideTimer();});
$("#nextSlide").addEventListener("click",()=>{showSlide(slideIndex+1);restartSlideTimer();});
showSlide(0);restartSlideTimer();
document.addEventListener("keydown",e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){
    e.preventDefault();
    const current=(location.hash||"#inicio").slice(1);
    (current==="oferta"?$("#careerSearch"):current==="planteles"?$("#plantelSearch"):null)?.focus();
  }
});
$("#plantelSearch").addEventListener("input",loadPlanteles);
$("#plantelType").addEventListener("change",loadPlanteles);
$("#careerSearch").addEventListener("input",loadPrograms);
$("#careerPlantel").addEventListener("change",loadPrograms);
$$(".topic-chip").forEach(btn=>btn.addEventListener("click",()=>{$("#careerSearch").value=btn.dataset.query;loadPrograms();}));
document.addEventListener("click",e=>{
  const modalBtn=e.target.closest("[data-modal]");
  if(modalBtn) openModal(modalBtn.dataset.modal);
  const plantelBtn=e.target.closest("[data-plantel]");
  if(plantelBtn) {
    const p=state.planteles.find(x=>x.id===Number(plantelBtn.dataset.plantel));
    if(p) { $("#toast").textContent=`${p.nombre} · ${p.municipio}`; $("#toast").classList.add("show"); setTimeout(()=>$("#toast").classList.remove("show"),2500); }
  }
});
$("#modalClose").addEventListener("click",closeModal);
$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});

async function init() {
  setActivePage();
  try {
    state.planteles = await getJSON("/api/planteles");
    renderPlanteles(state.planteles);
    const names = [...new Set(state.planteles.map(p=>p.nombre.replace(/^Instituto Tecnológico Superior de /,"ITS de ").replace(/^Universidad Tecnológica de /,"UT de ").replace(/^Universidad Politécnica de /,"UP de ")))];
    $("#careerPlantel").innerHTML = `<option value="">Todos los planteles</option>` + names.map(n=>`<option>${escapeHTML(n)}</option>`).join("");
  } catch(e) { $("#plantelList").innerHTML=`<div class="empty-state">No se pudo conectar con el servidor.</div>`; }
  try { state.programas = await getJSON("/api/oferta"); renderPrograms(state.programas); }
  catch(e) { $("#careerList").innerHTML=`<div class="empty-state">No se pudo conectar con el servidor.</div>`; }
}
init();
