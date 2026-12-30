/* =====================================================================
   NPA IM Tools · settings for the whole site
   Edit only this block: addresses of the web tools and the ArcGIS items of the notebooks.
   ===================================================================== */
window.SITE = {
  portal: "https://npaid.maps.arcgis.com",       // ArcGIS Online organisation where the notebook items are
  tools: {
    migration: "../",                            // NPA IM Migration System (the sign-in gate at the site root)
    cascade:   "../status-cascade/",             // AGOL Status Cascade
    //validator: "../validator/",                  // Feature Layer Validator
    daily:     "../daily-dashboard/"             // Daily Teams Dashboard
  },
  notebooks: {
    // item ID (32 characters) of each notebook in ArcGIS Online; empty = "ask for access" is shown
    migration: "",
    cascade:   "ea0640dfb1d94396ae085c8d960727a8",
    ghost:     "57508624c5cf4f36abe9a2fe066c2502" // Ghost Migration (300 HD, scheduled task)
  },
  contact: ""                                    // optional: e-mail address for access requests, e.g. "im@npaid.org"
};

/* ---------------------------------------------------------------- shared page parts (no need to edit) */
(function () {
  const S = window.SITE;
  const here = location.pathname.split("/").pop() || "index.html";
  const NAV = [["index.html", "Home"], ["get-started.html", "Get started"], ["migration.html", "Migration"],
               ["status-cascade.html", "Status Cascade"], ["validator.html", "Validator"], ["notebooks.html", "Notebooks"]];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const standalone = (window.matchMedia && matchMedia("(display-mode: standalone), (display-mode: minimal-ui)").matches) || navigator.standalone === true;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const newTab = !standalone || ios;   // installed app on desktop/Android: tools open inside the app window

  // top bar
  const bar = document.getElementById("topbar");
  if (bar) bar.innerHTML =
    '<a class="brand" href="index.html"><img src="icon-192.png" alt="" width="30" height="30"><span><b>IM Tools</b><small>Norwegian People\'s Aid</small></span></a>' +
    '<button type="button" class="menu" aria-expanded="false" aria-controls="nav">Menu</button>' +
    '<nav id="nav">' + NAV.map(([href, label]) => '<a href="' + href + '"' + (href === here ? ' aria-current="page"' : "") + '>' + label + '</a>').join("") + '</nav>';
  const menu = bar && bar.querySelector(".menu");
  if (menu) menu.addEventListener("click", () => { const open = bar.classList.toggle("open"); menu.setAttribute("aria-expanded", String(open)); });

  // links to the web tools: <a data-tool="cascade">
  document.querySelectorAll("[data-tool]").forEach(a => {
    a.href = S.tools[a.dataset.tool] || "#";
    if (newTab) { a.target = "_blank"; a.rel = "noopener"; }
  });
  // links to the notebook items: <a data-notebook="cascade">
  document.querySelectorAll("[data-notebook]").forEach(a => {
    const id = (S.notebooks || {})[a.dataset.notebook] || "";
    if (/^[0-9a-f]{32}$/i.test(id)) {
      a.href = String(S.portal).replace(/\/+$/, "") + "/home/notebook/notebook.html?id=" + id; a.target = "_blank"; a.rel = "noopener";   // opens the notebook itself, not its item page
    } else {
      a.removeAttribute("href"); a.classList.add("off");
      a.title = "The notebook item is not linked yet";
      const n = document.createElement("span"); n.className = "fine";
      n.innerHTML = S.contact ? 'Shared on request: <a href="mailto:' + esc(S.contact) + '?subject=Notebook%20access">ask the IM team</a>.' : "Shared on request: ask the IM team for access.";
      (a.closest(".actions") || a).insertAdjacentElement("afterend", n);
    }
  });
  if (S.contact) document.querySelectorAll("[data-contact]").forEach(a => { a.href = "mailto:" + S.contact; a.textContent = S.contact; });

  // installed as an app
  if (standalone && !ios) document.querySelectorAll("[data-app-note]").forEach(el => el.textContent = "Tools open in this app window. Use the back arrow (top left), Alt+Left or the phone's back button to come back.");

  // install bar
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
  const box = document.getElementById("install");
  if (box) {
    let prompt = null, dismissed = false;
    try { dismissed = localStorage.getItem("im-tools-install-x") === "1"; } catch (e) {}
    const show = html => { if (standalone || dismissed) return; box.innerHTML = html + '<button type="button" class="plain" id="ins-x">Not now</button>'; box.hidden = false; };
    window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); prompt = e; show('<b>Install IM Tools</b><span>Open it from your desktop, Start menu or home screen like an app.</span><button type="button" id="ins-go">Install</button>'); });
    window.addEventListener("appinstalled", () => { box.hidden = true; prompt = null; });
    if (ios) show('<b>Install on iPhone / iPad</b><span>In Safari tap Share, then <b>Add to Home Screen</b>.</span>');
    else if (/Macintosh/.test(navigator.userAgent) && /Safari/.test(navigator.userAgent) && !/Chrome|Chromium|Edg\//.test(navigator.userAgent)) show('<b>Install on Mac</b><span>In Safari choose <b>File → Add to Dock</b>.</span>');
    box.addEventListener("click", async e => {
      if (e.target.id === "ins-go" && prompt) { prompt.prompt(); try { await prompt.userChoice; } catch (er) {} prompt = null; box.hidden = true; }
      if (e.target.id === "ins-x") { box.hidden = true; try { localStorage.setItem("im-tools-install-x", "1"); } catch (er) {} }
    });
  }

  // contents list for guide pages: <nav id="toc"> filled from the h2s
  const toc = document.getElementById("toc");
  if (toc) {
    const hs = [...document.querySelectorAll("main h2[id]")];
    toc.innerHTML = '<b>On this page</b>' + hs.map(h => '<a href="#' + h.id + '">' + esc(h.textContent) + '</a>').join("");
  }
  const y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
})();
