// GitHub Pages serves these documents at both the original and extensionless URLs.
(() => {
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical && location.origin === new URL(canonical.href).origin &&
      location.pathname.endsWith(".html")) {
    history.replaceState(history.state, "", canonical.href + location.search + location.hash);
  }

  // Keep the same links usable when previewing files directly from disk.
  if (location.protocol === "file:") {
    for (const link of document.querySelectorAll('a[href^="./"]')) {
      const url = new URL(link.href);
      if (url.pathname.endsWith("/")) url.pathname += "index.html";
      else if (!url.pathname.split("/").pop().includes(".")) url.pathname += ".html";
      link.href = url.href;
    }
  }
})();
