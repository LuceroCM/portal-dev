(() => {
  const container = $("#page-direccion");
  if (!container) return;

  function updateDepartmentView() {
    const match = location.hash.match(/^#direccion\/(academico|planeacion|vinculacion|administrativo|juridico)$/);
    const selected = match ? match[1] : null;
    container.querySelectorAll(".org-grid article[data-department]").forEach(card => {
      card.hidden = selected !== null && card.dataset.department !== selected;
    });
  }

  window.addEventListener("hashchange", updateDepartmentView);
  updateDepartmentView();

  window.PortalDET.direccion = {};
})();