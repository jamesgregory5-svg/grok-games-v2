/* Grok Games XP Shop (v2.4.29). Catalog, ownership in RTDB shop/<uid>, spending from Season XP pass/<uid>.xp.
   Exposes window.GrokShop: ready(), get() -> {owned, eq}, equip(slot,id), buy(id), on(cb), ITEMS, styleFor(uid). */
(function () {
  if (window.GrokShop) return;
  var ITEMS = [
    // Account: name colors
    { id: "nc-gold", cat: "account", slot: "name", name: "Gold Name", price: 500, c: "#f5c542" },
    { id: "nc-cyan", cat: "account", slot: "name", name: "Neon Cyan Name", price: 500, c: "#22e6ff" },
    { id: "nc-crimson", cat: "account", slot: "name", name: "Crimson Name", price: 750, c: "#ef3b4c" },
    { id: "nc-emerald", cat: "account", slot: "name", name: "Emerald Name", price: 750, c: "#2fd67b" },
    { id: "nc-purple", cat: "account", slot: "name", name: "Royal Purple Name", price: 1000, c: "#a855f7" },
    { id: "nc-rainbow", cat: "account", slot: "name", name: "Rainbow Name", price: 2500, c: "rainbow" },
    // Account: titles
    { id: "tt-pro", cat: "account", slot: "title", name: "Pro", price: 500, label: "Pro" },
    { id: "tt-highroller", cat: "account", slot: "title", name: "High Roller", price: 1000, label: "High Roller" },
    { id: "tt-koth", cat: "account", slot: "title", name: "King of the Hill", price: 1000, label: "King of the Hill" },
    { id: "tt-citylegend", cat: "account", slot: "title", name: "City Legend", price: 1500, label: "City Legend" },
    { id: "tt-vip", cat: "account", slot: "title", name: "VIP", price: 2000, label: "VIP" },
    { id: "tt-og", cat: "account", slot: "title", name: "OG", price: 3000, label: "OG" },
    // Account: site-wide theme colors
    {"id":"ac-default","cat":"account","slot":"accent","name":"Light Blue","price":800,"c":"#4fc3f7","desc":"Changes backgrounds, panels, buttons, and highlights across the hub and every game."},
    {"id":"ac-cyan","cat":"account","slot":"accent","name":"Cyber Cyan","price":800,"c":"#00e5ff","desc":"Changes backgrounds, panels, buttons, and highlights across the hub and every game."},
    {"id":"ac-crimson","cat":"account","slot":"accent","name":"Coral","price":800,"c":"#ff8066","desc":"Changes backgrounds, panels, buttons, and highlights across the hub and every game."},
    {"id":"ac-emerald","cat":"account","slot":"accent","name":"Emerald","price":800,"c":"#2fe08a","desc":"Changes backgrounds, panels, buttons, and highlights across the hub and every game."},
    {"id":"ac-gold","cat":"account","slot":"accent","name":"Royal Gold","price":1200,"c":"#f5c542","desc":"Changes backgrounds, panels, buttons, and highlights across the hub and every game."},
    {"id":"ac-violet","cat":"account","slot":"accent","name":"Synthwave Violet","price":1200,"c":"#b26bff","desc":"Changes backgrounds, panels, buttons, and highlights across the hub and every game."},
    // Casino
    { id: "cf-emerald", cat: "casino", slot: "felt", name: "Classic Emerald Felt", price: 0, c: "#0f6b4a", free: true },
    { id: "cf-navy", cat: "casino", slot: "felt", name: "Midnight Navy Felt", price: 600, c: "#142a55" },
    { id: "cf-crimson", cat: "casino", slot: "felt", name: "Royal Crimson Felt", price: 900, c: "#6e1424" },
    { id: "cf-gold", cat: "casino", slot: "felt", name: "VIP Gold Felt", price: 1500, c: "#7a5a16" },
    { id: "cb-carbon", cat: "casino", slot: "back", name: "Carbon Blue Card Back", price: 0, c: "#123a5c", free: true },
    { id: "cb-gold", cat: "casino", slot: "back", name: "Gold Foil Card Back", price: 800, c: "#c9a13b" },
    { id: "cb-synth", cat: "casino", slot: "back", name: "Neon Synth Card Back", price: 1000, c: "#b026ff" },
    // Tank.io
    { id: "ts-cyan", cat: "tankio", slot: "tankskin", name: "Neon Cyan Tank", price: 600, c: "#22e6ff" },
    { id: "ts-red", cat: "tankio", slot: "tankskin", name: "Obsidian Red Tank", price: 1000, c: "#8b1020" },
    { id: "ts-gold", cat: "tankio", slot: "tankskin", name: "Gold Chrome Tank", price: 1200, c: "#e8c04a" },
    { id: "tb-plasma", cat: "tankio", slot: "tanktrail", name: "Plasma Blue Bullets", price: 800, c: "#3aa0ff" },
    { id: "tb-gold", cat: "tankio", slot: "tanktrail", name: "Gold Spark Bullets", price: 1200, c: "#ffd24a" },
    // Hill.io
    { id: "ha-gold", cat: "hillio", slot: "hillaura", name: "Gold Aura Ring", price: 800, c: "#f5c542" },
    { id: "ha-crimson", cat: "hillio", slot: "hillaura", name: "Crimson Aura Ring", price: 800, c: "#ef3b4c" },
    { id: "ha-purple", cat: "hillio", slot: "hillaura", name: "Neon Purple Aura Ring", price: 1000, c: "#b026ff" },
    { id: "hk-gold", cat: "hillio", slot: "hillko", name: "Gold Confetti KO Burst", price: 1000, c: "#f5c542" },
    { id: "hk-plasma", cat: "hillio", slot: "hillko", name: "Neon Plasma KO Burst", price: 1200, c: "#22e6ff" },
    // City Sim
    // Hill.io fighters (v2.4.30)
    { id: "hf-neko", cat: "hillio", slot: "hillfighter", name: "Neko Fighter", price: 400, c: "#2b2b33", unlock: true },
    { id: "hf-scrap", cat: "hillio", slot: "hillfighter", name: "Scrapper Fighter", price: 600, c: "#7a7f87", unlock: true },
    { id: "hf-pirate", cat: "hillio", slot: "hillfighter", name: "Redbeard Fighter", price: 800, c: "#8e0b0b", unlock: true },
    { id: "hf-cave", cat: "hillio", slot: "hillfighter", name: "Grug Fighter", price: 1000, c: "#8a5a2b", unlock: true },
    { id: "hf-knight", cat: "hillio", slot: "hillfighter", name: "Sir Clank Fighter", price: 1500, c: "#9aa3ac", unlock: true },
    { id: "hf-viking", cat: "hillio", slot: "hillfighter", name: "Bjorn Fighter", price: 1200, c: "#8d949e", unlock: true },
    { id: "hf-blight", cat: "hillio", slot: "hillfighter", name: "Dr. Blight Fighter", price: 1600, c: "#2d3a2a", unlock: true },
    { id: "hf-butcher", cat: "hillio", slot: "hillfighter", name: "Cleaver Fighter", price: 2000, c: "#d9c9b0", unlock: true },
    // City Sim weapons (v2.4.30)
    { id: "cw-dock45", cat: "citysim", slot: "cityweapon", name: "Heavy Pistol", price: 300, c: "#334155", unlock: true },
    { id: "cw-quaywheel", cat: "citysim", slot: "cityweapon", name: "Revolver", price: 400, c: "#475569", unlock: true },
    { id: "cw-cinder", cat: "citysim", slot: "cityweapon", name: "Machine Pistol", price: 500, c: "#3f4a5a", unlock: true },
    { id: "cw-pier", cat: "citysim", slot: "cityweapon", name: "Machine Gun", price: 600, c: "#374151", unlock: true },
    { id: "cw-jetty", cat: "citysim", slot: "cityweapon", name: "SMG", price: 700, c: "#1f2937", unlock: true },
    { id: "cw-hatch", cat: "citysim", slot: "cityweapon", name: "Sawed-Off Shotgun", price: 700, c: "#5b3a29", unlock: true },
    { id: "cw-slipway", cat: "citysim", slot: "cityweapon", name: "Shotgun", price: 800, c: "#4b3621", unlock: true },
    { id: "cw-channel", cat: "citysim", slot: "cityweapon", name: "Auto Shotgun", price: 1000, c: "#3b2f2f", unlock: true },
    { id: "cw-ridge", cat: "citysim", slot: "cityweapon", name: "Carbine", price: 1100, c: "#2d3b2d", unlock: true },
    { id: "cw-beacon", cat: "citysim", slot: "cityweapon", name: "Assault Rifle", price: 1200, c: "#26332a", unlock: true },
    { id: "cw-dune", cat: "citysim", slot: "cityweapon", name: "Marksman Rifle", price: 1300, c: "#3a3a2a", unlock: true },
    { id: "cw-kiln", cat: "citysim", slot: "cityweapon", name: "Flamethrower", price: 1400, c: "#7c2d12", unlock: true },
    { id: "cw-glass", cat: "citysim", slot: "cityweapon", name: "Sniper Rifle", price: 1500, c: "#1e293b", unlock: true },
    { id: "cw-mill", cat: "citysim", slot: "cityweapon", name: "Heavy Machine Gun", price: 1700, c: "#292524", unlock: true },
    { id: "cw-loft", cat: "citysim", slot: "cityweapon", name: "Grenade Launcher", price: 1800, c: "#365314", unlock: true },
    { id: "cw-lance", cat: "citysim", slot: "cityweapon", name: "Laser Rifle", price: 2000, c: "#0e7490", unlock: true },
    { id: "cw-tommy", cat: "citysim", slot: "cityweapon", name: "Tommy Gun", price: 900, c: "#3b2f2f", unlock: true },
    { id: "cw-sledge", cat: "citysim", slot: "cityweapon", name: "Sledgehammer", price: 1000, c: "#57534e", unlock: true },
    { id: "cw-akimbo", cat: "citysim", slot: "cityweapon", name: "Akimbo Pistols", price: 1100, c: "#1f2937", unlock: true },
    { id: "cw-burstrifle", cat: "citysim", slot: "cityweapon", name: "Burst Rifle", price: 1600, c: "#2d3b2d", unlock: true },
    { id: "cw-chainsaw", cat: "citysim", slot: "cityweapon", name: "Chainsaw", price: 2200, c: "#7c2d12", unlock: true },
    { id: "cw-plasma", cat: "citysim", slot: "cityweapon", name: "Plasma Blaster", price: 2600, c: "#6d28d9", unlock: true },
    { id: "cw-lever", cat: "citysim", slot: "cityweapon", name: "Lever-Action Rifle", price: 1250, c: "#6b4423", unlock: true },
    { id: "cw-axe", cat: "citysim", slot: "cityweapon", name: "Fire Axe", price: 850, c: "#b91c1c", unlock: true },
    { id: "cw-flare", cat: "citysim", slot: "cityweapon", name: "Flare Gun", price: 950, c: "#ea580c", unlock: true },
    { id: "cw-cryo", cat: "citysim", slot: "cityweapon", name: "Cryo Blaster", price: 2400, c: "#38bdf8", unlock: true },
    { id: "cw-rocket", cat: "citysim", slot: "cityweapon", name: "Rocket Launcher", price: 2800, c: "#b45309", unlock: true },
    { id: "cp-neon", cat: "citysim", slot: "carpaint", name: "Midnight Neon Paint", price: 1000, c: "#1a2cff" },
    { id: "cp-crimson", cat: "citysim", slot: "carpaint", name: "Matte Crimson Paint", price: 1000, c: "#8e1220" },
    { id: "cp-gold", cat: "citysim", slot: "carpaint", name: "Chrome Gold Paint", price: 1500, c: "#d9a521" },
    // Tour Sim
    { id: "tr-cyan", cat: "toursim", slot: "tourtrail", name: "Electric Cyan Trail", price: 600, c: "#22e6ff" },
    { id: "tr-green", cat: "toursim", slot: "tourtrail", name: "Neon Green Trail", price: 800, c: "#39ff14" },
    { id: "tr-magenta", cat: "toursim", slot: "tourtrail", name: "Magenta Trail", price: 800, c: "#ff2bd6" },
    { id: "tr-gold", cat: "toursim", slot: "tourtrail", name: "Royal Gold Trail", price: 1000, c: "#f5c542" },
    // Additional cosmetics preview
    {"cat":"account","slot":"frame","id":"fr-crown","name":"Royal Crown Frame","price":650,"icon":"👑","desc":"Puts a crown frame around your avatar.","c":"#6d4aa8","extra":true},
    {"cat":"account","slot":"frame","id":"fr-flower","name":"Flower Garden Frame","price":550,"icon":"🌸","desc":"Surrounds your avatar with a flower-shaped frame.","c":"#6d4aa8","extra":true},
    {"cat":"account","slot":"frame","id":"fr-pixel","name":"Pixel Arcade Frame","price":450,"icon":"👾","desc":"Gives your avatar a square, pixel-style frame.","c":"#6d4aa8","extra":true},
    {"cat":"account","slot":"avatar","id":"av-fox","name":"Fox Avatar","price":400,"icon":"🦊","desc":"Replaces your avatar initial with a fox.","c":"#6d4aa8","extra":true},
    {"cat":"account","slot":"avatar","id":"av-robot","name":"Robot Avatar","price":400,"icon":"🤖","desc":"Replaces your avatar initial with a robot.","c":"#6d4aa8","extra":true},
    {"cat":"account","slot":"avatar","id":"av-panda","name":"Panda Avatar","price":400,"icon":"🐼","desc":"Replaces your avatar initial with a panda.","c":"#6d4aa8","extra":true},
    {"cat":"account","slot":"avatar","id":"av-alien","name":"Alien Avatar","price":500,"icon":"👽","desc":"Replaces your avatar initial with an alien.","c":"#6d4aa8","extra":true},
    {"cat":"account","slot":"avcolor","id":"avc-ocean","name":"Ocean Avatar Background","price":250,"icon":"🌊","desc":"Changes the background of your avatar to an ocean gradient.","c":"linear-gradient(135deg,#0369a1,#0d9488)","extra":true},
    {"cat":"account","slot":"avcolor","id":"avc-sunset","name":"Sunset Avatar Background","price":250,"icon":"🌅","desc":"Changes the background of your avatar to a sunset gradient.","c":"linear-gradient(135deg,#c2410c,#be185d)","extra":true},
    {"cat":"account","slot":"hubbg","id":"hb-stars","name":"Starry Night","price":700,"icon":"🌌","desc":"Optional scenery for the hub, shop, settings, messages, and game menus. Combines with your theme color.","c":"radial-gradient(1.5px 1.5px at 12% 18%,#fff 98%,transparent),radial-gradient(1px 1px at 32% 65%,#fff 98%,transparent),radial-gradient(2px 2px at 72% 28%,#dbeafe 98%,transparent),radial-gradient(1px 1px at 88% 78%,#fff 98%,transparent),radial-gradient(1.5px 1.5px at 52% 42%,#fff 98%,transparent),linear-gradient(160deg,#080d24,#172554 55%,#090714)","extra":true},
    {"cat":"account","slot":"hubbg","id":"hb-ocean","name":"Underwater","price":700,"icon":"🐠","desc":"Optional scenery for the hub, shop, settings, messages, and game menus. Combines with your theme color.","c":"radial-gradient(circle at 15% 20%,rgba(125,211,252,.16) 0 3%,transparent 3.2%),radial-gradient(circle at 80% 35%,rgba(125,211,252,.13) 0 5%,transparent 5.2%),radial-gradient(circle at 65% 80%,rgba(125,211,252,.12) 0 2%,transparent 2.2%),linear-gradient(180deg,#075985 0%,#0c4a6e 35%,#082f49 70%,#041c2c 100%)","extra":true},
    {"cat":"account","slot":"hubbg","id":"hb-sunset","name":"Retro Sunset","price":800,"icon":"🌇","desc":"Optional scenery for the hub, shop, settings, messages, and game menus. Combines with your theme color.","c":"linear-gradient(rgba(251,146,60,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(251,146,60,.12) 1px,transparent 1px),radial-gradient(circle at 50% 0%,#9a3412 0%,transparent 45%),linear-gradient(180deg,#431407,#3b0764 55%,#1e1035)","extra":true},
    {"cat":"account","slot":"hubcards","id":"hc-pixel","name":"Pixel Game Cards","price":500,"icon":"🕹️","desc":"Turns hub game cards into chunky, square arcade cards.","c":"#6d4aa8","extra":true,"rules":"body.cd .cd-row .cd-grid .tile,body.cd .cd-row .cd-grid .mini,body.cd.hs #hs-home #hs-grok,body.cd.hs #hs-home #hs-casino{border-radius:0!important;border:3px solid #e2e8f0!important;background:#172554!important;box-shadow:4px 4px 0 #000!important;}body.cd .cd-row .cd-grid .tile .art,body.cd .cd-row .cd-grid .mini .ic,body.cd.hs #hs-home .hs-pic{border-radius:0!important;border:3px solid #e2e8f0!important;box-shadow:4px 4px 0 #000!important;}body.cd .cd-row .cd-grid .tile::after,body.cd .cd-row .cd-grid .mini b,body.cd.hs #hs-home .hs-name{font-family:monospace!important;}","page":"hub"},
    {"cat":"account","slot":"hubcards","id":"hc-glass","name":"Frosted Glass Cards","price":500,"icon":"🫧","desc":"Makes hub game cards look like translucent frosted glass.","c":"#6d4aa8","extra":true,"rules":"body.cd .cd-row .cd-grid .tile,body.cd .cd-row .cd-grid .mini,body.cd.hs #hs-home #hs-grok,body.cd.hs #hs-home #hs-casino{border-radius:22px!important;background:linear-gradient(135deg,rgba(255,255,255,.22),rgba(255,255,255,.06))!important;border:1px solid rgba(255,255,255,.4)!important;backdrop-filter:blur(12px)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.3)!important;}body.cd.hs #hs-home .hs-pic{border-radius:22px!important;border:1px solid rgba(255,255,255,.45)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 8px 20px rgba(0,0,0,.22)!important;}","page":"hub"},
    {"cat":"account","slot":"cursor","id":"cu-star","name":"Magic Star Cursor","price":300,"icon":"⭐","desc":"Changes your mouse pointer on the hub to a golden star.","c":"#6d4aa8","extra":true,"rules":"body.cd,body.cd *{cursor:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2228%22%20height%3D%2228%22%20viewBox%3D%220%200%2028%2028%22%3E%3Cpath%20d%3D%22M14%203%20L17.06%2010.79%20L25.41%2011.29%20L18.95%2016.61%20L21.05%2024.71%20L14%2020.2%20L6.95%2024.71%20L9.05%2016.61%20L2.59%2011.29%20L10.94%2010.79%20Z%22%20fill%3D%22%23fde047%22%20stroke%3D%22%23422006%22%20stroke-width%3D%222%22%2F%3E%3C%2Fsvg%3E\") 14 3, auto!important;}","page":"hub"},
    {"cat":"account","slot":"cursor","id":"cu-heart","name":"Heart Cursor","price":300,"icon":"💗","desc":"Changes your mouse pointer on the hub to a pink heart.","c":"#6d4aa8","extra":true,"rules":"body.cd,body.cd *{cursor:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2228%22%20height%3D%2228%22%20viewBox%3D%220%200%2028%2028%22%3E%3Cpath%20d%3D%22M14%2025C14%2025%203%2017.5%203%2010.2C3%206.2%206.1%203.5%209.6%203.5C11.8%203.5%2013.4%204.7%2014%206.2C14.6%204.7%2016.2%203.5%2018.4%203.5C21.9%203.5%2025%206.2%2025%2010.2C25%2017.5%2014%2025%2014%2025Z%22%20fill%3D%22%23f472b6%22%20stroke%3D%22%23500724%22%20stroke-width%3D%222%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E\") 3 3, auto!important;}","page":"hub"},
    {"cat":"account","slot":"chatbubble","id":"cb-comic","name":"Comic Chat Bubbles","price":350,"icon":"💬","desc":"Makes your sent messages look like comic speech bubbles.","c":"#6d4aa8","extra":true,"rules":".b.me{background:#fff7cc!important;color:#111!important;border:2px solid #111!important;border-radius:4px!important;box-shadow:3px 3px 0 #111!important;font-family:'Comic Sans MS','Comic Sans',sans-serif!important;}","page":"messages"},
    {"cat":"account","slot":"chatbubble","id":"cb-galaxy","name":"Galaxy Chat Bubbles","price":450,"icon":"🌠","desc":"Gives your sent messages a starry galaxy background.","c":"#6d4aa8","extra":true,"rules":".b.me{background:radial-gradient(circle at 15% 25%,#fff 0 1px,transparent 2px),radial-gradient(circle at 80% 70%,#fff 0 1px,transparent 2px),linear-gradient(120deg,#312e81,#701a75)!important;color:#fff!important;border:1px solid #c084fc!important;}","page":"messages"},
    {"cat":"slitherio","slot":"slitherskin","id":"sl-dragon","name":"Dragon Scales","price":750,"icon":"🐉","desc":"Gives your Slither.io snake green scales and back spikes.","c":"#6d4aa8","extra":true},
    {"cat":"slitherio","slot":"slitherskin","id":"sl-robot","name":"Robot Snake","price":750,"icon":"🤖","desc":"Turns your Slither.io snake into connected metal robot segments.","c":"#6d4aa8","extra":true},
    {"cat":"slitherio","slot":"slitherskin","id":"sl-donut","name":"Donut Snake","price":600,"icon":"🍩","desc":"Turns your Slither.io snake into a chain of frosted donuts.","c":"#6d4aa8","extra":true},
    {"cat":"slitherio","slot":"slitherhat","id":"slh-crown","name":"Snake Crown","price":400,"icon":"👑","desc":"Puts a golden crown on your Slither.io snake.","c":"#6d4aa8","extra":true},
    {"cat":"slitherio","slot":"slitherhat","id":"slh-party","name":"Snake Party Hat","price":350,"icon":"🥳","desc":"Puts a striped party hat on your Slither.io snake.","c":"#6d4aa8","extra":true},
    {"cat":"slitherio","slot":"slitherhat","id":"slh-halo","name":"Snake Halo","price":450,"icon":"😇","desc":"Adds a glowing halo above your Slither.io snake.","c":"#6d4aa8","extra":true},
    {"cat":"deeeepio","slot":"deepskin","id":"dp-zebra","name":"Zebra Animal","price":600,"icon":"🦓","desc":"Adds zebra stripes to your Deeeep.io animal.","c":"#6d4aa8","extra":true},
    {"cat":"deeeepio","slot":"deepskin","id":"dp-galaxy","name":"Galaxy Animal","price":800,"icon":"🌌","desc":"Covers your Deeeep.io animal in a starry galaxy pattern.","c":"#6d4aa8","extra":true},
    {"cat":"deeeepio","slot":"deepskin","id":"dp-gold","name":"Golden Animal","price":900,"icon":"✨","desc":"Gives your Deeeep.io animal a shiny golden coat.","c":"#6d4aa8","extra":true},
    {"cat":"deeeepio","slot":"deephat","id":"dph-pirate","name":"Pirate Hat","price":450,"icon":"🏴‍☠️","desc":"Puts a pirate hat on your Deeeep.io animal.","c":"#6d4aa8","extra":true},
    {"cat":"deeeepio","slot":"deephat","id":"dph-top","name":"Top Hat","price":350,"icon":"🎩","desc":"Puts a top hat on your Deeeep.io animal.","c":"#6d4aa8","extra":true},
    {"cat":"deeeepio","slot":"deephat","id":"dph-flower","name":"Flower Crown","price":400,"icon":"🌼","desc":"Puts a flower crown on your Deeeep.io animal.","c":"#6d4aa8","extra":true},
    {"cat":"holeio","slot":"holeskin","id":"ho-donut","name":"Donut Portal","price":600,"icon":"🍩","desc":"Surrounds your Hole.io hole with a frosted donut.","c":"#6d4aa8","extra":true},
    {"cat":"holeio","slot":"holeskin","id":"ho-volcano","name":"Volcano Crater","price":700,"icon":"🌋","desc":"Turns the edge of your Hole.io hole into a rocky lava crater.","c":"#6d4aa8","extra":true},
    {"cat":"holeio","slot":"holeskin","id":"ho-saturn","name":"Saturn Ring","price":750,"icon":"🪐","desc":"Adds a tilted ring and orbiting moons around your Hole.io hole.","c":"#6d4aa8","extra":true},
    {"cat":"pong","slot":"pongball","id":"pb-soccer","name":"Soccer Ball","price":350,"icon":"⚽","desc":"Replaces the Pong ball with a soccer ball on your screen.","c":"#6d4aa8","extra":true},
    {"cat":"pong","slot":"pongball","id":"pb-basket","name":"Basketball","price":350,"icon":"🏀","desc":"Replaces the Pong ball with a basketball on your screen.","c":"#6d4aa8","extra":true},
    {"cat":"pong","slot":"pongball","id":"pb-planet","name":"Planet Ball","price":450,"icon":"🌍","desc":"Replaces the Pong ball with a tiny planet on your screen.","c":"#6d4aa8","extra":true},
    {"cat":"pong","slot":"pongcourt","id":"pc-wood","name":"Wooden Pong Court","price":500,"icon":"🪵","desc":"Changes your Pong court to a wooden sports floor.","c":"#6d4aa8","extra":true},
    {"cat":"pong","slot":"pongcourt","id":"pc-space","name":"Space Pong Court","price":550,"icon":"🚀","desc":"Changes your Pong court to outer space.","c":"#6d4aa8","extra":true},
    {"cat":"groksnake","slot":"snakeskin","id":"sn-caterpillar","name":"Caterpillar Snake","price":450,"icon":"🐛","desc":"Turns your Grok Snake into a segmented green caterpillar.","c":"#6d4aa8","extra":true},
    {"cat":"groksnake","slot":"snakeskin","id":"sn-robot","name":"Robo Snake","price":550,"icon":"🤖","desc":"Turns your Grok Snake into a silver robot.","c":"#6d4aa8","extra":true},
    {"cat":"groksnake","slot":"snakefood","id":"sf-donut","name":"Donut Snack","price":300,"icon":"🍩","desc":"Replaces Grok Snake apples with donuts.","c":"#6d4aa8","extra":true},
    {"cat":"groksnake","slot":"snakefood","id":"sf-star","name":"Star Snack","price":300,"icon":"⭐","desc":"Replaces Grok Snake apples with stars.","c":"#6d4aa8","extra":true},
    {"cat":"groksnake","slot":"snakeboard","id":"sb-desert","name":"Desert Snake Board","price":450,"icon":"🏜️","desc":"Changes the Grok Snake board to sandy desert tiles.","c":"#6d4aa8","extra":true},
    {"cat":"groksnake","slot":"snakeboard","id":"sb-night","name":"Moonlit Snake Board","price":450,"icon":"🌙","desc":"Changes the Grok Snake board to a dark moonlit field.","c":"#6d4aa8","extra":true},
    {"cat":"chess","slot":"chesspieces","id":"cp-wood","name":"Carved Wood Chess Pieces","price":650,"icon":"🪵","desc":"Gives chess pieces a carved wooden look while keeping the two sides distinct.","c":"#6d4aa8","extra":true,"rules":"#board .pc.w svg{filter:sepia(1) saturate(2.2) brightness(.95) drop-shadow(0 3px 0 #784421)!important;}#board .pc.b svg{filter:sepia(1) saturate(3) brightness(1.8) drop-shadow(0 3px 0 #3b2110)!important;}","page":"chess"},
    {"cat":"chess","slot":"chesspieces","id":"cp-crystal","name":"Crystal Chess Pieces","price":750,"icon":"💎","desc":"Gives chess pieces a glowing crystal appearance.","c":"#6d4aa8","extra":true,"rules":"#board .pc.w svg{opacity:.85;filter:drop-shadow(0 0 2px #0891b2) drop-shadow(0 0 5px #22d3ee)!important;}#board .pc.b svg{opacity:.9;filter:drop-shadow(0 0 2px #e879f9) drop-shadow(0 0 5px #a855f7)!important;}","page":"chess"},
    {"cat":"chess","slot":"chesspieces","id":"cp-animal","name":"Animal Chess Pieces","price":800,"icon":"🦁","desc":"Replaces chess pieces with animal characters: lions are kings, elephants are queens, horses are knights, and more.","c":"#6d4aa8","extra":true},
    {"cat":"chess","slot":"chessboard","id":"chb-wood","name":"Wooden Chessboard","price":500,"icon":"🪵","desc":"Changes the chessboard to light and dark wood.","c":"#6d4aa8","extra":true,"rules":"#board .sq.l{background:repeating-linear-gradient(8deg,#e8c99b 0 8px,#dfbd8c 8px 11px,#ebcfa3 11px 22px)!important;}#board .sq.d{background:repeating-linear-gradient(8deg,#9b673e 0 8px,#8e5b35 8px 11px,#a16d43 11px 22px)!important;}#board{border:6px solid #5b351e!important;}","page":"chess"},
    {"cat":"chess","slot":"chessboard","id":"chb-marble","name":"Marble Chessboard","price":650,"icon":"🏛️","desc":"Changes the chessboard to white and gray marble.","c":"#6d4aa8","extra":true,"rules":"#board .sq.l{background:linear-gradient(125deg,#f8fafc 20%,#dbe1e8 35%,#f8fafc 48%,#e5e7eb 70%,#fff 85%)!important;}#board .sq.d{background:linear-gradient(125deg,#64748b 15%,#94a3b8 32%,#64748b 45%,#475569 75%,#64748b)!important;}#board{border:6px solid #cbd5e1!important;}","page":"chess"},
    {"cat":"chess","slot":"chessboard","id":"chb-garden","name":"Garden Chessboard","price":550,"icon":"🌿","desc":"Changes the chessboard to a grassy garden.","c":"#6d4aa8","extra":true,"rules":"#board .sq.l{background:radial-gradient(circle at 25% 30%,#ecfccb 0 2px,transparent 3px),#d9f99d!important;}#board .sq.d{background:radial-gradient(circle at 70% 60%,#65a30d 0 3px,transparent 4px),#4d7c0f!important;}#board{border:6px solid #365314!important;}","page":"chess"},
    {"cat":"uno","slot":"unoback","id":"ub-space","name":"Space UNO Cards","price":400,"icon":"🚀","desc":"Changes UNO card backs to a starry space design.","c":"#6d4aa8","extra":true,"rules":".card.back .face{background:radial-gradient(circle at 20% 20%,#fff 0 1px,transparent 2px),radial-gradient(circle at 75% 35%,#fff 0 1.5px,transparent 2.5px),radial-gradient(circle at 40% 80%,#fff 0 1px,transparent 2px),linear-gradient(160deg,#172554,#4c1d95)!important;}.card.back .ov{background:transparent!important;box-shadow:none!important;}.card.back .sym{color:#fff!important;text-shadow:0 0 8px #818cf8!important;}","page":"uno"},
    {"cat":"uno","slot":"unoback","id":"ub-pirate","name":"Pirate UNO Cards","price":450,"icon":"🏴‍☠️","desc":"Changes UNO card backs to a black and gold pirate design.","c":"#6d4aa8","extra":true,"rules":".card.back .face{background:repeating-linear-gradient(45deg,#18181b 0 8px,#27272a 8px 16px)!important;border-color:#d4a017!important;}.card.back .ov{background:#111!important;border:2px solid #d4a017;}.card.back .sym{color:#facc15!important;text-shadow:none!important;font-size:0!important;}.card.back .sym::after{content:'☠';font-size:calc(var(--cw,84px)*.48);}","page":"uno"},
    {"cat":"uno","slot":"unoback","id":"ub-floral","name":"Floral UNO Cards","price":400,"icon":"🌺","desc":"Changes UNO card backs to a pink floral design.","c":"#6d4aa8","extra":true,"rules":".card.back .face{background:radial-gradient(circle at 25% 25%,#fbcfe8 0 12%,transparent 13%),radial-gradient(circle at 75% 70%,#fbcfe8 0 12%,transparent 13%),#be185d!important;background-size:28px 28px!important;}.card.back .ov{background:#fff1f2!important;}.card.back .sym{color:#be185d!important;text-shadow:none!important;}","page":"uno"},
    {"cat":"uno","slot":"unoface","id":"uf-retro","name":"Retro UNO Card Faces","price":450,"icon":"🃏","desc":"Changes the shape and lettering of face-up UNO cards while keeping their game colors.","c":"#6d4aa8","extra":true,"rules":".card:not(.back) .ov{border-radius:4px!important;transform:rotate(0)!important;left:15%!important;top:20%!important;width:70%!important;height:60%!important;}.card:not(.back) .sym{font-family:'Courier New',monospace!important;font-style:normal!important;transform:none!important;}.card:not(.back){border-radius:2px!important;background:#fef3c7!important;}","page":"uno"},
    {"cat":"uno","slot":"unotable","id":"ut-space","name":"Space UNO Table","price":550,"icon":"🪐","desc":"Changes the UNO table to a starry space scene.","c":"#6d4aa8","extra":true,"rules":"#game{background:radial-gradient(1px 1px at 20px 30px,#fff 98%,transparent),radial-gradient(1.5px 1.5px at 90px 100px,#fff 98%,transparent),radial-gradient(ellipse at center,#312e81,#0f172a 75%)!important;background-size:140px 140px,180px 180px,100% 100%!important;}","page":"uno"},
    {"cat":"uno","slot":"unotable","id":"ut-wood","name":"Wooden UNO Table","price":450,"icon":"🪵","desc":"Changes the UNO table to warm wooden planks.","c":"#6d4aa8","extra":true,"rules":"#game{background:repeating-linear-gradient(0deg,transparent 0 78px,rgba(30,15,5,.5) 78px 81px),repeating-linear-gradient(90deg,#784421 0 160px,#6b3c1d 160px 320px)!important;}","page":"uno"},
    {"cat":"puzzles","slot":"tilepuzzle","id":"t2-candy","name":"Candy 2048 Tiles","price":450,"icon":"🍬","desc":"Turns 2048 tiles into round, glossy candy pieces.","c":"#6d4aa8","extra":true,"rules":".tile{border-radius:50%!important;box-shadow:inset 0 5px 8px rgba(255,255,255,.65),inset 0 -5px 8px rgba(0,0,0,.18),0 3px 6px rgba(0,0,0,.2)!important;}","page":"2048"},
    {"cat":"puzzles","slot":"tilepuzzle","id":"t2-pixel","name":"Pixel 2048 Tiles","price":400,"icon":"👾","desc":"Turns 2048 tiles into square pixel blocks with retro lettering.","c":"#6d4aa8","extra":true,"rules":".tile,.cell,.grid{border-radius:0!important;}.tile{font-family:'Courier New',monospace!important;border:3px solid rgba(0,0,0,.25);box-shadow:inset -4px -4px 0 rgba(0,0,0,.2),inset 4px 4px 0 rgba(255,255,255,.4)!important;}","page":"2048"},
    {"cat":"puzzles","slot":"boardpuzzle","id":"b2-night","name":"Midnight 2048 Board","price":400,"icon":"🌙","desc":"Changes the 2048 board to a dark blue night design.","c":"#6d4aa8","extra":true,"rules":".grid{background:#0f172a!important;box-shadow:0 0 0 3px #334155;}.cell{background:#1e293b!important;}","page":"2048"},
    {"cat":"puzzles","slot":"boardpuzzle","id":"b2-garden","name":"Garden 2048 Board","price":400,"icon":"🍀","desc":"Changes the 2048 board to a leafy green garden.","c":"#6d4aa8","extra":true,"rules":".grid{background:repeating-linear-gradient(45deg,#365314 0 12px,#3f6212 12px 24px)!important;}.cell{background:#4d7c0f!important;}","page":"2048"},
    {"cat":"blast","slot":"blastgems","id":"bg-bubbles","name":"Bubble Blocks","price":400,"icon":"🫧","desc":"Turns Grok Blast gems into round bubbles.","c":"#6d4aa8","extra":true,"rules":".gem{border-radius:50%!important;box-shadow:inset -3px -4px 6px rgba(0,0,0,.2),inset 2px 2px 5px rgba(255,255,255,.8)!important;}","page":"grok-blast"},
    {"cat":"blast","slot":"blastgems","id":"bg-bricks","name":"Building Brick Blocks","price":450,"icon":"🧱","desc":"Turns Grok Blast gems into toy building bricks.","c":"#6d4aa8","extra":true,"rules":".gem{border-radius:3px!important;box-shadow:inset 0 -5px 0 rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.4)!important;}.gem::before{inset:22%!important;width:56%!important;height:56%!important;border-radius:50%!important;transform:none!important;background:rgba(255,255,255,.18)!important;box-shadow:0 2px 0 rgba(0,0,0,.3),inset 0 1px 2px rgba(255,255,255,.6)!important;}","page":"grok-blast"},
    {"cat":"blast","slot":"blastboard","id":"bb-wood","name":"Wooden Blast Board","price":400,"icon":"🪵","desc":"Changes the Grok Blast board to wood.","c":"#6d4aa8","extra":true,"rules":"#board{background:repeating-linear-gradient(90deg,#784421 0 40px,#8b5129 40px 80px)!important;border:4px solid #4b2b16!important;}#board .cell:not(.filled){background:rgba(40,20,5,.25)!important;}","page":"grok-blast"},
    {"cat":"contexto","slot":"contextotheme","id":"cx-notebook","name":"Contexto Notebook","price":400,"icon":"📓","desc":"Changes Contexto to a lined notebook with handwritten-style words.","c":"#6d4aa8","extra":true,"rules":"body{background:#fefce8!important;color:#1e293b!important;}.card,.top{background:repeating-linear-gradient(180deg,#fffdf0 0 31px,#dbeafe 31px 32px)!important;border-color:#a8a29e!important;}.game h2,.game p,.listhead h3,.side h3,.top h1,.top h1 span{color:#292524!important;}.guess{background:rgba(255,255,255,.85)!important;border-radius:2px!important;}.gword{color:#1e3a8a!important;font-family:'Comic Sans MS','Segoe Print',cursive!important;}","page":"contexto"},
    {"cat":"contexto","slot":"contextotheme","id":"cx-terminal","name":"Contexto Retro Terminal","price":450,"icon":"🖥️","desc":"Changes Contexto to a retro computer terminal with monospace text.","c":"#6d4aa8","extra":true,"rules":"body,body *{font-family:'Courier New',monospace!important;}.card,.top,.guess,#guess{border-radius:0!important;background-color:#03150a!important;border-color:#166534!important;}body{background:#020b05!important;}","page":"contexto"},
    // Shop expansion: additional cosmetics
    {"cat":"account","slot":"avcolor","id":"avc-ruby","name":"Ruby Avatar Background","price":250,"icon":"💎","desc":"Changes the background of your avatar to ruby.","c":"linear-gradient(135deg,#be123c,#4c0519)","extra":true,"latest":true},
    {"cat":"account","slot":"avcolor","id":"avc-rose","name":"Rose Quartz Avatar Background","price":250,"icon":"🌹","desc":"Changes the background of your avatar to rose quartz.","c":"linear-gradient(135deg,#be185d,#9d174d)","extra":true,"latest":true},
    {"cat":"account","slot":"avcolor","id":"avc-ember","name":"Ember Avatar Background","price":300,"icon":"🔥","desc":"Changes the background of your avatar to ember.","c":"linear-gradient(135deg,#ea580c,#991b1b)","extra":true,"latest":true},
    {"cat":"account","slot":"avcolor","id":"avc-amethyst","name":"Amethyst Avatar Background","price":300,"icon":"🔮","desc":"Changes the background of your avatar to amethyst.","c":"linear-gradient(135deg,#7e22ce,#3b0764)","extra":true,"latest":true},
    {"cat":"account","slot":"avcolor","id":"avc-sapphire","name":"Sapphire Avatar Background","price":300,"icon":"💠","desc":"Changes the background of your avatar to sapphire.","c":"linear-gradient(135deg,#2563eb,#1e3a8a)","extra":true,"latest":true},
    {"cat":"account","slot":"avcolor","id":"avc-forest","name":"Forest Avatar Background","price":250,"icon":"🌲","desc":"Changes the background of your avatar to forest.","c":"linear-gradient(135deg,#15803d,#14532d)","extra":true,"latest":true},
    {"cat":"account","slot":"avcolor","id":"avc-mint","name":"Mint Avatar Background","price":250,"icon":"🍃","desc":"Changes the background of your avatar to mint.","c":"linear-gradient(135deg,#0f766e,#065f46)","extra":true,"latest":true},
    {"cat":"account","slot":"avcolor","id":"avc-midnight","name":"Midnight Avatar Background","price":350,"icon":"🌙","desc":"Changes the background of your avatar to midnight.","c":"linear-gradient(135deg,#334155,#0f172a)","extra":true,"latest":true},
    {"cat":"account","slot":"avcolor","id":"avc-cherry","name":"Cherry Blossom Avatar Background","price":350,"icon":"🍒","desc":"Changes the background of your avatar to cherry blossom.","c":"linear-gradient(135deg,#db2777,#7c3aed)","extra":true,"latest":true},
    {"cat":"account","slot":"avcolor","id":"avc-bronze","name":"Bronze Avatar Background","price":300,"icon":"🥉","desc":"Changes the background of your avatar to bronze.","c":"linear-gradient(135deg,#a16207,#78350f)","extra":true,"latest":true},
    {"cat":"account","slot":"avcolor","id":"avc-coral","name":"Coral Avatar Background","price":300,"icon":"🪸","desc":"Changes the background of your avatar to coral.","c":"linear-gradient(135deg,#e11d48,#c2410c)","extra":true,"latest":true},
    {"cat":"account","slot":"avcolor","id":"avc-aurora","name":"Aurora Avatar Background","price":450,"icon":"🌌","desc":"Changes the background of your avatar to aurora.","c":"linear-gradient(135deg,#4338ca,#0e7490)","extra":true,"latest":true},
    {"cat":"account","slot":"frame","id":"fr-crimson","name":"Crimson Flame Frame","price":650,"icon":"🔥","desc":"Surrounds your avatar with the Crimson Flame frame.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"frame","id":"fr-ruby","name":"Ruby Jewel Frame","price":900,"icon":"💎","desc":"Surrounds your avatar with the Ruby Jewel frame.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"frame","id":"fr-rose","name":"Red Rose Frame","price":550,"icon":"🌹","desc":"Surrounds your avatar with the Red Rose frame.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"frame","id":"fr-silver","name":"Silver Moon Frame","price":500,"icon":"🌙","desc":"Surrounds your avatar with the Silver Moon frame.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"frame","id":"fr-ice","name":"Frozen Crystal Frame","price":700,"icon":"❄️","desc":"Surrounds your avatar with the Frozen Crystal frame.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"frame","id":"fr-forest","name":"Emerald Leaf Frame","price":550,"icon":"🍀","desc":"Surrounds your avatar with the Emerald Leaf frame.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"frame","id":"fr-galaxy","name":"Galaxy Frame","price":1000,"icon":"🪐","desc":"Surrounds your avatar with the Galaxy frame.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"frame","id":"fr-lightning","name":"Lightning Frame","price":750,"icon":"⚡","desc":"Surrounds your avatar with the Lightning frame.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"frame","id":"fr-heart","name":"Sweetheart Frame","price":450,"icon":"💖","desc":"Surrounds your avatar with the Sweetheart frame.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"frame","id":"fr-dragon","name":"Dragon Frame","price":1200,"icon":"🐉","desc":"Surrounds your avatar with the Dragon frame.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"avatar","id":"av-wolf","name":"Wolf Avatar","price":450,"icon":"🐺","desc":"Replaces your avatar initial with a wolf.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"avatar","id":"av-lion","name":"Lion Avatar","price":500,"icon":"🦁","desc":"Replaces your avatar initial with a lion.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"avatar","id":"av-tiger","name":"Tiger Avatar","price":500,"icon":"🐯","desc":"Replaces your avatar initial with a tiger.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"avatar","id":"av-dragon","name":"Dragon Avatar","price":800,"icon":"🐉","desc":"Replaces your avatar initial with a dragon.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"avatar","id":"av-octopus","name":"Octopus Avatar","price":450,"icon":"🐙","desc":"Replaces your avatar initial with an octopus.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"avatar","id":"av-shark","name":"Shark Avatar","price":550,"icon":"🦈","desc":"Replaces your avatar initial with a shark.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"avatar","id":"av-owl","name":"Owl Avatar","price":400,"icon":"🦉","desc":"Replaces your avatar initial with an owl.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"avatar","id":"av-frog","name":"Frog Avatar","price":350,"icon":"🐸","desc":"Replaces your avatar initial with a frog.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"avatar","id":"av-ghost","name":"Ghost Avatar","price":500,"icon":"👻","desc":"Replaces your avatar initial with a ghost.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"account","slot":"avatar","id":"av-unicorn","name":"Unicorn Avatar","price":650,"icon":"🦄","desc":"Replaces your avatar initial with an unicorn.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"id":"tt-rookie","cat":"account","slot":"title","name":"Rookie","price":200,"label":"Rookie","latest":true},
    {"id":"tt-champion","cat":"account","slot":"title","name":"Champion","price":1500,"label":"Champion","latest":true},
    {"id":"tt-speedster","cat":"account","slot":"title","name":"Speedster","price":400,"label":"Speedster","latest":true},
    {"id":"tt-strategist","cat":"account","slot":"title","name":"Strategist","price":600,"label":"Strategist","latest":true},
    {"id":"tt-nightowl","cat":"account","slot":"title","name":"Night Owl","price":500,"label":"Night Owl","latest":true},
    {"id":"tt-crimsonknight","cat":"account","slot":"title","name":"Crimson Knight","price":1200,"label":"Crimson Knight","latest":true},
    {"id":"tt-deepdiver","cat":"account","slot":"title","name":"Deep Diver","price":700,"label":"Deep Diver","latest":true},
    {"id":"tt-unstoppable","cat":"account","slot":"title","name":"Unstoppable","price":1800,"label":"Unstoppable","latest":true},
    {"id":"tt-arcadeace","cat":"account","slot":"title","name":"Arcade Ace","price":800,"label":"Arcade Ace","latest":true},
    {"id":"tt-mastermind","cat":"account","slot":"title","name":"Mastermind","price":1000,"label":"Mastermind","latest":true},
    {"id":"tt-clutch","cat":"account","slot":"title","name":"Clutch","price":650,"label":"Clutch","latest":true},
    {"id":"tt-mythic","cat":"account","slot":"title","name":"Mythic","price":3500,"label":"Mythic","latest":true},
    {"cat":"account","slot":"name","id":"nc-rose","name":"Rose Pink Name","price":500,"c":"#fb7185","latest":true},
    {"cat":"account","slot":"name","id":"nc-orange","name":"Sunset Orange Name","price":500,"c":"#fb923c","latest":true},
    {"cat":"account","slot":"name","id":"nc-lime","name":"Electric Lime Name","price":500,"c":"#bef264","latest":true},
    {"cat":"account","slot":"name","id":"nc-mint","name":"Mint Name","price":600,"c":"#6ee7b7","latest":true},
    {"cat":"account","slot":"name","id":"nc-ice","name":"Ice Blue Name","price":600,"c":"#bae6fd","latest":true},
    {"cat":"account","slot":"name","id":"nc-lavender","name":"Lavender Name","price":750,"c":"#d8b4fe","latest":true},
    {"cat":"account","slot":"name","id":"nc-coral","name":"Coral Name","price":600,"c":"#ff8a80","latest":true},
    {"cat":"account","slot":"name","id":"nc-silver","name":"Silver Name","price":800,"c":"#e2e8f0","latest":true},
    {"cat":"account","slot":"name","id":"nc-hotpink","name":"Hot Pink Name","price":750,"c":"#f472b6","latest":true},
    {"cat":"account","slot":"name","id":"nc-peach","name":"Peach Name","price":500,"c":"#fdba74","latest":true},
    {"cat":"account","slot":"accent","id":"ac-ruby","name":"Magenta","price":800,"c":"#e94bd3","latest":true,"desc":"Changes backgrounds, panels, buttons, and highlights across the hub and every game."},
    {"cat":"account","slot":"accent","id":"ac-rose","name":"Rose Quartz","price":800,"c":"#f9a8d4","latest":true,"desc":"Changes backgrounds, panels, buttons, and highlights across the hub and every game."},
    {"cat":"account","slot":"accent","id":"ac-amber","name":"Sunset Orange","price":1000,"c":"#fb923c","latest":true,"desc":"Changes backgrounds, panels, buttons, and highlights across the hub and every game."},
    {"cat":"account","slot":"accent","id":"ac-teal","name":"Deep Teal","price":800,"c":"#2dd4bf","latest":true,"desc":"Changes backgrounds, panels, buttons, and highlights across the hub and every game."},
    {"cat":"account","slot":"accent","id":"ac-indigo","name":"Indigo Night","price":1000,"c":"#818cf8","latest":true,"desc":"Changes backgrounds, panels, buttons, and highlights across the hub and every game."},
    {"cat":"account","slot":"accent","id":"ac-lime","name":"Lime","price":800,"c":"#a3e635","latest":true,"desc":"Changes backgrounds, panels, buttons, and highlights across the hub and every game."},
    {"cat":"account","slot":"hubbg","id":"hb-crimson","name":"Crimson Velvet","price":750,"icon":"🌹","desc":"Optional scenery for the hub, shop, settings, messages, and game menus. Combines with your theme color.","c":"radial-gradient(ellipse at 50% 0%,#7f1230 0%,transparent 60%),linear-gradient(160deg,#2b0711,#120408 70%)","extra":true,"latest":true},
    {"cat":"account","slot":"hubbg","id":"hb-lava","name":"Molten Lava","price":900,"icon":"🌋","desc":"Optional scenery for the hub, shop, settings, messages, and game menus. Combines with your theme color.","c":"radial-gradient(circle at 10% 90%,rgba(234,88,12,.35),transparent 40%),radial-gradient(circle at 90% 10%,rgba(220,38,38,.35),transparent 45%),linear-gradient(180deg,#1c0805,#0d0505)","extra":true,"latest":true},
    {"cat":"account","slot":"hubbg","id":"hb-forest","name":"Enchanted Forest","price":700,"icon":"🌲","desc":"Optional scenery for the hub, shop, settings, messages, and game menus. Combines with your theme color.","c":"radial-gradient(circle at 20% 20%,rgba(74,222,128,.16),transparent 35%),radial-gradient(circle at 80% 70%,rgba(16,185,129,.18),transparent 40%),linear-gradient(180deg,#06281f,#03130f)","extra":true,"latest":true},
    {"cat":"account","slot":"hubbg","id":"hb-aurora","name":"Northern Lights","price":1000,"icon":"🌌","desc":"Optional scenery for the hub, shop, settings, messages, and game menus. Combines with your theme color.","c":"radial-gradient(ellipse at 20% 10%,rgba(45,212,191,.35),transparent 45%),radial-gradient(ellipse at 75% 25%,rgba(139,92,246,.35),transparent 50%),linear-gradient(180deg,#071426,#090817)","extra":true,"latest":true},
    {"cat":"account","slot":"hubbg","id":"hb-carbon","name":"Carbon Fiber","price":600,"icon":"⬛","desc":"Optional scenery for the hub, shop, settings, messages, and game menus. Combines with your theme color.","c":"repeating-linear-gradient(45deg,#1c1c20 0 8px,#111114 8px 16px)","extra":true,"latest":true},
    {"cat":"account","slot":"hubbg","id":"hb-arcade","name":"Crimson Arcade Grid","price":850,"icon":"🕹️","desc":"Optional scenery for the hub, shop, settings, messages, and game menus. Combines with your theme color.","c":"linear-gradient(rgba(244,63,94,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(244,63,94,.16) 1px,transparent 1px),linear-gradient(180deg,#240611,#100308)","extra":true,"latest":true},
    {"cat":"account","slot":"hubcards","id":"hc-crimson","name":"Crimson Velvet Cards","price":550,"icon":"🌹","desc":"Gives your hub game cards the Crimson Velvet Cards style.","c":"linear-gradient(145deg,#5b1025,#2a0812)","extra":true,"latest":true,"page":"hub","rules":"body.cd .cd-row .cd-grid .tile,body.cd .cd-row .cd-grid .mini,body.cd.hs #hs-home #hs-grok,body.cd.hs #hs-home #hs-casino{border-radius:16px!important;background:linear-gradient(145deg,#5b1025,#2a0812)!important;border:2px solid #e11d48!important;box-shadow:0 0 16px rgba(225,29,72,.3)!important;}body.cd.hs #hs-home .hs-pic{border:2px solid #e11d48!important;border-radius:16px!important;box-shadow:0 0 16px rgba(225,29,72,.3)!important;}"},
    {"cat":"account","slot":"hubcards","id":"hc-gold","name":"Gilded Cards","price":800,"icon":"✨","desc":"Gives your hub game cards the Gilded Cards style.","c":"linear-gradient(145deg,#3f2d0b,#1c1306)","extra":true,"latest":true,"page":"hub","rules":"body.cd .cd-row .cd-grid .tile,body.cd .cd-row .cd-grid .mini,body.cd.hs #hs-home #hs-grok,body.cd.hs #hs-home #hs-casino{border-radius:12px!important;background:linear-gradient(145deg,#3f2d0b,#1c1306)!important;border:2px solid #d4a72c!important;box-shadow:0 0 12px rgba(212,167,44,.3)!important;}body.cd.hs #hs-home .hs-pic{border:2px solid #d4a72c!important;border-radius:12px!important;box-shadow:0 0 12px rgba(212,167,44,.3)!important;}"},
    {"cat":"account","slot":"hubcards","id":"hc-neon","name":"Neon Violet Cards","price":650,"icon":"💜","desc":"Gives your hub game cards the Neon Violet Cards style.","c":"linear-gradient(145deg,#2e1065,#150a2e)","extra":true,"latest":true,"page":"hub","rules":"body.cd .cd-row .cd-grid .tile,body.cd .cd-row .cd-grid .mini,body.cd.hs #hs-home #hs-grok,body.cd.hs #hs-home #hs-casino{border-radius:18px!important;background:linear-gradient(145deg,#2e1065,#150a2e)!important;border:2px solid #a855f7!important;box-shadow:0 0 16px rgba(168,85,247,.45)!important;}body.cd.hs #hs-home .hs-pic{border:2px solid #a855f7!important;border-radius:18px!important;box-shadow:0 0 16px rgba(168,85,247,.45)!important;}"},
    {"cat":"account","slot":"hubcards","id":"hc-ice","name":"Frosted Ice Cards","price":600,"icon":"❄️","desc":"Gives your hub game cards the Frosted Ice Cards style.","c":"linear-gradient(145deg,#164e63,#0c2433)","extra":true,"latest":true,"page":"hub","rules":"body.cd .cd-row .cd-grid .tile,body.cd .cd-row .cd-grid .mini,body.cd.hs #hs-home #hs-grok,body.cd.hs #hs-home #hs-casino{border-radius:20px!important;background:linear-gradient(145deg,#164e63,#0c2433)!important;border:2px solid #67e8f9!important;box-shadow:inset 0 0 14px rgba(103,232,249,.25)!important;}body.cd.hs #hs-home .hs-pic{border:2px solid #67e8f9!important;border-radius:20px!important;box-shadow:inset 0 0 14px rgba(103,232,249,.25)!important;}"},
    {"cat":"account","slot":"cursor","id":"cu-crimson","name":"Crimson Arrow Cursor","price":300,"icon":"❤️","desc":"Changes your cursor on the hub.","c":"linear-gradient(135deg,#83202a,#481217)","extra":true,"latest":true,"page":"hub","rules":"body.cd,body.cd *{cursor:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2228%22%20height%3D%2228%22%20viewBox%3D%220%200%2028%2028%22%3E%3Cpath%20d%3D%22M3%202l3%2023%206-7%205%208%204-2-5-8%2010-1z%22%20fill%3D%22%23ef3b4c%22%20stroke%3D%22%23fff1f2%22%20stroke-width%3D%222%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E\") 3 3, auto!important;}"},
    {"cat":"account","slot":"cursor","id":"cu-gold","name":"Golden Arrow Cursor","price":400,"icon":"✨","desc":"Changes your cursor on the hub.","c":"linear-gradient(135deg,#8a700c,#4b3d06)","extra":true,"latest":true,"page":"hub","rules":"body.cd,body.cd *{cursor:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2228%22%20height%3D%2228%22%20viewBox%3D%220%200%2028%2028%22%3E%3Cpath%20d%3D%22M3%202l3%2023%206-7%205%208%204-2-5-8%2010-1z%22%20fill%3D%22%23facc15%22%20stroke%3D%22%23422006%22%20stroke-width%3D%222%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E\") 3 3, auto!important;}"},
    {"cat":"account","slot":"cursor","id":"cu-lightning","name":"Lightning Cursor","price":350,"icon":"⚡","desc":"Changes your cursor on the hub.","c":"linear-gradient(135deg,#398089,#1f464b)","extra":true,"latest":true,"page":"hub","rules":"body.cd,body.cd *{cursor:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2228%22%20height%3D%2228%22%20viewBox%3D%220%200%2028%2028%22%3E%3Cpath%20d%3D%22M5%202l17%200-10%2010%2012%200-19%2014%207-12-7%200z%22%20fill%3D%22%2367e8f9%22%20stroke%3D%22%23172554%22%20stroke-width%3D%222%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E\") 3 3, auto!important;}"},
    {"cat":"account","slot":"cursor","id":"cu-mint","name":"Mint Arrow Cursor","price":300,"icon":"🍃","desc":"Changes your cursor on the hub.","c":"linear-gradient(135deg,#1d7454,#103f2e)","extra":true,"latest":true,"page":"hub","rules":"body.cd,body.cd *{cursor:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2228%22%20height%3D%2228%22%20viewBox%3D%220%200%2028%2028%22%3E%3Cpath%20d%3D%22M3%202l3%2023%206-7%205%208%204-2-5-8%2010-1z%22%20fill%3D%22%2334d399%22%20stroke%3D%22%23064e3b%22%20stroke-width%3D%222%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E\") 3 3, auto!important;}"},
    {"cat":"account","slot":"chatbubble","id":"ch-crimson","name":"Crimson Velvet Bubbles","price":400,"icon":"🌹","desc":"Changes the look of messages you send.","c":"linear-gradient(135deg,#9f1239,#4c0519)","extra":true,"latest":true,"page":"messages","rules":".b.me.b.me{background:linear-gradient(135deg,#9f1239,#4c0519)!important;color:#fff!important;border:2px solid #fb7185!important;border-radius:18px 18px 4px 18px!important;}"},
    {"cat":"account","slot":"chatbubble","id":"ch-ocean","name":"Ocean Bubbles","price":350,"icon":"🌊","desc":"Changes the look of messages you send.","c":"linear-gradient(135deg,#0369a1,#115e59)","extra":true,"latest":true,"page":"messages","rules":".b.me.b.me{background:linear-gradient(135deg,#0369a1,#115e59)!important;color:#fff!important;border:2px solid #38bdf8!important;border-radius:24px!important;}"},
    {"cat":"account","slot":"chatbubble","id":"ch-forest","name":"Forest Bubbles","price":350,"icon":"🌲","desc":"Changes the look of messages you send.","c":"linear-gradient(135deg,#166534,#14532d)","extra":true,"latest":true,"page":"messages","rules":".b.me.b.me{background:linear-gradient(135deg,#166534,#14532d)!important;color:#fff!important;border:2px solid #4ade80!important;border-radius:12px!important;}"},
    {"cat":"account","slot":"chatbubble","id":"ch-pixel","name":"Pixel Bubbles","price":450,"icon":"👾","desc":"Changes the look of messages you send.","c":"repeating-linear-gradient(0deg,#312e81 0 4px,#3730a3 4px 8px)","extra":true,"latest":true,"page":"messages","rules":".b.me.b.me{background:repeating-linear-gradient(0deg,#312e81 0 4px,#3730a3 4px 8px)!important;color:#fff!important;border:2px solid #a5b4fc!important;border-radius:0!important;}"},
    {"cat":"account","slot":"chatbubble","id":"ch-sunset","name":"Sunset Bubbles","price":500,"icon":"🌅","desc":"Changes the look of messages you send.","c":"linear-gradient(135deg,#c2410c,#9d174d)","extra":true,"latest":true,"page":"messages","rules":".b.me.b.me{background:linear-gradient(135deg,#c2410c,#9d174d)!important;color:#fff!important;border:2px solid #fdba74!important;border-radius:24px 6px 24px 6px!important;}"},
    {"cat":"casino","slot":"felt","id":"cf-purple","name":"Velvet Purple Felt","price":900,"c":"#581c87","latest":true},
    {"cat":"casino","slot":"felt","id":"cf-ocean","name":"Deep Ocean Felt","price":700,"c":"#115e59","latest":true},
    {"cat":"casino","slot":"felt","id":"cf-black","name":"Black Diamond Felt","price":1200,"c":"#333333","latest":true},
    {"cat":"casino","slot":"felt","id":"cf-forest","name":"Forest Pine Felt","price":700,"c":"#365314","latest":true},
    {"cat":"casino","slot":"back","id":"cb-crimson","name":"Crimson Diamond Card Back","price":800,"c":"#9f1239","latest":true},
    {"cat":"casino","slot":"back","id":"cb-emerald","name":"Emerald Stripe Card Back","price":800,"c":"#047857","latest":true},
    {"cat":"casino","slot":"back","id":"cb-ice","name":"Frosted Ice Card Back","price":900,"c":"#0284c7","latest":true},
    {"cat":"casino","slot":"back","id":"cb-sunset","name":"Sunset Card Back","price":1000,"c":"#c2410c","latest":true},
    {"cat":"tankio","slot":"tankskin","id":"ts-emerald","name":"Emerald Tank","price":700,"c":"#22c55e","latest":true},
    {"cat":"tankio","slot":"tankskin","id":"ts-purple","name":"Amethyst Tank","price":800,"c":"#a855f7","latest":true},
    {"cat":"tankio","slot":"tankskin","id":"ts-orange","name":"Blaze Orange Tank","price":700,"c":"#f97316","latest":true},
    {"cat":"tankio","slot":"tankskin","id":"ts-pink","name":"Bubblegum Tank","price":600,"c":"#f472b6","latest":true},
    {"cat":"tankio","slot":"tankskin","id":"ts-ice","name":"Arctic Ice Tank","price":1000,"c":"#bae6fd","latest":true},
    {"cat":"tankio","slot":"tanktrail","id":"tb-crimson","name":"Crimson Fire Bullets","price":800,"c":"#f43f5e","latest":true},
    {"cat":"tankio","slot":"tanktrail","id":"tb-lime","name":"Lime Spark Bullets","price":800,"c":"#a3e635","latest":true},
    {"cat":"tankio","slot":"tanktrail","id":"tb-purple","name":"Violet Pulse Bullets","price":1000,"c":"#c084fc","latest":true},
    {"cat":"tankio","slot":"tanktrail","id":"tb-ice","name":"Ice Shard Bullets","price":1000,"c":"#bae6fd","latest":true},
    {"cat":"hillio","slot":"hillaura","id":"ha-emerald","name":"Emerald Aura Ring","price":800,"c":"#22c55e","latest":true},
    {"cat":"hillio","slot":"hillaura","id":"ha-ice","name":"Ice Aura Ring","price":900,"c":"#67e8f9","latest":true},
    {"cat":"hillio","slot":"hillaura","id":"ha-orange","name":"Flame Aura Ring","price":1000,"c":"#f97316","latest":true},
    {"cat":"hillio","slot":"hillaura","id":"ha-pink","name":"Rose Aura Ring","price":800,"c":"#f472b6","latest":true},
    {"cat":"hillio","slot":"hillko","id":"hk-crimson","name":"Crimson KO Burst","price":1000,"c":"#f43f5e","latest":true},
    {"cat":"hillio","slot":"hillko","id":"hk-emerald","name":"Emerald KO Burst","price":1000,"c":"#34d399","latest":true},
    {"cat":"hillio","slot":"hillko","id":"hk-purple","name":"Violet KO Burst","price":1200,"c":"#c084fc","latest":true},
    {"cat":"citysim","slot":"carpaint","id":"cp-emerald","name":"Racing Emerald Paint","price":1000,"c":"#059669","latest":true},
    {"cat":"citysim","slot":"carpaint","id":"cp-purple","name":"Royal Purple Paint","price":1200,"c":"#7e22ce","latest":true},
    {"cat":"citysim","slot":"carpaint","id":"cp-orange","name":"Sunset Orange Paint","price":900,"c":"#f97316","latest":true},
    {"cat":"citysim","slot":"carpaint","id":"cp-silver","name":"Chrome Silver Paint","price":1500,"c":"#cbd5e1","latest":true},
    {"cat":"citysim","slot":"carpaint","id":"cp-pink","name":"Hot Pink Paint","price":1000,"c":"#ec4899","latest":true},
    {"cat":"toursim","slot":"tourtrail","id":"tr-crimson","name":"Crimson Trail","price":800,"c":"#f43f5e","latest":true},
    {"cat":"toursim","slot":"tourtrail","id":"tr-orange","name":"Fire Trail","price":800,"c":"#fb923c","latest":true},
    {"cat":"toursim","slot":"tourtrail","id":"tr-purple","name":"Violet Trail","price":900,"c":"#a78bfa","latest":true},
    {"cat":"toursim","slot":"tourtrail","id":"tr-white","name":"Cloud White Trail","price":600,"c":"#f8fafc","latest":true},
    {"cat":"toursim","slot":"tourtrail","id":"tr-pink","name":"Rose Trail","price":700,"c":"#f9a8d4","latest":true},
    {"cat":"slitherio","slot":"slitherskin","id":"sl-ruby","name":"Ruby Snake","price":750,"icon":"💎","desc":"Gives your Slither.io snake the Ruby Snake skin.","c":"linear-gradient(135deg,#e11d48,#881337)","extra":true,"latest":true},
    {"cat":"slitherio","slot":"slitherskin","id":"sl-tiger","name":"Tiger Snake","price":650,"icon":"🐯","desc":"Gives your Slither.io snake the Tiger Snake skin.","c":"linear-gradient(135deg,#f97316,#ea580c)","extra":true,"latest":true},
    {"cat":"slitherio","slot":"slitherskin","id":"sl-ice","name":"Frost Snake","price":700,"icon":"❄️","desc":"Gives your Slither.io snake the Frost Snake skin.","c":"linear-gradient(135deg,#7dd3fc,#38bdf8)","extra":true,"latest":true},
    {"cat":"slitherio","slot":"slitherskin","id":"sl-galaxy","name":"Galaxy Snake","price":900,"icon":"🌌","desc":"Gives your Slither.io snake the Galaxy Snake skin.","c":"linear-gradient(135deg,#6d28d9,#4c1d95)","extra":true,"latest":true},
    {"cat":"slitherio","slot":"slitherskin","id":"sl-watermelon","name":"Watermelon Snake","price":550,"icon":"🍉","desc":"Gives your Slither.io snake the Watermelon Snake skin.","c":"linear-gradient(135deg,#4ade80,#22c55e)","extra":true,"latest":true},
    {"cat":"slitherio","slot":"slitherhat","id":"slh-fire","name":"Snake Flame","price":450,"icon":"🔥","desc":"Adds flame decoration to your Slither.io snake.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"slitherio","slot":"slitherhat","id":"slh-flower","name":"Snake Rose","price":350,"icon":"🌹","desc":"Adds rose decoration to your Slither.io snake.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"slitherio","slot":"slitherhat","id":"slh-star","name":"Snake Star","price":350,"icon":"⭐","desc":"Adds star decoration to your Slither.io snake.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"slitherio","slot":"slitherhat","id":"slh-wizard","name":"Snake Wizard Hat","price":550,"icon":"🧙","desc":"Adds wizard hat decoration to your Slither.io snake.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"deeeepio","slot":"deepskin","id":"dp-crimson","name":"Crimson Animal","price":650,"icon":"❤️","desc":"Gives your Deeeep.io animal the Crimson Animal pattern.","c":"linear-gradient(135deg,#e11d48,#881337)","extra":true,"latest":true},
    {"cat":"deeeepio","slot":"deepskin","id":"dp-tiger","name":"Tiger Animal","price":650,"icon":"🐯","desc":"Gives your Deeeep.io animal the Tiger Animal pattern.","c":"linear-gradient(135deg,#f97316,#c2410c)","extra":true,"latest":true},
    {"cat":"deeeepio","slot":"deepskin","id":"dp-ice","name":"Frozen Animal","price":750,"icon":"🧊","desc":"Gives your Deeeep.io animal the Frozen Animal pattern.","c":"linear-gradient(135deg,#bae6fd,#0284c7)","extra":true,"latest":true},
    {"cat":"deeeepio","slot":"deepskin","id":"dp-emerald","name":"Emerald Animal","price":700,"icon":"💚","desc":"Gives your Deeeep.io animal the Emerald Animal pattern.","c":"linear-gradient(135deg,#34d399,#065f46)","extra":true,"latest":true},
    {"cat":"deeeepio","slot":"deepskin","id":"dp-coral","name":"Coral Animal","price":600,"icon":"🪸","desc":"Gives your Deeeep.io animal the Coral Animal pattern.","c":"linear-gradient(135deg,#fb7185,#f97316)","extra":true,"latest":true},
    {"cat":"deeeepio","slot":"deephat","id":"dph-crown","name":"Royal Crown","price":550,"icon":"👑","desc":"Puts the Royal Crown on your Deeeep.io animal.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"deeeepio","slot":"deephat","id":"dph-gem","name":"Ruby Tiara","price":650,"icon":"💎","desc":"Puts the Ruby Tiara on your Deeeep.io animal.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"deeeepio","slot":"deephat","id":"dph-star","name":"Starfish Hat","price":350,"icon":"⭐","desc":"Puts the Starfish Hat on your Deeeep.io animal.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"deeeepio","slot":"deephat","id":"dph-shell","name":"Seashell Hat","price":400,"icon":"🐚","desc":"Puts the Seashell Hat on your Deeeep.io animal.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"holeio","slot":"holeskin","id":"ho-crimson","name":"Crimson Portal","price":650,"icon":"❤️","desc":"Surrounds your Hole.io hole with a glowing crimson portal.","c":"linear-gradient(135deg,#f43f5e,#621926)","extra":true,"latest":true},
    {"cat":"holeio","slot":"holeskin","id":"ho-ice","name":"Frozen Portal","price":650,"icon":"❄️","desc":"Surrounds your Hole.io hole with a glowing frozen portal.","c":"linear-gradient(135deg,#38bdf8,#164c63)","extra":true,"latest":true},
    {"cat":"holeio","slot":"holeskin","id":"ho-emerald","name":"Emerald Portal","price":650,"icon":"💚","desc":"Surrounds your Hole.io hole with a glowing emerald portal.","c":"linear-gradient(135deg,#10b981,#064a34)","extra":true,"latest":true},
    {"cat":"holeio","slot":"holeskin","id":"ho-gold","name":"Golden Portal","price":850,"icon":"✨","desc":"Surrounds your Hole.io hole with a glowing golden portal.","c":"linear-gradient(135deg,#eab308,#5e4803)","extra":true,"latest":true},
    {"cat":"pong","slot":"pongball","id":"pb-ruby","name":"Ruby Ball","price":450,"icon":"💎","desc":"Replaces the Pong ball with the Ruby Ball on your screen.","c":"linear-gradient(135deg,#e11d48,#650d20)","extra":true,"latest":true},
    {"cat":"pong","slot":"pongball","id":"pb-tennis","name":"Tennis Ball","price":350,"icon":"🎾","desc":"Replaces the Pong ball with the Tennis Ball on your screen.","c":"linear-gradient(135deg,#d9f99d,#627047)","extra":true,"latest":true},
    {"cat":"pong","slot":"pongball","id":"pb-lava","name":"Lava Ball","price":450,"icon":"🔥","desc":"Replaces the Pong ball with the Lava Ball on your screen.","c":"linear-gradient(135deg,#f97316,#70340a)","extra":true,"latest":true},
    {"cat":"pong","slot":"pongball","id":"pb-moon","name":"Moon Ball","price":400,"icon":"🌙","desc":"Replaces the Pong ball with the Moon Ball on your screen.","c":"linear-gradient(135deg,#e2e8f0,#66686c)","extra":true,"latest":true},
    {"cat":"pong","slot":"pongcourt","id":"pc-crimson","name":"Crimson Velvet Pong Court","price":550,"icon":"🌹","desc":"Changes your Pong court to crimson velvet.","c":"linear-gradient(135deg,#4c0519,#881337)","extra":true,"latest":true},
    {"cat":"pong","slot":"pongcourt","id":"pc-ice","name":"Ice Rink Pong Court","price":550,"icon":"❄️","desc":"Changes your Pong court to ice rink.","c":"linear-gradient(135deg,#164e63,#0e7490)","extra":true,"latest":true},
    {"cat":"pong","slot":"pongcourt","id":"pc-forest","name":"Forest Pong Court","price":500,"icon":"🌲","desc":"Changes your Pong court to forest.","c":"linear-gradient(135deg,#052e16,#14532d)","extra":true,"latest":true},
    {"cat":"groksnake","slot":"snakeskin","id":"sn-crimson","name":"Crimson Serpent","price":450,"icon":"❤️","desc":"Turns your Grok Snake into a crimson serpent.","c":"linear-gradient(135deg,#f43f5e,#881337)","extra":true,"latest":true},
    {"cat":"groksnake","slot":"snakeskin","id":"sn-gold","name":"Golden Serpent","price":650,"icon":"✨","desc":"Turns your Grok Snake into a golden serpent.","c":"linear-gradient(135deg,#facc15,#a16207)","extra":true,"latest":true},
    {"cat":"groksnake","slot":"snakeskin","id":"sn-ice","name":"Ice Serpent","price":550,"icon":"❄️","desc":"Turns your Grok Snake into a ice serpent.","c":"linear-gradient(135deg,#7dd3fc,#0369a1)","extra":true,"latest":true},
    {"cat":"groksnake","slot":"snakeskin","id":"sn-purple","name":"Amethyst Serpent","price":550,"icon":"🔮","desc":"Turns your Grok Snake into a amethyst serpent.","c":"linear-gradient(135deg,#c084fc,#6b21a8)","extra":true,"latest":true},
    {"cat":"groksnake","slot":"snakefood","id":"sf-cherry","name":"Cherry Snack","price":300,"icon":"🍒","desc":"Replaces Grok Snake apples with cherry snacks.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"groksnake","slot":"snakefood","id":"sf-strawberry","name":"Strawberry Snack","price":300,"icon":"🍓","desc":"Replaces Grok Snake apples with strawberry snacks.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"groksnake","slot":"snakefood","id":"sf-cookie","name":"Cookie Snack","price":300,"icon":"🍪","desc":"Replaces Grok Snake apples with cookie snacks.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"groksnake","slot":"snakefood","id":"sf-gem","name":"Gem Snack","price":450,"icon":"💎","desc":"Replaces Grok Snake apples with gem snacks.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true},
    {"cat":"groksnake","slot":"snakeboard","id":"sb-crimson","name":"Crimson Snake Board","price":450,"icon":"🌹","desc":"Changes the Grok Snake board to crimson.","c":"linear-gradient(135deg,#4c0519,#3f0414)","extra":true,"latest":true},
    {"cat":"groksnake","slot":"snakeboard","id":"sb-ice","name":"Frozen Snake Board","price":450,"icon":"❄️","desc":"Changes the Grok Snake board to frozen.","c":"linear-gradient(135deg,#bae6fd,#7dd3fc)","extra":true,"latest":true},
    {"cat":"groksnake","slot":"snakeboard","id":"sb-candy","name":"Candy Snake Board","price":500,"icon":"🍬","desc":"Changes the Grok Snake board to candy.","c":"linear-gradient(135deg,#fbcfe8,#f9a8d4)","extra":true,"latest":true},
    {"cat":"chess","slot":"chessboard","id":"chb-crimson","name":"Crimson Chessboard","price":600,"icon":"🌹","desc":"Changes your chessboard to crimson.","c":"linear-gradient(90deg,#fecdd3 50%,#9f1239 50%)","extra":true,"latest":true,"page":"chess","rules":"#board .sq.l{background:#fecdd3!important;}#board .sq.d{background:#9f1239!important;}#board{border:6px solid #4c0519!important;}"},
    {"cat":"chess","slot":"chessboard","id":"chb-ocean","name":"Ocean Chessboard","price":550,"icon":"🌊","desc":"Changes your chessboard to ocean.","c":"linear-gradient(90deg,#bae6fd 50%,#0369a1 50%)","extra":true,"latest":true,"page":"chess","rules":"#board .sq.l{background:#bae6fd!important;}#board .sq.d{background:#0369a1!important;}#board{border:6px solid #082f49!important;}"},
    {"cat":"chess","slot":"chessboard","id":"chb-amethyst","name":"Amethyst Chessboard","price":650,"icon":"🔮","desc":"Changes your chessboard to amethyst.","c":"linear-gradient(90deg,#e9d5ff 50%,#7e22ce 50%)","extra":true,"latest":true,"page":"chess","rules":"#board .sq.l{background:#e9d5ff!important;}#board .sq.d{background:#7e22ce!important;}#board{border:6px solid #3b0764!important;}"},
    {"cat":"chess","slot":"chesspieces","id":"cps-ruby","name":"Ruby Glow Chess Pieces","price":700,"icon":"❤️","desc":"Adds a ruby glow to the chess pieces.","c":"linear-gradient(135deg,#fb7185,#be123c)","extra":true,"latest":true,"page":"chess","rules":"#board .pc.w svg{filter:drop-shadow(0 0 2px #fb7185) drop-shadow(0 0 5px #fb7185)!important;}#board .pc.b svg{filter:drop-shadow(0 0 2px #be123c) drop-shadow(0 0 5px #be123c)!important;}"},
    {"cat":"chess","slot":"chesspieces","id":"cps-gold","name":"Golden Glow Chess Pieces","price":800,"icon":"✨","desc":"Adds a golden glow to the chess pieces.","c":"linear-gradient(135deg,#fde047,#ca8a04)","extra":true,"latest":true,"page":"chess","rules":"#board .pc.w svg{filter:drop-shadow(0 0 2px #fde047) drop-shadow(0 0 5px #fde047)!important;}#board .pc.b svg{filter:drop-shadow(0 0 2px #ca8a04) drop-shadow(0 0 5px #ca8a04)!important;}"},
    {"cat":"chess","slot":"chesspieces","id":"cps-emerald","name":"Emerald Glow Chess Pieces","price":700,"icon":"💚","desc":"Adds a emerald glow to the chess pieces.","c":"linear-gradient(135deg,#6ee7b7,#059669)","extra":true,"latest":true,"page":"chess","rules":"#board .pc.w svg{filter:drop-shadow(0 0 2px #6ee7b7) drop-shadow(0 0 5px #6ee7b7)!important;}#board .pc.b svg{filter:drop-shadow(0 0 2px #059669) drop-shadow(0 0 5px #059669)!important;}"},
    {"cat":"uno","slot":"unoback","id":"ub-crimson","name":"Crimson Rose UNO Cards","price":450,"icon":"🌹","desc":"Changes the back of Live Uno cards.","c":"linear-gradient(135deg,#9f1239,#4c0519)","extra":true,"latest":true,"page":"uno","rules":".card.back .face{background:repeating-linear-gradient(45deg,#9f1239 0 10px,#4c0519 10px 20px)!important;border-color:#ffe4e6!important;}.card.back .ov{background:#4c0519!important;border:2px solid #ffe4e6!important;}.card.back .sym{color:#ffe4e6!important;}"},
    {"cat":"uno","slot":"unoback","id":"ub-emerald","name":"Emerald UNO Cards","price":400,"icon":"💚","desc":"Changes the back of Live Uno cards.","c":"linear-gradient(135deg,#047857,#064e3b)","extra":true,"latest":true,"page":"uno","rules":".card.back .face{background:repeating-linear-gradient(45deg,#047857 0 10px,#064e3b 10px 20px)!important;border-color:#d1fae5!important;}.card.back .ov{background:#064e3b!important;border:2px solid #d1fae5!important;}.card.back .sym{color:#d1fae5!important;}"},
    {"cat":"uno","slot":"unoback","id":"ub-ocean","name":"Ocean UNO Cards","price":400,"icon":"🌊","desc":"Changes the back of Live Uno cards.","c":"linear-gradient(135deg,#0369a1,#0c4a6e)","extra":true,"latest":true,"page":"uno","rules":".card.back .face{background:repeating-linear-gradient(45deg,#0369a1 0 10px,#0c4a6e 10px 20px)!important;border-color:#e0f2fe!important;}.card.back .ov{background:#0c4a6e!important;border:2px solid #e0f2fe!important;}.card.back .sym{color:#e0f2fe!important;}"},
    {"cat":"uno","slot":"unoface","id":"uf-rounded","name":"Rounded UNO Card Faces","price":350,"icon":"🫧","desc":"Gives Live Uno card faces soft rounded corners and bold lettering.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true,"page":"uno","rules":".card:not(.back){border-radius:18px!important;}.card:not(.back) .ov{border-radius:50%!important;}.card:not(.back) .sym{font-weight:900!important;}"},
    {"cat":"uno","slot":"unoface","id":"uf-classic","name":"Classic Serif UNO Card Faces","price":400,"icon":"🃏","desc":"Gives Live Uno card faces classic serif lettering and a gold outline.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true,"page":"uno","rules":".card:not(.back){border-radius:8px!important;box-shadow:inset 0 0 0 2px #d4a72c!important;}.card:not(.back) .sym{font-family:Georgia,serif!important;font-style:normal!important;}"},
    {"cat":"uno","slot":"unotable","id":"ut-crimson","name":"Crimson Velvet UNO Table","price":500,"icon":"🌹","desc":"Changes the Live Uno table.","c":"radial-gradient(ellipse at center,#881337,#3f0715 75%)","extra":true,"latest":true,"page":"uno","rules":"#game{background:radial-gradient(ellipse at center,#881337,#3f0715 75%)!important;}"},
    {"cat":"uno","slot":"unotable","id":"ut-emerald","name":"Emerald UNO Table","price":450,"icon":"🍀","desc":"Changes the Live Uno table.","c":"radial-gradient(ellipse at center,#065f46,#022c22 75%)","extra":true,"latest":true,"page":"uno","rules":"#game{background:radial-gradient(ellipse at center,#065f46,#022c22 75%)!important;}"},
    {"cat":"puzzles","slot":"tilepuzzle","id":"t2-neon","name":"Neon 2048 Tiles","price":500,"icon":"💡","desc":"Adds a bright crimson glow around 2048 tiles.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true,"page":"2048","rules":".tile{border-radius:8px!important;box-shadow:0 0 0 2px #fb7185,0 0 12px rgba(244,63,94,.7)!important;}"},
    {"cat":"puzzles","slot":"tilepuzzle","id":"t2-gold","name":"Golden 2048 Tiles","price":600,"icon":"✨","desc":"Adds a golden border and shine to 2048 tiles.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true,"page":"2048","rules":".tile{border-radius:12px!important;box-shadow:inset 0 0 0 3px #facc15,inset 0 5px 8px rgba(255,255,255,.4)!important;}"},
    {"cat":"puzzles","slot":"boardpuzzle","id":"b2-crimson","name":"Crimson 2048 Board","price":400,"icon":"🌹","desc":"Changes the colors of the 2048 board.","c":"linear-gradient(135deg,#4c0519,#881337)","extra":true,"latest":true,"page":"2048","rules":".grid{background:#4c0519!important;box-shadow:0 0 0 3px #881337!important;}.cell{background:#881337!important;}"},
    {"cat":"puzzles","slot":"boardpuzzle","id":"b2-ocean","name":"Ocean 2048 Board","price":400,"icon":"🌊","desc":"Changes the colors of the 2048 board.","c":"linear-gradient(135deg,#082f49,#0c4a6e)","extra":true,"latest":true,"page":"2048","rules":".grid{background:#082f49!important;box-shadow:0 0 0 3px #0c4a6e!important;}.cell{background:#0c4a6e!important;}"},
    {"cat":"blast","slot":"blastgems","id":"bg-crystal","name":"Crystal Blocks","price":500,"icon":"💎","desc":"Gives Grok Blast blocks a shiny crystal finish.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true,"page":"grok-blast","rules":".gem{border-radius:20%!important;box-shadow:inset 0 0 0 2px rgba(255,255,255,.75),inset 0 -6px 8px rgba(0,0,0,.25),0 0 8px rgba(255,255,255,.35)!important;}"},
    {"cat":"blast","slot":"blastgems","id":"bg-neon","name":"Neon Blocks","price":550,"icon":"💡","desc":"Adds a glowing outline to Grok Blast blocks.","c":"linear-gradient(135deg,#7f1d36,#2a0b14)","extra":true,"latest":true,"page":"grok-blast","rules":".gem{border-radius:6px!important;box-shadow:inset 0 0 6px #fff,0 0 8px #fb7185!important;}"},
    {"cat":"blast","slot":"blastboard","id":"bb-crimson","name":"Crimson Blast Board","price":400,"icon":"🌹","desc":"Changes the Grok Blast board.","c":"linear-gradient(135deg,#3f0715,#7c1028)","extra":true,"latest":true,"page":"grok-blast","rules":"#board{background:#3f0715!important;border:4px solid #e11d48!important;}#board .cell:not(.filled){background:rgba(255,255,255,.06)!important;}"},
    {"cat":"blast","slot":"blastboard","id":"bb-ocean","name":"Ocean Blast Board","price":400,"icon":"🌊","desc":"Changes the Grok Blast board.","c":"linear-gradient(135deg,#082f49,#085b80)","extra":true,"latest":true,"page":"grok-blast","rules":"#board{background:#082f49!important;border:4px solid #0ea5e9!important;}#board .cell:not(.filled){background:rgba(255,255,255,.06)!important;}"},
    {"cat":"contexto","slot":"contextotheme","id":"cx-crimson","name":"Contexto Crimson Library","price":450,"icon":"📚","desc":"Changes Contexto to the Crimson Library theme.","c":"linear-gradient(135deg,#3f0d1c,#1c060d)","extra":true,"latest":true,"page":"contexto","rules":"body{background:#1c060d!important;color:#fff!important;}.card,.top{background:#3f0d1c!important;border-color:#e11d48!important;}.guess,#guess{background:#6b142c!important;border-color:#e11d48!important;}.gword{font-family:Georgia,serif!important;}"},
    {"cat":"contexto","slot":"contextotheme","id":"cx-ocean","name":"Contexto Deep Ocean","price":450,"icon":"🌊","desc":"Changes Contexto to the Deep Ocean theme.","c":"linear-gradient(135deg,#082f49,#041c2c)","extra":true,"latest":true,"page":"contexto","rules":"body{background:#041c2c!important;color:#fff!important;}.card,.top{background:#082f49!important;border-color:#0ea5e9!important;}.guess,#guess{background:#0c4a6e!important;border-color:#0ea5e9!important;}.gword{font-family:inherit!important;}"},
    {"cat":"contexto","slot":"contextotheme","id":"cx-amethyst","name":"Contexto Amethyst","price":500,"icon":"🔮","desc":"Changes Contexto to the Amethyst theme.","c":"linear-gradient(135deg,#2e1065,#160b26)","extra":true,"latest":true,"page":"contexto","rules":"body{background:#160b26!important;color:#fff!important;}.card,.top{background:#2e1065!important;border-color:#a855f7!important;}.guess,#guess{background:#3b0764!important;border-color:#a855f7!important;}.gword{font-family:inherit!important;}"},
    {"id":"ts-celestial","cat":"tankio","slot":"tankskin","name":"Celestial Emperor Tank","price":100000,"icon":"👑","c":"#fde68a","eliteColor":"#facc15","desc":"Ivory and gold armor with radiant wings, a diamond core, and orbiting stars.","elite":true,"latest":true},
    {"id":"sl-phoenix","cat":"slitherio","slot":"slitherskin","name":"Eternal Phoenix Serpent","price":75000,"icon":"🔥","c":"#fb923c","eliteColor":"#fb923c","extra":true,"desc":"A blazing phoenix serpent with golden feathers, glowing embers, and a fiery aura.","elite":true,"latest":true},
    {"id":"ho-singularity","cat":"holeio","slot":"holeskin","name":"Cosmic Singularity","price":60000,"icon":"🌌","c":"#a855f7","eliteColor":"#c084fc","extra":true,"desc":"Turns your hole into a swirling black hole with a blazing accretion disk and orbiting crystals.","elite":true,"latest":true},
    {"id":"ts-void","cat":"tankio","slot":"tankskin","name":"Void Reaper Tank","price":50000,"icon":"⚡","c":"#7c3aed","eliteColor":"#a855f7","desc":"Obsidian armor with violet energy blades, a glowing core, and rotating arcane runes.","elite":true,"latest":true},
    {"id":"sl-prism","cat":"slitherio","slot":"slitherskin","name":"Prismatic Dragon Serpent","price":45000,"icon":"💎","c":"#67e8f9","eliteColor":"#67e8f9","extra":true,"desc":"Faceted rainbow crystal scales that shimmer with traveling sparkles.","elite":true,"latest":true},
    {"id":"fr-sovereign","cat":"account","slot":"frame","name":"Sovereign Sun Frame","price":40000,"icon":"👑","c":"#facc15","eliteColor":"#facc15","extra":true,"desc":"A rotating double halo of golden light crowned with a royal crest around your avatar.","elite":true,"latest":true},
    {"id":"dp-leviathan","cat":"deeeepio","slot":"deepskin","name":"Abyssal Leviathan","price":35000,"icon":"🔱","c":"#06b6d4","eliteColor":"#22d3ee","extra":true,"desc":"Bioluminescent ocean armor with glowing markings and orbiting pearls for your Deeeep.io animal.","elite":true,"latest":true},
    {"id":"hb-celestial","cat":"account","slot":"hubbg","name":"Celestial Aurora","price":30000,"icon":"🌠","c":"radial-gradient(1.5px 1.5px at 12% 18%,#fff 98%,transparent),radial-gradient(1px 1px at 32% 65%,#e0f2fe 98%,transparent),radial-gradient(2px 2px at 72% 28%,#fef3c7 98%,transparent),radial-gradient(1px 1px at 88% 78%,#fff 98%,transparent),radial-gradient(ellipse at 18% 12%,rgba(16,185,129,.38),transparent 48%),radial-gradient(ellipse at 78% 20%,rgba(168,85,247,.48),transparent 52%),radial-gradient(ellipse at 55% 85%,rgba(14,165,233,.35),transparent 55%),linear-gradient(135deg,#030712,#11103a,#042f3c,#160b32)","eliteColor":"#818cf8","extra":true,"desc":"Optional scenery for the hub, shop, settings, messages, and game menus. Combines with your theme color.","elite":true,"latest":true},
    {"id":"tb-supernova","cat":"tankio","slot":"tanktrail","name":"Supernova Comet Shells","price":25000,"icon":"☄️","c":"#f472b6","eliteColor":"#f472b6","desc":"Every shot becomes a brilliant star with a long, multicolored comet trail. Visual effect only.","elite":true,"latest":true},
    {"id":"fr-eclipse","cat":"account","slot":"frame","name":"Eclipse Throne Frame","price":22500,"icon":"🌑","c":"#8b5cf6","eliteColor":"#e879f9","extra":true,"desc":"A dark eclipse surrounded by counter-rotating violet and pink energy rings.","elite":true,"latest":true},
    {"id":"tt-cosmos","cat":"account","slot":"title","name":"Emperor of the Cosmos","label":"👑 Emperor of the Cosmos","price":20000,"icon":"👑","c":"#f59e0b","eliteColor":"#fbbf24","desc":"An animated royal title displayed beside your name.","elite":true,"latest":true},
    {"id":"cu-sovereign","cat":"account","slot":"cursor","name":"Sovereign Diamond Cursor","price":17500,"icon":"💎","c":"#67e8f9","eliteColor":"#67e8f9","extra":true,"page":"hub","desc":"A faceted diamond cursor that leaves a sparkling trail and bursts of stars when you click on the hub.","rules":"body.cd,body.cd *{cursor:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2240%22%20height%3D%2240%22%20viewBox%3D%220%200%2040%2040%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22d%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%23ffffff%22%2F%3E%3Cstop%20offset%3D%22.35%22%20stop-color%3D%22%2367e8f9%22%2F%3E%3Cstop%20offset%3D%22.7%22%20stop-color%3D%22%23a78bfa%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23f0abfc%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Cpath%20d%3D%22M3%202L27%205L36%2017L18%2036L5%2025Z%22%20fill%3D%22url(%23d)%22%20stroke%3D%22%23fff7cc%22%20stroke-width%3D%222%22%20stroke-linejoin%3D%22round%22%2F%3E%3Cpath%20d%3D%22M3%202L18%2016L27%205M18%2016L36%2017M18%2016L18%2036M18%2016L5%2025%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%221.3%22%20opacity%3D%22.85%22%2F%3E%3C%2Fsvg%3E\") 3 3, auto!important;}","elite":true,"latest":true},
    {"id":"nc-holographic","cat":"account","slot":"name","name":"Holographic Prism Name","price":15000,"icon":"✨","c":"#67e8f9","eliteColor":"#f0abfc","desc":"Your name flows through glowing holographic colors.","elite":true,"latest":true},
    {"id":"tr-aurora","cat":"toursim","slot":"tourtrail","name":"Aurora Crown Golf Trail","price":15000,"icon":"🏌️","c":"#34d399","eliteColor":"#34d399","desc":"Leaves a glowing, multicolored aurora ribbon behind your Tour Sim golf shots.","elite":true,"latest":true},
  ];
  var byId = {}; ITEMS.forEach(function (i) { byId[i.id] = i; });
  var state = { owned: {}, eq: {} }, subs = [], db = null, uid = null, readyP = null, all = null, allSubs = [];

  function load(src) { return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  function emit() { subs.forEach(function (f) { try { f(state); } catch (e) {} }); applyLocal(); }
  function ready() {
    if (readyP) return readyP;
    readyP = (async function () {
      var GA = window.GrokAuth; if (!GA || !GA.whenReady) return null;
      await GA.whenReady();
      if (!GA.usesOnlineAccounts || !GA.usesOnlineAccounts() || !window.firebase) return null;
      if (!firebase.database) await load("https://www.gstatic.com/firebasejs/" + (firebase.SDK_VERSION || "11.6.0") + "/firebase-database-compat.js");
      db = firebase.database();
      uid = GA.currentUid && GA.currentUid();
      db.ref("shop").on("value", function (s) { all = s.val() || {}; allSubs.forEach(function (f) { try { f(all); } catch (e) {} }); decorate(); }, function () {});
      if (uid) db.ref("shop/" + uid).on("value", function (s) {
        var v = s.val() || {}; state = { owned: v.owned || {}, eq: v.eq || {} }; themeLoaded = true; emit();
      });
      else syncTheme();

      // Follow account changes so a purchased theme never carries over to another player.
      if (firebase.auth) firebase.auth().onAuthStateChanged(function (user) {
        var next = user ? user.uid : null;
        if (themeOtherRef && next === themeOtherUid) return;
        if (themeOtherRef) { themeOtherRef.off("value", themeOtherCb); themeOtherRef = null; }
        themeOtherUid = next;
        if (!next) {
          if (window.GrokSettings && GrokSettings.syncShopTheme) GrokSettings.syncShopTheme(null, null);
        } else if (next !== uid) {
          themeOtherRef = db.ref("shop/" + next);
          themeOtherCb = function (snap) {
            var current = GA.currentUid && GA.currentUid();
            if (current !== next) return;
            var v = snap.val() || {}, it = byId[(v.eq || {}).accent];
            setTheme(next, it && it.slot === "accent" && (v.owned || {})[it.id] ? it : null);
            if (window.GGTheme) {
              var bg = byId[(v.eq || {}).hubbg];
              window.GGTheme.syncBackground(next, bg && bg.slot === "hubbg" && (v.owned || {})[bg.id] ? bg.id : null);
            }
          };
          themeOtherRef.on("value", themeOtherCb);
        } else if (themeLoaded) syncTheme();
      });
      return { db: db, uid: uid };
    })().catch(function () { return null; });
    return readyP;
  }
  function owns(id) { var it = byId[id]; return !!it && (it.free || !!state.owned[id]); }
  function equipped(slot) { var id = state.eq[slot]; return id && owns(id) ? byId[id] : null; }

  var buying = {};
  function notifyBalance(xp) {
    try { window.dispatchEvent(new CustomEvent("grok-shop-balance-change", { detail: { xp: xp } })); } catch (e) {}
  }
  async function buy(id) {
    var it = byId[id]; if (!it) throw new Error("Unknown item");
    var r = await ready(); if (!r || !uid) throw new Error("Sign in on the online site to use the shop");
    if (owns(id)) return true;
    if (buying[id]) return buying[id];
    buying[id] = (async function () {
      var finalXp = null;
      if (!it.free && it.price > 0) {
        var GA = window.GrokAuth, fdb = GA.firestore && GA.firestore(); if (!fdb) throw new Error("Shop unavailable");
        var ref = fdb.collection("pass").doc(uid);
        var today = GA.etDay ? GA.etDay() : Math.floor((Date.now() - 18000000) / 86400000);
        var curSeason = GA.etSeason ? GA.etSeason() : "";
        var curName = (GA.currentUsername && GA.currentUsername()) || "";
        var adj = 0;
        try { adj = Math.floor(Number((await db.ref("casinoplay/" + uid + "/adj").get()).val()) || 0); } catch (e) { adj = 0; }
        try {
          var pre = await ref.get();
          if (pre.exists) {
            var po = pre.data();
            if (curName && po.name !== curName) {
              try { await ref.update({ name: curName, updatedAt: Date.now() }); } catch (e) {}
            }
            if (typeof po.day === "number" && po.day < today) {
              await fdb.runTransaction(async function (tx) {
                var s0 = await tx.get(ref); if (!s0.exists) return;
                var o0 = s0.data(); if (typeof o0.day !== "number" || o0.day >= today) return;
                var sameSeason = !curSeason || o0.season === curSeason;
                var nextN = o0.day === today - 1 ? (Number(o0.n) || 0) + 1 : 1;
                var nextBest = Math.max(Number(o0.best) || 0, nextN);
                var nextDays = sameSeason ? (Number(o0.days) || 0) + 1 : 1;
                var nextXp0 = sameSeason ? Math.max(0, Math.floor(Number(o0.xp) || 0)) : 0;
                var nextTop0 = Math.max(Number(o0.top) || 0, nextXp0);
                tx.set(ref, Object.assign({}, o0, {
                  name: curName || o0.name,
                  season: curSeason || o0.season,
                  day: today,
                  days: nextDays,
                  dayXp: 0,
                  xp: nextXp0,
                  top: nextTop0,
                  n: nextN,
                  best: nextBest,
                  updatedAt: Date.now()
                }));
              });
            }
          }
        } catch (e) {}
        var appliedAdj = 0;
        await fdb.runTransaction(async function (tx) {
          var snap = await tx.get(ref);
          if (!snap.exists) throw new Error("Play once to start your Season XP");
          var o = snap.data(), cur = Math.floor(Number(o.xp) || 0);
          if (curSeason && o.season !== curSeason) throw new Error("Season is rolling over, try again soon");
          var effective = Math.max(0, cur + adj);
          if (effective < it.price) throw new Error("Not enough XP (" + (it.price - effective).toLocaleString() + " more needed)");
          var nextXp = Math.max(0, effective - it.price);
          var nextTop = Math.max(Number(o.top) || 0, nextXp);
          var n = Object.assign({}, o, { name: curName || o.name, xp: nextXp, top: nextTop, updatedAt: Date.now() });
          tx.set(ref, n);
          appliedAdj = adj;
          finalXp = nextXp;
        });
        if (appliedAdj) {
          try { await db.ref("casinoplay/" + uid + "/adj").transaction(function (v) { return (Number(v) || 0) - appliedAdj; }); } catch (e) {}
        }
      }
      await db.ref("shop/" + uid + "/owned/" + id).set(true);
      if (!it.unlock) await db.ref("shop/" + uid + "/eq/" + it.slot).set(id);
      state.owned[id] = true;
      if (!it.unlock) state.eq[it.slot] = id;
      themeLoaded = true;
      emit();
      if (finalXp !== null) notifyBalance(finalXp);
      return true;
    })().finally(function () { delete buying[id]; });
    return buying[id];
  }
  async function equip(slot, id) {
    var r = await ready(); if (!r || !uid) return false;
    if (id && !owns(id)) return false;
    if (id && (!byId[id] || byId[id].slot !== slot)) return false;
    if (id) await db.ref("shop/" + uid + "/eq/" + slot).set(id);
    else await db.ref("shop/" + uid + "/eq/" + slot).remove();
    if (id) state.eq[slot] = id; else delete state.eq[slot];
    themeLoaded = true;
    emit();
    return true;
  }

  /* ---------- cosmetics applied on this page ---------- */
  function nameCss(it) {
    if (!it) return "";
    if (it.id === "nc-holographic") return "color:#67e8f9!important;-webkit-text-fill-color:currentColor!important;font-weight:900;animation:gsEliteName 4s linear infinite";
    if (it.c === "rainbow") return "background:linear-gradient(90deg,#ff4d4d,#ffd24a,#3ddc84,#4fc3f7,#b26bff);-webkit-background-clip:text;background-clip:text;color:transparent!important;font-weight:900";
    return "color:" + it.c + "!important;text-shadow:0 0 8px " + it.c + "66";
  }
  function titleHtml(it) { return it ? '<span class="gs-title' + (it.elite ? ' gs-elite-title' : '') + '">' + it.label + "</span>" : ""; }
  function injectCss() {
    if (document.getElementById("gs-css")) return;
    var s = document.createElement("style"); s.id = "gs-css";
    s.textContent = ".gs-title{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#06131f;background:linear-gradient(90deg,#f5c542,#ffe9a3);vertical-align:middle;white-space:nowrap}";
    document.head.appendChild(s);
  }

  /* Additional cosmetics. Ownership and equipment use the existing shop records. */
  var cosmeticPage = (location.pathname.match(/\/games\/([a-z0-9-]+)(?:\/|$)/) || [])[1] || "hub";
  var cosmeticSlots = [];
  ITEMS.forEach(function (it) { if (it.extra && cosmeticSlots.indexOf(it.slot) < 0) cosmeticSlots.push(it.slot); });
  function profileCosmetic(u, slot) {
    var v = u === uid ? state : (all && all[u]);
    if (!v) return null;
    var id = (v.eq || {})[slot], it = byId[id];
    return it && it.slot === slot && (it.free || (v.owned || {})[id]) ? it : null;
  }
  function decorateAvatars() {
    document.querySelectorAll("[data-av-uid]").forEach(function (el) {
      var u = el.getAttribute("data-av-uid");
      var frame = profileCosmetic(u, "frame"), av = profileCosmetic(u, "avatar"), col = profileCosmetic(u, "avcolor");
      var sig = [frame && frame.id || "", av && av.id || "", col && col.id || ""].join("|");
      if ((el.getAttribute("data-av-shop") || "") === sig || (!el.hasAttribute("data-av-shop") && sig === "||")) return;
      el.setAttribute("data-av-shop", sig);
      el.querySelectorAll(":scope > .gs-av-picture,:scope > .gs-av-badge,:scope > .gs-elite-frame").forEach(function (n) { n.remove(); });
      if (!el.hasAttribute("data-av-original")) {
        var original = "";
        el.childNodes.forEach(function (n) { if (n.nodeType === 3) original += n.textContent; });
        el.setAttribute("data-av-original", original);
        el.setAttribute("data-av-style", el.getAttribute("style") || "");
      }
      el.setAttribute("style", el.getAttribute("data-av-style"));
      el.removeAttribute("data-shop-frame");
      var text = el.getAttribute("data-av-original");
      el.childNodes.forEach(function (n) { if (n.nodeType === 3) n.textContent = av ? "" : text; });
      if (col) el.style.background = col.c;
      if (av) {
        var pic = document.createElement("span"); pic.className = "gs-av-picture"; pic.textContent = av.icon; pic.setAttribute("aria-hidden","true"); el.insertBefore(pic,el.firstChild);
      }
      if (frame) {
        el.setAttribute("data-shop-frame", frame.id);
        if (frame.elite) {
          var er = document.createElement("span"); er.className = "gs-elite-frame gs-elite-" + frame.id; er.setAttribute("aria-hidden","true");
          if (frame.id === "fr-sovereign") {
            sovereignStyle();
            er.className += " gs-sun";
            er.setAttribute("data-ggt-preserve", "");
            er.innerHTML = sovereignFrameHtml;
          } else er.innerHTML = '<i></i><i></i>';
          el.appendChild(er);
        }
        if (frame.id !== "fr-pixel" && frame.id !== "fr-sovereign") {
          var badge = document.createElement("span"); badge.className = "gs-av-badge"; badge.textContent = frame.icon; badge.setAttribute("aria-hidden","true"); el.appendChild(badge);
        }
      }
    });
  }
  function applyChessAnimals() {
    if (cosmeticPage !== "chess") return;
    var animal = equipped("chesspieces");
    document.querySelectorAll("#board .pc").forEach(function (pc) {
      var old = pc.querySelector(".gs-animal");
      var p = pc.getAttribute("data-piece");
      if (animal && animal.id === "cp-animal" && p) {
        if (!old) {
          var names = {k:"🦁",q:"🐘",r:"🦏",b:"🦉",n:"🐴",p:"🐭"};
          old = document.createElement("span"); old.className = "gs-animal";
          old.textContent = names[p.toLowerCase()] || "";
          old.style.cssText = "display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;font-size:clamp(18px,4vh,34px);" +
            (p === p.toUpperCase() ? "background:#fff7ed;border:2px solid #fff;" : "background:#27272a;border:2px solid #111;");
          Array.prototype.forEach.call(pc.querySelectorAll("svg"), function (svg) { svg.style.display = "none"; });
          pc.appendChild(old);
        }
      } else if (old) {
        old.remove();
        Array.prototype.forEach.call(pc.querySelectorAll("svg"), function (svg) { svg.style.display = ""; });
      }
    });
  }
  function applyCosmetics() {
    if (!document.head) return;
    var st = document.getElementById("gs-extra-css");
    if (!st) { st = document.createElement("style"); st.id = "gs-extra-css"; document.head.appendChild(st); }
    var css = ".gs-av-badge{position:absolute;top:-.48em;left:50%;transform:translateX(-50%);font-size:.85em;line-height:1;pointer-events:none;z-index:2;}" +
      ".gs-av-picture{pointer-events:none;}" +
      "[data-shop-frame=fr-crown]{box-shadow:0 0 0 2px #3b2505,0 0 0 5px #facc15,0 0 12px 5px rgba(250,204,21,.55)!important;}" +
      "[data-shop-frame=fr-flower]{box-shadow:0 0 0 2px #fff1f2,0 0 0 5px #f472b6,0 0 0 7px #86efac!important;}" +
      "[data-shop-frame=fr-pixel]{border-radius:3px!important;box-shadow:0 0 0 3px #111827,0 0 0 6px #a3e635!important;}";
    css += "[data-shop-frame=fr-crimson]{box-shadow:0 0 0 2px #3f0715,0 0 0 5px #ef3b4c,0 0 14px 5px rgba(239,59,76,.7)!important;}[data-shop-frame=fr-ruby]{box-shadow:0 0 0 2px #ffe4e6,0 0 0 5px #e11d48,0 0 0 7px #881337!important;}[data-shop-frame=fr-rose]{box-shadow:0 0 0 2px #fff1f2,0 0 0 5px #fb7185,0 0 0 7px #be123c!important;}[data-shop-frame=fr-silver]{box-shadow:0 0 0 2px #334155,0 0 0 5px #e2e8f0,0 0 10px 4px rgba(226,232,240,.5)!important;}[data-shop-frame=fr-ice]{box-shadow:0 0 0 2px #ecfeff,0 0 0 5px #67e8f9,0 0 14px 5px rgba(103,232,249,.65)!important;}[data-shop-frame=fr-forest]{box-shadow:0 0 0 2px #052e16,0 0 0 5px #22c55e,0 0 0 7px #bbf7d0!important;}[data-shop-frame=fr-galaxy]{box-shadow:0 0 0 2px #1e1b4b,0 0 0 5px #8b5cf6,0 0 0 7px #ec4899,0 0 14px 7px rgba(139,92,246,.55)!important;}[data-shop-frame=fr-lightning]{box-shadow:0 0 0 2px #1e1b4b,0 0 0 4px #fde047,0 0 0 6px #38bdf8!important;}[data-shop-frame=fr-heart]{box-shadow:0 0 0 3px #fbcfe8,0 0 0 6px #ec4899!important;}[data-shop-frame=fr-dragon]{box-shadow:0 0 0 2px #111827,0 0 0 5px #b91c1c,0 0 0 7px #f59e0b,0 0 14px 7px rgba(185,28,28,.6)!important;}";
    cosmeticSlots.forEach(function (slot) {
      var it = equipped(slot);
      if (it) document.documentElement.setAttribute("data-shop-" + slot, it.id);
      else document.documentElement.removeAttribute("data-shop-" + slot);
      if (it && it.rules && it.page === cosmeticPage) css += it.rules.split("}").filter(Boolean).map(function (rule) { var at = rule.indexOf("{"); var selectors = rule.slice(0, at); return selectors.split(",").map(function (sel) { return 'html[data-shop-' + it.slot + '="' + it.id + '"] ' + sel.trim(); }).join(",") + rule.slice(at) + "}"; }).join("");
    });
    css += eliteCss;
    if (st.textContent !== css) st.textContent = css;
    decorateAvatars();
    applyChessAnimals();
  }
  function cosmeticEmoji(g, emoji, x, y, size) {
    g.save(); g.font = Math.max(1,size) + "px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(emoji,x,y); g.restore();
  }
  var cosmeticSprites = {};
  function slitherSprites(id) {
    if (cosmeticSprites[id]) return cosmeticSprites[id];
    if (id === "sl-phoenix" || id === "sl-prism") return (cosmeticSprites[id] = eliteSnakeSprites(id));
    var out = [];
    for (var k=0;k<3;k++) {
      var c=document.createElement("canvas"); c.width=c.height=64; var g=c.getContext("2d");
      var customSlither={"sl-ruby":{"a":"#e11d48","b":"#881337","d":"#fda4af","pat":"gem"},"sl-tiger":{"a":"#f97316","b":"#ea580c","d":"#1c1917","pat":"stripe"},"sl-ice":{"a":"#7dd3fc","b":"#38bdf8","d":"#f0f9ff","pat":"gem"},"sl-galaxy":{"a":"#6d28d9","b":"#4c1d95","d":"#f5d0fe","pat":"dots"},"sl-watermelon":{"a":"#4ade80","b":"#22c55e","d":"#14532d","pat":"stripe"}}[id];
      if(customSlither){
        g.fillStyle=k===1?customSlither.b:customSlither.a;g.strokeStyle="#180b10";g.lineWidth=3;
        g.beginPath();g.arc(32,32,28,0,Math.PI*2);g.fill();g.stroke();
        g.save();g.clip();g.fillStyle=customSlither.d;g.strokeStyle=customSlither.d;g.lineWidth=6;
        if(customSlither.pat==="stripe"){for(var sx=14;sx<=50;sx+=18){g.beginPath();g.moveTo(sx,0);g.lineTo(sx+8,32);g.lineTo(sx,64);g.stroke();}}
        else if(customSlither.pat==="dots"){[[18,20],[42,17],[30,34],[47,44],[18,47]].forEach(function(p){g.beginPath();g.arc(p[0],p[1],3.5,0,Math.PI*2);g.fill();});}
        else{g.beginPath();g.moveTo(32,12);g.lineTo(49,32);g.lineTo(32,52);g.lineTo(15,32);g.closePath();g.fill();}
        g.restore();
      }else if(id==="sl-dragon"){
        g.fillStyle=k===1?"#15803d":"#166534";g.strokeStyle="#052e16";g.lineWidth=3;
        g.beginPath();g.arc(32,32,28,0,Math.PI*2);g.fill();g.stroke();
        g.fillStyle="#bef264";g.beginPath();g.moveTo(32,3);g.lineTo(43,25);g.lineTo(32,34);g.lineTo(21,25);g.closePath();g.fill();
        g.strokeStyle="#4ade80";g.lineWidth=3;g.beginPath();g.arc(22,39,9,0,Math.PI);g.moveTo(51,39);g.arc(42,39,9,0,Math.PI);g.stroke();
      }else if(id==="sl-robot"){
        g.fillStyle=k===1?"#64748b":"#94a3b8";g.strokeStyle="#1e293b";g.lineWidth=4;
        g.fillRect(5,5,54,54);g.strokeRect(5,5,54,54);
        g.fillStyle="#22d3ee";g.fillRect(23,12,18,40);
        g.fillStyle="#e2e8f0";[[13,13],[51,13],[13,51],[51,51]].forEach(function(p){g.fillRect(p[0]-3,p[1]-3,6,6);});
      }else{
        g.fillStyle="#c98242";g.beginPath();g.arc(32,32,29,0,Math.PI*2);g.fill();
        g.fillStyle=k===1?"#f9a8d4":"#f472b6";g.beginPath();g.arc(32,29,25,0,Math.PI*2);g.fill();
        g.fillStyle="#783f24";g.beginPath();g.arc(32,32,9,0,Math.PI*2);g.fill();
        g.strokeStyle="#fff7ed";g.lineWidth=3;
        for(var j=0;j<6;j++){var a=j*1.05+k;g.beginPath();g.moveTo(32+Math.cos(a)*15,32+Math.sin(a)*15);g.lineTo(32+Math.cos(a)*21,32+Math.sin(a)*21);g.stroke();}
      }
      out.push(c);
    }
    cosmeticSprites[id]=out;return out;
  }

  var themeLoaded = false, themeOtherRef = null, themeOtherUid = null, themeOtherCb = null;
  function setTheme(userId, it) {
    if (window.GrokSettings && GrokSettings.syncShopTheme)
      GrokSettings.syncShopTheme(userId, it ? { id: it.id, color: it.c } : null);
  }
  function syncTheme() {
    var GA = window.GrokAuth;
    var current = GA && GA.currentUid && GA.currentUid();
    if (!uid || current !== uid) return;
    var it = equipped("accent");
    setTheme(uid, it && it.slot === "accent" && state.owned[it.id] ? it : null);
    if (window.GGTheme) {
      var bg = equipped("hubbg");
      window.GGTheme.syncBackground(uid, bg && bg.slot === "hubbg" && state.owned[bg.id] ? bg.id : null);
    }
  }

  function applyLocal() {
    applyCosmetics();
    injectCss();
    if (themeLoaded) syncTheme();
    var acc = equipped("accent"), root = document.documentElement;
    var col = acc ? acc.c : null;
    if (!window.GGTheme) ["--pink", "--pink2", "--cyan", "--cyan2", "--accent"].forEach(function (v) { if (col) root.style.setProperty(v, col); else root.style.removeProperty(v); });
    decorate();
  }
  function styleOf(u) {
    var v = (u && u === uid) ? state : (all && all[u]); if (!v) return null;
    var eq = v.eq || {}, owned = v.owned || {};
    var nm = byId[eq.name], tt = byId[eq.title];
    return { name: nm && (nm.free || owned[nm.id]) ? nm : null, title: tt && (tt.free || owned[tt.id]) ? tt : null };
  }
  function paint(el, st, key) {
    if (!el) return;
    var sig = st ? ((st.name && st.name.id) || "") + "|" + ((st.title && st.title.id) || "") : "";
    if (el.getAttribute("data-gs") === sig) return;
    el.setAttribute("data-gs", sig);
    el.style.cssText = el.style.cssText.replace(/\/\*gs\*\/[\s\S]*$/, "");
    if (st && st.name) el.setAttribute("style", (el.getAttribute("style") || "") + ";/*gs*/" + nameCss(st.name));
    var old = el.parentElement && el.parentElement.querySelector(':scope > .gs-title[data-for="' + key + '"]');
    if (old) old.remove();
    if (st && st.title) { var sp = document.createElement("span"); sp.innerHTML = titleHtml(st.title); sp = sp.firstChild; sp.setAttribute("data-for", key); el.insertAdjacentElement("afterend", sp); }
  }
  function decorate() {
    decorateAvatars();
    applyChessAnimals();
    injectCss();
    var me = document.querySelector(".mc-name");
    if (me && uid) paint(me, styleOf(uid), "me");
    if (!all) return;
    document.querySelectorAll('a.row[href*="u="]').forEach(function (a) {
      var m = /[?&]u=([^&]+)/.exec(a.getAttribute("href") || ""); if (!m) return;
      var u = decodeURIComponent(m[1]); paint(a.querySelector(".nm"), styleOf(u), u);
    });
  }
  var dq = false;
  new MutationObserver(function () { if (dq) return; dq = true; setTimeout(function () { dq = false; decorate(); }, 150); }).observe(document.documentElement, { childList: true, subtree: true });

  /* ---------- Elite Vault cosmetics ---------- */
  var ET = Math.PI * 2;
  function eCircle(g, x, y, r, fill, stroke, lw) {
    g.beginPath(); g.arc(x, y, Math.max(.1, r), 0, ET);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.stroke(); }
  }
  function eStar(g, x, y, R, fill, points, rot, inner) {
    points = points || 5; rot = rot || 0;
    g.beginPath();
    for (var i = 0; i < points * 2; i++) {
      var a = rot - Math.PI / 2 + i * Math.PI / points, rr = i % 2 ? R * (inner || .42) : R;
      if (i === 0) g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      else g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g.closePath(); g.fillStyle = fill; g.fill();
  }
  function eGem(g, x, y, r, fill, stroke) {
    g.beginPath(); g.moveTo(x, y-r); g.lineTo(x+r*.72,y-r*.25); g.lineTo(x+r*.48,y+r*.65); g.lineTo(x,y+r); g.lineTo(x-r*.48,y+r*.65); g.lineTo(x-r*.72,y-r*.25); g.closePath();
    g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=Math.max(1,r*.13);g.stroke();}
    g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.72,y-r*.25);g.lineTo(x,y);g.lineTo(x-r*.72,y-r*.25);g.closePath();g.fillStyle="rgba(255,255,255,.65)";g.fill();
  }
  var eliteGlows = {};
  function eGlow(g, x, y, r, color, alpha) {
    var c = eliteGlows[color];
    if (!c) {
      c = document.createElement("canvas"); c.width = c.height = 64;
      var q = c.getContext("2d"), gr = q.createRadialGradient(32,32,0,32,32,32);
      gr.addColorStop(0,color+"cc");gr.addColorStop(.4,color+"55");gr.addColorStop(1,color+"00");
      q.fillStyle=gr;q.fillRect(0,0,64,64);eliteGlows[color]=c;
    }
    var old=g.globalAlpha;g.globalAlpha=old*(alpha==null?1:alpha);g.drawImage(c,x-r,y-r,r*2,r*2);g.globalAlpha=old;
  }
  function eTime(){return performance.now()/1000;}

  function eliteTankBack(g,id,r,a){
    var t=eTime(),gold=id==="ts-celestial";
    g.save();
    eGlow(g,0,0,r*1.95,gold?"#facc15":"#a855f7",.8);
    g.save();g.rotate(a);
    for(var side=-1;side<=1;side+=2){
      g.save();g.scale(1,side);
      for(var i=3;i>=0;i--){
        var flap=Math.sin(t*3)*.07;
        g.save();g.translate(-r*.15,r*.35);g.rotate(-.15+i*.32+flap);
        var len=r*(1.65-i*.2);
        g.beginPath();g.moveTo(r*.25,0);
        if(gold){
          g.quadraticCurveTo(r*.1,len*.75,-r*.65,len);
          g.quadraticCurveTo(-r*.55,len*.35,-r*.65,0);
        }else{
          g.lineTo(-r*.15,len*.55);g.lineTo(-r*.85,len);
          g.lineTo(-r*.55,len*.3);g.lineTo(-r*.75,0);
        }
        g.closePath();
        var wg=g.createLinearGradient(0,0,-r*.4,len);
        wg.addColorStop(0,gold?"#b77912":"#3b0764");
        wg.addColorStop(.55,gold?"#fde047":"#a855f7");
        wg.addColorStop(1,gold?"#fffbeb":"#f0abfc");
        g.fillStyle=wg;g.fill();g.strokeStyle=gold?"#92400e":"#1e1035";g.lineWidth=Math.max(1,r*.06);g.stroke();
        g.restore();
      }
      g.restore();
    }
    g.restore();
    g.save();g.rotate(t*(gold?.7:-1));
    g.strokeStyle=gold?"rgba(255,236,153,.9)":"rgba(216,180,254,.9)";g.lineWidth=Math.max(1,r*.065);
    g.setLineDash([r*.45,r*.18,r*.12,r*.18]);g.beginPath();g.arc(0,0,r*1.35,0,ET);g.stroke();g.setLineDash([]);
    for(var j=0;j<4;j++){
      var ang=j*ET/4,ox=Math.cos(ang)*r*1.55,oy=Math.sin(ang)*r*1.55;
      if(gold)eStar(g,ox,oy,r*.22,"#fff7cc",5,t);
      else eGem(g,ox,oy,r*.2,"#e879f9","#3b0764");
    }
    g.restore();g.restore();
  }
  function eliteTankBody(g,id,r,a){
    var gold=id==="ts-celestial",t=eTime();
    g.save();
    var gr=g.createRadialGradient(-r*.35,-r*.4,r*.05,0,0,r*1.1);
    if(gold){gr.addColorStop(0,"#fffef2");gr.addColorStop(.4,"#fde68a");gr.addColorStop(.75,"#eab308");gr.addColorStop(1,"#854d0e");}
    else{gr.addColorStop(0,"#6d28d9");gr.addColorStop(.45,"#2e1065");gr.addColorStop(1,"#090514");}
    eCircle(g,0,0,r,gr,gold?"#fff7cc":"#c084fc",Math.max(1.5,r*.12));
    eCircle(g,0,0,r*.78,null,gold?"#a16207":"#7e22ce",Math.max(1,r*.08));
    g.rotate(a);
    for(var i=0;i<8;i++){
      var ang=i*ET/8;
      eCircle(g,Math.cos(ang)*r*.86,Math.sin(ang)*r*.86,r*.065,gold?"#ffffff":"#67e8f9");
    }
    if(gold){
      eStar(g,0,0,r*.72,"#fffbeb",8,0,.55);
      eCircle(g,0,0,r*.43,"#b77912","#fff7cc",Math.max(1,r*.06));
      eGem(g,0,0,r*.38,"#67e8f9","#ffffff");
    }else{
      g.beginPath();
      for(var k=0;k<6;k++){var ka=k*ET/6;if(k===0)g.moveTo(Math.cos(ka)*r*.68,Math.sin(ka)*r*.68);else g.lineTo(Math.cos(ka)*r*.68,Math.sin(ka)*r*.68);}
      g.closePath();g.fillStyle="#12091f";g.fill();g.strokeStyle="#e879f9";g.lineWidth=Math.max(1,r*.08);g.stroke();
      eGlow(g,0,0,r*.65,"#d946ef",.7+.2*Math.sin(t*4));
      eGem(g,0,0,r*.4,"#f0abfc","#67e8f9");
    }
    g.restore();
  }
  function eliteSnakeSprites(id){
    var out=[],count=id==="sl-prism"?8:4;
    for(var k=0;k<count;k++){
      var c=document.createElement("canvas");c.width=c.height=96;var g=c.getContext("2d");
      g.translate(48,48);
      if(id==="sl-phoenix"){
        eStar(g,0,0,47,k%2?"#dc2626":"#ea580c",8,k*.3,.68);
        var gr=g.createRadialGradient(-10,-12,3,0,0,42);
        gr.addColorStop(0,"#fff7ae");gr.addColorStop(.3,"#fbbf24");gr.addColorStop(.65,k%2?"#f97316":"#ef4444");gr.addColorStop(1,"#991b1b");
        eCircle(g,0,0,38,gr,"#7f1d1d",3);
        for(var f=0;f<3;f++){
          g.save();g.rotate(f*ET/3+k*.4);
          g.beginPath();g.moveTo(0,-32);g.quadraticCurveTo(25,-10,0,12);g.quadraticCurveTo(-25,-10,0,-32);g.closePath();
          g.fillStyle=f===0?"#fff7cc":"#fde047";g.fill();g.restore();
        }
        eCircle(g,0,0,12,"#dc2626","#fff7cc",3);
        eCircle(g,-3,-3,4,"#fff7cc");
      }else{
        var h=(k*360/count+180)%360;
        var pts=[];
        for(var p=0;p<8;p++){var a=p*ET/8+Math.PI/8;pts.push([Math.cos(a)*43,Math.sin(a)*43]);}
        for(var q=0;q<8;q++){
          var p1=pts[q],p2=pts[(q+1)%8];
          g.beginPath();g.moveTo(-5,-6);g.lineTo(p1[0],p1[1]);g.lineTo(p2[0],p2[1]);g.closePath();
          g.fillStyle="hsl("+((h+q*9)%360)+",90%,"+(q%2?58:78-q*3)+"%)";g.fill();
          g.strokeStyle="rgba(255,255,255,.55)";g.lineWidth=1.5;g.stroke();
        }
        g.beginPath();pts.forEach(function(p,i){if(i)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1]);});g.closePath();
        g.strokeStyle="hsl("+h+",80%,30%)";g.lineWidth=4;g.stroke();
        eStar(g,-5,-6,15,"#ffffff",4,0,.3);
      }
      out.push(c);
    }
    return out;
  }
  function eliteSnakeGlow(g,s,r,n,id,x0,y0,x1,y1){
    var color=id==="sl-phoenix"?"#fb923c":"#67e8f9";
    for(var k=n-1;k>=0;k-=3){
      var x=s.segs[k*2],y=s.segs[k*2+1];
      if(x<x0-r*3||x>x1+r*3||y<y0-r*3||y>y1+r*3)continue;
      if(id==="sl-prism")color=["#67e8f9","#c084fc","#f472b6"][Math.floor(k/3)%3];
      eGlow(g,x,y,r*2.1,color,.55);
    }
  }
  function eliteSnakeSparks(g,s,r,n,id,x0,y0,x1,y1){
    var t=eTime();
    for(var k=3;k<n;k+=5){
      var x=s.segs[k*2],y=s.segs[k*2+1];
      if(x<x0||x>x1||y<y0||y>y1)continue;
      var ph=t*2+k*.8,off=r*(1.15+.35*Math.sin(ph));
      var px=x+Math.cos(ph)*off,py=y+Math.sin(ph)*off;
      var size=r*(.25+.15*(1+Math.sin(ph*1.7)));
      eStar(g,px,py,size,id==="sl-phoenix"?(k%2?"#fde047":"#fff7cc"):"#ffffff",4,ph,.3);
    }
  }
  function eliteHole(g,r){
    var t=eTime();g.save();
    eGlow(g,0,0,r*1.8,"#a855f7",.85);
    for(var arm=0;arm<5;arm++){
      g.beginPath();
      for(var j=0;j<=24;j++){
        var u=j/24,ang=arm*ET/5+u*2.5-t*1.3,rr=r*(1.65-u*.65);
        if(j===0)g.moveTo(Math.cos(ang)*rr,Math.sin(ang)*rr);else g.lineTo(Math.cos(ang)*rr,Math.sin(ang)*rr);
      }
      g.strokeStyle=["#f0abfc","#818cf8","#67e8f9","#c084fc","#f472b6"][arm];
      g.lineWidth=Math.max(2,r*.13);g.lineCap="round";g.stroke();
    }
    eCircle(g,0,0,r*1.02,"#010005","#f5d0fe",Math.max(2,r*.09));
    var inner=g.createRadialGradient(0,0,r*.45,0,0,r);
    inner.addColorStop(0,"rgba(0,0,0,1)");inner.addColorStop(.8,"rgba(20,5,40,1)");inner.addColorStop(1,"rgba(192,132,252,.95)");
    eCircle(g,0,0,r*.97,inner);
    g.save();g.rotate(-.35);
    g.beginPath();g.ellipse(0,0,r*1.55,r*.55,0,0,Math.PI);g.strokeStyle="#fde68a";g.lineWidth=Math.max(1.5,r*.1);g.stroke();
    g.beginPath();g.ellipse(0,0,r*1.55,r*.55,0,Math.PI,ET);g.strokeStyle="rgba(253,230,138,.55)";g.stroke();
    g.restore();
    for(var c=0;c<6;c++){
      var ca=t*.8+c*ET/6;
      eGem(g,Math.cos(ca)*r*1.4,Math.sin(ca)*r*1.4,Math.max(2,r*.13),c%2?"#67e8f9":"#f0abfc");
    }
    g.restore();
  }
  function eliteDeepSkin(g,r,px){
    g.globalAlpha=.85;
    var gr=g.createLinearGradient(-r,-r,r,r);
    gr.addColorStop(0,"#082f49");gr.addColorStop(.35,"#0891b2");gr.addColorStop(.65,"#4338ca");gr.addColorStop(1,"#0e7490");
    g.fillStyle=gr;g.fillRect(-px/2,-px/2,px,px);
    g.strokeStyle="rgba(103,232,249,.9)";g.lineWidth=Math.max(1,r*.045);
    for(var row=-2;row<=2;row++){
      for(var col=-3;col<=3;col++){
        var x=col*r*.42+(row%2?r*.21:0),y=row*r*.34;
        g.beginPath();g.arc(x,y,r*.2,0,Math.PI);g.stroke();
      }
    }
    for(var i=0;i<9;i++){
      var sx=Math.sin(i*4.1)*r*1.2,sy=Math.cos(i*2.3)*r*.65;
      eCircle(g,sx,sy,Math.max(1,r*.055),i%2?"#f0abfc":"#ccfbf1");
    }
  }
  function eliteDeepAura(g,r){
    var t=eTime();g.save();
    g.strokeStyle="rgba(103,232,249,.65)";g.lineWidth=Math.max(1,r*.045);
    g.setLineDash([r*.3,r*.18]);g.lineDashOffset=-t*r*.4;
    g.beginPath();g.ellipse(0,0,r*1.65,r*1.15,0,0,ET);g.stroke();g.setLineDash([]);
    for(var i=0;i<5;i++){
      var a=t+i*ET/5,x=Math.cos(a)*r*1.65,y=Math.sin(a)*r*1.15;
      eGlow(g,x,y,r*.3,i%2?"#e879f9":"#22d3ee",.8);
      eCircle(g,x,y,Math.max(1.5,r*.09),i%2?"#fae8ff":"#cffafe");
    }
    g.restore();
  }
  function eliteBullet(g,x,y,r,a,al){
    g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=al;
    var len=Math.max(24,r*7);
    var gr=g.createLinearGradient(-len,0,0,0);
    gr.addColorStop(0,"rgba(103,232,249,0)");gr.addColorStop(.35,"rgba(168,85,247,.65)");gr.addColorStop(.75,"rgba(244,114,182,.9)");gr.addColorStop(1,"#fff7cc");
    g.fillStyle=gr;g.beginPath();g.moveTo(-len,0);g.lineTo(0,-r*1.35);g.lineTo(r,0);g.lineTo(0,r*1.35);g.closePath();g.fill();
    eGlow(g,0,0,r*3,"#f472b6",.9);
    eStar(g,0,0,r*1.65,"#fff7cc",5,eTime()*4,.48);
    eCircle(g,0,0,r*.55,"#ffffff");
    for(var i=1;i<=3;i++)eStar(g,-len*i/4,Math.sin(eTime()*12+i)*r*.8,Math.max(1,r*(.65-i*.13)),i%2?"#67e8f9":"#f0abfc",4,0,.3);
    g.restore();
  }

  var eliteCss =
    "@keyframes gsEliteName{0%{color:#67e8f9;text-shadow:0 0 8px #22d3ee}25%{color:#f0abfc;text-shadow:0 0 8px #d946ef}50%{color:#fde68a;text-shadow:0 0 8px #f59e0b}75%{color:#86efac;text-shadow:0 0 8px #10b981}100%{color:#67e8f9;text-shadow:0 0 8px #22d3ee}}" +
    "@property gsEliteAngle{syntax:'<angle>';initial-value:0deg;inherits:false}" +
    "@keyframes gsEliteSpin{to{transform:rotate(360deg)}}" +
    "@keyframes gsEliteShimmer{0%{background-position:0% 50%}100%{background-position:300% 50%}}" +
    "@keyframes gsEliteAurora{0%{background-position:0 0,0 0,0 0,0 0,0% 0%,100% 0%,50% 100%,0% 50%}100%{background-position:170px 80px,80px 230px,-100px 120px,210px -80px,100% 30%,0% 40%,20% 70%,100% 50%}}" +
    "@keyframes gsElitePulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.35)}}" +
    ".gs-elite-frame{position:absolute;inset:-8px;border-radius:50%;pointer-events:none;z-index:1}" +
    ".gs-elite-frame>i{position:absolute;inset:0;border-radius:50%;display:block;background:conic-gradient(#fff7cc,#f59e0b,#fffbeb,#d97706,#fde047,#fff7cc);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 4px),#000 calc(100% - 3px));mask:radial-gradient(farthest-side,transparent calc(100% - 4px),#000 calc(100% - 3px));animation:gsEliteSpin 3s linear infinite}" +
    ".gs-elite-frame>i+i{inset:-4px;background:repeating-conic-gradient(#fff7cc 0deg 12deg,transparent 12deg 30deg);animation:gsEliteSpin 5s linear infinite reverse}" +
    ".gs-elite-frame.gs-elite-fr-eclipse>i{background:conic-gradient(#1e1035,#e879f9,#67e8f9,#7c3aed,#1e1035,#e879f9)}" +
    ".gs-elite-frame.gs-elite-fr-eclipse>i+i{background:repeating-conic-gradient(#c084fc 0deg 20deg,transparent 20deg 45deg)}" +
    "[data-shop-frame=fr-sovereign]{box-shadow:0 0 0 2px #422006,0 0 14px 5px rgba(250,204,21,.75)!important}" +
    "[data-shop-frame=fr-eclipse]{box-shadow:0 0 0 2px #090514,0 0 14px 5px rgba(192,132,252,.8)!important}" +
    ".gs-title.gs-elite-title{color:#fff7cc!important;background:linear-gradient(90deg,#713f12,#b45309,#f59e0b,#7c2d12,#713f12)!important;background-size:300% 100%;border:1px solid #fde68a;box-shadow:0 0 10px rgba(250,204,21,.65);text-shadow:0 1px 2px #000;animation:gsEliteShimmer 4s linear infinite;padding:2px 10px}" +
    ".gs-elite-section{width:100%;margin-bottom:24px}" +
    "html body .gs-shop .gs-elite-section>h3{color:#fde68a!important;font-size:18px;letter-spacing:.04em}" +
    "html body .gs-shop .gs-elite-intro{color:#d6cbb0!important;font-size:12px;margin:-2px 0 12px}" +
    ".gs-elite-section .gs-section-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}" +
    "html body .gs-shop .gs-item.gs-elite{width:auto;box-sizing:border-box;position:relative;background:linear-gradient(160deg,#211b32,#0b0b16 65%)!important;border:1px solid var(--elite)!important;box-shadow:0 0 0 1px rgba(255,255,255,.04),0 6px 22px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.12)!important;border-radius:16px;padding:10px;color:#fff!important}" +
    "html body .gs-shop .gs-item.gs-elite:hover{box-shadow:0 0 22px color-mix(in srgb,var(--elite) 45%,transparent)!important}" +
    "html body .gs-shop .gs-item.gs-elite.eq{box-shadow:0 0 0 2px var(--elite),0 0 22px var(--elite)!important}" +
    "html body .gs-shop .gs-elite .gs-sw.gs-elite-sw{position:relative;width:100%;height:132px;padding:0;overflow:hidden;border:1px solid rgba(255,255,255,.1);border-radius:11px;background:radial-gradient(ellipse at center,color-mix(in srgb,var(--elite) 28%,#11101e),#080811 75%)!important}" +
    ".gs-elite-sw canvas{display:block;width:100%;height:100%}" +
    "html body .gs-shop .gs-elite-badge{position:absolute;top:7px;left:8px;z-index:1;font-size:9px;line-height:1;letter-spacing:.12em;font-weight:900;color:var(--elite)!important;text-shadow:none;background:rgba(5,5,12,.65);padding:4px 6px;border-radius:5px}" +
    "html body .gs-shop .gs-elite-type{font-size:10px;text-transform:uppercase;letter-spacing:.1em;color:#b8afc9!important}" +
    "html body .gs-shop .gs-elite>b{color:#fff!important;font-size:15px}" +
    "html body .gs-shop .gs-elite .gs-desc{color:#d4cce0!important}" +
    "html body .gs-shop .gs-elite .gs-price{color:#fde68a!important;font-weight:900;font-size:16px}" +
    "html body .gs-shop .gs-elite>button{background:linear-gradient(135deg,#fde68a,#f59e0b)!important;color:#211405!important;border:0!important}" +
    "html body .gs-shop .gs-elite>button.alt{background:#211d30!important;color:#fde68a!important;border:1px solid var(--elite)!important}" +
    "@media(prefers-reduced-motion:reduce){.gs-elite-frame>i,.gs-title.gs-elite-title{animation:none!important}html[data-shop-hubbg=hb-celestial] body.cd #app{animation:none!important}}";

  function eCrown(g,x,y,s){
    g.save();g.translate(x,y);g.scale(s,s);
    g.beginPath();g.moveTo(-30,15);g.lineTo(-36,-18);g.lineTo(-16,-3);g.lineTo(0,-28);g.lineTo(16,-3);g.lineTo(36,-18);g.lineTo(30,15);g.closePath();
    var gr=g.createLinearGradient(0,-28,0,18);gr.addColorStop(0,"#fffbeb");gr.addColorStop(.5,"#facc15");gr.addColorStop(1,"#b45309");
    g.fillStyle=gr;g.fill();g.strokeStyle="#fff7cc";g.lineWidth=2;g.stroke();
    g.fillStyle="#f59e0b";g.fillRect(-29,19,58,7);
    eGem(g,0,3,8,"#67e8f9");eCircle(g,-19,6,4,"#e879f9");eCircle(g,19,6,4,"#e879f9");
    g.restore();
  }
  function elitePreview(c){
    var id=c.getAttribute("data-elite-preview"),g=c.getContext("2d"),w=c.width,h=c.height,t=eTime();
    if(!g)return;
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);
    var it=byId[id];if(!it)return;
    for(var i=0;i<24;i++){
      var sx=(i*97+31)%w,sy=(i*53+17)%h;
      var al=.25+.55*(.5+.5*Math.sin(t*1.5+i));
      g.globalAlpha=al;eStar(g,sx,sy,i%4===0?4:2,i%3===0?it.eliteColor:"#ffffff",4,0,.3);
    }
    g.globalAlpha=1;
    g.save();g.translate(w/2,h/2+5);
    if(it.slot==="tankskin"){
      var a=-.35+Math.sin(t*.8)*.15,r=43;
      eliteTankBack(g,id,r,a);
      g.save();g.rotate(a);
      var bg=g.createLinearGradient(0,-12,0,12);
      bg.addColorStop(0,id==="ts-celestial"?"#fffbeb":"#c4b5fd");bg.addColorStop(.5,id==="ts-celestial"?"#facc15":"#7c3aed");bg.addColorStop(1,id==="ts-celestial"?"#92400e":"#1e1035");
      g.fillStyle=bg;g.fillRect(0,-12,88,24);g.strokeStyle=id==="ts-celestial"?"#fff7cc":"#c084fc";g.lineWidth=3;g.strokeRect(0,-12,88,24);
      g.restore();eliteTankBody(g,id,r,a);
    }else if(it.slot==="slitherskin"){
      var spr=slitherSprites(id),segs=[],n=30;
      for(var k=0;k<n;k++){segs.push(125-k*8.5,Math.sin(k*.23-t*2)*25);}
      var snake={segs:segs};
      g.save();
      eliteSnakeGlow(g,snake,23,n,id,-300,-200,300,200);
      for(var q=n-1;q>=0;q--){
        var size=q>22?48-(q-22)*3.5:48;
        g.drawImage(spr[Math.floor(q/2)%spr.length],segs[q*2]-size/2,segs[q*2+1]-size/2,size,size);
      }
      eliteSnakeSparks(g,snake,23,n,id,-300,-200,300,200);
      eCircle(g,segs[0]+9,segs[1]-10,7,"#fff");eCircle(g,segs[0]+9,segs[1]+10,7,"#fff");
      eCircle(g,segs[0]+11,segs[1]-10,3.5,"#111");eCircle(g,segs[0]+11,segs[1]+10,3.5,"#111");
      g.restore();
    }else if(it.slot==="holeskin"){
      eliteHole(g,58);
    }else if(it.slot==="frame"){
      var gold=id==="fr-sovereign";
      eGlow(g,0,0,110,it.eliteColor,.65);
      g.save();g.rotate(t*.5);
      for(var f=0;f<16;f++){
        g.rotate(ET/16);
        g.beginPath();g.moveTo(-7,-65);g.lineTo(0,f%2?-80:-94);g.lineTo(7,-65);g.closePath();
        g.fillStyle=gold?(f%2?"#f59e0b":"#fde68a"):(f%2?"#7c3aed":"#e879f9");g.fill();
      }
      g.restore();
      eCircle(g,0,0,66,gold?"#422006":"#090514",gold?"#fde047":"#c084fc",7);
      eCircle(g,0,0,56,gold?"#172554":"#160b2e",gold?"#fff7cc":"#f0abfc",3);
      if(gold)eCrown(g,0,0,1.05);
      else{eCircle(g,0,0,34,"#020205");eCircle(g,0,0,35,null,"#e879f9",4);eCircle(g,-5,-3,32,"#090514");}
      for(var z=0;z<4;z++){var za=-t+z*ET/4;eStar(g,Math.cos(za)*66,Math.sin(za)*66,10,"#fff",4,0,.3);}
    }else if(it.slot==="deepskin"){
      eGlow(g,0,0,120,"#06b6d4",.5);
      g.save();g.scale(1.25,1.25);
      g.beginPath();g.moveTo(-45,0);g.lineTo(-105,-40);g.lineTo(-90,0);g.lineTo(-105,40);g.closePath();
      g.fillStyle="#4338ca";g.fill();g.strokeStyle="#67e8f9";g.lineWidth=3;g.stroke();
      g.beginPath();g.moveTo(-25,-35);g.lineTo(0,-72);g.lineTo(35,-35);g.closePath();g.fillStyle="#7c3aed";g.fill();
      g.save();g.beginPath();g.ellipse(0,0,75,43,0,0,ET);g.closePath();g.clip();
      eliteDeepSkin(g,55,240);g.restore();
      g.beginPath();g.ellipse(0,0,75,43,0,0,ET);g.strokeStyle="#67e8f9";g.lineWidth=3;g.stroke();
      eCircle(g,43,-10,10,"#ecfeff");eCircle(g,46,-10,5,"#082f49");
      eliteDeepAura(g,55);g.restore();
    }else if(it.slot==="hubbg"){
      g.translate(-w/2,-h/2-5);
      var sky=g.createLinearGradient(0,0,w,h);sky.addColorStop(0,"#030712");sky.addColorStop(.5,"#171044");sky.addColorStop(1,"#042f3c");
      g.fillStyle=sky;g.fillRect(0,0,w,h);
      for(var b=0;b<3;b++){
        g.beginPath();
        for(var xx=0;xx<=w;xx+=10){var yy=65+b*35+Math.sin(xx/85+t*.7+b)*30;if(xx===0)g.moveTo(xx,yy);else g.lineTo(xx,yy);}
        g.strokeStyle=["rgba(52,211,153,.22)","rgba(167,139,250,.25)","rgba(34,211,238,.2)"][b];g.lineWidth=30;g.stroke();
        g.strokeStyle=["rgba(110,231,183,.8)","rgba(196,181,253,.8)","rgba(103,232,249,.8)"][b];g.lineWidth=2;g.stroke();
      }
      for(var st=0;st<35;st++)eCircle(g,(st*83+11)%w,(st*47+9)%h,st%3?1.3:2.3,"#fff");
      g.fillStyle="#080d20";g.beginPath();g.moveTo(0,h);g.lineTo(0,190);g.lineTo(70,145);g.lineTo(135,185);g.lineTo(230,130);g.lineTo(320,180);g.lineTo(390,140);g.lineTo(w,170);g.lineTo(w,h);g.closePath();g.fill();
    }else if(it.slot==="tanktrail"){
      g.rotate(-.35);
      g.save();g.translate(100,-35);eliteBullet(g,0,0,15,0,1);g.restore();
      g.save();g.translate(145,40);eliteBullet(g,0,0,21,0,1);g.restore();
      g.save();g.translate(20,65);eliteBullet(g,0,0,11,0,1);g.restore();
    }else if(it.slot==="title"){
      eGlow(g,0,-25,110,"#facc15",.55);
      eCrown(g,0,-35,1.45);
      g.font="900 25px system-ui,sans-serif";g.textAlign="center";g.textBaseline="middle";
      g.fillStyle="rgba(30,20,8,.9)";g.strokeStyle="#fde68a";g.lineWidth=2;
      g.beginPath();if(g.roundRect)g.roundRect(-190,25,380,52,26);else g.rect(-190,25,380,52);g.fill();g.stroke();
      g.fillStyle="#fde68a";g.fillText("EMPEROR OF THE COSMOS",0,52);
    }else if(it.slot==="cursor"){
      for(var p=0;p<12;p++){
        var u=p/11,px=-65+u*150,py=-55+u*105+Math.sin(u*5+t)*8;
        eGlow(g,px,py,20,p%2?"#c084fc":"#67e8f9",(1-u)*.7);
        eStar(g,px,py,3+(1-u)*9,p%2?"#f0abfc":"#a5f3fc",4,t,.3);
      }
      g.save();g.translate(-65,-55);g.scale(3.2,3.2);
      g.beginPath();g.moveTo(0,0);g.lineTo(25,3);g.lineTo(34,16);g.lineTo(16,36);g.lineTo(2,24);g.closePath();
      var dg=g.createLinearGradient(0,0,34,36);dg.addColorStop(0,"#fff");dg.addColorStop(.4,"#67e8f9");dg.addColorStop(.75,"#a78bfa");dg.addColorStop(1,"#f0abfc");
      g.fillStyle=dg;g.fill();g.strokeStyle="#fff7cc";g.lineWidth=1.5;g.stroke();
      g.beginPath();g.moveTo(0,0);g.lineTo(16,15);g.lineTo(25,3);g.moveTo(16,15);g.lineTo(34,16);g.moveTo(16,15);g.lineTo(16,36);g.moveTo(16,15);g.lineTo(2,24);
      g.strokeStyle="rgba(255,255,255,.85)";g.lineWidth=.8;g.stroke();g.restore();
    }else if(it.slot==="name"){
      eGlow(g,0,0,150,"#a855f7",.45);
      var ng=g.createLinearGradient(-180+Math.sin(t)*40,0,180,0);
      ng.addColorStop(0,"#67e8f9");ng.addColorStop(.25,"#f0abfc");ng.addColorStop(.5,"#fde68a");ng.addColorStop(.75,"#86efac");ng.addColorStop(1,"#818cf8");
      g.font="900 76px system-ui,sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillStyle=ng;
      g.shadowColor="#c084fc";g.shadowBlur=20;g.fillText("Player",0,0);g.shadowBlur=0;
    }else if(it.slot==="tourtrail"){
      for(var m=0;m<40;m++){
        var v=m/39,tx=-160+v*310,ty=55-Math.sin(v*Math.PI*.85)*125;
        var col="hsl("+(150+v*220)+",90%,65%)";
        g.globalAlpha=.15+v*.85;eCircle(g,tx,ty,3+v*13,col);
      }
      g.globalAlpha=1;
      var bx=150,by=55-Math.sin(Math.PI*.85)*125;
      eGlow(g,bx,by,45,"#a7f3d0",.8);eCircle(g,bx,by,17,"#ffffff","#e2e8f0",2);
    }
    g.restore();
  }
  /* Sovereign Sun Frame: one animated design shared by previews and equipped avatars. */
  var sovereignFrameHtml = (function () {
    function layer(cls, content) {
      return '<span class="gs-sun-layer ' + cls + '"><svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">' + content + '</svg></span>';
    }
    function star(x, y, r, cls, delay) {
      var k = r * .28;
      return '<path class="' + cls + '" style="animation-delay:' + delay + 's" d="M' + x + ' ' + (y-r) + ' L' + (x+k) + ' ' + (y-k) + ' L' + (x+r) + ' ' + y + ' L' + (x+k) + ' ' + (y+k) + ' L' + x + ' ' + (y+r) + ' L' + (x-k) + ' ' + (y+k) + ' L' + (x-r) + ' ' + y + ' L' + (x-k) + ' ' + (y-k) + ' Z" fill="#fffbeb" stroke="#fbbf24" stroke-width="1"/>';
    }
    var rays = "", stars = "";
    for (var i = 0; i < 16; i++) {
      var tip = i % 2 ? -89 : -98;
      rays += '<path transform="rotate(' + (i * 22.5) + ')" d="M-6.5 -77 L0 ' + tip + ' L6.5 -77 Z" fill="' + (i % 2 ? '#f59e0b' : '#fde68a') + '" stroke="#d97706" stroke-width="1"/>';
    }
    for (var j = 0; j < 4; j++) {
      var a = j * Math.PI / 2 + Math.PI / 4;
      stars += star(Math.round(Math.cos(a) * 73 * 100) / 100, Math.round(Math.sin(a) * 73 * 100) / 100, 10, "gs-sun-twinkle", -j * .4);
    }
    return '<span class="gs-sun-layer gs-sun-glow"></span>' +
      layer("gs-sun-rays", rays) +
      layer("gs-sun-outer",
        '<circle r="73" fill="none" stroke="#422006" stroke-width="9"/>' +
        '<circle r="73" fill="none" stroke="#fde047" stroke-width="5"/>' +
        '<circle r="73" fill="none" stroke="#fffbeb" stroke-width="5" pathLength="120" stroke-dasharray="18 22"/>') +
      layer("gs-sun-inner",
        '<circle r="64.5" fill="none" stroke="#422006" stroke-width="7"/>' +
        '<circle r="64.5" fill="none" stroke="#f59e0b" stroke-width="4"/>' +
        '<circle r="64.5" fill="none" stroke="#fff7cc" stroke-width="4" pathLength="120" stroke-dasharray="25 15"/>') +
      layer("gs-sun-orbit", stars) +
      layer("gs-sun-crown",
        '<g transform="translate(0 -75) scale(.62)">' +
        '<path d="M-30 15 L-36 -18 L-16 -3 L0 -28 L16 -3 L36 -18 L30 15 Z" fill="#facc15" stroke="#fff7cc" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M-30 15 L-16 -3 L0 -28 L16 -3 L36 -18 L30 15 Z" fill="#fbbf24"/>' +
        '<rect x="-29" y="19" width="58" height="7" fill="#f59e0b"/>' +
        '<path class="gs-sun-gem" d="M0 -5 L6 3 L0 11 L-6 3 Z" fill="#67e8f9" stroke="#ecfeff" stroke-width="1.5"/>' +
        '<circle cx="-19" cy="6" r="4" fill="#e879f9"/><circle cx="19" cy="6" r="4" fill="#e879f9"/>' +
        '</g>');
  })();
  var sovereignCss =
    "@keyframes gsSunSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}" +
    "@keyframes gsSunGlow{0%,100%{opacity:.45;transform:scale(.94)}50%{opacity:1;transform:scale(1.06)}}" +
    "@keyframes gsSunTwinkle{0%,100%{opacity:.45}50%{opacity:1}}" +
    "@keyframes gsSunCrown{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-2.5%) rotate(3deg)}}" +
    "html body [data-av-uid][data-shop-frame=fr-sovereign]{position:relative;overflow:visible!important;border-radius:50%!important;border-color:transparent!important;box-shadow:0 0 0 1px #422006!important}" +
    "html body [data-av-uid][data-shop-frame=fr-sovereign]>.gs-elite-frame.gs-sun{position:absolute!important;inset:-28.125%!important;width:auto!important;height:auto!important;z-index:1;overflow:visible!important}" +
    "html body [data-av-uid][data-shop-frame=fr-sovereign]>.gg-st,html body [data-av-uid][data-shop-frame=fr-sovereign]>.dot{z-index:3}" +
    ".gs-sun{display:block;pointer-events:none;border-radius:50%}" +
    ".gs-sun>.gs-sun-layer{position:absolute;inset:0;display:block;width:100%;height:100%;margin:0;padding:0;border:0;pointer-events:none;box-sizing:border-box;transform-origin:50% 50%}" +
    ".gs-sun svg{display:block;position:static;width:100%;height:100%;min-width:0;min-height:0;max-width:none;max-height:none;margin:0;padding:0;overflow:visible;pointer-events:none}" +
    ".gs-sun>.gs-sun-glow{border-radius:50%;background:radial-gradient(circle closest-side,transparent 0 60%,rgba(250,204,21,.85) 66%,rgba(250,204,21,.5) 78%,rgba(245,158,11,.2) 88%,transparent 100%);animation:gsSunGlow 1.8s ease-in-out infinite}" +
    ".gs-sun>.gs-sun-rays{animation:gsSunSpin 8s linear infinite}" +
    ".gs-sun>.gs-sun-outer{animation:gsSunSpin 5s linear infinite reverse}" +
    ".gs-sun>.gs-sun-inner{animation:gsSunSpin 4s linear infinite}" +
    ".gs-sun>.gs-sun-orbit{animation:gsSunSpin 3.5s linear infinite reverse}" +
    ".gs-sun>.gs-sun-crown{animation:gsSunCrown 2.2s ease-in-out infinite}" +
    ".gs-sun .gs-sun-twinkle,.gs-sun .gs-sun-gem{animation:gsSunTwinkle 1.6s ease-in-out infinite}" +
    ".gs-sun-preview{position:absolute;left:50%;top:50%;width:128px;height:128px;transform:translate(-50%,-50%);display:block;pointer-events:none}" +
    ".gs-sun-preview>.gs-sun-center{position:absolute;inset:18%;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#172554;color:#fff;font:700 30px system-ui,sans-serif;text-shadow:none}" +
    ".gs-sun-preview>.gs-sun{position:absolute;inset:0}" +
    ".gs-next-icon .gs-sun-preview{width:52px;height:52px}" +
    ".gs-next-icon .gs-sun-center{font-size:12px}";
  function sovereignStyle() {
    if (!document.head || document.getElementById("gs-sovereign-css")) return;
    var s = document.createElement("style"); s.id = "gs-sovereign-css"; s.textContent = sovereignCss; document.head.appendChild(s);
  }
  function sovereignPreviewHtml() {
    sovereignStyle();
    return '<span class="gs-sun-preview" aria-hidden="true" data-ggt-preserve><span class="gs-sun-center"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" style="width:42%;height:42%"><path d="M20 3 L24.7 14.5 L37 15.7 L27.7 23.8 L30.5 36 L20 29.7 L9.5 36 L12.3 23.8 L3 15.7 L15.3 14.5 Z" fill="#fde68a"/></svg></span><span class="gs-sun">' + sovereignFrameHtml + '</span></span>';
  }

  var eliteMountRoot=null,eliteRaf=0,eliteLast=0;
  function eliteMount(root){
    eliteMountRoot=root;
    root.querySelectorAll('canvas[data-elite-preview="fr-sovereign"]').forEach(function(c){
      c.insertAdjacentHTML("afterend", sovereignPreviewHtml());
      c.remove();
    });
    var canvases=root.querySelectorAll("canvas[data-elite-preview]");
    if(!canvases.length)return;
    canvases.forEach(elitePreview);
    if(eliteRaf)return;
    function loop(now){
      eliteRaf=0;
      if(!eliteMountRoot||!eliteMountRoot.isConnected)return;
      var cs=eliteMountRoot.querySelectorAll("canvas[data-elite-preview]");
      if(!cs.length)return;
      if(now-eliteLast>50){
        eliteLast=now;
        cs.forEach(function(c){var b=c.getBoundingClientRect();if(b.width&&b.bottom>0&&b.top<innerHeight)elitePreview(c);});
      }
      eliteRaf=requestAnimationFrame(loop);
    }
    eliteRaf=requestAnimationFrame(loop);
  }

  /* Diamond cursor trail on the hub. */
  (function(){
    if(cosmeticPage!=="hub")return;
    var canvas=null,ctx=null,parts=[],raf=0,last=0;
    function active(){return equipped("cursor")&&equipped("cursor").id==="cu-sovereign";}
    function frame(){
      raf=0;if(!canvas)return;
      ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
      var now=performance.now();
      if(!active())parts=[];
      parts=parts.filter(function(p){return now-p.born<p.life;});
      var dpr=window.devicePixelRatio||1;ctx.setTransform(dpr,0,0,dpr,0,0);
      parts.forEach(function(p){
        var age=(now-p.born)/1000,al=1-(now-p.born)/p.life;
        ctx.globalAlpha=Math.max(0,al);
        eStar(ctx,p.x+p.vx*age,p.y+p.vy*age,p.size*al+.5,p.color,4,age*3,.3);
      });
      ctx.globalAlpha=1;
      if(parts.length)raf=requestAnimationFrame(frame);
    }
    function spawn(e,count){
      if(!active()||!document.body)return;
      if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
      if(!canvas){
        canvas=document.createElement("canvas");canvas.id="gs-elite-cursor-fx";canvas.setAttribute("aria-hidden","true");
        canvas.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483647";
        document.body.appendChild(canvas);ctx=canvas.getContext("2d");
      }
      var dpr=window.devicePixelRatio||1;
      if(canvas.width!==Math.round(innerWidth*dpr)||canvas.height!==Math.round(innerHeight*dpr)){canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr);}
      for(var i=0;i<count;i++){
        var a=Math.random()*ET,sp=count>1?50+Math.random()*110:10+Math.random()*25;
        parts.push({x:e.clientX,y:e.clientY,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,born:performance.now(),life:450+Math.random()*350,size:count>1?5+Math.random()*4:3+Math.random()*3,color:["#67e8f9","#f0abfc","#fde68a","#ffffff"][Math.floor(Math.random()*4)]});
      }
      if(parts.length>100)parts.splice(0,parts.length-100);
      if(!raf)raf=requestAnimationFrame(frame);
    }
    document.addEventListener("pointermove",function(e){var now=performance.now();if(now-last<30)return;last=now;spawn(e,1);},{passive:true});
    document.addEventListener("pointerdown",function(e){spawn(e,14);},{passive:true});
  })();

  var eliteApi={tankBack:eliteTankBack,tankBody:eliteTankBody,snakeGlow:eliteSnakeGlow,snakeSparks:eliteSnakeSparks,hole:eliteHole,deepSkin:eliteDeepSkin,deepAura:eliteDeepAura,bullet:eliteBullet,mount:eliteMount,sovereignPreview:sovereignPreviewHtml};

  window.GrokShop = {
    ITEMS: ITEMS, item: function (id) { return byId[id] || null; },
    ready: ready, get: function () { return state; }, owns: owns, buy: buy, equip: equip,
    equipped: equipped,
    equippedId: function (slot) { var it = equipped(slot); return it ? it.id : null; },
    on: function (cb) { subs.push(cb); try { cb(state); } catch (e) {} ready(); },
    styleOf: styleOf,
    emoji: cosmeticEmoji,
    slitherSprites: slitherSprites,
    elite: eliteApi
  };
  if (window.GrokAuth && !GrokAuth.getShop) GrokAuth.getShop = function () { return state; };
  ready();
})();
