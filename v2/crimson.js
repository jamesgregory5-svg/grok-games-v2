/* Grok Games Crimson Night theme (colors only). Based on the shared visual theme. Only HTML interface elements are classified here. */
(function () {
  "use strict";
  if (window.__ggCrimsonTheme) return;
  window.__ggCrimsonTheme = true;
  var root = document.documentElement;
  root.setAttribute("data-ggt", "1");
  var script = document.currentScript;
  var base = script ? new URL("../", script.src) : new URL("./", location.href);
  var match = location.pathname.match(/\/games\/([^/]+)/);
  var page = match ? match[1] : (location.pathname.indexOf("/boss") >= 0 ? "boss" : "hub");

  var common = [
    "canvas", "svg", "img", "video", "picture", "iframe", "progress", "meter",
    ".gs-sw", ".gs-title", ".sw", ".av", ".gg-av", ".gav", ".avatar", ".orb",
    "[data-ggt-preserve]", "#skins", ".skin", ".skins", ".swatch", ".swatches", ".color-swatch", ".cross", ".crosshair", "#crosshair", ".vignette", ".grain", ".hurt",
    ".joystick", "#joystick", ".joy", "#joy"
  ].join(",");
  var specific = {
    hub: ".cd-hero .art, .cd-row .tile .art, .cd-row .mini .ic, #splash .sp-emblem",
    "2048": ".board-wrap .grid, .board-wrap .tiles",
    chess: "#board, #dragGhost, .fly, .modal .pcs",
    casino: ".casino-floor-lobby, .casino-floor-lobby *, .floor-station, .card, .felt, .chip, .wheel-wrap, .wheel, .wheel-pointer, .wheel-result, .num-grid, .zero-col, .col-bets, .doz-row, .even-row, .reels",
    uno: ".card, #table, #wheel, #colorRing, #colorTag",
    "grok-blast": ".board, .tray, .piece, .floater",
    contexto: ".guess, .legend, .dot, .mystery",
    impostor: ".flip",
    plague: "#tree, .port",
    "grok-asylum": ".scare, .catchfx, .obj-arrow",
    "grok-snake": "",
    pong: ""
  };
  var preserve = common + (specific[page] ? "," + specific[page] : "");
  var attrs = ["data-ggt-ui", "data-ggt-text", "data-ggt-font", "data-ggt-clip"];
  var originals = new WeakMap();
  var pending = new Set();
  var timer = null;
  var full = false;

  function set(e, name, value) {
    if (value) {
      if (e.getAttribute(name) !== value) e.setAttribute(name, value);
    } else if (e.hasAttribute(name)) e.removeAttribute(name);
  }
  function color(c) {
    if (!c) return null;
    var m = c.match(/^rgba?\(([^)]+)\)/);
    if (!m) return null;
    var p = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);
    return { r:p[0], g:p[1], b:p[2], a:p.length > 3 ? p[3] : 1 };
  }
  function lum(c) { return c ? (0.2126*c.r + 0.7152*c.g + 0.0722*c.b)/255 : 0; }
  function hsl(c) {
    if (!c) return {h:0,s:0,l:0};
    var r=c.r/255,g=c.g/255,b=c.b/255,max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;
    var h=0,l=(max+min)/2,s=d===0?0:d/(1-Math.abs(2*l-1));
    if(d) {
      if(max===r) h=60*((g-r)/d%6);
      else if(max===g) h=60*((g-r)/d+2);
      else h=60*((g-r)/d+4);
    }
    if(h<0) h+=360;
    return {h:h,s:s,l:l};
  }
  function gradientColor(bg) {
    if (!bg || bg.indexOf("gradient") < 0) return null;
    var m=bg.match(/rgba?\([^)]+\)/);
    return m ? color(m[0]) : null;
  }
  function isRootLink(e) {
    if (e.tagName !== "A" || !e.hasAttribute("href")) return false;
    var href=e.getAttribute("href");
    if (!href || href.charAt(0)==="#" || /^(javascript:|mailto:)/i.test(href)) return false;
    try {
      var u=new URL(href,location.href);
      if(u.protocol!==base.protocol || u.host!==base.host) return false;
      var p=u.pathname.replace(/index\.html$/,"");
      var b=base.pathname.replace(/index\.html$/,"");
      return p===b;
    } catch(x) { return false; }
  }
  function isBack(e) {
    if (page==="hub" || e.closest(".v2nav")) return false;
    var tag=e.tagName;
    if(tag!=="A" && tag!=="BUTTON") return false;
    var text=(e.textContent||"").replace(/\s+/g," ").trim();
    var label=(e.getAttribute("aria-label")||"")+" "+(e.getAttribute("title")||"");
    if(e.classList.contains("brand")) return false;
    if(isRootLink(e)) return text.length<40;
    return /^(?:[←‹«<]\s*)?(?:back to (?:the )?(?:hub|grok games)|(?:exit|return|go) to (?:the )?hub|hub)$/i.test(text) ||
      (/back to (?:the )?(?:hub|grok games)/i.test(label) && text.length<40);
  }

  function snapshot(e) {
    var c=getComputedStyle(e);
    return {
      bg:c.backgroundColor, image:c.backgroundImage, color:c.color, font:c.fontFamily,
      display:c.display, position:c.position,
      bt:parseFloat(c.borderTopWidth)||0, br:parseFloat(c.borderRightWidth)||0,
      bb:parseFloat(c.borderBottomWidth)||0, bl:parseFloat(c.borderLeftWidth)||0,
      clip:c.backgroundClip, webclip:c.webkitBackgroundClip,
      radius:c.borderTopLeftRadius
    };
  }

  function textKind(c, e, names) {
    var col=color(c);
    if(!col) return "ink";
    var h=hsl(col);
    var semantic=/(^|[\s_-])(err|error|danger|warn|warning|bad|lost|low|hurt)([\s_-]|$)/i.test(names);
    if(h.s>.45 && h.l>.25 && h.l<.85) {
      if((h.h<18 || h.h>340) && (semantic || h.h<12 || h.h>350)) return "danger";
      if(h.h>=85 && h.h<165) return "good";
      if(h.h>=35 && h.h<65) return "gold";
      return "accent";
    }
    if(/(^|[\s_-])(muted|mute|fine|sub|note|hint|meta|lead|desc|small|rsub|rtime)([\s_-]|$)/i.test(names)) return "muted";
    var l=lum(col);
    if(l>.28 && l<.68 && h.s<.4) return "muted";
    return "ink";
  }

  function process(e) {
    if(!e || e.nodeType!==1 || e===document.body || e===root) return;
    if(e.namespaceURI!=="http://www.w3.org/1999/xhtml") return;
    var tag=e.tagName;
    if(/^(SCRIPT|STYLE|LINK|META|BR|HR|NOSCRIPT|TEMPLATE|OPTION|HEAD)$/.test(tag)) return;
    if(e.closest(preserve)) return;

    var old=originals.get(e);
    var cls=typeof e.className==="string"?e.className:"";
    var names=cls+" "+(e.id||"");
    var sig=cls+"|"+(e.getAttribute("style")||"")+"|"+(e.getAttribute("aria-selected")||"")+"|"+(e.getAttribute("aria-pressed")||"");
    var parentControl=e.parentElement && e.parentElement.closest('[data-ggt-ui="button"],[data-ggt-ui="primary"],[data-ggt-ui="active"],[data-ggt-ui="danger"],[data-ggt-ui="selected"]');
    if(parentControl) sig+="|"+parentControl.getAttribute("data-ggt-ui");
    var visible=e.getClientRects().length>0;
    if(old && old.sig===sig && (old.visible || !visible)) return;

    // Read the page's own styles when its state changes.
    if(old) attrs.forEach(function(a){ if(e.hasAttribute(a)) e.removeAttribute(a); });
    var s=snapshot(e);
    var w=e.offsetWidth, h=e.offsetHeight;
    originals.set(e,{sig:sig,visible:visible,s:s});

    var bg=color(s.bg), grad=gradientColor(s.image);
    var hasUrl=s.image.indexOf("url(")>=0;
    var hasBg=!!((bg && bg.a>.04) || (s.image!=="none" && !hasUrl));
    var fill=(bg && bg.a>.04)?bg:grad;
    var allBorders=s.bt>0 && s.br>0 && s.bb>0 && s.bl>0;
    var anyBorder=s.bt>0 || s.br>0 || s.bb>0 || s.bl>0;
    var clipped=s.clip==="text" || s.webclip==="text";
    var tokens=cls.split(/\s+/);
    var active=tokens.some(function(t){return /^(on|active|selected|sel|current|eq)$/.test(t);}) ||
      e.getAttribute("aria-selected")==="true" || e.getAttribute("aria-pressed")==="true";
    var ui="";
    var isButton=tag==="BUTTON" || e.getAttribute("role")==="button" ||
      (tag==="INPUT" && /^(button|submit|reset)$/i.test(e.type)) ||
      (tag==="A" && (e.matches(".btn,.button,.back,.pill,.primary,.pri,.cd-play,.invite,.full,.tab,.g,.chip") ||
        ((hasBg || allBorders) && w>0 && h>=20 && h<=70 && (e.textContent||"").trim().length<45)));
    var hubTile=page==="hub" && e.matches(".tile,.mini,.brand,.cd-hero,.cd-hero .shade,.cd-hero .bg,.cd-shelf");
    var back=isBack(e);

    if(!back && isButton && hasUrl) {
      ui="";
    } else if(back) {
      ui="back";
      if(s.display==="inline") set(e,"data-ggt-inline","1");
    } else if(hubTile || e.closest(".v2nav") || (page==="hub" && e.closest("header.nav .navlinks"))) {
      ui="";
    } else if(isButton) {
      var text=(e.textContent||e.value||"").replace(/\s+/g," ").trim();
      var primary=e.matches(".primary,.pri,.main,.cta,.cd-play,.send") ||
        /^(?:[▶►▸◆]\s*)?(play(?: online| now| again)?|start(?: game| outbreak| match)?|new game|ready|enter|create account|sign in|continue|resume|send|save)$/i.test(text);
      if(!primary && fill && fill.a>.65 && !e.matches(".ghost,.alt,.secondary,.mode,.team-btn,.opt")) {
        var fh=hsl(fill);
        if(fh.s>.45 && lum(fill)>.3 && text.length<32) primary=true;
      }
      if(e.matches(".alt,.secondary,.ghost")) primary=false;
      if(e.matches(".danger,.red,.btn-danger") || /^(delete|remove|ban|block)$/i.test(text)) ui="danger";
      else if(active) ui="active";
      else if(primary) ui="primary";
      else ui="button";

      // Preserve large visual choice cards as panels rather than flattening them into buttons.
      if(!primary && (e.querySelector("canvas,img,svg") && (w>180 || h>100)) || e.matches(".room,.team-btn,.mode,.menucard")) {
        if(e.matches(".room,.team-btn,.mode,.menucard") || (w>180 && h>100)) ui=active?"selected":"panel";
      }
      // Transparent icon/close controls remain visually lightweight.
      if(!hasBg && !anyBorder && (e.matches(".x,.close") || /^(×|✕|✖)$/.test(text))) ui="";
    } else if((tag==="INPUT" && !/^(checkbox|radio|range|color|file|hidden|image)$/i.test(e.type)) || tag==="SELECT" || tag==="TEXTAREA") {
      ui="input";
    } else if(!hasUrl && !clipped) {
      var vw=window.innerWidth, vh=window.innerHeight;
      var fullScreen=w>=vw*.92 && h>=vh*.85;
      var panelName=e.matches(".app,.panel,.card,.box,.mbox,.menu,.modal-box,.dialog,.notice,.stat,.tier,.hero,.room,.auth,.cd-box,.gs-item,.v2nav") || tag==="DIALOG";
      if(fullScreen && hasBg) {
        var alpha=fill?fill.a:1;
        if((s.position==="fixed" || s.position==="absolute") && (alpha<.98 || e.matches(".ov,.overlay,.modal,.cd-ov"))) ui=alpha<.98?"overlay":"page";
        else ui="page";
      } else if((hasBg || allBorders) && (panelName || (w>=55 && h>=26))) {
        var parentPanel=e.parentElement && e.parentElement.closest('[data-ggt-ui="panel"],[data-ggt-ui="subpanel"],[data-ggt-ui="selected"]');
        if(e.matches("header,nav,.top,.bar,.topbar,.ltop,.gbar,.v2nav,.composer")) ui="bar";
        else if(h<30 && !panelName) ui="surface";
        else if(active) ui="selected";
        else if(panelName || allBorders || (w>=55 && h>=30)) ui=parentPanel?"subpanel":"panel";
        else ui="surface";

        // Keep progress indicators and small decorative markers meaningful.
        if(e.matches(".bar > *, .track, .track > *, .fill, .fl, .tr, .dot, .pips, [role=" + '"progressbar"' + "]")) ui="";
      } else if(anyBorder && !hasUrl) ui="line";
    }

    // Do not add borders to borderless large layout wrappers without changing their box model.
    set(e,"data-ggt-ui",ui);
    if(clipped) set(e,"data-ggt-clip","1");

    var mono=/mono|consolas|courier|menlo/i.test(s.font) || /^(CODE|PRE|KBD|SAMP)$/.test(tag);
    var heading=/^(H1|H2|H3)$/.test(tag) || e.matches(".word,.logo,.sp-title,.mcWord,.mcWord *");
    if(heading && e.closest('[data-ggt-ui="button"],[data-ggt-ui="primary"],[data-ggt-ui="active"]')) {
      // Keep headings inside choice buttons consistent too.
    }
    if(!mono) set(e,"data-ggt-font",heading?"display":"body");

    var cosmetic=(e.getAttribute("data-gs")||"")!=="" || e.closest(".gs-title");
    if(cosmetic) { set(e,"data-ggt-text",""); return; }

    var button=e.closest('[data-ggt-ui="button"],[data-ggt-ui="primary"],[data-ggt-ui="active"],[data-ggt-ui="danger"],[data-ggt-ui="back"]');
    var textColor="";
    if(button) {
      var kind=button.getAttribute("data-ggt-ui");
      textColor=kind==="primary"?"ink":kind==="danger"?"danger":kind==="active"?"ink":"accent";
      if(kind==="button" || kind==="back") textColor="accent";
    } else if(page==="messages" && e.closest(".b.me")) {
      textColor="ink";
    } else if(e.closest(".v2nav")) {
      textColor="";
    } else if(heading) {
      textColor=tag==="H1"?"ink":textKind(s.color,e,names);
      if(textColor==="muted") textColor="ink";
    } else {
      textColor=textKind(s.color,e,names);
    }
    set(e,"data-ggt-text",textColor);
  }

  function scan(node) {
    if(!node || node.nodeType!==1) return;
    if(node.closest && node.closest(preserve)) return;
    process(node);
    var children=node.children;
    for(var i=0;i<children.length;i++) scan(children[i]);
  }

  function separateBackControls() {
    document.querySelectorAll('[data-ggt-ui="back"]').forEach(function(b) {
      var bc=getComputedStyle(b);
      if(bc.position!=="fixed" && bc.position!=="absolute") return;
      var br=b.getBoundingClientRect();
      if(!br.width || !br.height) return;
      var siblings=Array.from(b.parentElement ? b.parentElement.children : []);
      var moved=[];
      siblings.forEach(function(n) {
        if(n===b || n.tagName==="CANVAS") return;
        var c=getComputedStyle(n);
        if(c.position!==bc.position || c.display==="none") return;
        var r=n.getBoundingClientRect();
        if(!r.width || !r.height) return;
        if(Math.abs(r.top-br.top)>16) return;
        if(r.left<br.left+br.width*.4) return;
        if(r.left < br.right+6 && r.right>br.left) moved.push(n);
      });
      if(!moved.length) return;
      var first=Math.min.apply(null,moved.map(function(n){return n.getBoundingClientRect().left;}));
      var delta=Math.ceil(br.right+6-first);
      // Shift the adjacent fixed controls together, preserving their spacing.
      var row=siblings.filter(function(n) {
        if(n===b || n.tagName==="CANVAS") return false;
        var c=getComputedStyle(n),r=n.getBoundingClientRect();
        return c.position===bc.position && r.width>0 && Math.abs(r.top-br.top)<=16 &&
          r.left>=first-1 && r.left<window.innerWidth*.5 && c.left!=="auto";
      });
      row.forEach(function(n) {
        var c=getComputedStyle(n);
        var left=parseFloat(c.left);
        if(!isNaN(left)) n.style.setProperty("left",(left+delta)+"px","important");
      });
    });
  }

  function flush() {
    timer=null;
    if(!document.body) return;
    var nodes=Array.from(pending);
    pending.clear();
    if(full) { full=false; scan(document.body); separateBackControls(); return; }
    var setNodes=new Set(nodes);
    nodes.forEach(function(n) {
      if(!n.isConnected) return;
      for(var p=n.parentElement;p;p=p.parentElement) if(setNodes.has(p)) return;
      if(n===document.body || n===root) scan(document.body);
      else scan(n);
    });
    separateBackControls();
  }
  function schedule(n) {
    if(n) pending.add(n);
    if(!timer) {
      // Apply theme classifications before the browser paints newly added or changed elements.
      if(window.requestAnimationFrame && !document.hidden) timer=window.requestAnimationFrame(flush);
      else timer=setTimeout(flush,0);
    }
  }
  var adopted=false;
  function adoptThemeSheet() {
    if(adopted)return true;
    try {
      var own=document.getElementById("gg-crimson-css");
      if(!own || !own.sheet || !("adoptedStyleSheets" in document) || !window.CSSStyleSheet)return false;
      var rules=own.sheet.cssRules;
      if(!rules || !rules.length)return false;
      var sheet=new CSSStyleSheet();
      sheet.replaceSync(Array.prototype.map.call(rules,function(r){return r.cssText;}).join("\n"));
      document.adoptedStyleSheets=document.adoptedStyleSheets.concat([sheet]);
      adopted=true;
      return true;
    } catch(e) { return false; }
  }
  (function(){
    var own=document.getElementById("gg-crimson-css");
    if(own){
      if(!adoptThemeSheet())own.addEventListener("load",adoptThemeSheet,{once:true});
    }
  })();

  var started=false;
  function start() {
    if(started || !document.body) return;
    started=true;
    scan(document.body);
    separateBackControls();
    if(window.GGTheme) window.GGTheme.reveal();
    var observer=new MutationObserver(function(records) {
      for(var i=0;i<records.length;i++) {
        var r=records[i];
        if(r.type==="childList") {
          for(var j=0;j<r.addedNodes.length;j++) {
            var n=r.addedNodes[j];
            if(n.nodeType===1) {
              if(n.tagName==="STYLE" || n.tagName==="LINK") {
                // Keep the shared stylesheet after styles injected by existing pages.
                var own=document.getElementById("gg-crimson-css");
                if(own && n!==own && n.parentNode===document.head && !adopted && document.head.lastElementChild!==own) {
                  if(!adoptThemeSheet()) document.head.appendChild(own);
                }
              } else schedule(n);
            }
          }
          if(r.target.nodeType===1 && r.target.getAttribute("data-ggt-ui")==="back") {
            originals.delete(r.target); schedule(r.target);
          }
        } else if(r.type==="attributes") {
          var t=r.target;
          if(t===document.body || t===root) {
            // Body-level state changes can reveal previously hidden menus.
            full=true; schedule(document.body);
          } else {
            // A changed parent may reveal children; scan its subtree.
            schedule(t);
          }
        }
      }
    });
    separateBackControls=function(){}; // Crimson Night changes colors only; never move controls.
    observer.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:["class","style","hidden","aria-selected","aria-pressed","open","data-gs"]});
    window.addEventListener("load",function(){full=true;schedule(document.body);});
  }
  if(document.body) start();
  else if(document.readyState==="loading") { document.addEventListener("readystatechange",function(){ if(document.readyState!=="loading") start(); }); document.addEventListener("DOMContentLoaded",start); }
  else start();
})();

