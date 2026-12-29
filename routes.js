"use strict";
(function () {
  const allowed = ["cpu", "sync", "page", "ai"];
  function route() {
    const target = location.hash.substring(1);
    if (allowed.includes(target) && document.getElementById(target)) openTab(target);
  }
  document.addEventListener("click", function (e) {
    const btn = e.target.closest("nav button[data-tab]");
    if (btn && allowed.includes(btn.dataset.tab)) history.replaceState(null, "", "#" + btn.dataset.tab);
  });
  window.addEventListener("hashchange", route);
  route();
})();
