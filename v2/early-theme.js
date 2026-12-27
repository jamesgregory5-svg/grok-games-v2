/* Shared purchased-theme bootstrap. Loaded at the start of every page, before first paint. */
(function () {
  "use strict";
  if (window.GGTheme) return;
  var root=document.documentElement;
  var DEFAULT_COLOR="#dc2646";
  var THEMES={"ac-default":{"name":"Light Blue","color":"#4fc3f7"},"ac-cyan":{"name":"Cyber Cyan","color":"#00e5ff"},"ac-crimson":{"name":"Coral","color":"#ff8066"},"ac-emerald":{"name":"Emerald","color":"#2fe08a"},"ac-gold":{"name":"Royal Gold","color":"#f5c542"},"ac-violet":{"name":"Synthwave Violet","color":"#b26bff"},"ac-ruby":{"name":"Magenta","color":"#e94bd3"},"ac-rose":{"name":"Rose Quartz","color":"#f9a8d4"},"ac-amber":{"name":"Sunset Orange","color":"#fb923c"},"ac-teal":{"name":"Deep Teal","color":"#2dd4bf"},"ac-indigo":{"name":"Indigo Night","color":"#818cf8"},"ac-lime":{"name":"Lime","color":"#a3e635"}};
  var BACKGROUNDS={"hb-stars":{"name":"Starry Night","image":"radial-gradient(2px 2px at 12% 18%,#fff 98%,transparent),radial-gradient(1.5px 1.5px at 32% 65%,#e0f2fe 98%,transparent),radial-gradient(2.5px 2.5px at 72% 28%,#fef9c3 98%,transparent),radial-gradient(1.5px 1.5px at 88% 78%,#fff 98%,transparent),radial-gradient(2px 2px at 52% 42%,#bae6fd 98%,transparent),radial-gradient(ellipse at 50% 0%,rgba(59,130,246,.38),transparent 58%),linear-gradient(165deg,#04081a 0%,#0f1f4d 52%,#060818 100%)","size":"160px 160px,210px 210px,260px 260px,190px 190px,240px 240px,100% 100%,100% 100%","animated":"drift"},"hb-ocean":{"name":"Underwater","image":"radial-gradient(circle at 16% 24%,rgba(186,230,253,.42) 0 10px,rgba(125,211,252,.12) 11px 16px,transparent 17px),radial-gradient(circle at 82% 38%,rgba(186,230,253,.38) 0 14px,rgba(125,211,252,.1) 15px 22px,transparent 23px),radial-gradient(circle at 46% 74%,rgba(186,230,253,.32) 0 8px,transparent 10px),radial-gradient(circle at 72% 82%,rgba(186,230,253,.35) 0 11px,transparent 13px),repeating-linear-gradient(108deg,rgba(125,211,252,.12) 0 28px,transparent 28px 96px),linear-gradient(180deg,#0284c7 0%,#0369a1 28%,#0c4a6e 64%,#041c2c 100%)","size":"260px 260px,320px 320px,220px 220px,280px 280px,100% 100%,100% 100%","animated":"rise"},"hb-sunset":{"name":"Retro Sunset","image":"linear-gradient(rgba(251,146,60,.28) 1.5px,transparent 1.5px),linear-gradient(90deg,rgba(244,114,182,.26) 1.5px,transparent 1.5px),radial-gradient(circle at 50% 42%,#fde047 0 11%,#fb923c 11.5% 18%,#f43f5e 18.5% 24%,transparent 25%),linear-gradient(180deg,#4c1d95 0%,#9d174d 38%,#ea580c 58%,#2e1065 62%,#0f0524 100%)","size":"46px 46px,46px 46px,100% 100%,100% 100%","animated":false},"hb-crimson":{"name":"Crimson Velvet","image":"radial-gradient(ellipse at 50% 0%,rgba(225,29,72,.62) 0%,rgba(136,19,55,.28) 42%,transparent 70%),radial-gradient(ellipse at 85% 90%,rgba(190,18,60,.38),transparent 52%),linear-gradient(160deg,#4c0519 0%,#2b0711 50%,#120308 100%)","size":"100% 100%","animated":false},"hb-lava":{"name":"Molten Lava","image":"radial-gradient(circle at 15% 85%,rgba(251,146,60,.72) 0%,rgba(220,38,38,.42) 22%,transparent 48%),radial-gradient(circle at 84% 18%,rgba(249,115,22,.68) 0%,rgba(185,28,28,.4) 24%,transparent 52%),radial-gradient(ellipse at 52% 52%,rgba(234,88,12,.38) 0%,transparent 55%),linear-gradient(135deg,#2a0804 0%,#450a0a 48%,#1c0604 100%)","size":"150% 150%,150% 150%,140% 140%,200% 200%","animated":"flow"},"hb-forest":{"name":"Enchanted Forest","image":"radial-gradient(3px 3px at 18% 28%,#fde047 60%,rgba(253,224,71,.25) 90%,transparent),radial-gradient(2.5px 2.5px at 74% 62%,#86efac 65%,rgba(74,222,128,.25) 90%,transparent),radial-gradient(3px 3px at 48% 18%,#bbf7d0 65%,transparent),radial-gradient(ellipse at 25% 15%,rgba(52,211,153,.42),transparent 48%),radial-gradient(ellipse at 80% 75%,rgba(16,185,129,.45),transparent 52%),linear-gradient(180deg,#064e3b 0%,#063529 48%,#021a14 100%)","size":"220px 220px,270px 270px,310px 310px,100% 100%,100% 100%,100% 100%","animated":"drift"},"hb-aurora":{"name":"Northern Lights","image":"radial-gradient(1.5px 1.5px at 22% 24%,#fff 98%,transparent),radial-gradient(1.5px 1.5px at 78% 18%,#e0f2fe 98%,transparent),radial-gradient(ellipse at 22% 16%,rgba(45,212,191,.62),transparent 48%),radial-gradient(ellipse at 76% 24%,rgba(139,92,246,.58),transparent 52%),radial-gradient(ellipse at 48% 70%,rgba(52,211,153,.35),transparent 54%),linear-gradient(145deg,#041024 0%,#0c1f3d 48%,#130b2e 100%)","size":"200px 200px,260px 260px,160% 160%,160% 160%,150% 150%,220% 220%","animated":"flow"},"hb-carbon":{"name":"Carbon Fiber","image":"repeating-linear-gradient(45deg,rgba(255,255,255,.07) 0 6px,transparent 6px 12px),repeating-linear-gradient(-45deg,#27272a 0 6px,#141418 6px 12px)","size":"auto","animated":false},"hb-arcade":{"name":"Crimson Arcade Grid","image":"linear-gradient(rgba(244,63,94,.34) 1.5px,transparent 1.5px),linear-gradient(90deg,rgba(244,63,94,.34) 1.5px,transparent 1.5px),radial-gradient(ellipse at 50% 10%,rgba(244,63,94,.42),transparent 55%),linear-gradient(180deg,#350819 0%,#1b0510 55%,#0c0208 100%)","size":"38px 38px,38px 38px,100% 100%,100% 100%","animated":false},"hb-celestial":{"name":"Celestial Aurora","image":"radial-gradient(2px 2px at 12% 18%,#fff 98%,transparent),radial-gradient(1.5px 1.5px at 32% 65%,#e0f2fe 98%,transparent),radial-gradient(2.5px 2.5px at 72% 28%,#fef3c7 98%,transparent),radial-gradient(1.5px 1.5px at 88% 78%,#fff 98%,transparent),radial-gradient(ellipse at 18% 14%,rgba(16,185,129,.62),transparent 50%),radial-gradient(ellipse at 78% 22%,rgba(168,85,247,.66),transparent 52%),radial-gradient(ellipse at 52% 84%,rgba(14,165,233,.52),transparent 56%),linear-gradient(135deg,#030712,#14124a,#063b4b,#1d0e42)","size":"170px 170px,230px 230px,290px 290px,210px 210px,160% 160%,160% 160%,160% 160%,300% 300%","animated":"aurora"}};
  var BG_KEY="gg.shopBackground.v1";
  function validHex(c){return typeof c==="string" && /^#[0-9a-fA-F]{6}$/.test(c.trim())?c.trim().toLowerCase():DEFAULT_COLOR;}
    function hexToRgb(hex) {
      var m = validHex(hex).slice(1);
      return [parseInt(m.slice(0, 2), 16), parseInt(m.slice(2, 4), 16), parseInt(m.slice(4, 6), 16)];
    }
    function rgbToHex(r, g, b) {
      var f = function (x) { return Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0"); };
      return "#" + f(r) + f(g) + f(b);
    }
    function rgbToHsl(r, g, b) {
      r /= 255; g /= 255; b /= 255;
      var max = Math.max(r, g, b), min = Math.min(r, g, b), h = 0, s = 0, l = (max + min) / 2;
      if (max !== min) {
        var d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        else if (max === g) h = ((b - r) / d + 2) / 6;
        else h = ((r - g) / d + 4) / 6;
      }
      return [h * 360, s, l];
    }
    function hslToRgb(h, s, l) {
      h = ((h % 360) + 360) % 360 / 360;
      s = Math.max(0, Math.min(1, s));
      l = Math.max(0, Math.min(1, l));
      if (s === 0) { var v = l * 255; return [v, v, v]; }
      var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      var p = 2 * l - q;
      var hue = function (t) {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
      };
      return [hue(h + 1 / 3) * 255, hue(h) * 255, hue(h - 1 / 3) * 255];
    }
    function rgbStr(rgb) { return Math.round(rgb[0]) + "," + Math.round(rgb[1]) + "," + Math.round(rgb[2]); }

  var THEME_VARS=["--ggt-bg","--ggt-bg-rgb","--ggt-panel-a","--ggt-panel-b","--ggt-panel-solid","--ggt-panel-solid-rgb","--ggt-sub","--ggt-sub-rgb","--ggt-surface","--ggt-hover","--ggt-input","--ggt-box-glow","--ggt-accent","--ggt-accent-rgb","--ggt-accent-deep","--ggt-accent-soft","--ggt-accent-soft-rgb","--ggt-accent-tint","--ggt-pink","--ggt-pink-rgb","--ggt-muted","--ggt-ink","--ggt-on-accent","--ggt-grad"];
  var LEGACY=["--pink","--pink2","--cyan","--cyan2","--accent"];
  var last=null;
  function setVar(k,v){if(root.style.getPropertyValue(k)!==v)root.style.setProperty(k,v);}
  function removeVar(k){if(root.style.getPropertyValue(k))root.style.removeProperty(k);}
  function attr(k,v){if(v==null){if(root.hasAttribute(k))root.removeAttribute(k);}else if(root.getAttribute(k)!==v)root.setAttribute(k,v);}
  function luminance(rgb){
    var a=rgb.map(function(v){v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);});
    return .2126*a[0]+.7152*a[1]+.0722*a[2];
  }
  function apply(hex){
    hex=validHex(hex);
    var bgHex="#100608";
    if(hex===DEFAULT_COLOR){
      THEME_VARS.forEach(removeVar);
      attr("data-gg-theme","default");
    }else{
      var rgb=hexToRgb(hex),hsl=rgbToHsl(rgb[0],rgb[1],rgb[2]);
      var h=hsl[0],s=Math.max(.35,hsl[1]);
      var accRgb=rgb;
      var deepRgb=hslToRgb(h,s,Math.max(.30,Math.min(.48,hsl[2]-.10)));
      var softRgb=hslToRgb(h,Math.min(1,s),Math.max(.72,hsl[2]));
      var tintRgb=hslToRgb(h,Math.min(.85,s*.7),.90);
      var bgRgb=hslToRgb(h,.48,.05);
      var panARgb=hslToRgb(h,.52,.13);
      var panBRgb=hslToRgb(h,.44,.07);
      var solidRgb=hslToRgb(h,.46,.09);
      var subRgb=hslToRgb(h,.46,.11);
      var surfRgb=hslToRgb(h,.44,.10);
      var hovRgb=hslToRgb(h,.52,.20);
      var inpRgb=hslToRgb(h,.42,.08);
      var glowRgb=hslToRgb(h,.55,.15);
      var mutRgb=hslToRgb(h,.22,.80);
      function x(c){return rgbToHex(c[0],c[1],c[2]);}
      bgHex=x(bgRgb);
      var lum=luminance(rgb);
      var on=(lum+.05)/.05 >= 1.05/(lum+.05) ? "#100d12" : "#ffffff";
      // Keep the advertised color itself as the main button color.
      var endRgb=on==="#ffffff"
        ? rgb.map(function(v){return v*.88;})
        : rgb.map(function(v){return v+(255-v)*.10;});
      var map={
        "--ggt-bg":bgHex,"--ggt-bg-rgb":rgbStr(bgRgb),
        "--ggt-panel-a":x(panARgb),"--ggt-panel-b":x(panBRgb),
        "--ggt-panel-solid":x(solidRgb),"--ggt-panel-solid-rgb":rgbStr(solidRgb),
        "--ggt-sub":x(subRgb),"--ggt-sub-rgb":rgbStr(subRgb),
        "--ggt-surface":x(surfRgb),"--ggt-hover":x(hovRgb),"--ggt-input":x(inpRgb),
        "--ggt-box-glow":x(glowRgb),"--ggt-accent":hex,"--ggt-accent-rgb":rgbStr(accRgb),
        "--ggt-accent-deep":x(deepRgb),"--ggt-accent-soft":x(softRgb),"--ggt-accent-soft-rgb":rgbStr(softRgb),
        "--ggt-accent-tint":x(tintRgb),"--ggt-pink":hex,"--ggt-pink-rgb":rgbStr(accRgb),
        "--ggt-muted":x(mutRgb),"--ggt-ink":"#f8fafc","--ggt-on-accent":on,
        "--ggt-grad":"linear-gradient(135deg,"+hex+" 0%,"+x(endRgb)+" 100%)"
      };
      Object.keys(map).forEach(function(k){setVar(k,map[k]);});
      attr("data-gg-theme","custom");
    }
    LEGACY.forEach(function(k){if(hex===DEFAULT_COLOR)removeVar(k);else setVar(k,hex);});
    var meta=document.querySelector('meta[name="theme-color"]');
    if(meta && meta.getAttribute("content")!==bgHex)meta.setAttribute("content",bgHex);
    if(last!==hex){
      last=hex;
      try{window.dispatchEvent(new CustomEvent("gg-theme-change",{detail:{color:hex}}));}catch(e){}
    }
  }
  function read(k){try{return JSON.parse(localStorage.getItem(k)||"null");}catch(e){return null;}}
  function currentUid(){
    var u=read("gg.unlock.v3");
    return u&&u.ok&&u.uid?u.uid:null;
  }
  var bgStyle=document.createElement("style");
  bgStyle.id="gg-early-theme";
  var critical="html[data-ggt][data-gg-theme],html[data-ggt][data-gg-theme] body,html[data-ggt][data-gg-theme] body.cd #app{color-scheme:dark;background-color:var(--ggt-bg,#100608)!important;}"+
    "html[data-ggt-pending] body{opacity:0!important;transition:none!important;}"+
    "html[data-ggt-pending] body,html[data-ggt-pending] body *,html[data-ggt-pending] body *::before,html[data-ggt-pending] body *::after{transition:none!important;}";
  var backgroundCss="";
  function writeStyle(){
    var text=critical+backgroundCss;
    if(bgStyle.textContent!==text)bgStyle.textContent=text;
    if(!bgStyle.parentNode)(document.head||root).appendChild(bgStyle);
  }
  function renderBackground(id){
    var b=id&&BACKGROUNDS[id];
    if(!b){
      backgroundCss="";
      attr("data-gg-background",null);
    }else{
      attr("data-gg-background",id);
      var p="html[data-ggt][data-gg-background][data-gg-theme][data-gg-page]";
      var selectors=[
        p,p+" body",p+" body.cd #app",p+" #splash",
        p+" body [data-ggt-ui='page']:not(#scMenu)",
        p+" body.cd .cd-shelf",p+" body.cd .cd-ov",p+" body.cd .cd-box",
        p+" #app .screen.casino-floor-lobby",p+" body #csLoad",p+" body #ldr"
      ];
      var animCss="";
      if(b.animated==="aurora"||b.animated===true){
        animCss="@keyframes ggBackgroundAurora{0%{background-position:0 0,0 0,0 0,0 0,0% 0%,100% 0%,50% 100%,0% 50%}100%{background-position:170px 80px,80px 230px,-100px 120px,210px -80px,100% 30%,0% 40%,20% 70%,100% 50%}}"+
          "@media(prefers-reduced-motion:no-preference){"+selectors.join(",")+"{animation:ggBackgroundAurora 14s ease-in-out infinite alternate!important;}}";
      }else if(b.animated==="drift"){
        animCss="@keyframes ggBackgroundDrift{0%{background-position:0 0,0 0,0 0,0 0,0 0,50% 0,0 0}100%{background-position:160px 80px,-120px 210px,260px -130px,-190px -95px,120px 240px,50% 0,0 0}}"+
          "@media(prefers-reduced-motion:no-preference){"+selectors.join(",")+"{animation:ggBackgroundDrift 22s linear infinite!important;}}";
      }else if(b.animated==="rise"){
        animCss="@keyframes ggBackgroundRise{0%{background-position:0 0,0 0,0 0,0 0,0 0,0 0}100%{background-position:0 -260px,0 -320px,0 -220px,0 -280px,0 0,0 0}}"+
          "@media(prefers-reduced-motion:no-preference){"+selectors.join(",")+"{animation:ggBackgroundRise 16s linear infinite!important;}}";
      }else if(b.animated==="flow"){
        animCss="@keyframes ggBackgroundFlow{0%{background-position:0% 0%,100% 0%,0% 100%,0% 50%}100%{background-position:100% 40%,0% 60%,100% 20%,100% 50%}}"+
          "@media(prefers-reduced-motion:no-preference){"+selectors.join(",")+"{animation:ggBackgroundFlow 13s ease-in-out infinite alternate!important;}}";
      }
      backgroundCss=p+" body.cd #app::before{display:none!important;}"+
        selectors.join(",")+"{background-image:"+b.image+"!important;background-size:"+b.size+"!important;background-attachment:fixed!important;}"+animCss;
    }
    writeStyle();
  }
  var activeUid=null;
  function syncBackground(userId,id){
    try{
      var prev=read(BG_KEY);
      if(userId&&id&&BACKGROUNDS[id]){
        var value=JSON.stringify({uid:userId,id:id});
        if(localStorage.getItem(BG_KEY)!==value)localStorage.setItem(BG_KEY,value);
      }else if(prev&&(!userId||prev.uid===userId))localStorage.removeItem(BG_KEY);
    }catch(e){}
    activeUid=userId||activeUid;
    renderBackground(userId&&id?id:null);
  }
  function refreshBackground(){
    var b=read(BG_KEY),u=activeUid||currentUid();
    renderBackground(b&&u&&b.uid===u?b.id:null);
  }
  function refresh(){
    var t=read("gg.shopTheme.v1"),u=currentUid();
    var color=DEFAULT_COLOR;
    if(t&&u&&t.uid===u&&t.id){
      if(THEMES[t.id])color=THEMES[t.id].color;
      else if(/^#[0-9a-fA-F]{6}$/.test(t.color||""))color=t.color;
    }
    apply(color);
    refreshBackground();
    return color;
  }
  root.setAttribute("data-ggt","1");
  var pageMatch=location.pathname.match(/\/games\/([^/]+)/);
  root.setAttribute("data-gg-page",pageMatch?pageMatch[1]:(location.pathname.indexOf("/boss")>=0?"boss":"hub"));
  root.setAttribute("data-ggt-pending","1");
  var revealed=false;
  function reveal(){
    if(revealed)return;
    revealed=true;
    root.removeAttribute("data-ggt-pending");
  }
  window.GGTheme={
    apply:apply,refresh:refresh,reveal:reveal,
    syncBackground:syncBackground,refreshBackground:refreshBackground,
    setUser:function(uid){activeUid=uid||null;if(!uid){activeUid=null;}refreshBackground();},
    themes:THEMES,backgrounds:BACKGROUNDS,
    colorFor:function(id,fallback){return THEMES[id]?THEMES[id].color:fallback;}
  };
  refresh();
  window.addEventListener("storage",function(e){
    if(e.key===BG_KEY||e.key===null)refreshBackground();
    if(!window.GrokSettings&&(e.key==="gg.shopTheme.v1"||e.key==="gg.unlock.v3"||e.key===null))refresh();
  });
  window.addEventListener("pageshow",function(e){
    if(e.persisted){
      if(window.GrokSettings)window.GrokSettings.refreshTheme();else refresh();
      refreshBackground();
    }
  });
  // Never leave a page hidden if a script fails to load.
  setTimeout(reveal,2500);
  window.addEventListener("load",function(){setTimeout(reveal,0);});
})();
