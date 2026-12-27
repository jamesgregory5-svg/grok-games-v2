/* Shared purchased-theme bootstrap. Loaded at the start of every page, before first paint. */
(function () {
  "use strict";
  if (window.GGTheme) return;
  var root=document.documentElement;
  var DEFAULT_COLOR="#dc2646";
  var THEMES={"ac-default":{"name":"Light Blue","color":"#4fc3f7"},"ac-cyan":{"name":"Cyber Cyan","color":"#00e5ff"},"ac-crimson":{"name":"Coral","color":"#ff8066"},"ac-emerald":{"name":"Emerald","color":"#2fe08a"},"ac-gold":{"name":"Royal Gold","color":"#f5c542"},"ac-violet":{"name":"Synthwave Violet","color":"#b26bff"},"ac-ruby":{"name":"Magenta","color":"#e94bd3"},"ac-rose":{"name":"Rose Quartz","color":"#f9a8d4"},"ac-amber":{"name":"Sunset Orange","color":"#fb923c"},"ac-teal":{"name":"Deep Teal","color":"#2dd4bf"},"ac-indigo":{"name":"Indigo Night","color":"#818cf8"},"ac-lime":{"name":"Lime","color":"#a3e635"}};
  var BACKGROUNDS={"hb-stars":{"name":"Starry Night","image":"radial-gradient(1.5px 1.5px at 12% 18%,#fff 98%,transparent),radial-gradient(1px 1px at 32% 65%,#fff 98%,transparent),radial-gradient(2px 2px at 72% 28%,#dbeafe 98%,transparent),radial-gradient(1px 1px at 88% 78%,#fff 98%,transparent),radial-gradient(1.5px 1.5px at 52% 42%,#fff 98%,transparent),linear-gradient(160deg,#080d24,#172554 55%,#090714)","size":"180px 180px,230px 230px,290px 290px,210px 210px,260px 260px,100% 100%","animated":false},"hb-ocean":{"name":"Underwater","image":"radial-gradient(circle at 15% 20%,rgba(125,211,252,.16) 0 3%,transparent 3.2%),radial-gradient(circle at 80% 35%,rgba(125,211,252,.13) 0 5%,transparent 5.2%),radial-gradient(circle at 65% 80%,rgba(125,211,252,.12) 0 2%,transparent 2.2%),linear-gradient(180deg,#075985 0%,#0c4a6e 35%,#082f49 70%,#041c2c 100%)","size":"auto","animated":false},"hb-sunset":{"name":"Retro Sunset","image":"linear-gradient(rgba(251,146,60,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(251,146,60,.12) 1px,transparent 1px),radial-gradient(circle at 50% 0%,#9a3412 0%,transparent 45%),linear-gradient(180deg,#431407,#3b0764 55%,#1e1035)","size":"48px 48px,48px 48px,100% 100%,100% 100%","animated":false},"hb-crimson":{"name":"Crimson Velvet","image":"radial-gradient(ellipse at 50% 0%,#7f1230 0%,transparent 60%),linear-gradient(160deg,#2b0711,#120408 70%)","size":"auto","animated":false},"hb-lava":{"name":"Molten Lava","image":"radial-gradient(circle at 10% 90%,rgba(234,88,12,.35),transparent 40%),radial-gradient(circle at 90% 10%,rgba(220,38,38,.35),transparent 45%),linear-gradient(180deg,#1c0805,#0d0505)","size":"auto","animated":false},"hb-forest":{"name":"Enchanted Forest","image":"radial-gradient(circle at 20% 20%,rgba(74,222,128,.16),transparent 35%),radial-gradient(circle at 80% 70%,rgba(16,185,129,.18),transparent 40%),linear-gradient(180deg,#06281f,#03130f)","size":"auto","animated":false},"hb-aurora":{"name":"Northern Lights","image":"radial-gradient(ellipse at 20% 10%,rgba(45,212,191,.35),transparent 45%),radial-gradient(ellipse at 75% 25%,rgba(139,92,246,.35),transparent 50%),linear-gradient(180deg,#071426,#090817)","size":"auto","animated":false},"hb-carbon":{"name":"Carbon Fiber","image":"repeating-linear-gradient(45deg,#1c1c20 0 8px,#111114 8px 16px)","size":"auto","animated":false},"hb-arcade":{"name":"Crimson Arcade Grid","image":"linear-gradient(rgba(244,63,94,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(244,63,94,.16) 1px,transparent 1px),linear-gradient(180deg,#240611,#100308)","size":"40px 40px,40px 40px,100% 100%","animated":false},"hb-celestial":{"name":"Celestial Aurora","image":"radial-gradient(1.5px 1.5px at 12% 18%,#fff 98%,transparent),radial-gradient(1px 1px at 32% 65%,#e0f2fe 98%,transparent),radial-gradient(2px 2px at 72% 28%,#fef3c7 98%,transparent),radial-gradient(1px 1px at 88% 78%,#fff 98%,transparent),radial-gradient(ellipse at 18% 12%,rgba(16,185,129,.38),transparent 48%),radial-gradient(ellipse at 78% 20%,rgba(168,85,247,.48),transparent 52%),radial-gradient(ellipse at 55% 85%,rgba(14,165,233,.35),transparent 55%),linear-gradient(135deg,#030712,#11103a,#042f3c,#160b32)","size":"170px 170px,230px 230px,290px 290px,210px 210px,150% 150%,150% 150%,150% 150%,300% 300%","animated":true}};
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
      backgroundCss=selectors.join(",")+"{background-image:"+b.image+"!important;background-size:"+b.size+"!important;background-attachment:fixed!important;}"+
        (b.animated?"@keyframes ggBackgroundAurora{0%{background-position:0 0,0 0,0 0,0 0,0% 0%,100% 0%,50% 100%,0% 50%}100%{background-position:170px 80px,80px 230px,-100px 120px,210px -80px,100% 30%,0% 40%,20% 70%,100% 50%}}"+
        "@media(prefers-reduced-motion:no-preference){"+selectors.join(",")+"{animation:ggBackgroundAurora 18s ease-in-out infinite alternate!important;}}":"");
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
