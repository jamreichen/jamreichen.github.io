/* A direct case-study link opens the matching expandable case before scrolling. */
(() => {
  const caseForHash = (hash) => {
    if (!hash || !hash.startsWith('#')) return null;
    const id = hash.slice(1);
    const target = document.getElementById(id);
    return target && target.matches('details.case-study-detail') ? target : null;
  };
  const openCase = (hash) => {
    const target = caseForHash(hash);
    if (target) target.open = true;
  };
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (link) openCase(link.getAttribute('href'));
  });
  window.addEventListener('hashchange', () => openCase(window.location.hash));
  openCase(window.location.hash);
})();
