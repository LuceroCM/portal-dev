const modalContent = {
  prevencion: ["Prevención y sensibilización", "Sección informativa para difundir actividades, talleres y campañas de prevención. Los calendarios y materiales oficiales se agregarán cuando sean proporcionados por la institución."],
  orientacion: ["Orientación y canalización", "Este espacio debe mostrar los canales oficiales de orientación, el procedimiento de atención y las instancias responsables. No sustituye los servicios institucionales ni la atención de emergencia."],
  formacion: ["Formación y cultura institucional", "Consulta aquí actividades formativas, materiales de capacitación y acciones para fortalecer una cultura institucional basada en la igualdad y el respeto."],
  protocolos: ["Protocolos y lineamientos", "Área destinada a publicar protocolos, lineamientos y documentos vigentes. Agrega aquí archivos oficiales validados por la Unidad de Género."],
  guias: ["Guías de sensibilización", "Material de consulta para identificar conductas discriminatorias, promover relaciones respetuosas y conocer los principios de igualdad."],
  campanas: ["Campañas institucionales", "Espacio para publicar campañas, carteles, convocatorias y actividades de sensibilización de la comunidad tecnológica."],
  contacto: ["Directorio de orientación", "Los datos de contacto oficiales deben ser incorporados y verificados por la institución antes de habilitar este canal."]
};

function openGeneroModal(key) {
  const [title, body] = modalContent[key] || ["Información", "Contenido institucional."];
  showModal(title, `<p>${escapeHTML(body)}</p>`);
}

function initUnidadGenero() {
  document.addEventListener("click", e => {
    const modalBtn = e.target.closest("[data-modal]");
    if (modalBtn) openGeneroModal(modalBtn.dataset.modal);
  });
}