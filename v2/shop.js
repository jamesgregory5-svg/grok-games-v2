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
    { id: "ac-default", cat: "account", slot: "accent", name: "Light Blue", price: 800, c: "#4FC3F7" },
    { id: "ac-cyan", cat: "account", slot: "accent", name: "Cyber Cyan", price: 800, c: "#00E5FF" },
    { id: "ac-crimson", cat: "account", slot: "accent", name: "Crimson Stealth", price: 800, c: "#FF3B5C" },
    { id: "ac-emerald", cat: "account", slot: "accent", name: "Emerald Arcade", price: 800, c: "#2FE08A" },
    { id: "ac-gold", cat: "account", slot: "accent", name: "Royal Gold", price: 1200, c: "#F5C542" },
    { id: "ac-violet", cat: "account", slot: "accent", name: "Synthwave Violet", price: 1200, c: "#B26BFF" },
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
    {"cat":"account","slot":"hubbg","id":"hb-stars","name":"Starry Night Hub","price":700,"icon":"🌌","desc":"Covers the hub background with stars and a deep blue sky.","c":"#6d4aa8","extra":true,"rules":"body.cd #app{background:radial-gradient(1.5px 1.5px at 12% 18%,#fff 98%,transparent),radial-gradient(1px 1px at 32% 65%,#fff 98%,transparent),radial-gradient(2px 2px at 72% 28%,#dbeafe 98%,transparent),radial-gradient(1px 1px at 88% 78%,#fff 98%,transparent),radial-gradient(1.5px 1.5px at 52% 42%,#fff 98%,transparent),linear-gradient(160deg,#080d24,#172554 55%,#090714)!important;background-size:180px 180px,230px 230px,290px 290px,210px 210px,260px 260px,100% 100%!important;}","page":"hub"},
    {"cat":"account","slot":"hubbg","id":"hb-ocean","name":"Underwater Hub","price":700,"icon":"🐠","desc":"Changes the hub background to a deep ocean scene.","c":"#6d4aa8","extra":true,"rules":"body.cd #app{background:radial-gradient(circle at 15% 20%,rgba(125,211,252,.16) 0 3%,transparent 3.2%),radial-gradient(circle at 80% 35%,rgba(125,211,252,.13) 0 5%,transparent 5.2%),radial-gradient(circle at 65% 80%,rgba(125,211,252,.12) 0 2%,transparent 2.2%),linear-gradient(180deg,#075985 0%,#0c4a6e 35%,#082f49 70%,#041c2c 100%)!important;}","page":"hub"},
    {"cat":"account","slot":"hubbg","id":"hb-sunset","name":"Retro Sunset Hub","price":800,"icon":"🌇","desc":"Changes the hub background to a retro sunset with a perspective grid.","c":"#6d4aa8","extra":true,"rules":"body.cd #app{background:linear-gradient(rgba(251,146,60,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(251,146,60,.12) 1px,transparent 1px),radial-gradient(circle at 50% 0%,#9a3412 0%,transparent 45%),linear-gradient(180deg,#431407,#3b0764 55%,#1e1035)!important;background-size:48px 48px,48px 48px,100% 100%,100% 100%!important;}","page":"hub"},
    {"cat":"account","slot":"hubcards","id":"hc-pixel","name":"Pixel Game Cards","price":500,"icon":"🕹️","desc":"Turns hub game cards into chunky, square arcade cards.","c":"#6d4aa8","extra":true,"rules":"body.cd .cd-row .cd-grid .tile,body.cd .cd-row .cd-grid .mini{border-radius:0!important;border:3px solid #e2e8f0!important;background:#172554!important;box-shadow:4px 4px 0 #000!important;}body.cd .cd-row .cd-grid .tile .art,body.cd .cd-row .cd-grid .mini .ic{border-radius:0!important;}body.cd .cd-row .cd-grid .tile::after,body.cd .cd-row .cd-grid .mini b{font-family:monospace;}","page":"hub"},
    {"cat":"account","slot":"hubcards","id":"hc-glass","name":"Frosted Glass Cards","price":500,"icon":"🫧","desc":"Makes hub game cards look like translucent frosted glass.","c":"#6d4aa8","extra":true,"rules":"body.cd .cd-row .cd-grid .tile,body.cd .cd-row .cd-grid .mini{border-radius:22px!important;background:linear-gradient(135deg,rgba(255,255,255,.22),rgba(255,255,255,.06))!important;border:1px solid rgba(255,255,255,.4)!important;backdrop-filter:blur(12px);box-shadow:inset 0 1px 0 rgba(255,255,255,.3)!important;}","page":"hub"},
    {"cat":"account","slot":"cursor","id":"cu-star","name":"Magic Star Cursor","price":300,"icon":"⭐","desc":"Changes your mouse pointer on the hub to a golden star.","c":"#6d4aa8","extra":true,"rules":"body.cd,body.cd *{cursor:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2228%22%20height%3D%2228%22%20viewBox%3D%220%200%2028%2028%22%3E%3Cpath%20d%3D%22M14%203%20L17.06%2010.79%20L25.41%2011.29%20L18.95%2016.61%20L21.05%2024.71%20L14%2020.2%20L6.95%2024.71%20L9.05%2016.61%20L2.59%2011.29%20L10.94%2010.79%20Z%22%20fill%3D%22%23fde047%22%20stroke%3D%22%23422006%22%20stroke-width%3D%222%22%2F%3E%3C%2Fsvg%3E\") 14 3, auto!important;}","page":"hub"},
    {"cat":"account","slot":"cursor","id":"cu-heart","name":"Heart Cursor","price":300,"icon":"💗","desc":"Changes your mouse pointer on the hub to a pink heart.","c":"#6d4aa8","extra":true,"rules":"body.cd,body.cd *{cursor:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2228%22%20height%3D%2228%22%20viewBox%3D%220%200%2028%2028%22%3E%3Cpath%20d%3D%22M4%204c-5%207%205%2015%2011%2021%208-8%2013-14%209-20-3-4-7-2-9%201-3-4-7-5-11-2z%22%20fill%3D%22%23f472b6%22%20stroke%3D%22%23500724%22%20stroke-width%3D%222%22%2F%3E%3C%2Fsvg%3E\") 3 3, auto!important;}","page":"hub"},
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
    {"cat":"uno","slot":"unoface","id":"uf-retro","name":"Retro UNO Card Faces","price":450,"icon":"🃏","desc":"Changes the shape and lettering of face-up UNO cards while keeping their game colors.","c":"#6d4aa8","extra":true,"rules":".card:not(.back) .ov{border-radius:4px;transform:rotate(0);left:15%;top:20%;width:70%;height:60%;}.card:not(.back) .sym{font-family:'Courier New',monospace;font-style:normal;transform:none;}.card:not(.back){border-radius:2px;background:#fef3c7;}","page":"uno"},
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
    {"cat":"account","slot":"accent","id":"ac-ruby","name":"Ruby Red","price":800,"c":"#f43f5e","latest":true},
    {"cat":"account","slot":"accent","id":"ac-rose","name":"Rose Quartz","price":800,"c":"#f9a8d4","latest":true},
    {"cat":"account","slot":"accent","id":"ac-amber","name":"Amber Glow","price":1000,"c":"#fbbf24","latest":true},
    {"cat":"account","slot":"accent","id":"ac-teal","name":"Deep Teal","price":800,"c":"#2dd4bf","latest":true},
    {"cat":"account","slot":"accent","id":"ac-indigo","name":"Indigo Night","price":1000,"c":"#818cf8","latest":true},
    {"cat":"account","slot":"accent","id":"ac-lime","name":"Lime Arcade","price":800,"c":"#a3e635","latest":true},
    {"cat":"account","slot":"hubbg","id":"hb-crimson","name":"Crimson Velvet Hub","price":750,"icon":"🌹","desc":"Changes the hub background to Crimson Velvet.","c":"radial-gradient(ellipse at 50% 0%,#7f1230 0%,transparent 60%),linear-gradient(160deg,#2b0711,#120408 70%)","extra":true,"latest":true,"page":"hub","rules":"body.cd.cd #app#app{background:radial-gradient(ellipse at 50% 0%,#7f1230 0%,transparent 60%),linear-gradient(160deg,#2b0711,#120408 70%)!important;}"},
    {"cat":"account","slot":"hubbg","id":"hb-lava","name":"Molten Lava Hub","price":900,"icon":"🌋","desc":"Changes the hub background to Molten Lava.","c":"radial-gradient(circle at 10% 90%,rgba(234,88,12,.35),transparent 40%),radial-gradient(circle at 90% 10%,rgba(220,38,38,.35),transparent 45%),linear-gradient(180deg,#1c0805,#0d0505)","extra":true,"latest":true,"page":"hub","rules":"body.cd.cd #app#app{background:radial-gradient(circle at 10% 90%,rgba(234,88,12,.35),transparent 40%),radial-gradient(circle at 90% 10%,rgba(220,38,38,.35),transparent 45%),linear-gradient(180deg,#1c0805,#0d0505)!important;}"},
    {"cat":"account","slot":"hubbg","id":"hb-forest","name":"Enchanted Forest Hub","price":700,"icon":"🌲","desc":"Changes the hub background to Enchanted Forest.","c":"radial-gradient(circle at 20% 20%,rgba(74,222,128,.16),transparent 35%),radial-gradient(circle at 80% 70%,rgba(16,185,129,.18),transparent 40%),linear-gradient(180deg,#06281f,#03130f)","extra":true,"latest":true,"page":"hub","rules":"body.cd.cd #app#app{background:radial-gradient(circle at 20% 20%,rgba(74,222,128,.16),transparent 35%),radial-gradient(circle at 80% 70%,rgba(16,185,129,.18),transparent 40%),linear-gradient(180deg,#06281f,#03130f)!important;}"},
    {"cat":"account","slot":"hubbg","id":"hb-aurora","name":"Northern Lights Hub","price":1000,"icon":"🌌","desc":"Changes the hub background to Northern Lights.","c":"radial-gradient(ellipse at 20% 10%,rgba(45,212,191,.35),transparent 45%),radial-gradient(ellipse at 75% 25%,rgba(139,92,246,.35),transparent 50%),linear-gradient(180deg,#071426,#090817)","extra":true,"latest":true,"page":"hub","rules":"body.cd.cd #app#app{background:radial-gradient(ellipse at 20% 10%,rgba(45,212,191,.35),transparent 45%),radial-gradient(ellipse at 75% 25%,rgba(139,92,246,.35),transparent 50%),linear-gradient(180deg,#071426,#090817)!important;}"},
    {"cat":"account","slot":"hubbg","id":"hb-carbon","name":"Carbon Fiber Hub","price":600,"icon":"⬛","desc":"Changes the hub background to Carbon Fiber.","c":"repeating-linear-gradient(45deg,#1c1c20 0 8px,#111114 8px 16px)","extra":true,"latest":true,"page":"hub","rules":"body.cd.cd #app#app{background:repeating-linear-gradient(45deg,#1c1c20 0 8px,#111114 8px 16px)!important;}"},
    {"cat":"account","slot":"hubbg","id":"hb-arcade","name":"Crimson Arcade Grid Hub","price":850,"icon":"🕹️","desc":"Changes the hub background to Crimson Arcade Grid.","c":"linear-gradient(rgba(244,63,94,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(244,63,94,.16) 1px,transparent 1px),linear-gradient(180deg,#240611,#100308)","extra":true,"latest":true,"page":"hub","rules":"body.cd.cd #app#app{background:linear-gradient(rgba(244,63,94,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(244,63,94,.16) 1px,transparent 1px),linear-gradient(180deg,#240611,#100308)!important;background-size:40px 40px,40px 40px,100% 100%!important;}"},
    {"cat":"account","slot":"hubcards","id":"hc-crimson","name":"Crimson Velvet Cards","price":550,"icon":"🌹","desc":"Gives your hub game cards the Crimson Velvet Cards style.","c":"linear-gradient(145deg,#5b1025,#2a0812)","extra":true,"latest":true,"page":"hub","rules":"body.cd .cd-row .cd-grid .tile,body.cd .cd-row .cd-grid .mini,body.cd #hs-home #hs-grok,body.cd #hs-home #hs-casino{border-radius:16px!important;background:linear-gradient(145deg,#5b1025,#2a0812)!important;border:2px solid #e11d48!important;box-shadow:0 0 16px rgba(225,29,72,.3)!important;}body.cd #hs-home .hs-pic{border:2px solid #e11d48!important;border-radius:16px!important;box-shadow:0 0 16px rgba(225,29,72,.3)!important;}"},
    {"cat":"account","slot":"hubcards","id":"hc-gold","name":"Gilded Cards","price":800,"icon":"✨","desc":"Gives your hub game cards the Gilded Cards style.","c":"linear-gradient(145deg,#3f2d0b,#1c1306)","extra":true,"latest":true,"page":"hub","rules":"body.cd .cd-row .cd-grid .tile,body.cd .cd-row .cd-grid .mini,body.cd #hs-home #hs-grok,body.cd #hs-home #hs-casino{border-radius:12px!important;background:linear-gradient(145deg,#3f2d0b,#1c1306)!important;border:2px solid #d4a72c!important;box-shadow:0 0 12px rgba(212,167,44,.3)!important;}body.cd #hs-home .hs-pic{border:2px solid #d4a72c!important;border-radius:12px!important;box-shadow:0 0 12px rgba(212,167,44,.3)!important;}"},
    {"cat":"account","slot":"hubcards","id":"hc-neon","name":"Neon Violet Cards","price":650,"icon":"💜","desc":"Gives your hub game cards the Neon Violet Cards style.","c":"linear-gradient(145deg,#2e1065,#150a2e)","extra":true,"latest":true,"page":"hub","rules":"body.cd .cd-row .cd-grid .tile,body.cd .cd-row .cd-grid .mini,body.cd #hs-home #hs-grok,body.cd #hs-home #hs-casino{border-radius:18px!important;background:linear-gradient(145deg,#2e1065,#150a2e)!important;border:2px solid #a855f7!important;box-shadow:0 0 16px rgba(168,85,247,.45)!important;}body.cd #hs-home .hs-pic{border:2px solid #a855f7!important;border-radius:18px!important;box-shadow:0 0 16px rgba(168,85,247,.45)!important;}"},
    {"cat":"account","slot":"hubcards","id":"hc-ice","name":"Frosted Ice Cards","price":600,"icon":"❄️","desc":"Gives your hub game cards the Frosted Ice Cards style.","c":"linear-gradient(145deg,#164e63,#0c2433)","extra":true,"latest":true,"page":"hub","rules":"body.cd .cd-row .cd-grid .tile,body.cd .cd-row .cd-grid .mini,body.cd #hs-home #hs-grok,body.cd #hs-home #hs-casino{border-radius:20px!important;background:linear-gradient(145deg,#164e63,#0c2433)!important;border:2px solid #67e8f9!important;box-shadow:inset 0 0 14px rgba(103,232,249,.25)!important;}body.cd #hs-home .hs-pic{border:2px solid #67e8f9!important;border-radius:20px!important;box-shadow:inset 0 0 14px rgba(103,232,249,.25)!important;}"},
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

  async function buy(id) {
    var it = byId[id]; if (!it) throw new Error("Unknown item");
    var r = await ready(); if (!r || !uid) throw new Error("Sign in on the online site to use the shop");
    if (owns(id)) return true;
    var GA = window.GrokAuth, fdb = GA.firestore && GA.firestore(); if (!fdb) throw new Error("Shop unavailable");
    var ref = fdb.collection("pass").doc(uid);
    await fdb.runTransaction(async function (tx) {
      var snap = await tx.get(ref);
      if (!snap.exists) throw new Error("Play once to start your Season XP");
      var o = snap.data(), cur = Math.floor(Number(o.xp) || 0);
      if (o.season !== GA.etSeason()) throw new Error("Season is rolling over, try again soon");
      if (cur < it.price) throw new Error("Not enough XP");
      var n = Object.assign({}, o, { xp: Math.max(0, cur - it.price), updatedAt: Date.now() });
      tx.set(ref, n);
    });
    await db.ref("shop/" + uid + "/owned/" + id).set(true);
    if (!it.unlock) await db.ref("shop/" + uid + "/eq/" + it.slot).set(id);
    if (it.slot === "accent") {
      state.owned[id] = true; state.eq.accent = id; themeLoaded = true; emit();
    }
    return true;
  }
  async function equip(slot, id) {
    var r = await ready(); if (!r || !uid) return false;
    if (id && !owns(id)) return false;
    if (id && byId[id].slot !== slot) return false;
    if (id) await db.ref("shop/" + uid + "/eq/" + slot).set(id);
    else await db.ref("shop/" + uid + "/eq/" + slot).remove();
    if (slot === "accent") {
      if (id) state.eq.accent = id; else delete state.eq.accent;
      themeLoaded = true; emit();
    }
    return true;
  }

  /* ---------- cosmetics applied on this page ---------- */
  function nameCss(it) {
    if (!it) return "";
    if (it.c === "rainbow") return "background:linear-gradient(90deg,#ff4d4d,#ffd24a,#3ddc84,#4fc3f7,#b26bff);-webkit-background-clip:text;background-clip:text;color:transparent!important;font-weight:900";
    return "color:" + it.c + "!important;text-shadow:0 0 8px " + it.c + "66";
  }
  function titleHtml(it) { return it ? '<span class="gs-title">' + it.label + "</span>" : ""; }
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
      el.querySelectorAll(":scope > .gs-av-picture,:scope > .gs-av-badge").forEach(function (n) { n.remove(); });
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
        if (frame.id !== "fr-pixel") {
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
  }

  function applyLocal() {
    applyCosmetics();
    injectCss();
    if (themeLoaded) syncTheme();
    var acc = equipped("accent"), root = document.documentElement;
    var col = acc ? acc.c : null;
    ["--pink", "--pink2", "--cyan", "--cyan2", "--accent"].forEach(function (v) { if (col) root.style.setProperty(v, col); else root.style.removeProperty(v); });
    decorate();
  }
  function styleOf(u) {
    var v = all && all[u]; if (!v) return null;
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
    if (!all) return;
    injectCss();
    var me = document.querySelector(".mc-name");
    if (me && uid) paint(me, styleOf(uid), "me");
    document.querySelectorAll('a.row[href*="u="]').forEach(function (a) {
      var m = /[?&]u=([^&]+)/.exec(a.getAttribute("href") || ""); if (!m) return;
      var u = decodeURIComponent(m[1]); paint(a.querySelector(".nm"), styleOf(u), u);
    });
  }
  var dq = false;
  new MutationObserver(function () { if (dq) return; dq = true; setTimeout(function () { dq = false; decorate(); }, 150); }).observe(document.documentElement, { childList: true, subtree: true });

  window.GrokShop = {
    ITEMS: ITEMS, item: function (id) { return byId[id] || null; },
    ready: ready, get: function () { return state; }, owns: owns, buy: buy, equip: equip,
    equipped: equipped,
    equippedId: function (slot) { var it = equipped(slot); return it ? it.id : null; },
    on: function (cb) { subs.push(cb); try { cb(state); } catch (e) {} ready(); },
    styleOf: styleOf,
    emoji: cosmeticEmoji,
    slitherSprites: slitherSprites
  };
  if (window.GrokAuth && !GrokAuth.getShop) GrokAuth.getShop = function () { return state; };
  ready();
})();
