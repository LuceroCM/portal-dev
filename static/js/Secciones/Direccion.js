(() => {
  const { utils } = window.PortalDET;
  const { showToast } = utils;

  const container = $("#page-direccion");
  if (!container) return;

  container.addEventListener("click", e => {
    const areaCard = e.target.closest(".org-grid article");
    if (!areaCard) return;
    const areaName = areaCard.querySelector("b")?.textContent?.trim();
    if (areaName) {
      showToast(`Área institucional: ${areaName}`);
    }
  });

  window.PortalDET.direccion = {};
})();