/* Clear Back to Hub controls on screens that need them. */
(function () {
  "use strict";
  if (window.__ggBackHub) return;
  window.__ggBackHub = true;
  var script = document.currentScript;
  var base = script && script.src ? new URL("../", script.src) : new URL("./", location.href);
  var home = new URL("index.html", base).href;
  var rel = location.pathname.indexOf(base.pathname) === 0 ? location.pathname.slice(base.pathname.length) : location.pathname.replace(/^\//, "");
  var m = rel.match(/^games\/([^/]+)/);
  var page = m ? m[1] : (/^boss(\/|$)/.test(rel) ? "boss" : "hub");
  if (/^games\/(blackjack|holdem)(\/|$)/.test(rel) || rel === "boss/404.html") return;

  var S = 'html[data-ggt] body [data-gg-hub][data-gg-hub][data-gg-hub]';
  var css =
    S + '{display:inline-flex;align-items:center;justify-content:center;gap:8px;box-sizing:border-box!important;' +
    'width:auto!important;min-width:0!important;max-width:100%;height:auto!important;min-height:40px!important;' +
    'padding:8px 16px!important;flex:0 0 auto;vertical-align:middle;white-space:nowrap;' +
    'font:700 15px/1.2 var(--ggt-font,system-ui,sans-serif)!important;letter-spacing:0!important;text-transform:none!important;' +
    'text-align:center;text-decoration:none!important;text-shadow:none!important;border-radius:9px!important;' +
    'background:var(--ggt-accent-deep,#b91c3c)!important;color:#fff!important;-webkit-text-fill-color:#fff!important;' +
    'border:1px solid var(--ggt-accent-soft,#ff6b81)!important;box-shadow:0 2px 10px rgba(0,0,0,.28)!important;' +
    'cursor:pointer;pointer-events:auto;}' +
    S + ':hover{' + 'background:var(--ggt-accent,#dc2646)!important;border-color:#fff!important;box-shadow:0 0 0 2px rgba(var(--ggt-accent-rgb,220,38,70),.45)!important;}' +
    S + ':focus-visible{outline:3px solid #fff!important;outline-offset:3px;}' +
    S + '[hidden],' + S + '.hidden{display:none;}' +
    S + '[data-gg-hub-pos="corner"]{position:fixed!important;top:16px!important;left:16px!important;right:auto!important;bottom:auto!important;margin:0!important;z-index:10000!important;}' +
    S + '[data-gg-hub-pos="screen"]{position:fixed!important;top:16px!important;left:16px!important;right:auto!important;bottom:auto!important;margin:0!important;z-index:20!important;}' +
    S + '[data-gg-hub-pos="block"]{margin:12px 0 4px!important;}' +
    S + '[data-gg-hub-pos="after"]{margin-left:8px!important;}' +
    'html[data-ggt] body .gg-hub-toolbar{display:flex;align-items:center;flex:0 0 auto;width:100%;max-width:1280px;margin:0 auto;padding:4px 20px 12px;box-sizing:border-box;}' +
    'html[data-ggt] body .gg-hub-toolbar[hidden]{display:none!important;}' +
    'html[data-ggt] body #top [data-gg-hub-key="plague-game"][data-gg-hub][data-gg-hub]{min-height:34px!important;padding:5px 12px!important;font-size:14px!important;}' +
    '@media(max-width:600px){' + S + '{min-height:36px!important;padding:7px 11px!important;font-size:14px!important;}}';

  var style = document.createElement("style");
  style.id = "gg-back-hub-css";
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);
  try {
    if ("adoptedStyleSheets" in document && window.CSSStyleSheet) {
      var adopted = new CSSStyleSheet();
      adopted.replaceSync(css);
      document.adoptedStyleSheets = document.adoptedStyleSheets.concat([adopted]);
    }
  } catch (e) {}

  function norm(p) { return p.replace(/index\.html$/, ""); }
  function isHome(e) {
    if (e.tagName !== "A" || !e.hasAttribute("href")) return false;
    var h = e.getAttribute("href");
    if (!h || h.charAt(0) === "#" || /^(javascript:|mailto:)/i.test(h)) return false;
    try {
      var u = new URL(h, location.href);
      return u.protocol === base.protocol && u.host === base.host && norm(u.pathname) === norm(base.pathname);
    } catch (x) { return false; }
  }
  function text(e) { return (e.textContent || "").replace(/\s+/g, " ").trim(); }
  function label(e) {
    e.innerHTML = '<span aria-hidden="true">←</span><span>Back to Hub</span>';
    e.setAttribute("aria-label", "Back to Hub");
  }
  function mark(e, pos) {
    e.setAttribute("data-gg-hub", "1");
    e.setAttribute("data-ggt-preserve", "");
    ["data-ggt-ui","data-ggt-text","data-ggt-font","data-ggt-inline"].forEach(function (a) { e.removeAttribute(a); });
    if (pos) e.setAttribute("data-gg-hub-pos", pos);
    label(e);
    return e;
  }
  function goHome(ev) {
    if (ev && (ev.button > 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey)) return;
    if (ev) ev.preventDefault();
    try {
      if (window.parent !== window) {
        if (window.parent.document.querySelector(".cd-ov")) {
          window.parent.postMessage({type:"gg-nav-home"}, "*");
          return;
        }
        window.top.location.href = home;
        return;
      }
    } catch (x) {}
    location.href = home;
  }
  function make(pos) {
    var a = document.createElement("a");
    a.href = home;
    a.setAttribute("data-gg-hub-new", "1");
    mark(a, pos);
    a.addEventListener("click", goHome);
    return a;
  }
  function visible(e) {
    if (!e || !e.isConnected || !e.getClientRects().length) return false;
    var c = getComputedStyle(e);
    return c.display !== "none" && c.visibility !== "hidden";
  }
  function existing(container) {
    return container && container.querySelector("[data-gg-hub]");
  }
  function hasHome(container) {
    if (!container) return false;
    var links = container.querySelectorAll("a[href],[data-gg-hub]");
    for (var i=0;i<links.length;i++) {
      var e=links[i];
      if (e.closest(".v2nav")) continue;
      if (e.hasAttribute("data-gg-hub") || e.hasAttribute("data-gg-hub-clear") || isHome(e)) return true;
    }
    return false;
  }
  function upgrade(e) {
    if (page==="boss" && e && e.id==="gate-hub") return;
    if (!e || e.hasAttribute("data-gg-hub") || e.hasAttribute("data-gg-hub-clear")) return;
    if (e.closest(".v2nav,.brand,header.nav") || e.classList.contains("brand")) return;
    var t=text(e);
    var aria=e.getAttribute("aria-label") || "";
    var textual=/^(?:[←‹«<]\s*)?(?:back to (?:the )?(?:hub|grok games)|(?:exit|return|go) to (?:the )?hub)$/i.test(t);
    if (!isHome(e) && !textual) return;
    if (e.tagName !== "A" && e.tagName !== "BUTTON") return;
    if (t.length > 40) return;
    // Do not turn unrelated links to the hub into back buttons.
    if (!textual && !/^(?:|←|‹|«|<|back|← back|hub|← hub|grok games|← grok games|go to grok games)$/i.test(t) &&
        !/back to (?:the )?(?:hub|grok games)/i.test(aria)) return;
    var c=getComputedStyle(e);
    var fs=parseFloat(c.fontSize)||0;
    var pad=(parseFloat(c.paddingTop)||0)+(parseFloat(c.paddingBottom)||0);
    var bordered=parseFloat(c.borderTopWidth)>0;
    if (textual && fs>=13 && pad>=12 && bordered) {
      e.setAttribute("data-gg-hub-clear","1");
      return;
    }
    mark(e);
  }

  function add(selector, key, mode, pos) {
    var list=document.querySelectorAll(selector);
    for (var i=0;i<list.length;i++) {
      var c=list[i];
      var container=c;
      if (mode==="after" || mode==="before") container=c.parentElement;
      if (!container || hasHome(container)) continue;
      var a=make(pos);
      a.setAttribute("data-gg-hub-key",key);
      if(mode==="prepend") c.insertBefore(a,c.firstChild);
      else if(mode==="after") c.parentElement.insertBefore(a,c.nextSibling);
      else if(mode==="before") c.parentElement.insertBefore(a,c);
      else c.appendChild(a);
    }
  }

  function hub() {
    var ov=document.querySelector(".cd-ov");
    if(!ov) return;
    var box=ov.querySelector(".cd-box"), body=box && box.querySelector(".body");
    if(!box || !body) return;
    var bar=box.querySelector(".gg-hub-toolbar");
    if(!bar) {
      bar=document.createElement("div");
      bar.className="gg-hub-toolbar";
      var a=make();
      a.removeEventListener("click",goHome);
      a.addEventListener("click",function(e){
        if(e.button>0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        var close=ov.querySelector(".hd .x");
        if(close) close.click();
        else location.href=home;
      });
      bar.appendChild(a);
      box.insertBefore(bar,body);
    }
    // Embedded pages provide their own upgraded control.
    var embedded=!!body.querySelector("iframe");
    if(bar.hidden!==embedded) bar.hidden=embedded;
  }

  function special() {
    if(page==="hub") { hub(); return; }
    if(page==="city-sim") {
      if(/credits\.html$/.test(location.pathname)) add("main p","credits","after","after");
      add("#csLoad","city-load","append","corner");
      add("#duelMenu > .card","city-menu","prepend","block");
      add("#duelPre .phead","city-pre","prepend");
      add("#duelEnd .card","city-end","append","block");
      add("#pause .actions","city-pause","append");
      add("#menuHome","city-old-menu","append","block");
    } else if(page==="tour-sim") {
      add("#ldr","tour-load","append","corner");
      add("#scMenu,#scSelect,#scSetup,#scRecords","tour-menu","prepend","screen");
      // Career and other full-screen menu panels created separately.
      document.querySelectorAll("#crScr,#shopScr,#estScr,#casScr,#trnScr").forEach(function(c){
        var p=c.parentElement;
        if(p && !p.closest(".screen") && !hasHome(c)) {
          var a=make("block"); c.insertBefore(a,c.firstChild);
        }
      });
    } else if(page==="grok-asylum") {
      add("#resume","asylum-pause","after","after");
      add("#again","asylum-end","after","after");
      add("#enter","asylum-intro","after","after");
    } else if(page==="hillio") {
      add("#pause .wbtns","hill-pause","append");
      add("#win .wbtns","hill-win","append");
      add("#onl .ohead","hill-online","append");
    } else if(page==="uno") {
      add("#btnLeaveGame","uno-game","after","after");
      add("#btnOverLobby","uno-over","after","after");
    } else if(page==="plague") {
      add("#top","plague-game","prepend");
    } else if(page==="casino") {
      document.querySelectorAll('a.back[href="#lobby"]').forEach(function(e){
        var p=e.parentElement;
        if(!p || hasHome(p)) return;
        var screen=e.closest(".screen") || p;
        if(hasHome(screen)) return;
        // A shared casino header may sit beside the screen.
        var prev=screen.previousElementSibling;
        if(prev && hasHome(prev)) return;
        var a=make("after");
        p.insertBefore(a,e);
      });
    } else if(page==="spectate") {
      var top=document.querySelector("body > .top");
      if(top && !hasHome(top)) top.insertBefore(make(),top.firstChild);
    } else if(page==="boss") {
      if(/set-password/.test(rel)) {
        var back=document.querySelector('a.back[href="/boss/"]');
        if(back && !hasHome(back.parentElement)) back.parentElement.insertBefore(make("after"),back.nextSibling);
      } else {
        var gate=document.getElementById("gate");
        if(gate && !gate.querySelector("[data-gg-hub-new]")) gate.appendChild(make("block"));
        var panel=document.getElementById("panel");
        if(panel && !hasHome(panel)) {
          var tabs=panel.querySelector(".tabs");
          if(tabs) panel.insertBefore(make("block"),tabs);
        }
      }
    }
  }

  function scan(node) {
    if(!node || node.nodeType!==1 || page==="hub") return;
    if(node.matches("a,button")) upgrade(node);
    if(node.querySelectorAll) {
      var els=node.querySelectorAll("a[href],button");
      for(var i=0;i<els.length;i++) upgrade(els[i]);
    }
  }

  var started=false;
  function start() {
    if(started || !document.body) return;
    started=true;
    scan(document.body);
    special();
    var needsSpecial=/^(hub|city-sim|tour-sim|grok-asylum|hillio|uno|plague|casino|spectate|boss)$/.test(page);
    var observer=new MutationObserver(function(records){
      var changed=false;
      for(var i=0;i<records.length;i++){
        var r=records[i];
        if(r.type==="childList" && r.addedNodes.length){
          for(var j=0;j<r.addedNodes.length;j++){
            var n=r.addedNodes[j];
            if(n.nodeType===1){
              scan(n);
              if(!n.hasAttribute("data-gg-hub")) changed=true;
            }
          }
          // Tour Sim replaces screen contents; restore its button even if only removed nodes remain.
          if(r.removedNodes.length && page==="tour-sim") changed=true;
        }
      }
      if(changed && needsSpecial) special();
    });
    observer.observe(document.body,{subtree:true,childList:true});
  }
  // Stop game controls from treating a click on the navigation button as gameplay.
  ["pointerdown","mousedown","touchstart","pointerup","mouseup"].forEach(function(type){
    document.addEventListener(type,function(e){
      var t=e.target;
      if(t && t.closest && t.closest("[data-gg-hub]")) e.stopPropagation();
    },false);
  });
  if(document.body) start();
  else {
    document.addEventListener("readystatechange",function(){if(document.readyState!=="loading")start();});
    document.addEventListener("DOMContentLoaded",start);
  }
})();
