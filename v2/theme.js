/* Grok Games V2 shared nav for hub-level pages. Pages live at games/<name>/index.html. */
(function () {
  var inFrame = false; try { inFrame = window.self !== window.top; } catch (e) { inFrame = true; }
  if (inFrame && !window.__ggFrameLinks) {
    window.__ggFrameLinks = true;
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest && e.target.closest("a[href]"); if (!a || a.target === "_top" || a.target === "_blank") return;
      var u; try { u = new URL(a.getAttribute("href"), location.href); } catch (x) { return; }
      if (u.origin !== location.origin) return;
      var pth = u.pathname;
      if (pth === "/" || (/\/index\.html$/.test(pth) && !/\/games\//.test(pth))) { e.preventDefault(); try { window.parent.postMessage({ type: "gg-nav-home" }, "*"); } catch (x) {} return; }
      if (/\/games\/(?!friends|messages|leaderboard|pass|spectate)/.test(pth)) { e.preventDefault(); try { window.top.location.href = u.href; } catch (x) {} }
    }, true);
  }
  function build() {
    if (inFrame) return; // v2: no sub-page top bar inside nav tab iframes
    if (!document.body || document.querySelector(".v2nav")) return;
    if (/\/games\/pong(\/|$)/.test(location.pathname)) return; // v2.4.37: no top bar inside the Pong game
    if (/\/games\/chess(\/|$)/.test(location.pathname)) return;
    if (/\/games\/slitherio(\/|$)/.test(location.pathname)) return;
    if (/\/games\/holeio(\/|$)/.test(location.pathname)) return;
    if (/\/games\/lastwar(\/|$)/.test(location.pathname)) return; // no top bar inside Last War // no top bar inside Hole.io // no top bar inside Slither.io // v2.4.40: no top bar inside the Chess game
    var path = location.pathname.replace(/index\.html$/, "");
    var links = [["Hub", "../../index.html", ""], ["Friends", "../friends/index.html", "/friends/"], ["Messages", "../messages/index.html", "/messages/"],
      ["Leaderboard", "../leaderboard/index.html", "/leaderboard/"], ["Season Pass", "../pass/index.html", "/pass/"]];
    var bar = document.createElement("div");
    bar.className = "v2nav";
    bar.innerHTML = '<a class="brand" href="../../index.html" aria-label="Grok Games hub"><svg viewBox="0 0 120 132" aria-hidden="true">' +
      '<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M60 3 L114 30 L100 100 L60 127 L20 100 L6 30 Z" stroke="#4FC3F7" stroke-width="3"/><path d="M60 14 L100 34 L90 92 L60 112 L30 92 L20 34 Z" stroke="#4FC3F7" stroke-width="2"/></g>' +
      '<text x="60" y="84" text-anchor="middle" font-family="Georgia,serif" font-size="68" font-weight="700" fill="#f4f6f8" stroke="#4FC3F7" stroke-width="1.5">G</text></svg>' +
      '<span class="wm"><span>GROK</span><span>GAMES</span></span></a><nav aria-label="Hub pages">' +
      links.map(function (l) { return '<a href="' + l[1] + '"' + (l[2] && path.indexOf(l[2]) >= 0 ? ' class="on"' : "") + ">" + l[0] + "</a>"; }).join("") + "</nav>";
    document.body.setAttribute("data-v2", "1");
    document.body.insertBefore(bar, document.body.firstChild);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
