window.CPAT_WEB = { base: "/dojo/" };
/* apply theme before first paint */
(function(){var t=localStorage.getItem("patrones-theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t;})();
