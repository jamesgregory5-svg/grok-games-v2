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
