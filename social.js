/* Grok Games social helpers: profiles, avatars, friends, blocks, status.
   Needs auth.js loaded first. Everything here runs on the online site only. */
(function (global) {
  "use strict";
  var COLORS = [
    "#111111", "#e11d48", "#f97316", "#eab308", "#16a34a", "#0d9488",
    "#0284c7", "#2563eb", "#7c3aed", "#c026d3", "#db2777", "#78716c"
  ];
  // Season pass track: 180 tiers, 250 XP each (tiers 61-120 added in v2.4.94, tiers 121-180 in the monthly expansion preview). Cosmetic only.
  var TIER_XP = 250;
  var REWARDS = [
    { tier: 1, type: "title", v: "Rookie" }, { tier: 2, type: "color", v: "#22d3ee", label: "Cyan avatar" },
    { tier: 3, type: "frame", v: "silver", label: "Silver frame" }, { tier: 4, type: "title", v: "Regular" },
    { tier: 5, type: "color", v: "#84cc16", label: "Lime avatar" }, { tier: 6, type: "frame", v: "neon", label: "Neon frame" },
    { tier: 7, type: "title", v: "Grinder" }, { tier: 8, type: "color", v: "#fb7185", label: "Coral avatar" },
    { tier: 9, type: "title", v: "Sharpshooter" }, { tier: 10, type: "frame", v: "gold", label: "Gold frame" },
    { tier: 11, type: "color", v: "#f59e0b", label: "Amber avatar" }, { tier: 12, type: "title", v: "Duel King" },
    { tier: 13, type: "color", v: "#34d399", label: "Mint avatar" }, { tier: 14, type: "frame", v: "fire", label: "Fire frame" },
    { tier: 15, type: "title", v: "Ace" }, { tier: 16, type: "color", v: "#4f46e5", label: "Indigo avatar" },
    { tier: 17, type: "title", v: "Hustler" }, { tier: 18, type: "frame", v: "rainbow", label: "Rainbow frame" },
    { tier: 19, type: "color", v: "#1e293b", label: "Midnight avatar" }, { tier: 20, type: "title", v: "Legend", frame: "legend", label: "Legend title + frame" },
    { tier: 21, type: "color", v: "#ff3fb4", label: "Hot pink avatar" },
    { tier: 22, type: "frame", v: "ice", label: "Ice frame" },
    { tier: 23, type: "title", v: "Contender" },
    { tier: 24, type: "color", v: "#00f0ff", label: "Electric cyan avatar" },
    { tier: 25, type: "frame", v: "sunset", label: "Sunset frame" },
    { tier: 26, type: "title", v: "Veteran" },
    { tier: 27, type: "color", v: "#a855f7", label: "Violet avatar" },
    { tier: 28, type: "frame", v: "toxic", label: "Toxic frame" },
    { tier: 29, type: "title", v: "Hotshot" },
    { tier: 30, type: "color", v: "#fde047", label: "Sunburst avatar" },
    { tier: 31, type: "frame", v: "royal", label: "Royal frame" },
    { tier: 32, type: "title", v: "Pro" },
    { tier: 33, type: "color", v: "#fb923c", label: "Tangerine avatar" },
    { tier: 34, type: "frame", v: "ocean", label: "Ocean frame" },
    { tier: 35, type: "title", v: "All-Star" },
    { tier: 36, type: "color", v: "#2dd4bf", label: "Teal avatar" },
    { tier: 37, type: "frame", v: "plasma", label: "Plasma frame" },
    { tier: 38, type: "title", v: "MVP" },
    { tier: 39, type: "color", v: "#f472b6", label: "Rose avatar" },
    { tier: 40, type: "frame", v: "shadow", label: "Shadow frame" },
    { tier: 41, type: "title", v: "Champion" },
    { tier: 42, type: "color", v: "#bef264", label: "Chartreuse avatar" },
    { tier: 43, type: "frame", v: "candy", label: "Candy frame" },
    { tier: 44, type: "title", v: "Master" },
    { tier: 45, type: "color", v: "#60a5fa", label: "Sky avatar" },
    { tier: 46, type: "frame", v: "solar", label: "Solar frame" },
    { tier: 47, type: "title", v: "Elite" },
    { tier: 48, type: "color", v: "#c084fc", label: "Orchid avatar" },
    { tier: 49, type: "frame", v: "aurora", label: "Aurora frame" },
    { tier: 50, type: "title", v: "Icon" },
    { tier: 51, type: "color", v: "#facc15", label: "Gold avatar" },
    { tier: 52, type: "frame", v: "diamond", label: "Diamond frame" },
    { tier: 53, type: "title", v: "Titan" },
    { tier: 54, type: "color", v: "#4ade80", label: "Emerald avatar" },
    { tier: 55, type: "frame", v: "galaxy", label: "Galaxy frame" },
    { tier: 56, type: "title", v: "Mythic" },
    { tier: 57, type: "color", v: "#f87171", label: "Crimson avatar" },
    { tier: 58, type: "frame", v: "champion", label: "Champion frame" },
    { tier: 59, type: "title", v: "Immortal" },
    { tier: 60, type: "title", v: "GOAT", frame: "goat", label: "GOAT title + frame" },
    { tier: 61, type: "color", v: "#0ea5e9", label: "Azure avatar" },
    { tier: 62, type: "frame", v: "storm", label: "Storm frame" },
    { tier: 63, type: "title", v: "Maverick" },
    { tier: 64, type: "color", v: "#d946ef", label: "Fuchsia avatar" },
    { tier: 65, type: "title", v: "Striker", frame: "lava", label: "Striker title + Lava frame" },
    { tier: 66, type: "color", v: "#14b8a6", label: "Jade avatar" },
    { tier: 67, type: "frame", v: "comet", label: "Comet frame" },
    { tier: 68, type: "title", v: "Clutch" },
    { tier: 69, type: "color", v: "#f43f5e", label: "Ruby avatar" },
    { tier: 70, type: "title", v: "Phenom", frame: "pearl", label: "Phenom title + Pearl frame" },
    { tier: 71, type: "color", v: "#8b5cf6", label: "Purple avatar" },
    { tier: 72, type: "frame", v: "ember", label: "Ember frame" },
    { tier: 73, type: "title", v: "Dynasty" },
    { tier: 74, type: "color", v: "#65a30d", label: "Olive avatar" },
    { tier: 75, type: "title", v: "Overlord", frame: "frost", label: "Overlord title + Frost frame" },
    { tier: 76, type: "color", v: "#ea580c", label: "Blaze avatar" },
    { tier: 77, type: "frame", v: "nova", label: "Nova frame" },
    { tier: 78, type: "title", v: "Apex" },
    { tier: 79, type: "color", v: "#0891b2", label: "Lagoon avatar" },
    { tier: 80, type: "title", v: "Sovereign", frame: "prism", label: "Sovereign title + Prism frame" },
    { tier: 81, type: "color", v: "#9333ea", label: "Amethyst avatar" },
    { tier: 82, type: "frame", v: "eclipse", label: "Eclipse frame" },
    { tier: 83, type: "title", v: "Paragon" },
    { tier: 84, type: "color", v: "#be123c", label: "Garnet avatar" },
    { tier: 85, type: "title", v: "Ascendant", frame: "cobalt", label: "Ascendant title + Cobalt frame" },
    { tier: 86, type: "color", v: "#1d4ed8", label: "Cobalt avatar" },
    { tier: 87, type: "frame", v: "ruby", label: "Ruby frame" },
    { tier: 88, type: "title", v: "Supreme" },
    { tier: 89, type: "color", v: "#a21caf", label: "Magenta avatar" },
    { tier: 90, type: "title", v: "Unstoppable", frame: "emerald", label: "Unstoppable title + Emerald frame" },
    { tier: 91, type: "color", v: "#b45309", label: "Bronze avatar" },
    { tier: 92, type: "frame", v: "onyx", label: "Onyx frame" },
    { tier: 93, type: "title", v: "Warlord" },
    { tier: 94, type: "color", v: "#047857", label: "Forest avatar" },
    { tier: 95, type: "title", v: "Virtuoso", frame: "blaze", label: "Virtuoso title + Blaze frame" },
    { tier: 96, type: "color", v: "#0369a1", label: "Deep sea avatar" },
    { tier: 97, type: "frame", v: "mist", label: "Mist frame" },
    { tier: 98, type: "title", v: "Luminary" },
    { tier: 99, type: "color", v: "#86198f", label: "Plum avatar" },
    { tier: 100, type: "title", v: "Oracle", frame: "crown", label: "Oracle title + Crown frame" },
    { tier: 101, type: "color", v: "#ca8a04", label: "Honey avatar" },
    { tier: 102, type: "frame", v: "nebula", label: "Nebula frame" },
    { tier: 103, type: "title", v: "Emperor" },
    { tier: 104, type: "color", v: "#0f766e", label: "Pine avatar" },
    { tier: 105, type: "title", v: "Celestial", frame: "cosmic", label: "Celestial title + Cosmic frame" },
    { tier: 106, type: "color", v: "#4338ca", label: "Indigo night avatar" },
    { tier: 107, type: "frame", v: "phantom", label: "Phantom frame" },
    { tier: 108, type: "title", v: "Conqueror" },
    { tier: 109, type: "color", v: "#dc2626", label: "Scarlet avatar" },
    { tier: 110, type: "title", v: "Invincible", frame: "infinity", label: "Invincible title + Infinity frame" },
    { tier: 111, type: "color", v: "#4d7c0f", label: "Moss avatar" },
    { tier: 112, type: "frame", v: "eternal", label: "Eternal frame" },
    { tier: 113, type: "title", v: "Transcendent" },
    { tier: 114, type: "color", v: "#e879f9", label: "Orchid glow avatar" },
    { tier: 115, type: "title", v: "Ascended", frame: "ascended", label: "Ascended title + frame" },
    { tier: 116, type: "color", v: "#67e8f9", label: "Glacier avatar" },
    { tier: 117, type: "frame", v: "radiant", label: "Radiant frame" },
    { tier: 118, type: "title", v: "Timeless" },
    { tier: 119, type: "color", v: "#fda4af", label: "Blush avatar" },
    { tier: 120, type: "title", v: "Prestige", frame: "prestige", label: "Prestige title + frame" },
    // Tiers 121-180: monthly season expansion. Cosmetic only.
    { tier: 121, type: "color", v: "#22c55e", label: "Fern avatar" },
    { tier: 122, type: "frame", v: "meteor", label: "Meteor frame" },
    { tier: 123, type: "title", v: "Vanguard" },
    { tier: 124, type: "color", v: "#f43f5e", label: "Cherry avatar" },
    { tier: 125, type: "title", v: "Pathfinder", frame: "copper", label: "Pathfinder title + Copper frame" },
    { tier: 126, type: "color", v: "#38bdf8", label: "Glacier blue avatar" },
    { tier: 127, type: "frame", v: "jade", label: "Jade frame" },
    { tier: 128, type: "title", v: "Marauder" },
    { tier: 129, type: "color", v: "#c084fc", label: "Lilac avatar" },
    { tier: 130, type: "title", v: "Warlord Supreme", frame: "crimson", label: "Warlord Supreme title + Crimson frame" },
    { tier: 131, type: "color", v: "#fbbf24", label: "Marigold avatar" },
    { tier: 132, type: "frame", v: "sapphire", label: "Sapphire frame" },
    { tier: 133, type: "title", v: "Sentinel" },
    { tier: 134, type: "color", v: "#2dd4bf", label: "Aquamarine avatar" },
    { tier: 135, type: "title", v: "High Roller", frame: "velvet", label: "High Roller title + Velvet frame" },
    { tier: 136, type: "color", v: "#fb7185", label: "Flamingo avatar" },
    { tier: 137, type: "frame", v: "onyxgold", label: "Onyx gold frame" },
    { tier: 138, type: "title", v: "Renegade" },
    { tier: 139, type: "color", v: "#a3e635", label: "Chartreuse glow avatar" },
    { tier: 140, type: "title", v: "Overlord Prime", frame: "solarflare", label: "Overlord Prime title + Solar flare frame" },
    { tier: 141, type: "color", v: "#818cf8", label: "Periwinkle avatar" },
    { tier: 142, type: "frame", v: "aurora2", label: "Northern lights frame" },
    { tier: 143, type: "title", v: "Paragon Prime" },
    { tier: 144, type: "color", v: "#f97316", label: "Pumpkin avatar" },
    { tier: 145, type: "title", v: "Titanborn", frame: "obsidian", label: "Titanborn title + Obsidian frame" },
    { tier: 146, type: "color", v: "#06b6d4", label: "Cyan storm avatar" },
    { tier: 147, type: "frame", v: "rosegold", label: "Rose gold frame" },
    { tier: 148, type: "title", v: "Ironclad" },
    { tier: 149, type: "color", v: "#e879f9", label: "Orchid flare avatar" },
    { tier: 150, type: "title", v: "Mythbreaker", frame: "mythic", label: "Mythbreaker title + Mythic frame" },
    { tier: 151, type: "color", v: "#84cc16", label: "Sprout avatar" },
    { tier: 152, type: "frame", v: "glacier", label: "Glacier frame" },
    { tier: 153, type: "title", v: "Starborn" },
    { tier: 154, type: "color", v: "#f472b6", label: "Bubblegum avatar" },
    { tier: 155, type: "title", v: "Eclipse King", frame: "eclipse2", label: "Eclipse King title + Total eclipse frame" },
    { tier: 156, type: "color", v: "#60a5fa", label: "Cornflower avatar" },
    { tier: 157, type: "frame", v: "ember2", label: "Wildfire frame" },
    { tier: 158, type: "title", v: "Nightfall" },
    { tier: 159, type: "color", v: "#fde047", label: "Lemon avatar" },
    { tier: 160, type: "title", v: "Grandmaster", frame: "grandmaster", label: "Grandmaster title + Grandmaster frame" },
    { tier: 161, type: "color", v: "#34d399", label: "Seafoam avatar" },
    { tier: 162, type: "frame", v: "plasma2", label: "Ion frame" },
    { tier: 163, type: "title", v: "Apex Hunter" },
    { tier: 164, type: "color", v: "#c026d3", label: "Orchid night avatar" },
    { tier: 165, type: "title", v: "Celestial King", frame: "starlight", label: "Celestial King title + Starlight frame" },
    { tier: 166, type: "color", v: "#fb923c", label: "Apricot avatar" },
    { tier: 167, type: "frame", v: "diamond2", label: "Blue diamond frame" },
    { tier: 168, type: "title", v: "Worldbreaker" },
    { tier: 169, type: "color", v: "#ef4444", label: "Lava red avatar" },
    { tier: 170, type: "title", v: "Immortal King", frame: "immortal", label: "Immortal King title + Immortal frame" },
    { tier: 171, type: "color", v: "#14b8a6", label: "Deep teal avatar" },
    { tier: 172, type: "frame", v: "galaxy2", label: "Deep galaxy frame" },
    { tier: 173, type: "title", v: "Eternal" },
    { tier: 174, type: "color", v: "#a855f7", label: "Royal purple avatar" },
    { tier: 175, type: "title", v: "Ascendant Prime", frame: "halo", label: "Ascendant Prime title + Halo frame" },
    { tier: 176, type: "color", v: "#facc15", label: "Pure gold avatar" },
    { tier: 177, type: "frame", v: "prism2", label: "Spectrum frame" },
    { tier: 178, type: "title", v: "Legendborn" },
    { tier: 179, type: "color", v: "#f0abfc", label: "Stardust avatar" },
    { tier: 180, type: "title", v: "Immortal Legend", frame: "legend180", label: "Immortal Legend title + frame" }
  ];
  var db = null, me = null, myName = "";
  var profCache = {}, profWaiters = {};
  var blocked = {}, blockSubs = [], blockUnsub = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function hashColor(key) {
    var h = 0, s = String(key || "");
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return COLORS[Math.abs(h) % COLORS.length];
  }
  function colorOf(uid) {
    var p = profCache[uid];
    return (p && p.color) || hashColor(uid);
  }
  function pairId(a, b) { return a < b ? a + "_" + b : b + "_" + a; }

  // Status from the hub's online list: "game" | "online" | "away" | "offline".
  var STATUS_LABEL = { game: "In a game", online: "Online", away: "Away", offline: "Offline" };
  var STATUS_COLOR = { game: "#7c3aed", online: "#16a34a", away: "#eab308", offline: "#c7c7c7" };
  function statusFor(onlineRow) {
    if (!onlineRow) return { st: "offline", text: "Offline" };
    var st = onlineRow.st || "online";
    var pages = (onlineRow.pages || []).filter(function (p) { return p !== "Hub" && p !== "Messages" && p !== "Friends"; });
    var text = STATUS_LABEL[st];
    if (st === "game" && pages.length) text = "In " + pages.join(", ");
    return { st: st, text: text };
  }

  // Avatar bubble. size in px. dot = status key to show a dot.
  function avatarHtml(uid, name, size, dot) {
    size = size || 40;
    var p = profCache[uid] || {};
    var initial = esc(String(name || p.name || "?").charAt(0).toUpperCase() || "?");
    var frame = p.frame ? ' data-frame="' + esc(p.frame) + '"' : "";
    var html = '<span class="gg-av" data-av-uid="' + esc(uid || "") + '"' + frame + ' style="width:' + size + "px;height:" + size + "px;font-size:" + Math.round(size * 0.4) +
      "px;background:" + esc(colorOf(uid)) + '">' + initial;
    if (dot) html += '<i class="gg-st" style="background:' + (STATUS_COLOR[dot] || STATUS_COLOR.offline) + '"></i>';
    return html + "</span>";
  }
  function ensureStyle() {
    if (document.getElementById("gg-social-style")) return;
    var css = document.createElement("style");
    css.id = "gg-social-style";
    css.textContent =
      ".gg-av{position:relative;flex:none;border-radius:50%;color:#fff;display:inline-grid;place-items:center;font-weight:650;line-height:1;box-shadow:0 0 0 2px #12051f,0 0 0 4px rgba(255,107,129,.9);}" +
      ".gg-av .gg-st{position:absolute;right:-1px;bottom:-1px;width:30%;height:30%;min-width:9px;min-height:9px;border-radius:50%;border:2px solid #12051f;box-sizing:border-box;}" +
      ".gg-av[data-frame=gold]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #d4a017;}" +
      ".gg-av[data-frame=silver]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #9ca3af;}" +
      ".gg-av[data-frame=neon]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #22d3ee;}" +
      ".gg-av[data-frame=fire]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #f97316,0 0 10px 3px rgba(249,115,22,.55);}" +
      ".gg-av[data-frame=rainbow]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #e11d48,0 0 0 6px #f59e0b,0 0 0 8px #2563eb;}" +
      ".gg-av[data-frame=legend]{box-shadow:0 0 0 2px #111,0 0 0 4px #d4a017,0 0 14px 4px rgba(212,160,23,.6);}" +
      ".gg-av[data-frame=ice]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #a5f3fc,0 0 10px 3px rgba(165,243,252,.6);}" +
      ".gg-av[data-frame=sunset]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #fb7185,0 0 0 6px #fb923c;}" +
      ".gg-av[data-frame=toxic]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #a3e635,0 0 10px 3px rgba(163,230,53,.6);}" +
      ".gg-av[data-frame=royal]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #7c3aed,0 0 0 6px #d4a017;}" +
      ".gg-av[data-frame=ocean]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #0284c7,0 0 10px 3px rgba(2,132,199,.6);}" +
      ".gg-av[data-frame=plasma]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #e879f9,0 0 12px 4px rgba(232,121,249,.7);}" +
      ".gg-av[data-frame=shadow]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #0f0f14,0 0 0 6px #6b7280;}" +
      ".gg-av[data-frame=candy]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #f9a8d4,0 0 0 6px #67e8f9;}" +
      ".gg-av[data-frame=solar]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #facc15,0 0 14px 4px rgba(250,204,21,.7);}" +
      ".gg-av[data-frame=aurora]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #34d399,0 0 0 6px #818cf8,0 0 0 8px #f472b6;}" +
      ".gg-av[data-frame=diamond]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #e0f2fe,0 0 0 6px #7dd3fc,0 0 12px 4px rgba(224,242,254,.7);}" +
      ".gg-av[data-frame=galaxy]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #312e81,0 0 0 6px #c026d3,0 0 12px 4px rgba(192,38,211,.6);}" +
      ".gg-av[data-frame=champion]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #d4a017,0 0 0 6px #fef3c7,0 0 14px 4px rgba(212,160,23,.7);}" +
      ".gg-av[data-frame=storm]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #64748b,0 0 0 6px #38bdf8,0 0 12px 4px rgba(56,189,248,.6);}" +
      ".gg-av[data-frame=lava]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #dc2626,0 0 0 6px #f97316,0 0 14px 4px rgba(239,68,68,.7);}" +
      ".gg-av[data-frame=comet]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #e0f2fe,0 0 12px 5px rgba(125,211,252,.8);}" +
      ".gg-av[data-frame=pearl]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #fdf4ff,0 0 0 6px #f5d0fe,0 0 12px 4px rgba(253,244,255,.8);}" +
      ".gg-av[data-frame=ember]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #7f1d1d,0 0 0 6px #fb923c,0 0 12px 4px rgba(251,146,60,.6);}" +
      ".gg-av[data-frame=frost]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #bfdbfe,0 0 0 6px #fff,0 0 12px 4px rgba(191,219,254,.8);}" +
      ".gg-av[data-frame=nova]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #f0abfc,0 0 0 6px #fde047,0 0 14px 5px rgba(240,171,252,.7);}" +
      ".gg-av[data-frame=prism]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #f472b6,0 0 0 6px #facc15,0 0 0 8px #22d3ee;}" +
      ".gg-av[data-frame=eclipse]{box-shadow:0 0 0 2px #f59e0b,0 0 0 4px #050505,0 0 0 6px #f59e0b,0 0 14px 4px rgba(245,158,11,.7);}" +
      ".gg-av[data-frame=cobalt]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #1d4ed8,0 0 0 6px #93c5fd,0 0 12px 4px rgba(29,78,216,.6);}" +
      ".gg-av[data-frame=ruby]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #be123c,0 0 0 6px #fda4af,0 0 12px 4px rgba(190,18,60,.65);}" +
      ".gg-av[data-frame=emerald]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #047857,0 0 0 6px #6ee7b7,0 0 14px 4px rgba(16,185,129,.7);}" +
      ".gg-av[data-frame=onyx]{box-shadow:0 0 0 2px #9ca3af,0 0 0 5px #050505,0 0 0 7px #374151;}" +
      ".gg-av[data-frame=blaze]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #facc15,0 0 0 6px #ef4444,0 0 14px 5px rgba(239,68,68,.7);}" +
      ".gg-av[data-frame=mist]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #e2e8f0,0 0 14px 6px rgba(203,213,225,.7);}" +
      ".gg-av[data-frame=crown]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #fbbf24,0 0 0 6px #7c3aed,0 0 0 8px #fbbf24,0 0 16px 5px rgba(251,191,36,.7);}" +
      ".gg-av[data-frame=nebula]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #4c1d95,0 0 0 6px #ec4899,0 0 14px 5px rgba(236,72,153,.65);}" +
      ".gg-av[data-frame=cosmic]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #0f172a,0 0 0 6px #6366f1,0 0 0 8px #22d3ee,0 0 16px 5px rgba(99,102,241,.7);}" +
      ".gg-av[data-frame=phantom]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #a78bfa,0 0 16px 6px rgba(167,139,250,.75);}" +
      ".gg-av[data-frame=infinity]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #06b6d4,0 0 0 6px #a855f7,0 0 0 8px #06b6d4,0 0 16px 5px rgba(6,182,212,.7);}" +
      ".gg-av[data-frame=eternal]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #fef9c3,0 0 0 6px #eab308,0 0 0 8px #fef9c3,0 0 16px 5px rgba(234,179,8,.7);}" +
      ".gg-av[data-frame=ascended]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #fff,0 0 0 6px #facc15,0 0 18px 6px rgba(255,255,255,.8);}" +
      ".gg-av[data-frame=radiant]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #fde68a,0 0 0 6px #fb7185,0 0 18px 6px rgba(253,230,138,.8);}" +
      ".gg-av[data-frame=prestige]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #facc15,0 0 0 6px #fff,0 0 0 8px #7c3aed,0 0 20px 7px rgba(250,204,21,.85);}" +
      ".gg-av[data-frame=goat]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #ff3fb4,0 0 0 6px #27e6ff,0 0 16px 5px rgba(255,63,180,.75);}" +
      ".gg-av[data-frame=neon]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #22d3ee,0 0 10px 3px rgba(34,211,238,.6);}" +
      ".gg-av[data-frame=meteor]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #fb923c,0 0 0 6px #fde68a,0 0 12px 4px rgba(251,146,60,.7);}" +
      ".gg-av[data-frame=copper]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #b45309,0 0 0 6px #fdba74;}" +
      ".gg-av[data-frame=jade]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #10b981,0 0 10px 3px rgba(16,185,129,.6);}" +
      ".gg-av[data-frame=crimson]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #991b1b,0 0 0 6px #f87171,0 0 14px 4px rgba(248,113,113,.7);}" +
      ".gg-av[data-frame=sapphire]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #1e40af,0 0 0 6px #60a5fa,0 0 12px 4px rgba(96,165,250,.6);}" +
      ".gg-av[data-frame=velvet]{box-shadow:0 0 0 2px #f5d0fe,0 0 0 5px #581c87,0 0 12px 4px rgba(168,85,247,.6);}" +
      ".gg-av[data-frame=onyxgold]{box-shadow:0 0 0 2px #d4a017,0 0 0 5px #050505,0 0 0 7px #d4a017;}" +
      ".gg-av[data-frame=solarflare]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #f97316,0 0 0 6px #fde047,0 0 16px 6px rgba(253,224,71,.75);}" +
      ".gg-av[data-frame=aurora2]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #22c55e,0 0 0 6px #22d3ee,0 0 0 8px #a855f7,0 0 14px 5px rgba(34,211,238,.6);}" +
      ".gg-av[data-frame=obsidian]{box-shadow:0 0 0 2px #6b7280,0 0 0 5px #030712,0 0 0 7px #4b5563,0 0 12px 4px rgba(107,114,128,.6);}" +
      ".gg-av[data-frame=rosegold]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #fda4af,0 0 0 6px #fbcfe8,0 0 12px 4px rgba(253,164,175,.7);}" +
      ".gg-av[data-frame=mythic]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #7c3aed,0 0 0 6px #f0abfc,0 0 0 8px #7c3aed,0 0 16px 5px rgba(240,171,252,.7);}" +
      ".gg-av[data-frame=glacier]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #e0f2fe,0 0 0 6px #38bdf8,0 0 14px 5px rgba(186,230,253,.8);}" +
      ".gg-av[data-frame=eclipse2]{box-shadow:0 0 0 2px #f97316,0 0 0 5px #000,0 0 0 7px #f97316,0 0 18px 6px rgba(249,115,22,.75);}" +
      ".gg-av[data-frame=ember2]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #ef4444,0 0 0 6px #fbbf24,0 0 0 8px #ef4444,0 0 14px 5px rgba(239,68,68,.7);}" +
      ".gg-av[data-frame=grandmaster]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #facc15,0 0 0 6px #111827,0 0 0 8px #facc15,0 0 16px 5px rgba(250,204,21,.75);}" +
      ".gg-av[data-frame=plasma2]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #67e8f9,0 0 0 6px #2563eb,0 0 14px 5px rgba(103,232,249,.75);}" +
      ".gg-av[data-frame=starlight]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #fff,0 0 0 6px #c7d2fe,0 0 18px 6px rgba(199,210,254,.85);}" +
      ".gg-av[data-frame=diamond2]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #bfdbfe,0 0 0 6px #3b82f6,0 0 14px 5px rgba(147,197,253,.8);}" +
      ".gg-av[data-frame=immortal]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #fef3c7,0 0 0 6px #f59e0b,0 0 0 8px #fff,0 0 18px 6px rgba(245,158,11,.75);}" +
      ".gg-av[data-frame=galaxy2]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #1e1b4b,0 0 0 6px #7c3aed,0 0 0 8px #ec4899,0 0 16px 5px rgba(124,58,237,.7);}" +
      ".gg-av[data-frame=halo]{box-shadow:0 0 0 3px #12051f,0 0 0 5px #fef9c3,0 0 20px 8px rgba(254,249,195,.85);}" +
      ".gg-av[data-frame=prism2]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #ef4444,0 0 0 6px #22c55e,0 0 0 8px #3b82f6,0 0 14px 5px rgba(59,130,246,.6);}" +
      ".gg-av[data-frame=legend180]{box-shadow:0 0 0 2px #12051f,0 0 0 4px #facc15,0 0 0 6px #fff,0 0 0 8px #db2777,0 0 0 10px #7c3aed,0 0 22px 8px rgba(250,204,21,.85);}";
    document.head.appendChild(css);
  }

  function loadProfiles(uids) {
    if (!db) return Promise.resolve();
    var want = (uids || []).filter(function (u) { return u && !(u in profCache); });
    if (!want.length) return Promise.resolve();
    return Promise.all(want.map(function (u) {
      if (profWaiters[u]) return profWaiters[u];
      profWaiters[u] = db.collection("profiles").doc(u).get().then(function (s) {
        profCache[u] = s.exists ? s.data() : null;
      }).catch(function () { profCache[u] = null; });
      return profWaiters[u];
    }));
  }
  function getProfile(uid) {
    return loadProfiles([uid]).then(function () { return profCache[uid]; });
  }
  var profUnsubs = {};
  var profWatchCbs = [];
  function watchProfiles(uids, cb) {
    if (cb && profWatchCbs.indexOf(cb) < 0) profWatchCbs.push(cb);
    if (!db) return;
    (uids || []).forEach(function (u) {
      if (!u || profUnsubs[u]) return;
      profUnsubs[u] = db.collection("profiles").doc(u).onSnapshot(function (s) {
        profCache[u] = s.exists ? s.data() : null;
        profWatchCbs.forEach(function (fn) { try { fn(u); } catch (e) {} });
      }, function () {});
    });
  }

  function saveProfile(patch) {
    var cur = profCache[me] || {};
    var data = {
      name: myName,
      color: patch.color || cur.color || hashColor(me),
      bio: patch.bio != null ? String(patch.bio).slice(0, 80) : (cur.bio || ""),
      updatedAt: Date.now()
    };
    data.title = String(patch.title != null ? patch.title : (cur.title || "")).slice(0, 24);
    data.frame = String(patch.frame != null ? patch.frame : (cur.frame || "")).slice(0, 16);
    return db.collection("profiles").doc(me).set(data).then(function () {
      profCache[me] = data;
      return data;
    });
  }

  // ---- Blocks ----
  function watchBlocks() {
    if (blockUnsub || !db || !me) return;
    blockUnsub = db.collection("blocks").doc(me).collection("list").onSnapshot(function (snap) {
      blocked = {};
      snap.forEach(function (d) { blocked[d.id] = (d.data() || {}).name || "Player"; });
      blockSubs.forEach(function (cb) { try { cb(blocked); } catch (e) {} });
    }, function () {});
  }
  function onBlocks(cb) {
    blockSubs.push(cb);
    watchBlocks();
    try { cb(blocked); } catch (e) {}
    return function () { blockSubs = blockSubs.filter(function (f) { return f !== cb; }); };
  }
  function block(uid, name) {
    var b = db.batch();
    b.set(db.collection("blocks").doc(me).collection("list").doc(uid), { name: String(name || "Player").slice(0, 24), at: Date.now() });
    return b.commit().then(function () {
      blocked[uid] = name || "Player";
      // Also drop any friendship and pending requests both ways.
      var fid = pairId(me, uid);
      return Promise.all([
        db.collection("friendships").doc(fid).delete().catch(function () {}),
        db.collection("friendReqs").doc(me + "_" + uid).delete().catch(function () {}),
        db.collection("friendReqs").doc(uid + "_" + me).delete().catch(function () {})
      ]);
    });
  }
  function unblock(uid) {
    return db.collection("blocks").doc(me).collection("list").doc(uid).delete().then(function () { delete blocked[uid]; });
  }

  // ---- Friends ----
  function sendRequest(uid, name) {
    var id = me + "_" + uid;
    return db.collection("friendReqs").doc(uid + "_" + me).get().then(function (s) {
      if (s.exists) return accept(uid, name);   // they already asked me: just accept
      return db.collection("friendReqs").doc(id).get().then(function (mine) {
        if (mine.exists) return "sent";
        return db.collection("friendReqs").doc(id).set({
          from: me, to: uid, fromName: myName, toName: String(name || "Player").slice(0, 24), at: Date.now()
        }).then(function () { return "sent"; });
      });
    });
  }
  function accept(uid, name) {
    var fid = pairId(me, uid);
    var names = {}; names[me] = myName; names[uid] = String(name || "Player").slice(0, 24);
    var b = db.batch();
    b.set(db.collection("friendships").doc(fid), { members: fid.split("_"), names: names, since: Date.now() });
    b.delete(db.collection("friendReqs").doc(uid + "_" + me));
    return b.commit().then(function () {
      db.collection("friendReqs").doc(me + "_" + uid).delete().catch(function () {});
      return "friends";
    });
  }
  function decline(uid) { return db.collection("friendReqs").doc(uid + "_" + me).delete(); }
  function cancel(uid) { return db.collection("friendReqs").doc(me + "_" + uid).delete(); }
  function unfriend(uid) { return db.collection("friendships").doc(pairId(me, uid)).delete(); }

  // cb({friends:[{uid,name,since}], incoming:[{uid,name,at}], outgoing:[...]})
  function watchFriends(cb) {
    var state = { friends: [], incoming: [], outgoing: [] };
    var emit = function () { cb(state); };
    var u1 = db.collection("friendships").where("members", "array-contains", me).onSnapshot(function (snap) {
      state.friends = snap.docs.map(function (d) {
        var f = d.data(), o = f.members[0] === me ? f.members[1] : f.members[0];
        return { uid: o, name: (f.names && f.names[o]) || "Player", since: f.since || 0 };
      }).sort(function (a, b) { return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1; });
      loadProfiles(state.friends.map(function (f) { return f.uid; })).then(emit);
      emit();
    }, function () { emit(); });
    var u2 = db.collection("friendReqs").where("to", "==", me).onSnapshot(function (snap) {
      state.incoming = snap.docs.map(function (d) { var r = d.data(); return { uid: r.from, name: r.fromName || "Player", at: r.at || 0 }; });
      emit();
    }, function () { emit(); });
    var u3 = db.collection("friendReqs").where("from", "==", me).onSnapshot(function (snap) {
      state.outgoing = snap.docs.map(function (d) { var r = d.data(); return { uid: r.to, name: r.toName || "Player", at: r.at || 0 }; });
      emit();
    }, function () { emit(); });
    return function () { [u1, u2, u3].forEach(function (u) { try { u(); } catch (e) {} }); };
  }

  // Players by name prefix (from usernames). cb rows [{uid,name}]
  function searchPlayers(term, max) {
    var t = String(term || "").trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
    var ref = db.collection("usernames");
    var FP = firebase.firestore.FieldPath.documentId();
    var q = t ? ref.orderBy(FP).startAt(t).endAt(t + "\uf8ff").limit(max || 30) : ref.orderBy(FP).limit(max || 50);
    return q.get().then(function (snap) {
      return snap.docs.map(function (d) { return { name: d.id, uid: (d.data() || {}).uid }; })
        .filter(function (p) { return p.uid && p.uid !== me; });
    });
  }

  var readyP = null;
  function init() {
    if (readyP) return readyP;
    readyP = GrokAuth.whenReady().then(function () {
      if (!GrokAuth.usesOnlineAccounts || !GrokAuth.usesOnlineAccounts() || !GrokAuth.currentUid()) return false;
      db = GrokAuth.firestore() || firebase.firestore();
      me = GrokAuth.currentUid();
      myName = GrokAuth.currentUser() || "Player";
      ensureStyle();
      return db.collection("users").doc(me).get().then(function (s) {
        var d = s.exists ? s.data() : null;
        if (d && d.username) myName = d.username;
      }).catch(function () {}).then(function () {
        return loadProfiles([me]);
      }).then(function () {
        // Make sure everyone has a profile card (name + default color).
        var p = profCache[me];
        if (!p || p.name !== myName) return saveProfile({}).catch(function () {});
      }).then(function () { watchBlocks(); return true; });
    });
    return readyP;
  }

  try { ensureStyle(); } catch (e) {}

  global.GGSocial = {
    COLORS: COLORS,
    REWARDS: REWARDS,
    TIER_XP: TIER_XP,
    MAX_TIER: 180,
    unlocked: function (top) { return REWARDS.filter(function (r) { return r.tier * TIER_XP <= (top || 0); }); },
    report: function (uid, name, reason, details, context) {
      var day = GrokAuth.etDay();
      return db.collection("reports").doc(me + "_" + uid + "_" + day).set({
        from: me, fromName: myName, target: uid, targetName: String(name || "Player").slice(0, 24),
        reason: reason, details: String(details || "").slice(0, 300), context: String(context || "").slice(0, 80),
        at: Date.now(), day: day, status: "open"
      });
    },
    init: init,
    me: function () { return me; },
    myName: function () { return myName; },
    db: function () { return db; },
    esc: esc,
    pairId: pairId,
    avatarHtml: avatarHtml,
    colorOf: colorOf,
    statusFor: statusFor,
    STATUS_COLOR: STATUS_COLOR,
    loadProfiles: loadProfiles,
    watchProfiles: watchProfiles,
    getProfile: getProfile,
    cachedProfile: function (uid) { return profCache[uid]; },
    knows: function (uid) { return uid in profCache; },
    saveProfile: saveProfile,
    onBlocks: onBlocks,
    isBlocked: function (uid) { return !!blocked[uid]; },
    block: block,
    unblock: unblock,
    sendRequest: sendRequest,
    accept: accept,
    decline: decline,
    cancel: cancel,
    unfriend: unfriend,
    watchFriends: watchFriends,
    searchPlayers: searchPlayers
  };
})(window);
