(() => {
  const container = $("#page-difusion");
  if (!container) return;

  function init() {
    // Punto listo para conectar comunicados o filtros de difusión cuando se requiera
  }

  document.addEventListener("DOMContentLoaded", init);
  window.PortalDET.difusion = { init };
})();