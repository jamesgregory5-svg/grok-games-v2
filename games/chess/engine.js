/* Grok Chess engine: 0x88 board, full legal moves. Works in browser and Node. */
(function (root) {
  "use strict";
  var EMPTY = 0;
  function pc(c, t) { return c === "w" ? t.toUpperCase() : t.toLowerCase(); }
  function colorOf(p) { return !p ? null : (p === p.toUpperCase() ? "w" : "b"); }
  function typeOf(p) { return p ? p.toLowerCase() : null; }
  var KN = [31, 33, 14, 18, -31, -33, -14, -18], BI = [15, 17, -15, -17], RO = [16, -16, 1, -1], KG = BI.concat(RO);
  function initial() {
    var b = new Array(128).fill(null), back = "rnbqkbnr";
    for (var i = 0; i < 8; i++) {
      b[i] = back[i]; b[16 + i] = "p"; b[96 + i] = "P"; b[112 + i] = back[i].toUpperCase();
    }
    return { b: b, turn: "w", castle: { K: true, Q: true, k: true, q: true }, ep: -1, half: 0, full: 1, hist: [] };
  }
  function clone(s) { return { b: s.b.slice(), turn: s.turn, castle: Object.assign({}, s.castle), ep: s.ep, half: s.half, full: s.full, hist: s.hist }; }
  function onBoard(i) { return (i & 0x88) === 0; }
  function kingSq(b, c) { var k = pc(c, "k"); for (var i = 0; i < 128; i++) if (onBoard(i) && b[i] === k) return i; return -1; }
  function attacked(b, sq, by) {
    var i, j, p;
    // pawns
    var d = by === "w" ? 16 : -16;
    for (var s = -1; s <= 1; s += 2) { i = sq + d + s; if (onBoard(i) && b[i] === pc(by, "p")) return true; }
    for (j = 0; j < 8; j++) { i = sq + KN[j]; if (onBoard(i) && b[i] === pc(by, "n")) return true; }
    for (j = 0; j < 8; j++) { i = sq + KG[j]; if (onBoard(i) && b[i] === pc(by, "k")) return true; }
    for (j = 0; j < 4; j++) { i = sq + BI[j]; while (onBoard(i)) { p = b[i]; if (p) { if (colorOf(p) === by && (typeOf(p) === "b" || typeOf(p) === "q")) return true; break; } i += BI[j]; } }
    for (j = 0; j < 4; j++) { i = sq + RO[j]; while (onBoard(i)) { p = b[i]; if (p) { if (colorOf(p) === by && (typeOf(p) === "r" || typeOf(p) === "q")) return true; break; } i += RO[j]; } }
    return false;
  }
  function inCheck(s, c) { var k = kingSq(s.b, c || s.turn); return k >= 0 && attacked(s.b, k, (c || s.turn) === "w" ? "b" : "w"); }
  function pseudo(s) {
    var mv = [], b = s.b, us = s.turn, them = us === "w" ? "b" : "w";
    function add(f, t, extra) { mv.push(Object.assign({ from: f, to: t, piece: b[f], cap: b[t] }, extra || {})); }
    for (var i = 0; i < 128; i++) {
      if (!onBoard(i)) continue;
      var p = b[i]; if (!p || colorOf(p) !== us) continue;
      var t = typeOf(p), j, to;
      if (t === "p") {
        var dir = us === "w" ? -16 : 16, start = us === "w" ? 6 : 1, last = us === "w" ? 0 : 7;
        to = i + dir;
        if (onBoard(to) && !b[to]) {
          if ((to >> 4) === last) ["q", "r", "b", "n"].forEach(function (pr) { add(i, to, { promo: pr }); });
          else {
            add(i, to);
            var to2 = i + 2 * dir;
            if ((i >> 4) === start && !b[to2]) add(i, to2, { dbl: true });
          }
        }
        for (var sd = -1; sd <= 1; sd += 2) {
          to = i + dir + sd; if (!onBoard(to)) continue;
          if (b[to] && colorOf(b[to]) === them) {
            if ((to >> 4) === last) ["q", "r", "b", "n"].forEach(function (pr) { add(i, to, { promo: pr }); });
            else add(i, to);
          } else if (to === s.ep) add(i, to, { ep: true, cap: pc(them, "p") });
        }
      } else if (t === "n" || t === "k") {
        var ds = t === "n" ? KN : KG;
        for (j = 0; j < 8; j++) { to = i + ds[j]; if (onBoard(to) && colorOf(b[to]) !== us) add(i, to); }
      } else {
        var dirs = t === "b" ? BI : t === "r" ? RO : BI.concat(RO);
        for (j = 0; j < dirs.length; j++) {
          to = i + dirs[j];
          while (onBoard(to)) {
            if (!b[to]) add(i, to);
            else { if (colorOf(b[to]) === them) add(i, to); break; }
            to += dirs[j];
          }
        }
      }
    }
    // castling
    var row = us === "w" ? 112 : 0, K = us === "w" ? "K" : "k", Q = us === "w" ? "Q" : "q", R = pc(us, "r");
    if (b[row + 4] === pc(us, "k") && !attacked(b, row + 4, them)) {
      if (s.castle[K] && !b[row + 5] && !b[row + 6] && b[row + 7] === R && !attacked(b, row + 5, them) && !attacked(b, row + 6, them)) add(row + 4, row + 6, { castle: "k" });
      if (s.castle[Q] && !b[row + 3] && !b[row + 2] && !b[row + 1] && b[row] === R && !attacked(b, row + 3, them) && !attacked(b, row + 2, them)) add(row + 4, row + 2, { castle: "q" });
    }
    return mv;
  }
  function apply(s, m) {
    var n = clone(s), b = n.b, us = s.turn, p = b[m.from];
    b[m.from] = null;
    if (m.ep) b[m.to + (us === "w" ? 16 : -16)] = null;
    b[m.to] = m.promo ? pc(us, m.promo) : p;
    if (m.castle === "k") { b[m.to - 1] = b[m.to + 1]; b[m.to + 1] = null; }
    if (m.castle === "q") { b[m.to + 1] = b[m.to - 2]; b[m.to - 2] = null; }
    var t = typeOf(p);
    if (t === "k") { if (us === "w") { n.castle.K = n.castle.Q = false; } else { n.castle.k = n.castle.q = false; } }
    [[0, "q"], [7, "k"], [112, "Q"], [119, "K"]].forEach(function (r) { if (m.from === r[0] || m.to === r[0]) n.castle[r[1]] = false; });
    n.ep = m.dbl ? (m.from + m.to) / 2 : -1;
    n.half = (t === "p" || m.cap) ? 0 : s.half + 1;
    if (us === "b") n.full++;
    n.turn = us === "w" ? "b" : "w";
    return n;
  }
  function legal(s) {
    var us = s.turn;
    return pseudo(s).filter(function (m) { return !inCheck(apply(s, m), us); });
  }
  function key(s) {
    var k = "";
    for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) k += s.b[r * 16 + f] || ".";
    return k + s.turn + (s.castle.K ? "K" : "") + (s.castle.Q ? "Q" : "") + (s.castle.k ? "k" : "") + (s.castle.q ? "q" : "") + (s.ep >= 0 ? s.ep : "");
  }
  function insufficient(s) {
    var ps = [];
    for (var i = 0; i < 128; i++) if (onBoard(i) && s.b[i]) { var t = typeOf(s.b[i]); if (t !== "k") ps.push({ t: t, c: ((i >> 4) + (i & 7)) & 1 }); }
    if (!ps.length) return true;
    if (ps.length === 1 && (ps[0].t === "b" || ps[0].t === "n")) return true;
    if (ps.length === 2 && ps[0].t === "b" && ps[1].t === "b" && ps[0].c === ps[1].c) return true;
    return false;
  }
  // status: {over, result: 'w'|'b'|'draw'|null, reason}
  function status(s, moves) {
    moves = moves || legal(s);
    if (!moves.length) {
      if (inCheck(s)) return { over: true, result: s.turn === "w" ? "b" : "w", reason: "checkmate" };
      return { over: true, result: "draw", reason: "stalemate" };
    }
    if (insufficient(s)) return { over: true, result: "draw", reason: "insufficient material" };
    if (s.half >= 100) return { over: true, result: "draw", reason: "50-move rule" };
    var k = key(s), n = 0;
    (s.hist || []).forEach(function (h) { if (h === k) n++; });
    if (!(s.hist || []).length && k === key(initial())) n++;
    if (n >= 3) return { over: true, result: "draw", reason: "threefold repetition" };
    return { over: false, result: null, reason: inCheck(s) ? "check" : "" };
  }
  function alg(i) { return "abcdefgh"[i & 7] + (8 - (i >> 4)); }
  function fromAlg(a) { return (8 - +a[1]) * 16 + "abcdefgh".indexOf(a[0]); }
  function san(s, m, after, nextMoves) {
    if (m.castle) return m.castle === "k" ? "O-O" : "O-O-O";
    var t = typeOf(m.piece), out = t === "p" ? "" : t.toUpperCase();
    if (t !== "p") {
      var others = legal(s).filter(function (o) { return o.to === m.to && o.from !== m.from && typeOf(o.piece) === t; });
      if (others.length) {
        var sf = others.some(function (o) { return (o.from & 7) === (m.from & 7); }), sr = others.some(function (o) { return (o.from >> 4) === (m.from >> 4); });
        if (!sf) out += "abcdefgh"[m.from & 7]; else if (!sr) out += 8 - (m.from >> 4); else out += alg(m.from);
      }
    }
    if (m.cap) { if (t === "p") out += "abcdefgh"[m.from & 7]; out += "x"; }
    out += alg(m.to);
    if (m.promo) out += "=" + m.promo.toUpperCase();
    var st = status(after, nextMoves);
    if (st.reason === "checkmate") out += "#"; else if (inCheck(after)) out += "+";
    return out;
  }
  // make move on state, returns {state, san, move} or null if illegal
  function play(s, from, to, promo) {
    var ms = legal(s).filter(function (m) { return m.from === from && m.to === to && (!m.promo || m.promo === (promo || "q")); });
    if (!ms.length) return null;
    var m = ms[0], n = apply(s, m), nm = legal(n);
    var txt = san(s, m, n, nm);
    n.hist = (s.hist || []).concat([key(n)]);
    return { state: n, san: txt, move: m, next: nm };
  }
  function serialize(s) {
    var rows = [];
    for (var r = 0; r < 8; r++) { var e = 0, o = ""; for (var f = 0; f < 8; f++) { var p = s.b[r * 16 + f]; if (!p) e++; else { if (e) { o += e; e = 0; } o += p; } } if (e) o += e; rows.push(o); }
    return rows.join("/") + " " + s.turn + " " + ((s.castle.K ? "K" : "") + (s.castle.Q ? "Q" : "") + (s.castle.k ? "k" : "") + (s.castle.q ? "q" : "") || "-") + " " + (s.ep >= 0 ? alg(s.ep) : "-") + " " + s.half + " " + s.full;
  }
  function parse(f) {
    var parts = f.split(" "), b = new Array(128).fill(null), rows = parts[0].split("/");
    rows.forEach(function (row, r) { var c = 0; for (var k = 0; k < row.length; k++) { var ch = row[k]; if (/\d/.test(ch)) c += +ch; else b[r * 16 + c++] = ch; } });
    var cs = parts[2] || "-";
    return { b: b, turn: parts[1] || "w", castle: { K: cs.indexOf("K") >= 0, Q: cs.indexOf("Q") >= 0, k: cs.indexOf("k") >= 0, q: cs.indexOf("q") >= 0 }, ep: parts[3] && parts[3] !== "-" ? fromAlg(parts[3]) : -1, half: +(parts[4] || 0), full: +(parts[5] || 1), hist: [] };
  }
  // bot: alpha-beta
  var VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  var PST = {
    p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
    q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20]
  };
  function evaluate(s) {
    var v = 0;
    for (var i = 0; i < 128; i++) {
      if (!onBoard(i) || !s.b[i]) continue;
      var t = typeOf(s.b[i]), w = colorOf(s.b[i]) === "w", idx = (i >> 4) * 8 + (i & 7);
      var sc = VAL[t] + PST[t][w ? idx : 63 - idx];
      v += w ? sc : -sc;
    }
    return s.turn === "w" ? v : -v;
  }
  function order(ms) { return ms.slice().sort(function (a, b) { return ((b.cap ? VAL[typeOf(b.cap)] : 0) + (b.promo ? 800 : 0)) - ((a.cap ? VAL[typeOf(a.cap)] : 0) + (a.promo ? 800 : 0)); }); }
  function ab(s, d, a, be) {
    var ms = legal(s);
    if (!ms.length) return inCheck(s) ? -100000 - d : 0;
    if (d === 0) return evaluate(s);
    var best = -Infinity;
    ms = order(ms);
    for (var i = 0; i < ms.length; i++) {
      var v = -ab(apply(s, ms[i]), d - 1, -be, -a);
      if (v > best) best = v;
      if (best > a) a = best;
      if (a >= be) break;
    }
    return best;
  }
  function bestMove(s, depth) {
    var ms = order(legal(s)), best = [], bv = -Infinity;
    for (var i = 0; i < ms.length; i++) {
      var v = -ab(apply(s, ms[i]), (depth || 2) - 1, -Infinity, Infinity) + Math.random() * 8;
      if (v > bv + 0.001) { bv = v; best = [ms[i]]; } else if (Math.abs(v - bv) < 12) best.push(ms[i]);
    }
    return best.length ? best[Math.floor(Math.random() * best.length)] : null;
  }
  // v2.4.41 difficulty levels
  var abortSearch = false;
  function mvv(ms) { return ms.slice().sort(function (a, b) { var sa = a.cap ? VAL[typeOf(a.cap)] * 10 - VAL[typeOf(a.piece)] + 1000 : 0, sb = b.cap ? VAL[typeOf(b.cap)] * 10 - VAL[typeOf(b.piece)] + 1000 : 0; return (sb + (b.promo ? 800 : 0)) - (sa + (a.promo ? 800 : 0)); }); }
  function qs(s, a, be, qd) {
    var stand = evaluate(s);
    if (stand >= be) return be;
    if (stand > a) a = stand;
    if (qd <= 0) return a;
    var ms = mvv(legal(s).filter(function (m) { return m.cap || m.promo; }));
    for (var i = 0; i < ms.length; i++) {
      var v = -qs(apply(s, ms[i]), -be, -a, qd - 1);
      if (v >= be) return be;
      if (v > a) a = v;
    }
    return a;
  }
  var deadline = 0;
  function abq(s, d, a, be) {
    if (deadline && Date.now() > deadline) { abortSearch = true; return 0; }
    var ms = legal(s);
    if (!ms.length) return inCheck(s) ? -100000 - d : 0;
    if (d === 0) return qs(s, a, be, 4);
    var best = -Infinity;
    ms = mvv(ms);
    for (var i = 0; i < ms.length; i++) {
      var v = -abq(apply(s, ms[i]), d - 1, -be, -a);
      if (abortSearch) return 0;
      if (v > best) best = v;
      if (best > a) a = best;
      if (a >= be) break;
    }
    return best;
  }
  function searchRoot(s, depth, noise, master) {
    var ms = (master ? mvv : order)(legal(s)), scored = [];
    abortSearch = false;
    for (var i = 0; i < ms.length; i++) {
      var n = apply(s, ms[i]);
      var v = master ? -abq(n, depth - 1, -Infinity, Infinity) : -ab(n, depth - 1, -Infinity, Infinity);
      if (abortSearch) return null;
      scored.push({ m: ms[i], v: v + Math.random() * noise });
    }
    return scored;
  }
  function chooseMove(s, level) {
    var ms = legal(s);
    if (!ms.length) return null;
    level = level || "hard";
    if (level === "easy") {
      if (Math.random() < 0.45) return ms[Math.floor(Math.random() * ms.length)];
      var sc = searchRoot(s, 1, 60, false); sc.sort(function (a, b) { return b.v - a.v; });
      var k = Math.min(sc.length, 1 + Math.floor(Math.random() * 3));
      return sc[Math.floor(Math.random() * k)].m;
    }
    if (level === "medium") { var s2 = searchRoot(s, 2, 25, false); s2.sort(function (a, b) { return b.v - a.v; }); return Math.random() < 0.15 && s2.length > 1 ? s2[1].m : s2[0].m; }
    if (level === "master") {
      deadline = Date.now() + 500;
      var bestSc = null;
      for (var d = 2; d <= 4; d++) { var r = searchRoot(s, d, 0, true); if (!r) break; bestSc = r; if (Date.now() > deadline) break; }
      deadline = 0; abortSearch = false;
      if (!bestSc) bestSc = searchRoot(s, 2, 0, false);
      bestSc.sort(function (a, b) { return b.v - a.v; });
      return bestSc[0].m;
    }
    var s3 = searchRoot(s, 3, 4, false); s3.sort(function (a, b) { return b.v - a.v; });
    return s3[0].m;
  }
  function perft(s, d) { if (d === 0) return 1; var ms = legal(s), n = 0; for (var i = 0; i < ms.length; i++) n += perft(apply(s, ms[i]), d - 1); return n; }
  var api = { initial: initial, legal: legal, apply: apply, play: play, status: status, inCheck: inCheck, serialize: serialize, parse: parse, bestMove: bestMove, chooseMove: chooseMove, perft: perft, alg: alg, fromAlg: fromAlg, key: key, colorOf: colorOf, typeOf: typeOf };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ChessEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
