/* Grok Games v2.4.78 — shared bot chat helper: curse/insult detection + clap-back trash talk.
   Loaded relatively (../../bot-chat.js) so downloaded zip copies keep working. */
(function () {
  if (window.GrokBotChat) return;
  var CURSE = /\b(f+u+c+k+\w*|fck|fuk|phuck|motherf\w*|mf|sh+i+t+\w*|bullshit|bs|bi+t+c+h+\w*|a+s+s+(hole|hat|wipe)?|arse\w*|damn\w*|hell|stfu|wtf|dumbass|dumb|idiot\w*|moron\w*|stupid|trash|suck(s|ed)?|crap\w*|bastard\w*|dick(s|head|wad|weed)?|piss\w*|loser|noob|scrub|clown|pathetic|lame)\b/i;
  // never used in replies: hateful slurs are filtered from any generated line as a safety net
  var SLUR_GUARD = /n[i1]gg|f[a@]gg|retard|tr[a@]nn|ch[i1]nk|sp[i1]c\b|k[i1]ke/i;
  function clean(t) { return String(t == null ? "" : t).toLowerCase().replace(/[@4]/g, "a").replace(/[1!|]/g, "i").replace(/3/g, "e").replace(/[0]/g, "o").replace(/\$/g, "s").replace(/[*#]/g, ""); }
  function isCurse(t) { var s = String(t || "").toLowerCase(); return CURSE.test(s) || CURSE.test(clean(s)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var GENERIC = [
    "watch your damn mouth, {me}",
    "fuck off {me}, you're just mad",
    "shut the hell up and play",
    "talk all the shit you want, I'm still winning",
    "ooh big words from a little bitch",
    "cry more, jackass",
    "the hell did you just say to me?",
    "lol says the dumbass typing instead of playing",
    "keep talking that bullshit, see what happens",
    "whoa, language! ...nah jk, screw you too {me}"
  ];
  var GAME = {
    poker: [
      "watch your damn mouth and call the bet then",
      "fuck off {me}, you're just mad I'm taking your chips",
      "shut the hell up and fold already",
      "big mouth, small stack. put your chips where your mouth is",
      "cry about it while I drag the {pot} pot, dumbass",
      "keep talking shit, I'll see you on the {street}"
    ],
    duel: [
      "talk shit all you want, my {w} says otherwise",
      "fuck off {me}, score's {score} — worry about that",
      "shut the hell up and hit READY",
      "big mouth for someone about to get wrecked",
      "keep running your mouth, I'm still aiming at you"
    ],
    golf: [
      "watch your damn mouth, {me}, my swing's fine",
      "fuck off, at least I don't blame the wind",
      "shut the hell up and check the leaderboard",
      "big talk from someone who can't hit a fairway",
      "keep talking shit, see you on the back nine"
    ],
    uno: [
      "fuck off {me}, draw four incoming",
      "watch your damn mouth or I'm stacking a +4 on you",
      "shut the hell up, you've got {mine} cards left",
      "cry more, I've got {bcards} cards",
      "talk all the shit you want, I'm calling UNO soon"
    ],
    impostor: [
      "watch your damn mouth {me}, sus behavior tbh",
      "fuck off, yelling doesn't make you crew",
      "shut the hell up and look at the clues",
      "ooh cursing in chat, kinda sus {me} 🤨",
      "keep talking shit, I'm voting you"
    ],
    grok: [
      "Whoa, language! But fine — screw it, what's up? Ask me something.",
      "Rude as hell, but I'm still here to help. What do you need?",
      "Damn, okay! Watch the mouth lol. Got a question for me?",
      "Talk shit, get help anyway — I'm nice like that. What's the question?",
      "Fuck around and... still get homework help. What do you want to know?"
    ]
  };
  function fill(s, ctx) {
    ctx = ctx || {};
    return s.replace(/\{(\w+)\}/g, function (m, k) { return ctx[k] != null && ctx[k] !== "" ? String(ctx[k]) : ({ me: "buddy", pot: "big", street: "river", w: "weapon", score: "tied", mine: "a bunch of", bcards: "fewer" })[k] || ""; });
  }
  function clapback(game, ctx) {
    var pool = game === "grok" ? GAME.grok : (GAME[game] || []).concat(GENERIC.slice(0, 4));
    var s = fill(pick(pool), ctx);
    if (SLUR_GUARD.test(s)) s = "watch your mouth.";
    return s;
  }
  window.GrokBotChat = { isCurse: isCurse, clapback: clapback, pick: pick };
})();
