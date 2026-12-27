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
    // Account: hub accents
    { id: "ac-default", cat: "account", slot: "accent", name: "Default Light Blue", price: 0, c: "#4FC3F7", free: true },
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
    {"cat":"account","slot":"cursor","id":"cu-star","name":"Magic Star Cursor","price":300,"icon":"⭐","desc":"Changes your mouse pointer on the hub to a golden star.","c":"#6d4aa8","extra":true,"rules":"body.cd,body.cd *{cursor:url(\"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2228%22%20height%3D%2228%22%20viewBox%3D%220%200%2028%2028%22%3E%3Cpath%20d%3D%22M4%202l5%2010%2012%201-9%207%203%206-11-5-2%205%201-12z%22%20fill%3D%22%23fde047%22%20stroke%3D%22%23422006%22%20stroke-width%3D%222%22%2F%3E%3C%2Fsvg%3E\") 3 3, auto!important;}","page":"hub"},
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
      if (uid) db.ref("shop/" + uid).on("value", function (s) { var v = s.val() || {}; state = { owned: v.owned || {}, eq: v.eq || {} }; emit(); });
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
    return true;
  }
  async function equip(slot, id) {
    var r = await ready(); if (!r || !uid) return false;
    if (id && !owns(id)) return false;
    if (id) await db.ref("shop/" + uid + "/eq/" + slot).set(id);
    else await db.ref("shop/" + uid + "/eq/" + slot).remove();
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
      if(id==="sl-dragon"){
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

  function applyLocal() {
    applyCosmetics();
    injectCss();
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
