/* Grok Casino lobby artwork. Decorative only; existing links open each game. */
(function () {
  "use strict";
  function card(x, y, rank, suit, rot) {
    const red = suit === "♥" || suit === "♦";
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ')">'
      + '<rect x="-15" y="-19" width="32" height="44" rx="4" fill="#000" opacity=".3"/>'
      + '<rect x="-16" y="-22" width="32" height="44" rx="4" fill="#fffaf0" stroke="#d8cfbb"/>'
      + '<text x="-11" y="-7" fill="' + (red ? "#c62839" : "#142033") + '" font-size="13" font-weight="800">' + rank + '</text>'
      + '<text x="2" y="12" text-anchor="middle" fill="' + (red ? "#c62839" : "#142033") + '" font-size="21">' + suit + '</text></g>';
  }
  function back(x, y, rot) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ')">'
      + '<rect x="-15" y="-20" width="32" height="44" rx="4" fill="#000" opacity=".3"/>'
      + '<rect x="-16" y="-22" width="32" height="44" rx="4" fill="#f4ecd8"/>'
      + '<rect x="-12" y="-18" width="24" height="36" rx="2" fill="#174b78" stroke="#4FC3F7"/>'
      + '<path d="M0 -11L8 0L0 11L-8 0Z" fill="none" stroke="#a9e5ff"/></g>';
  }
  function chips(x, y, color, n) {
    n = n || 4;
    let s = '<g transform="translate(' + x + ' ' + y + ')"><ellipse cx="1" cy="5" rx="16" ry="7" fill="#000" opacity=".35"/>';
    for (let i = 0; i < n; i++) {
      const yy = -i * 4;
      s += '<path d="M-13 ' + (yy - 4) + 'v4c0 7 26 7 26 0v-4" fill="' + color + '" stroke="#111827"/>'
        + '<ellipse cy="' + (yy - 4) + '" rx="13" ry="5.5" fill="' + color + '" stroke="#fff4d6" stroke-width="1.5"/>';
    }
    const top = -(n - 1) * 4 - 4;
    return s + '<ellipse cy="' + top + '" rx="7" ry="2.6" fill="none" stroke="#fff4d6" stroke-dasharray="3 3"/></g>';
  }
  function chair(x, y, rot, color) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">'
      + '<ellipse cy="7" rx="25" ry="20" fill="#02040a" opacity=".5"/>'
      + '<path d="M-22 5V-9Q-22 -21 0 -21Q22 -21 22 -9V5" fill="#080d19" stroke="#d4af37" stroke-width="2"/>'
      + '<rect x="-19" y="-12" width="38" height="29" rx="10" fill="' + (color || "#273c68") + '" stroke="#101522" stroke-width="2"/>'
      + '<path d="M-22 1Q-23 -23 0 -23Q23 -23 22 1" fill="none" stroke="' + (color || "#38558f") + '" stroke-width="9" stroke-linecap="round"/>'
      + '<path d="M-18 -13Q0 -27 18 -13" fill="none" stroke="#fff" opacity=".22" stroke-width="2"/>'
      + '</g>';
  }
  function defs(id, a, b, c) {
    return '<defs><radialGradient id="fl-' + id + '" cx="50%" cy="40%" r="65%"><stop stop-color="' + a + '"/><stop offset=".6" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></radialGradient>'
      + '<linearGradient id="fl-wood-' + id + '" x2="0" y2="1"><stop stop-color="#8c573b"/><stop offset=".45" stop-color="#4c2b27"/><stop offset="1" stop-color="#24151d"/></linearGradient>'
      + '<linearGradient id="fl-metal-' + id + '" x2="1" y2="1"><stop stop-color="#f6dfa0"/><stop offset=".5" stop-color="#a77b32"/><stop offset="1" stop-color="#e9c875"/></linearGradient></defs>';
  }
  function svg(id, body, a, b, c) {
    return '<svg class="floor-art" viewBox="0 0 440 290" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" font-family="Inter, Segoe UI, Arial, sans-serif">'
      + defs(id, a || "#188b65", b || "#0d6048", c || "#073b30")
      + '<ellipse cx="220" cy="157" rx="211" ry="127" fill="#030611" opacity=".23"/>'
      + body + '</svg>';
  }
  const art = {};
  (function () {
    let s = "";
    const seats = [[110,65, -35],[220,35,0],[330,65,35],[35,145,-90],[405,145,90],[105,245,-145],[220,260,180],[335,245,145]];
    seats.forEach(p => { s += chair(p[0], p[1], p[2], "#294a83"); });
    s += '<ellipse cx="220" cy="158" rx="177" ry="94" fill="#02050c" opacity=".65"/>'
      + '<ellipse cx="220" cy="151" rx="176" ry="91" fill="#24151d" stroke="#d4af37" stroke-width="2"/>'
      + '<ellipse cx="220" cy="140" rx="176" ry="91" fill="url(#fl-wood-holdem)" stroke="#e0bd70" stroke-width="2.5"/>'
      + '<ellipse cx="220" cy="139" rx="157" ry="74" fill="url(#fl-holdem)" stroke="#1c1220" stroke-width="5"/>'
      + '<ellipse cx="220" cy="139" rx="145" ry="64" fill="none" stroke="#e6cc8c" stroke-opacity=".55" stroke-width="1.5"/>'
      + '<text x="220" y="105" text-anchor="middle" fill="#f3dfaa" opacity=".85" font-size="15" font-weight="800" letter-spacing="4">TEXAS HOLD’EM</text>'
      + card(142,143,"A","♠",-8) + card(180,140,"K","♥",-4) + card(218,139,"10","♦",0) + card(256,140,"Q","♣",4) + card(294,143,"J","♠",8)
      + chips(116,178,"#c83e54",4) + chips(143,187,"#287fba",3)
      + chips(310,181,"#d4af37",5) + chips(335,171,"#a64b9b",3)
      + chips(220,190,"#d64b5b",3)
      + back(91,123,-65) + back(101,119,-50)
      + card(350,119,"8","♣",55)
      + '<circle cx="270" cy="190" r="9" fill="#fff7df"/><text x="270" y="194" text-anchor="middle" font-size="10" font-weight="900" fill="#172033">D</text>';
    art.holdem = svg("holdem", s);
  })();

  (function () {
    let s = "";
    [[43,133,-65],[83,211,-35],[151,250,-15],[220,263,0],[289,250,15],[357,211,35],[397,133,65]].forEach(p => {
      s += chair(p[0],p[1],p[2]+180,"#713b78");
    });
    const d = "M48 72Q220 43 392 72Q414 91 397 132Q354 232 220 235Q86 232 43 132Q26 91 48 72Z";
    s += '<path d="' + d + '" transform="translate(0 16)" fill="#02050c" opacity=".6"/>'
      + '<path d="' + d + '" transform="translate(0 10)" fill="#24151d" stroke="#b58d43" stroke-width="2"/>'
      + '<path d="' + d + '" fill="url(#fl-wood-blackjack)" stroke="#e0bd70" stroke-width="2.5"/>'
      + '<path d="M65 83Q220 60 375 83Q389 96 378 128Q339 213 220 216Q101 213 62 128Q51 96 65 83Z" fill="url(#fl-blackjack)" stroke="#171525" stroke-width="4"/>'
      + '<path d="M88 137Q220 239 352 137" fill="none" stroke="#e6cc8c" opacity=".65" stroke-width="1.5"/>'
      + '<text x="220" y="145" text-anchor="middle" fill="#f3dfaa" font-family="Georgia,serif" font-size="23" font-weight="700" letter-spacing="2">BLACKJACK</text>'
      + '<text x="220" y="161" text-anchor="middle" fill="#e6cc8c" font-size="10" letter-spacing="2">BLACKJACK PAYS 3 TO 2</text>'
      + '<rect x="169" y="76" width="102" height="23" rx="5" fill="#111827" stroke="#d4af37"/>';
    ["#c83e54","#4FC3F7","#d4af37","#e8eef6","#a64b9b"].forEach((c,i) => {
      s += '<rect x="' + (175+i*19) + '" y="80" width="13" height="15" rx="3" fill="' + c + '" stroke="#fff4d6" stroke-dasharray="2 3"/>';
    });
    s += card(119,111,"A","♥",-12) + card(146,108,"9","♠",8)
      + back(302,108,12) + back(310,106,20);
    [[91,151],[137,187],[220,197],[303,187],[349,151]].forEach((p,i) => {
      s += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="20" ry="12" fill="none" stroke="#f3dfaa" opacity=".65" stroke-width="1.5"/>';
      if (i % 2 === 0) s += chips(p[0],p[1]+3,["#c83e54","#287fba","#d4af37"][i%3],2+i%3);
    });
    art.blackjack = svg("blackjack",s,"#176f91","#0d4c70","#082f50");
  })();

  (function () {
    let s = "";
    [[48,229,-30],[137,251,-8],[226,253,0],[315,250,10],[397,226,30]].forEach(p => { s += chair(p[0],p[1],p[2]+180,"#84384e"); });
    s += '<rect x="25" y="70" width="390" height="157" rx="48" fill="#02050c" opacity=".65"/>'
      + '<rect x="25" y="64" width="390" height="153" rx="48" fill="#24151d" stroke="#b58d43" stroke-width="2"/>'
      + '<rect x="25" y="53" width="390" height="153" rx="48" fill="url(#fl-wood-roulette)" stroke="#e0bd70" stroke-width="2.5"/>'
      + '<rect x="40" y="66" width="360" height="127" rx="36" fill="url(#fl-roulette)" stroke="#171525" stroke-width="4"/>';
    const cx=119, cy=128;
    s += '<circle cx="119" cy="134" r="62" fill="#000" opacity=".4"/>'
      + '<circle cx="119" cy="128" r="61" fill="url(#fl-wood-roulette)" stroke="url(#fl-metal-roulette)" stroke-width="4"/>'
      + '<circle cx="119" cy="128" r="51" fill="#15151b" stroke="#e6cc8c" stroke-width="2"/>';
    const n=37;
    for(let i=0;i<n;i++){
      const a=(i/n)*Math.PI*2-Math.PI/2, b=((i+1)/n)*Math.PI*2-Math.PI/2;
      const pt=(r,t)=>(cx+Math.cos(t)*r).toFixed(2)+" "+(cy+Math.sin(t)*r).toFixed(2);
      s += '<path d="M'+pt(47,a)+' A47 47 0 0 1 '+pt(47,b)+' L'+pt(31,b)+' A31 31 0 0 0 '+pt(31,a)+'Z" fill="'+(i===0?"#1e9b62":i%2?"#c93443":"#171923")+'" stroke="#d4af37" stroke-width=".6"/>';
    }
    s += '<circle cx="119" cy="128" r="30" fill="#6e432d" stroke="#e6cc8c" stroke-width="2"/>'
      + '<circle cx="119" cy="128" r="22" fill="#3b2524" stroke="#b58d43"/>';
    for(let i=0;i<4;i++) s += '<path d="M119 128V105" transform="rotate('+(i*90+20)+' 119 128)" stroke="#f0d99f" stroke-width="4" stroke-linecap="round"/><circle cx="119" cy="104" r="3" transform="rotate('+(i*90+20)+' 119 128)" fill="#f0d99f"/>';
    s += '<circle cx="119" cy="128" r="8" fill="url(#fl-metal-roulette)" stroke="#fff0c2"/><circle cx="151" cy="101" r="4" fill="#fff"/>';
    s += '<rect x="190" y="82" width="18" height="75" rx="2" fill="#1e8b59" stroke="#e6cc8c"/><text x="199" y="124" text-anchor="middle" fill="#fff" font-size="11">0</text>';
    for(let col=0;col<12;col++) for(let row=0;row<3;row++){
      const num=col*3+row+1;
      const x=208+col*14.5,y=82+row*25;
      s += '<rect x="'+x+'" y="'+y+'" width="14.5" height="25" fill="'+((col+row)%2?"#b83242":"#17202b")+'" stroke="#e6cc8c" stroke-width=".7"/>'
        + '<text x="'+(x+7.25)+'" y="'+(y+16)+'" text-anchor="middle" fill="#fff4df" font-size="8">'+num+'</text>';
    }
    const outside=[["1–18","#0d6048"],["EVEN","#0d6048"],["◆","#b83242"],["◆","#17202b"],["ODD","#0d6048"],["19–36","#0d6048"]];
    outside.forEach((p,i)=>{
      s += '<rect x="'+(208+i*29)+'" y="157" width="29" height="23" fill="'+p[1]+'" stroke="#e6cc8c" stroke-width=".7"/><text x="'+(222.5+i*29)+'" y="172" text-anchor="middle" fill="#fff4df" font-size="8">'+p[0]+'</text>';
    });
    s += chips(273,119,"#d4af37",3)+chips(340,151,"#4FC3F7",2)+chips(229,179,"#c83e54",3);
    art.roulette=svg("roulette",s);
  })();

  (function () {
    let s = '<ellipse cx="220" cy="257" rx="174" ry="22" fill="#02050c" opacity=".55"/>'
      + '<path d="M66 235H374L397 253Q220 278 43 253Z" fill="#29203e" stroke="#d4af37" stroke-width="2"/>';
    function machine(x,y,scale,accent,symbols) {
      let m='<g transform="translate('+x+' '+y+') scale('+scale+')">';
      m += '<path d="M-57 218V-2Q-57 -28 -35 -35Q0 -65 35 -35Q57 -28 57 -2V218Z" fill="#100e20" stroke="'+accent+'" stroke-width="3"/>'
        + '<path d="M-49 211V0Q-48 -22 -29 -29Q0 -51 29 -29Q48 -22 49 0V211Z" fill="#30234e" stroke="#d4af37" stroke-width="2"/>'
        + '<path d="M-43 -2Q-40 -25 0 -35Q40 -25 43 -2V23H-43Z" fill="#11152b" stroke="'+accent+'" stroke-width="1.5"/>'
        + '<text y="12" text-anchor="middle" fill="#ffe6a3" font-size="20" font-weight="900" letter-spacing="1">777</text>';
      for(let i=0;i<7;i++){
        const xx=-39+i*13;
        m += '<circle cx="'+xx+'" cy="'+(-7-Math.sin(i/6*Math.PI)*15)+'" r="2.5" fill="#fff1bd"/>';
      }
      m += '<rect x="-48" y="34" width="96" height="70" rx="7" fill="#0b0e1b" stroke="url(#fl-metal-slots)" stroke-width="3"/>';
      symbols.forEach((sym,i)=>{
        const xx=-42+i*29;
        m += '<rect x="'+xx+'" y="41" width="26" height="55" rx="3" fill="#fff6df"/>'
          + '<path d="M'+xx+' 46h26M'+xx+' 91h26" stroke="#d9cbae" stroke-width="5"/>'
          + '<text x="'+(xx+13)+'" y="79" text-anchor="middle" fill="'+(sym==="7"?"#cc3048":sym==="★"?"#c58b16":"#176f91")+'" font-size="25" font-weight="900">'+sym+'</text>';
      });
      m += '<path d="M-45 69H45" stroke="#e94b65" stroke-width="1.2" opacity=".8"/>'
        + '<path d="M-49 111H49L61 132H-61Z" fill="#51406f" stroke="#d4af37" stroke-width="2"/>'
        + '<path d="M-61 132H61V141H-61Z" fill="#171323" stroke="#d4af37"/>';
      ["#4FC3F7","#f2d27a","#ef6480","#6ee7a8"].forEach((c,i)=>{m+='<ellipse cx="'+(-32+i*21)+'" cy="121" rx="6" ry="3" fill="'+c+'"/>';});
      m += '<rect x="-39" y="151" width="78" height="51" rx="5" fill="#1b1733" stroke="'+accent+'" stroke-opacity=".7"/>'
        + '<path d="M0 157L15 173L0 190L-15 173Z" fill="none" stroke="#d4af37" stroke-width="2"/>'
        + '<rect x="-24" y="193" width="48" height="10" rx="3" fill="#080b13" stroke="#b8a27a"/>'
        + '<path d="M57 105H70V57" fill="none" stroke="#c4ccda" stroke-width="5" stroke-linejoin="round"/>'
        + '<circle cx="70" cy="52" r="8" fill="#e34d65" stroke="#ffb0ba" stroke-width="1.5"/>';
      return m+'</g>';
    }
    s += machine(108,65,.77,"#4FC3F7",["7","◆","7"])
      + machine(332,65,.77,"#4FC3F7",["★","7","◆"])
      + machine(220,48,.88,"#d58aff",["7","7","7"]);
    art.slots=svg("slots",s);
  })();

  (function () {
    let s='<path d="M45 27H395Q410 27 410 42V153H30V42Q30 27 45 27Z" fill="#100f22" stroke="#d4af37" stroke-width="3"/>'
      + '<rect x="39" y="36" width="362" height="111" rx="6" fill="#080d19" stroke="#4FC3F7" stroke-width="1.5"/>';
    // Three decorative sports screens.
    s += '<rect x="46" y="43" width="105" height="97" rx="3" fill="#126447"/>';
    for(let i=0;i<5;i++) s+='<rect x="'+(46+i*21)+'" y="43" width="10.5" height="97" fill="#fff" opacity=".06"/>';
    s += '<g fill="none" stroke="#d9f5e5" opacity=".8" stroke-width="1.5"><rect x="53" y="51" width="91" height="81"/><path d="M98.5 51V132"/><circle cx="98.5" cy="91.5" r="14"/><path d="M53 73H67V110H53M144 73H130V110H144"/></g>'
      + '<circle cx="112" cy="82" r="3.5" fill="#fff"/><circle cx="79" cy="105" r="3" fill="#4FC3F7"/><circle cx="126" cy="112" r="3" fill="#f2d27a"/>';
    s += '<rect x="157" y="43" width="126" height="97" rx="3" fill="#123b62"/>'
      + '<text x="220" y="62" text-anchor="middle" fill="#6ee7a8" font-size="10" font-weight="800" letter-spacing="2">● LIVE SPORTS</text>'
      + '<path d="M207 74H233V88Q232 103 220 106Q208 103 207 88Z" fill="url(#fl-metal-sports)"/>'
      + '<path d="M207 79H197Q197 96 210 96M233 79H243Q243 96 230 96M220 106V116M209 119H231" fill="none" stroke="#e6cc8c" stroke-width="4"/>'
      + '<path d="M176 130H264" stroke="#4FC3F7" stroke-width="2" opacity=".6"/>';
    s += '<rect x="289" y="43" width="105" height="97" rx="3" fill="#8b4d35"/>'
      + '<g fill="none" stroke="#ffe8c7" opacity=".8" stroke-width="1.5"><rect x="296" y="51" width="91" height="81"/><path d="M341.5 51V132"/><circle cx="341.5" cy="91.5" r="13"/><path d="M296 72Q322 72 322 91.5Q322 111 296 111M387 72Q361 72 361 91.5Q361 111 387 111"/></g>'
      + '<circle cx="355" cy="103" r="8" fill="#f29b43" stroke="#4a251b"/><path d="M347 103H363M355 95V111" stroke="#4a251b"/>';
    s += '<path d="M75 151V183M365 151V183" stroke="#51405a" stroke-width="12"/>'
      + '<ellipse cx="220" cy="251" rx="185" ry="23" fill="#02050c" opacity=".5"/>'
      + '<path d="M48 183Q220 151 392 183L380 237Q220 263 60 237Z" fill="#211a36" stroke="#d4af37" stroke-width="2"/>'
      + '<path d="M65 202Q220 181 375 202M65 225Q220 244 375 225" fill="none" stroke="#4FC3F7" opacity=".7" stroke-width="2"/>';
    for(let i=0;i<13;i++){const x=76+i*24;s+='<path d="M'+x+' 201V230" stroke="#4FC3F7" opacity=".2"/>';}
    s += '<path d="M35 177Q220 137 405 177L397 195Q220 163 43 195Z" fill="url(#fl-wood-sports)" stroke="#e0bd70" stroke-width="2"/>';
    [130,220,310].forEach((x,i)=>{
      const y=i===1?158:164;
      s+='<g transform="translate('+x+' '+y+')"><path d="M-20 -23H20L23 -3H-23Z" fill="#0b1220" stroke="#9bdcf8" stroke-width="1.5"/><path d="M-13 -16H12M-13 -10H5" stroke="#4FC3F7" stroke-width="2"/><path d="M-5 -3H5V3H-5Z" fill="#aab4c5"/></g>';
    });
    [[110,248],[220,255],[330,248]].forEach(p=>{
      s+='<g transform="translate('+p[0]+' '+p[1]+')"><ellipse cy="15" rx="25" ry="7" fill="#02050c" opacity=".6"/><path d="M0 -3V12M-17 14H17" stroke="#c4b18a" stroke-width="5"/><ellipse cy="-5" rx="25" ry="11" fill="#28517d" stroke="#d4af37" stroke-width="2"/><ellipse cy="-8" rx="20" ry="7" fill="#3b6b9b"/></g>';
    });
    art.sports=svg("sports",s);
  })();

  window.CasinoFloorArt = art;
})();
