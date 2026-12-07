# Tour Sim (Grok Games hub copy)

Tour Sim v1.15.2, the hub copy of the WebGL golf simulator. Play it from the Grok Games hub: https://grok-games-hub.web.app/ (open Tour Sim after unlocking the hub).

This folder is part of [grok-games](https://github.com/jamesgregory5-svg/grok-games). It uses the hub password gate (`../../auth.js`) and does not have a separate password of its own.

## v1.15.2

- **No putting meter.** The putting power meter (the big side meter and the pace bar) is gone on the green and the fringe, in every mode including Career and multiplayer. Putting still uses the same tap / click / Space control: tap to start, tap again to stroke. Pace is shown by the aim line — it grows in feet as power fills — and a short on-screen hint. The full-swing meter is unchanged. Pin In / Pin Out and the camera behind the ball on putts stay as they were.

## v1.15.1

- **Zip copy opens locally again.** The v1.19.25 hub zip sent the Tour Sim tile to the online site (`web.app`), which uses a different browser storage origin, so existing career saves on the downloaded copy looked like they had disappeared. They were not deleted. The tile opens the local file again, and those saves show if you open Tour Sim from the same folder you used before.
- **Career opens on the save-slot list.** Entering Career always lands on Career saves (the three slots), not the career hub or the new-career intro.
- **Export / Import saves.** From the Career saves screen you can download a save file or copy a save code, then import it on the online site (or another zip) so careers can move between copies.
- From the zip, Multiplayer opens the online site and can bring your career saves with you in the link (they are not sent to the server; they stay in the page address). If the link is too large, use Export / Import instead.

## v1.15.0

- **Online multiplayer.** A Multiplayer button on the main menu lets a host create a room (course, front 9 / back 9 / 18, tees, difficulty) and share a 5-character join code. Everyone tees off at the same time on their own device — no waiting for turns — and a live leaderboard shows to-par, current hole, and strokes. Open or hide the board during the round; a full board appears at the end. Birdies or better from other players show as a short toast. You play under your Grok Games account name.
- Rejoin the same code if you disconnect; the room restores your hole and score. If the host leaves a lobby, the room closes. Lobbies expire after 45 minutes, and started rounds after 4 hours. Up to 8 players. Needs the online Grok Games site (not the downloaded zip).
- Keeps v1.14.10: a slower hole-intro flyover, Career opening on the career menu, and a putting meter that speeds up with level.

## v1.14.10

- **Slower hole intro.** The camera flyover at the start of a hole takes about twice as long: later holes 2.4–4.0 seconds (was 1.2–2.0), first hole 7.2–10 seconds (was 3.6–6.5, now capped at 10 so a long par 5 does not run past 13 seconds). Tap, Space, or Enter still skips it.
- **Career opens on the career menu.** Entering Career always lands on the career hub, not the casino. A name clash had overwritten the career save-slot function `showSlots` with the casino Tour Reels `showSlots`, so the Career button opened the casino. Existing saves are fixed; a career that was last used in the casino still opens on the career menu.
- **Putting meter scales with level.** At Reggie, Easy, and Medium the fill is still 1.7 seconds. It gets gradually faster at higher levels and caps at 1.55× (about 1.10 seconds) at Mythic, well below the full-swing meter (3.8× / about 0.68 seconds at Mythic).

## v1.14.9
Career and event cards that still used a dark panel after the Modern Clean restyle — rival chirp/chat, event forecast, jacket locker, challenge and cart-race offers, injury notes, auction lots, recap slides, trophy tiles, and similar — now use cream panels with dark, readable body text. Colored headings (orange rival names, blue forecast titles) stay. “What you need next” status colors were darkened so they hold up on the light background.

## v1.14.8

- **Smooth meter fade.** After a putt (and after a full swing), the power meter and the other shot UI that fade with it stay on screen and ease out over about a second, instead of vanishing. The last putt pace stays drawn during the fade so the meter does not pop to a blank swing scale. At the next address the same meter fades back in cleanly.
- Keeps the v1.14.7 cleanup and polish, the v1.14.6 Career Casino, night golf, birds, mini-golf, the loading bar, and the hole-1 freeze fix.

## v1.14.7

- **Cleanup and polish.** Slimmer on-course shot panel (club, distance, and wind in one compact row). Sharper fairway and green edges, warmer bunker sand, clearer water, and cleaner tree lines. Smoother ball-flight camera and blends between shots (including after long drives). Improved ball trails, water splashes, and new sand puffs from bunker strikes and landings, faded out so they do not flicker. Career, course select, and round setup/settings now share the same Modern Clean look as the title screen and career casino lobby. Fewer popups between holes: later hole intros are shorter and quieter, score toasts are smaller, and how-to-hit tips stay off.
- Keeps the v1.14.6 Career Casino, v1.14.5 Rae's Creek / Augusta work, the hole-1 freeze fix, night golf, birds, mini-golf, the loading bar, and the graphics safety fallbacks.

## v1.14.6

- **Career Casino rebuilt.** The old cramped lottery / blackjack / hold'em panel is now a Modern Clean lobby (Outfit, cream and ink, a large bankroll, and bet presets). Tables: blackjack with dealer stands-on-17, split, and double; European roulette with a spinning wheel and a full betting board; Tour Reels slots with five paylines and a listed paytable; and Over/Under 7 with two dice (a seven is the house roll). Original click, spin, win, and lose sounds, plus win/loss feedback. Bets use career prize money, are capped at 15% of bankroll (max $500,000), and cannot go negative.
- Keeps the v1.14.5 Rae's Creek / Augusta work, the hole-1 freeze fix, and the graphics safety fallbacks.

## v1.14.5

- **Rae's Creek realism pass.** Hogan and Nelson are warm pale fieldstone with a shared procedural stone-block texture (mortar, color variation, bump shading), curved arches with voussoir rings, rounded parapet caps, and turf decks. Abutments sit in the banks. The Sarazen Bridge is a low stone span that actually crosses the water at the southwest outflow of the 15th pond (left of the pond, toward the green), not a walkway on the grass. Still visual-only and drawn on every graphics preset; texture and stone shading fall back to solid color if they fail.
- Keeps the v1.14.3 hole-1 freeze fix, v1.14.2 chip / gear-aware distances, and the v1.14.1-hotfix graphics safety fallbacks.

## v1.14.4

- **Realistic Rae's Creek bridges at Augusta.** The Hogan Bridge (left of the 12th green) and the Nelson Bridge (off the 13th tee) are now pale fieldstone spans with a gentle arch, three openings underneath, low parapets, and a turf deck, placed on the OSM crossings at a realistic scale. The Sarazen Bridge is a flat flagstone dam walkway (no arch, no turf) along the left side of the pond in front of the 15th green — it is not in OSM and is placed on the dam. Other OSM spans stay generic. Bridges stay visual-only (no new ball collision) and are drawn on every graphics preset.
- Keeps the v1.14.3 hole-1 freeze fix, v1.14.2 chip / gear-aware distances, and the v1.14.1-hotfix graphics safety fallbacks.

## v1.14.3

- **Starting a new round no longer freezes on hole 1.** In v1.14 the carry-yardage cache declaration was dropped when that helper was rewritten. Starting a hole then threw inside `carryReset()` after the course and HUD were already on screen, so the intro/address loop never began and Space or a click did nothing. The cache is restored. The live frame loop and address camera are also hardened so a later exception cannot leave the meter or camera stuck, and the shader compiler is attached as `R.prog` so grass and post-processing can initialize. A downloaded zip opened as `file://` (including paths with spaces, like a GitHub "Download ZIP" of main) plays through a swing on hole 1.
- Keeps the v1.14.2 chip / gear-aware distances and the v1.14.1-hotfix graphics safety fallbacks.

## v1.14.2

- **Club distances use your actual bag.** The recommender, the club yardage list, and the landing-ring / meter projection all use the player's real distances, including career gear upgrades, build multipliers, and the current mode — not stock values. A maxed 3-wood is no longer listed or recommended as if it only went ~217 yd.
- **Chips land where the meter says.** The chip meter maps to yards from the raw meter power, then the shot is inverted against those same actual distances, so a half-power chip is a short chip (about 10–30 yd) instead of a full-swing bomb.
- Keeps the v1.14.1-hotfix graphics safety fallbacks (drop to Low on shader or context-loss failures, Auto starts at Medium).

## v1.14.1-hotfix

- **Crash/blank-screen fix.** Graphics failures no longer leave a frozen or empty canvas. Post-processing (MSAA, bloom, grading) and instancing are wrapped in try/catch. If a shader fails to compile, a framebuffer can't be created, or the WebGL context is lost, the game drops to the Low preset (direct rendering, no post) and keeps going. Auto now starts at Medium rather than High, then may still step up if frames hold. Ultra MSAA is capped at 4x. The WebGL2 canvas listens for context loss and reloads cleanly after a restore.

## v1.14

- **Graphics presets** in Options (and the G key): Low, Medium, High, Ultra, and Auto (the default). Auto runs a short startup benchmark aimed at about 60 fps and quietly steps down one notch mid-round if frames dip. The choice is saved.
- **Performance:** terrain tile LOD, instanced grass on High/Ultra, fewer/simpler trees on Low (billboards only), next-hole precompute so the following hole is ready before you get there.
- **Visuals:** fairway mowing stripes, green sheen, swaying rough grass, water reflections and waves (flat water on Low), distance fog, hemisphere/golden-hour lighting, bloom, colour grading and MSAA on High and Ultra. Low skips baked shadows and post-processing.
- **FPS counter** in Options, also toggled with F (does not conflict with other keys).
- Bridges stay visible on every preset. Tree, bridge and cup logic is unchanged.
- The putt meter now draws reliably in the live frame loop: when you start putting, the same big meter switches to putt pace (no leftover swing meter).

## v1.13.1

- **Broadcast cameras removed.** The v1.13 TV-style cameras (chase, landing, approach, putt-follow and trouble cams), the slow motion, the automatic instant replays, the CAM button, the B key and the camera Options screen are all gone. The camera is back to the original behind-the-ball follow camera in every mode. The original manual REPLAY button is unchanged.
- **New Modern Clean title screen:** Outfit font, the flag-in-cup mark with the "tour sim" wordmark, pill buttons, the live rolling-green course behind a light veil, a new favicon and a new launcher card.
- **Bigger swing meter**, and the **putt meter is the very same meter** (same size and spot, showing putt length and the pace zone), so nothing resizes when you start putting. The strike/launch-contact panel sits beside the meter instead of on top of it or the launch monitor.
- **Putt aiming fixed:** the pace zone and preview line follow the line you set (same 0.004 rad step, no camera jumps) and nudging is no longer laggy.
- **Screen fit:** panels and menus fit 1280x720 to 1920x1080 without the page scrolling behind them, buttons wrap instead of truncating, and the left-hand buttons no longer overlap the shot panel.
- Kept the v1.13 start-up fix: the Career Casino, purse clamping and estate/shop hooks load again (two stray references to private variables, `injTick` and `loop`, used to abort that block).

## v1.13 (superseded by v1.13.1)

- Added broadcast cameras (removed again in v1.13.1) and fixed the v1.12 start-up bug described above.

## v1.12.3

- Retuned distances so a well-struck stock driver totals about 260 yd on flat ground with no wind, and a fully maxed career bag (combined cap 10) totals about 330 yd. Mid-level power upgrades step up smoothly between those. Other clubs were scaled with the driver so bag gapping still makes sense.

## v1.12.2

- On St Andrews (and any other course with a double/shared green), the cup stays on this hole's lobe of the green instead of sometimes landing on the other hole's half. The flagstick, the cup in the turf, the capture point, the aim/caddie line, and the minimap pin all use that same position in career, quick play, and practice.
- Pebble Beach 18: a forced “landmark” cypress was planted in the middle of the fairway (4 yd off the centerline) and, after the v1.12 tree-damping fix, was eating tee shots. The landmark tree right of the green stays; nothing is forced onto the landing zone. Carmel Bay remains along the left with the seawall/cliff at the shoreline.
- Career driver distance: stock is unchanged (about 258 yd carry / 288 yd total, in line with v1.11.6). Combined shop/estate power, accuracy, and consistency now cap at 10, so a fully loaded bag is long (about 286 / 309) rather than long-drive territory (was about 314 / 331 with 21 stacked power points at +2.5% each).

## v1.12.1

- Restored OSM cart-path bridge meshes (`f.br`) that were missing from the packed course data since the v2/v4 GEO rebuild (the draw/build code was still there, but every course's `br` list was empty). Bridges stay visible even if the frame-rate object cut trims wildlife.

## v1.12

- Reworked cup physics (capture radius, ~1.6 m/s max holeable speed, partial-edge lip rolls, no pop-outs once below the rim).
- Putt-meter suggested-pace zone and caddie line share one simulation (pace that finishes ~0.3–0.5 m past the hole).
- Tree hits dampen speed and deflect; a sample-timing bug that could add energy through the canopy is fixed.
- Career crash guards with autosave recovery, live leaderboard score sync, and tournament purses that climb with the career (majors still the richest events).
- Visible “what you need next” panel on the career hub and after events.
- Expanded pro shop (woods, irons, wedges, putters, balls, gloves, shoes, training aids, fitness, luxury/legend tiers) with clearer ball-flight stats, upgrades through 10, and late-career money sinks (jet, home course, staff, brand, trophy wing, charity).
- Career Casino: lottery, blackjack, and Texas Hold’em, all billed against career money.
- Menu layout fixes for 1280×720, 1366×768, 1920×1080 and similar laptops, plus frame-rate caps (pixel ratio, shadows, auto quality).

## Features
- **Career mode:** four tiers, world ranking, rivals, Ryder Cup every other season, press conferences, injuries, Monday qualifiers, season recap, sponsors, caddies, pro shop, Hall of Fame levels (through Mythic), estate, and casino.
- **Modes:** Play a course, Tournament, Endless, Bird Hunt, Topgolf Classic, Driving range, Closest to the pin, Long drive, Cart Part Only (Cart Chase).
- **Courses** on real DEM terrain (Golf Digest top U.S. courses + home courses), day/night, wildlife, launch monitor, customization.
