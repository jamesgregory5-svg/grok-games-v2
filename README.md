# Grok Games V2

The Miami night edition of Grok Games, a fan-made game hub by James. [Tour Sim](games/tour-sim/), [City Sim](games/city-sim/), [Grok Casino](games/casino/) (now with online Hold'em tables), [MLB GM Mode](games/mlb-gm/), [Grok Blast](games/grok-blast/), [Grok Snake](games/grok-snake/), [2048](games/2048/), [Grok Asylum](games/grok-asylum/), the [Link Player](games/feed/), plus Friends, Messages, Leaderboard and the Season Pass.

**Play online:** https://grok-games-v2.web.app/

**Where your network blocks the online site:** click the green **Code** button, then **Download ZIP**, unzip it, and open `index.html`.

Accounts carry over from Grok Games v1 (same username and password). This is not an official xAI or Grok product.

## V2.4.37 (City Sim v3.20.14)

- City Sim: about half as many parked cars (71 down to 36). The one Gold Hellcat still spawns once per map.
- City Sim: 6 new XP unlock weapons in the weapon picker and the XP Shop: Tommy Gun 900, Sledgehammer 1000, Akimbo Pistols 1100, Burst Rifle 1600, Chainsaw 2200, Plasma Blaster 2600.
## V2.4.21 (City Sim v3.20.12)

- City Sim: one special gold Hellcat is parked on each map or match. It is a shiny gold muscle car, and only one spawns. If it is taken or destroyed, no new one appears that match. Jamal gets 2.5x top speed and acceleration in it, and other characters drive it at normal speed.

## V2.4.17 (City Sim v3.20.11)

- City Sim: traffic signal lamps, heads, poles and caps are removed to cut about 300k triangles. Traffic cars drive through intersections and no longer stop for lights.

## V2.4.16 (City Sim v3.20.10)

- City Sim: less lag. Buildings and static props with the same look now merge into shared draw batches, so fewer draw calls and shadow casters. Look, collisions and gameplay are unchanged.

## V2.4.8 (City Sim v3.20.9)

- City Sim duels (offline vs CPU and online) and 2v2: if both sides go down within about 250 ms, nobody wins the round. It shows "DOUBLE KO — REDO ROUND", the score stays the same, and the same round is replayed. Online, the host decides the result.

## V2.4.4 (City Sim v3.20.8)

- City Sim performance: the ~1,900 traffic-signal lamp spheres are now 6 instanced meshes (same look), and street-lamp point lights are switched off in daytime and limited to the 10 nearest at night.

## V2.1.4 (City Sim v3.20.7)

- City Sim: fixed 2v2 and free-for-all. Other players could not join a lobby because the database rules blocked reading the room's mode (2v2 or free-for-all) before joining. 2v2 now has no friendly fire between teammates, and a failed match start no longer leaves the loading screen stuck.

## V2.1.3 (City Sim v3.20.6)

- City Sim: the CPU and online opponents now spawn as the current Mixamo characters (the picked character, or a current CPU pick). They no longer stay on the old blocky stand-in model.
- City Sim freeze fixes: 7s timeout on character loads (falls back to the stand-in), character script race fixed, failed model loads can retry, FFA pawns wait for their Mixamo model, loading screen closes if world building fails, static mesh merging split across frames, removed Mixamo characters freed sooner, max 4 physics steps per frame, FFA spawn-spot loop capped.

## V2.1.2 (City Sim v3.20.5)

- City Sim: removed the random-colored crate cubes along the docks (they had no gameplay purpose). Warehouses, cranes, and piers stay.

## V2.1.1 (City Sim v3.20.4)

- City Sim: all vehicles are about 15% faster (top speed and acceleration). Handling is unchanged.
- City Sim: outskirts redo — longer sky-blue fog, a harbour to the east, beach and ocean to the south, fields and low hills past the highway, and no buildings in the water.
- City Sim: loading screen is just CITY SIM, a real percent, and a neon bar (no skyline). The bar fills to 100% and holds briefly before the game appears.
- City Sim: the READY-page weapon wheel uses 9 Miami colors so no two neighboring slices match (including the first and last).

## V2.0.3 (City Sim v3.20.3)

- City Sim: a Miami-night loading screen: CITY SIM with a real "Loading NN%" (it follows the actual map build steps) and a thin neon bar; it fades out when the game is ready.
- City Sim: cars now hurt players on foot (CPU in duels and other players online), scaled by speed: no damage at walking pace, up to 48 for a fast hit, credited to the driver and synced like gun damage. A player inside a car still never dies.
- City Sim: a fast car hit can knock off a limb, cartoon style (it vanishes in a puff, no blood). Lose a leg and you hobble slowly; lose an arm and it's hidden but guns still work. Limbs come back on respawn, and it all syncs online.

## V2.0.2 (City Sim v3.20.2)

- City Sim: the empty grey pill above the duel score is gone (it only shows when it has text).
- City Sim: no more floating buildings. Cedar Hills houses, trees and the outer-ring buildings now sit on the ground, and the plain yellow box houses are now proper brick/stucco buildings.
- City Sim: removed stray clutter: the glowing teal boxes on the sidewalks, and the old shop/clinic/watch boards (two of them floated with no pole).
- City Sim: when running, every gun is carried in one hand with a natural arm swing; the machine guns stay two-handed. Aiming or firing uses the normal pose. Works for all characters and online.
- City Sim: the Volt Wedge is now brushed stainless steel with reflections that follow day, sunset and sunrise.

## V2.0.1

- Members Online ignores stale sessions (heartbeat older than 2 minutes), dedupes by player, and cleans up when a page closes.

## V2.0.0

- New Miami night opening page with an ENTER button, and a restyled hub with a membership card, Members Online panel, neon game tiles and a leaderboard strip.
- Casino: Hold'em multiplayer (create or join an online table with a code), slower pacing, turn bubbles and a turn timer.
- Includes City Sim v3.20.1 and everything from hub v1.19.52.

## City Sim v3.20.1 (hub v1.19.52)

- Get into any car from either side: you use whichever door is closer (the get-in animation is mirrored for the passenger side). You get out on the driver side unless a wall or building is in the way, then the other side. Works on all 19 cars, offline and online.
- New weapon: Laser Rifle. Instant-hit glowing beam with sparks and scorch marks, a heat meter instead of ammo (about 2 seconds of fire overheats it briefly), blocked by walls, synced online, and part of the weapon pick.

## City Sim v3.20.0 (hub v1.19.51)

- New car: Volt Wedge, an angular brushed-stainless electric pickup (no branding). Heavy but quick.
- About 70 parked cars of all 19 models, so there's always a car close to a spawn. Wrecked or moved cars are restored between rounds.
- No more night: each round is Day, Sunset or Sunrise (picked from the match seed, same for both players), and the time doesn't change during a round.
- Realistic flamethrower: billowing flames with smoke, embers, a flickering light, short ground fires and burning/charring victims. Walls block it, and online opponents now see the flames.
- Realistic buildings: brick, concrete, stucco and glass towers with window grids, shop fronts with awnings, ledges, parapets and rooftop AC units. Walls still block shots.
- Map cleanup: random boxes, crates, tanks, slabs and loose planters removed; distant cars look like cars instead of boxes.

## City Sim v3.19.1 (hub v1.19.50)

- Eight cars that looked like plain boxes now use detailed bodies. Solstice GT and Comet LX use the coupe, Mirage RS and Ember S the supercar, Vantor Strada the coupe, Volta Model E and Harbor Cab the hatchback, and Brawler 68 the muscle car. Names, colours and handling are unchanged, and getting in and out works on every one.

## City Sim v3.19.0 (hub v1.19.49)

- Guns are carried lowered (pistol at your side, rifle at low-ready) when you walk, idle or sprint. Space raises the gun in about 0.12 s and fires; it stays up about 1 s after your last shot, then lowers. Right mouse (ADS) also raises it. The CPU raises its gun when it has a shot, and online players see each other's aim state.
- Looking sideways turns your whole body to the aim direction. Your legs turn toward the way you move, so walking sideways is a strafe. This shows the same way online.
- More cars on the streets: 13 more parked cars, including five new tuned models (Hyper X, Vela Roadster, Rally Hatch, Trekker 4x4, Interceptor V8) and the Solstice, Mirage, Ember, Comet, Strada, Volta, Brawler and Harbor Cab.
- Players start farther apart: 160 to 260 m, always inside the starting zone.
- Bullets stop at buildings, walls and solid props, with a spark and a bullet mark. This covers every gun and shotgun pellet, the flamethrower stream and the bat. The CPU won't shoot through walls, and online the receiving player ignores a hit when a building fully covers them from the shooter.
- New match option, Zone: On / Off (default On), offline and online. Online the host's pick is used for both players. With the zone off there is no cloud, no zone damage and no zone timer, and rounds end by elimination only. After 2 minutes a tall beacon marks your opponents so rounds can't stall. The game remembers your last choice.
- The bat is fixed to the hand (no more wobble), rests on the shoulder when carried, and swings cleanly.

## Play

- **Download:** unzip the [latest release](https://github.com/jamesgregory5-svg/grok-games/releases) and open `index.html` in Chrome. It works from `file://` on Windows — no server required.
- **Online:** https://grok-games-hub.web.app/  

On the online site, the first visit is sign-up: enter a unique name and a password to create an account, or sign in if you already have one. That account stays linked to this device and stays signed in after you close the browser. Activity on the site — including games you open, feed searches, and pasted links — is visible to the site owner. On the live site, your account name and the game or page you are on are also shown in the owner's Who's online list, and the owner can send you an alert that appears on your screen. Every signed-in player also has a **Who's online** button on the hub home that shows a live list of online account names and which game or page each is on (RTDB `online/`, name and page only). Signed-in players also get an in-app notification (the same overlay used for owner alerts) when a new Messages text arrives — it shows the sender and a preview, and Open takes you to that chat — and when someone invites them to Tour Sim online multiplayer or challenges them to a City Sim duel, even if they are in a different game or on the hub home. Those invite notices have a **Join** button that accepts and takes you into the room or duel, plus Decline. Account passwords are stored only by the sign-in service, never in the hub files or activity log. In the downloaded zip, opened as `file://`, the games open without a site password and the zip does not upload activity; sign in on the live site for Messages, multiplayer, and other online features.

Tour Sim in this hub is v1.16.1. In the downloaded zip, the Tour Sim tile opens the local copy again so career saves (stored in the browser for that folder) still show. Career mode opens on the save-slot list. Export / Import saves (a file or a code) on that screen moves careers between the zip and the online site. From the zip, Multiplayer opens the website and can bring those saves with you in the link. Online multiplayer is invite-only (no join codes on screen): create a room, then invite from the lobby, Friends, or Messages. Everyone plays the same course at the same time, with a live leaderboard; you can rejoin your room if you drop (needs the online site and a signed-in account). They get a notification with a Join button that takes them into that room. Opening Tour Sim with `?invite=<uid>` (from Messages or Friends) goes to Create a room and sends that player an invite when the room opens. On the green, the putting meter is back (pace in feet); the putt aim/pace line is gone. Pin In / Pin Out and the camera behind the ball stay. Also keeps the slower hole-intro flyover, readable Modern Clean career panels, and the rebuilt Career Casino. The copy does not use a separate password gate. City Sim is v3.20.1, a 1v1 duel game with online free-for-all (up to 6) and 2v2 (v3.14.2 can be opened with `?challenge=<uid>` from Messages or Friends to send a duel challenge; v3.14.1 fixed crashes when shooting or hitting someone and recovers by itself from glitches or graphics resets). The title screen asks Online or Offline. Online (signed in on the site) lists other players who are online on the hub, including people in another game or on the home page; click a name to challenge them to best of 1, 3 or 5. They get a notification with Join and Decline, even if they are not in City Sim. Offline is a duel against one CPU. Before every round a pre-round page shows the weapon wheel, a character picker, a short message box (quick taunts or typed text) and a READY button; the round loads when both players are ready. The wheel's weapon stays with you all round with unlimited ammo, a green zone wall starts closing after one minute, both health bars and the round score sit at the top, and the pink arrow points at the opponent. Online wins and losses are saved, with a leaderboard in the Online lobby. The drivable cars are the GT coupe, muscle car, SUV, supercar, and the new City Hatchback (teal, same realistic round-2 look; wheels sit on the ground like the others). There are no pedestrians, traffic, police or other CPUs. You never die in a car (it can explode and throw you out unharmed); no K-9, no doors or interiors, no Calloway labels. Online duels use the Firebase Realtime Database (`database.rules.json`): presence, invites and matches are readable only by signed-in players, match data only by the two players in it (and the admin UID). Grok Casino combines Hold'em, blackjack, European roulette, and original slots on one play-money bankroll that starts at $1,000 — your highest bankroll is your score. Grok Blast is an original 8×8 gem puzzle: drag three pieces at a time, clear full rows and columns, and chain combos. Pieces do not rotate. Grok Snake is a classic snake game on a green checkered board, with apples, a gliding snake that takes smooth rounded turns, and walls that end the run. 2048 is the standard sliding-number puzzle, with your best score saved. MLB GM Mode is a fan-made franchise game (not affiliated with Major League Baseball): pick any of the 30 clubs, use current 40-man rosters and 2026 stats baked from the public MLB Stats API, make trades and free-agent moves, and try to win the World Series. Other clubs reject unfair trades and evaluate deals using age, projection, surplus value, years of control, and whether they are buying or selling. Free-agent asking prices follow the 2025–26 market (stars want long $25–40M+ deals; mid-tier $8–20M; role players $1–5M; older players take shorter guarantees). Lowballs are rejected, and other clubs make competing offers. Grok Life was removed in v1.19.32. Grok Asylum is an original first-person horror escape: get out of a darkened asylum, or last as long as you can in Survival. Fan-made, not a copy of another horror game.


Messages lets signed-in players text each other one-on-one on the online site. Tap **New message**, search for a player by name, and chat. New messages show up live, times are shown in US Eastern, Enter sends (Shift+Enter adds a line), and messages are plain text up to 1,000 characters. Conversations are stored in Firestore under `conversations/{uidA_uidB}/messages`; the security rules let only the two people in a conversation write to it, a sender can only post as themselves, and accounts blocked by the site owner cannot send. Grok Boss also has a live **Who's online** tab (account names and the game or page each person is on, via Realtime Database presence and `onDisconnect`) and a button on each row to send that person an alert. The owner account (admin UID) can read every conversation, read-only, from the **All chats** tab in Grok Boss; Messages tells players that chats can be viewed by the Grok Games admin. Messages needs the online site, so in the downloaded zip opened as `file://` the Messages tile opens the live version at https://grok-games-hub.web.app/games/messages/ (sign in there with your online account). The zip's Tour Sim and City Sim tiles also open their live web.app versions, so online features such as Tour Sim multiplayer work from the zip; the offline copies of both games are still inside the zip under `games/`.

The Link Player opens your [SafeShare dashboard](https://app.safeshare.tv/dashboard) in a new tab. Back or Esc returns to the launcher. It works from a downloaded zip opened as `file://`. The old Shorts doomscroll feed was removed in v1.19.9; its code is saved in [`archive/shorts-feed/`](archive/shorts-feed/) (not deployed) and as the git tag `shorts-feed-archive`. Grok Tycoon was removed in v1.19.19; its code is saved in [`archive/grok-tycoon/`](archive/grok-tycoon/) (not deployed) and as the git tag `tycoon-archive`. Netlify (https://grokgameshub.netlify.app/) and GitHub Pages (https://jamesgregory5-svg.github.io/grok-games/) remain available as backups.

City Sim characters and animations are from [Mixamo](https://www.mixamo.com/) (Adobe), used under the Mixamo terms that allow them in games.

The wordmark uses [Inter Tight](https://github.com/googlefonts/inter-tight) (SIL Open Font License 1.1).

## How to add a game

1. Create a folder `games/your-game/`.
2. Put a self-contained `index.html` in that folder, plus any assets the game needs. Use **relative links only**. Do not fetch local JSON files — that fails on `file://`.
3. At the top of the game's `<head>`, add the hub unlock check. On the online site, a browser that has not been unlocked yet is sent back to the launcher. From `file://` the check is skipped, because the browser cannot share localStorage across local files, and the launcher itself is still gated:

```html
<script src="../../auth.js"></script>
<script>GrokAuth.requireSession();</script>
```

4. Add one entry to the `GAMES` array in the root `index.html`:

```js
{
  id: "your-game",
  title: "Your Game",
  description: "One line about it.",
  href: "games/your-game/index.html",
  accent: "linear-gradient(160deg, #eee 0%, #999 100%)"
}
```

5. Commit the folder and the new array entry, then ship a new release zip so the one-download copy stays in sync with the site.

Auth lives in `auth.js`. On the live HTTPS site it uses Firebase Authentication for per-user accounts: the first visit creates a unique name and password, later visits sign in, and a device lock keeps an account on one device. There is no shared site password. On `file://` the launcher is not password-gated (game pages already skip the online session check). Account passwords are never written to the repo, to Firestore, or to the activity log. After a correct sign-in, a persistent session token (not the password) is stored in `localStorage`.

## Sign in on a new device always works (v1.19.47, v1.19.48)

- A correct username and password now always signs in, on any device. Signing in on a new device takes the account over: the new device is saved to your account, and the old device notices and signs out with a short "Signed in on another device" note on the hub. The "That account is already in use on another device" and "This device is already linked to another account" sign-in blocks are gone. The Firestore rules let you update your own device ID.
- The site now has a favicon (no more missing-icon request).
- v1.19.48 fixes v1.19.47 signing the new device itself out right after it signed in.

## Sign in once, City Sim hitch fixes (v1.19.46)

- Sign-in only happens on the hub (the site's front page). Game pages reuse the existing session (same site, saved in the browser) and no longer ask again, including after a reload or in a new tab. A slow or failed profile read no longer signs you out of a game. If there is truly no session, the game sends you to the hub to sign in and then back to the game. The offline zip build works as before.
- City Sim v3.18.1 fixes freezes and hitches. Character models and their shaders and skin textures load and warm up on the READY page, and bodies swap there instead of on the first frame of the fight. Graphics auto-quality no longer steps back up mid-fight and only steps down on a real slowdown (fewer resizes and shader rebuilds). A quality change recompiles shaders in the background where the browser supports it. Wounds per player are capped. If an online opponent never shows up after accepting, the match ends after 45 seconds instead of hanging on the READY page.

## City Sim weapons, gore, character perks (v1.19.45)

- City Sim v3.18.0 cuts the weapon wheel to 8 weapons: Pistol, SMG, Assault Rifle, Shotgun, Sniper Rifle (scope aim), Bat, Machine Gun (100-round belt, slow reload, heavy recoil) and Flamethrower (short flame stream, burning, fuel ammo). Grenades and all other throwables are gone. Reloads now take time, longer for bigger guns.
- You and your opponent always get different weapons each round (the CPU offline; online both clients deal the same pair from the match seed). The wheel shows yours and theirs.
- Only Space fires on foot; the left mouse button no longer shoots (right mouse still aims).
- Sprinting is about 35% faster, with the run animation sped up to match so feet don't slide.
- Each car drives differently: the supercar and sports cars are fastest, sedans and hatchbacks are mid, and SUVs, pickups and vans are slow and heavy.
- Each round spawns players at new spots, never last round's, and far apart. The closing zone starts much bigger and shrinks a bit slower.
- Character perks, shown as Speed and Driving pips plus a short tag on each card: Jamal (renamed from Marcus) is the fastest runner (about 9% faster on foot), Brian is the best driver (about 10% more top speed and acceleration, better grip and steering in any car), Claire and Nia are balanced. Saved picks carry over.
- Gore: blood appears only when someone is shot, with hit spurts, wounds, decals and a blood pool on death. Hits land on the head, torso, upper arms, forearms, thighs or shins. Headshots are lethal and take the head off. Enough damage to a limb blows it off, with a flying piece and blood spraying from the stump. Losing an arm stops you from aiming down sights and spreads your shots (losing the gun arm switches hands; losing both stops you firing). Losing a leg slows you; losing both leaves you crawling. Limb loss is synced online. Nobody dies in a car.

## City Sim realistic characters, Space/click fire (v1.19.44)

- City Sim v3.17.0 replaces the old cartoon people in the character picker with four realistic Mixamo characters: Brian, Claire, Marcus and Nia. Your pick is saved; old saved picks fall back to Brian. Offline, the CPU plays one of the other three; online, each player shows their own pick.
- Each character is a small compressed file (about 0.5–1.1 MB, meshopt mesh, 1024 webp skin texture) that loads only when someone in the match uses it. All four share one animation file (about 0.6 MB): idle, walk, run, pistol and rifle idle/walk/run, firing, reloads, hit reaction, death, and getting in and out of a car. Clips that moved the body (reloads, firing) are locked in place.
- Legs and upper body blend separately, so you can aim, shoot and reload while walking or running. Guns sit in the right hand and point down the crosshair ray when you aim or fire, so the muzzle flash lines up with the reticle. Characters flinch when hit and fall backwards when downed.
- Getting in or out of a car plays the door animation lined up with the driver door, then hands off to driving (or to walking, and cancels as soon as you move). You still never die in a car.
- Fire: Space and the left mouse button both fire on foot through the same trigger (hold to keep firing automatic weapons; throwables cook while held). The input code had not changed in v3.16.2 or v3.16.3; the misses came from two older issues that are now fixed. A key press that landed during the weapon cooldown was dropped, and it now waits up to 0.35 s and then fires. A focused button or text box could also swallow the key. Space in a car is still the handbrake.
- Credit: characters and animations from Mixamo (Adobe).

## New sign-up and Grok Chat removed (v1.19.43)

- Signing up now asks for first name, last initial, username, password (with confirm), and birthday. Your display name is “First L.”
- Opening Grok Games (the site or the zip) starts on the sign-up or sign-in form. An older account has to finish this profile before playing.
- Grok Chat was removed from the hub.

## City Sim reticle (v1.19.41)

- **City Sim v3.16.3**: a modern shooter reticle (center dot and four gap lines, dark outline) sits on the real shot ray in third person and ADS. It spreads when you move or fire, tightens when you aim or stand still, and flashes an X on a hit (red on a kill).

## Zip copy signs in on entry (v1.19.40)

Opening the downloaded zip (`file://`) now uses the same online accounts as the hosted site: the first visit shows sign-in, later visits restore the session and set you online immediately (same Who's online list). If the browser cannot run Firebase Auth from a local file, the zip opens https://grok-games-hub.web.app instead.

**Tour Sim v1.16.1**: graphics quality defaults to Medium on a first launch, or when the old Auto default had been saved without the player choosing a preset. An explicit Low / Medium / High / Ultra (or Auto) choice is kept. Finished 9- and 18-hole rounds (career or online) submit to the hub leaderboard when you're signed in.

**City Sim v3.16.2**: a clearly visible Play Offline button starts a CPU match with no network needed, including from the online lobby, and still uses the READY page, weapon wheel, and character picker.

**Leaderboards**: every game tab (City Sim duels / FFA / 2v2, Tour Sim 9 and 18, Snake, 2048, Blast, Season XP, login streaks) loads its own scores, or shows an empty state if nobody is on that board yet.

## City Hatchback (v1.19.39)

- **City Sim v3.16.1**: adds the City Hatchback (the first of the new car concepts) as a drivable car alongside the GT coupe, muscle car, SUV, and supercar. Same round-2 body, wheels, and ground contact as the other four. Two are parked in the usual lots so you can walk up and drive one.

## City Sim FFA, 2v2 and Tour / combat fixes (v1.19.38)

- **City Sim v3.16.0**: online free-for-all (2–6) and 2v2 (two teams of two) reuse the weapon wheel, READY page, zone, and invites. Spacebar only shoots (click no longer fires). Blood only when a shot or blast actually hits a person. Grenades throw with an arc and sync online. The pre-round wheel has more short-named weapons. Aiming is easier, with an on-screen aim line.
- **Tour Sim v1.16.1**: graphics default to Medium on first launch (an explicit saved choice is kept). Finished signed-in rounds submit to the hub leaderboard.
- **Tour Sim v1.16.0**: putting meter restored; putt aim/pace line removed. Career purses rise only when you upgrade in the Hall of Fame, not when a season advances. Online play is invite-only from the lobby, Friends, or Messages (Join on the notification still works). Leaderboard buttons sit above overlapping panels.
- **Hub**: you are marked online as soon as you enter Grok Games (no extra step). Group chats stay as in v1.19.36.

## Leaderboards, Season Pass, reports and spectating (v1.19.37)

- **Leaderboard** (`games/leaderboard/`): this week (resets Monday 12:00 AM ET) and all time for City Sim duel wins, Tour Sim 18/9-hole rounds, Snake, 2048, Blast, Season XP and login streaks. Scores live in RTDB `lb/w/<week>` and `lb/a`; rules only let a score go up (or down for golf), cap values, and limit duel wins to +1 every 30 s.
- **Season Pass** (`games/pass/`): free, monthly (ET), 20 tiers of 250 XP. Cosmetic only — avatar colors, frames and titles. No coins. XP: daily login +100, 2 minutes in a game +25 (each game once a day), online City Sim duel win +50, finished online Tour Sim round +50; 400 XP a day max (enforced by Firestore rules on `pass/{uid}`). Rules also stop anyone from equipping a reward they have not unlocked. Login streak and best streak are on the same doc.
- **Report a player**: Report button on a profile writes `reports/{from_target_day}`; only the admin can read them, on the boss site's **Reports** tab (resolve / dismiss / reopen).
- **Announcements**: the boss site's **Announcement** tab sets RTDB `announce`; every signed-in page shows it as a banner that can be closed.
- **Spectate** (`games/spectate/?w=cs:<match>` or `ts:<room>`): Watch buttons in Friends and Who's online. City Sim duels show a live top-down map (positions, HP, weapon, round score); Tour Sim online rounds show a live leaderboard and hole-by-hole feed.

## Friends, profiles and group chats (v1.19.36)

- **Friends** (`games/friends/`): find players by name, send / accept / decline / cancel friend requests, remove friends, and block or unblock players. Friend requests also pop up on any hub page with Accept / Later.
- **Status**: everyone shows as Online (hub, Messages, Friends), In a game (with the game name) or Away (tab hidden), in the Friends list and in Who's online.
- **Profiles**: avatar color (12 choices), an 80-character bio, status, and City Sim duel record. Tap a name in Who's online or a chat header to open it.
- **Messages**: group chats (2–12 people; the creator can rename, add and remove; others can leave), a typing indicator, read receipts (Read / Seen by), and **Invite to play** in a 1:1 chat (City Sim duel challenge or Tour Sim room invite).
- **Blocking**: a blocked player can't message you, send a friend request, or pop up invites; their messages in groups are hidden for you.
- Data: Firestore `profiles`, `friendReqs`, `friendships`, `blocks/{uid}/list`, group docs in `conversations` (IDs start with `g-`); Realtime Database `typing/` and an `st` status on `online/`. All covered by `firestore.rules` / `database.rules.json`. Shared client code is `social.js`.

