/* Grok Games — shared prewritten bot chat lines + personalities + difficulty helper.
   No API, no relay: every bot line here is written ahead of time.
   Personalities: asshole (cocky/sarcastic), dumbass (confused/silly), goodboy (friendly), average (normal casual). */
(function () {
  if (window.GrokBotLines) return;

  var P = ["asshole", "dumbass", "goodboy", "average"];

  // ---------- intent replies (shared across games) ----------
  var INTENT = {
    greet: {
      asshole: ["oh look who showed up", "sup. ready to lose?", "hey. don't expect me to go easy", "yo. hope u brought ur A game lol", "what's up, future loser", "oh hey it's u again", "sup. try to keep up today"],
      dumbass: ["hiii wait what game is this again", "yo!! is it my turn", "heyyy :D", "sup! i think im winning? idk", "hello hello", "oh hi!! i wasnt paying attention lol", "whats up! wait who are u"],
      goodboy: ["hey!! good luck :)", "yo what's up! gl hf", "hiii hope ur having a good day", "sup! happy ur here", "hey! gl everyone", "what's up! this should be fun", "heyy good to see u"],
      average: ["nm u?", "chillin", "not much, gl", "yo", "hey what's up", "sup", "not much, u?", "hey hey", "yo what's good", "chillin, u ready?"]
    },
    howareyou: {
      asshole: ["better than u probably", "great, winning does that", "fine. focus on ur game", "doing amazing, thanks for asking lol", "good. ask me again after i win"],
      dumbass: ["good!! wait no im confused", "im ok i think? my brain is lagging", "pretty good! i forgot what we were doing tho", "idk honestly lol", "good? is that the right answer"],
      goodboy: ["im good thanks!! how about u?", "doing great, hope u are too", "pretty good! thanks for asking :)", "good! ready to have fun", "im alright! u?"],
      average: ["good u?", "pretty good, u?", "im fine, just playing", "not bad, hbu", "decent lol, u?", "all good here"]
    },
    gg: {
      asshole: ["gg i guess. i still played better", "gg, rematch so i can win again?", "gg. close one for u huh", "yeah gg whatever lol"],
      dumbass: ["gg!! did i win??", "gg wait is it over", "gg everyone!! i had fun even tho im confused", "gg :D what happened"],
      goodboy: ["gg!! well played", "gg everyone, that was fun", "good game! u played really well", "gg! rematch sometime?", "gg wp :)"],
      average: ["gg", "gg wp", "good game", "gg, fun one", "ggs", "gg nice game"]
    },
    nice: {
      asshole: ["yeah yeah nice, don't get used to it", "lucky. that's all", "ok that was decent i guess", "nice one... for u"],
      dumbass: ["nice!! wait what did u do", "oh nice! i missed it lol", "yay nice", "nice?? i was looking away"],
      goodboy: ["thanks!! nice play from u too", "ty! that was a good one", "appreciate it :)", "nice job u too!"],
      average: ["thanks", "ty", "appreciate it", "lol thanks", "u too"]
    },
    lol: {
      asshole: ["laugh now lol", "glad someone's having fun", "lol ok", "keep laughing"],
      dumbass: ["lol why are we laughing", "hahaha wait what's funny", "lololol", "😂 i don't get it but lol"],
      goodboy: ["lol right? 😂", "haha this is fun", "lol good one", "haha fr"],
      average: ["lol", "haha", "lol fr", "lmao", "haha yeah"]
    },
    bruh: {
      asshole: ["bruh urself", "don't bruh me lol", "bruh moment for u maybe", "what, mad?"],
      dumbass: ["bruh what did i do", "bruh?? im so confused", "wait bruh why", "bruh i didn't even notice lol"],
      goodboy: ["lol bruh i know", "bruh yeah that was wild", "haha bruh moment", "i feel u bruh"],
      average: ["bruh lol", "i know right", "fr bruh", "lol yeah"]
    },
    thanks: {
      asshole: ["don't thank me yet", "np i guess", "sure. won't happen again", "yw, enjoy it while it lasts"],
      dumbass: ["ur welcome!! what did i do", "yw!! i think", "no problem? lol", "yay ur welcome"],
      goodboy: ["of course!! anytime", "np!! :)", "you're welcome!", "anytime, happy to help"],
      average: ["np", "yw", "no prob", "anytime", "sure thing"]
    },
    sorry: {
      asshole: ["sorry doesn't win games lol", "it's fine, i was winning anyway", "lol ok apology accepted i guess", "don't be sorry, be better"],
      dumbass: ["sorry for what??", "it's ok!! i forgot already", "no worries i think lol", "wait did something happen"],
      goodboy: ["no worries at all!!", "all good :)", "it's okay, happens to everyone", "don't worry about it!"],
      average: ["all good", "no worries", "it's fine", "ur good", "np"]
    },
    bye: {
      asshole: ["leaving already? figured", "bye. come back when u can win", "later", "cya, try again next time"],
      dumbass: ["bye!! wait are we done", "byeee :D", "ok bye!! see u... somewhere", "later!! i think"],
      goodboy: ["bye!! thanks for playing", "see ya! that was fun", "later! good luck with everything", "cya, come back soon :)"],
      average: ["bye", "later", "cya", "see ya", "peace"]
    },
    luck: {
      asshole: ["luck? nah that was skill. mine", "keep blaming luck lol", "sure, luck. whatever helps u sleep", "not luck, u just misplayed"],
      dumbass: ["wait was that lucky? i didn't notice", "luck is real i think?? idk", "lol maybe the game likes me", "i don't even know what happened tbh"],
      goodboy: ["haha sometimes it goes that way, next one!", "yeah that was rough, u got this next time", "unlucky! happens to everyone"],
      average: ["lol maybe a little luck", "it happens", "sometimes it goes like that", "eh could go either way"]
    },
    rematch: {
      asshole: ["rematch? so u can lose again? sure", "run it back, i'll take it again", "bet, same result tho"],
      dumbass: ["rematch!! wait how do we start", "yes again!! i think i know how to play now", "ok rematch :D"],
      goodboy: ["yes rematch!! that was fun", "sure! good luck this time too", "down for another one :)"],
      average: ["sure rematch", "run it back", "yeah one more", "bet, again"]
    },
    trash: {
      asshole: ["lol says u", "big talk, small results", "keep talking, scoreboard doesn't care", "ur trash talk is better than ur play i guess", "ok buddy", "cute. watch this"],
      dumbass: ["wait are u talking to me??", "lol ok i think that was mean", "huh? im just here playing", "did i do something wrong lol"],
      goodboy: ["lol it's all good, just having fun", "haha fair, let's keep it friendly", "no hard feelings! gl"],
      average: ["lol ok", "we'll see", "sure sure", "talk is cheap lol", "aight"]
    },
    question: {
      asshole: ["wouldn't u like to know", "figure it out", "why would i tell u lol", "ask someone who cares"],
      dumbass: ["uhhh idk lol", "good question?? i have no idea", "wait let me think... nope", "i was gonna ask u that"],
      goodboy: ["hmm good question! not sure tbh", "idk but we'll find out!", "lol i wish i knew"],
      average: ["idk tbh", "hmm not sure", "we'll see", "good question lol", "no clue"]
    },
    agree: {
      asshole: ["finally u said something right", "sure, took u long enough", "yeah whatever"],
      dumbass: ["yeah!! wait what are we agreeing on", "true true i think", "ok yes lol"],
      goodboy: ["yeah totally!", "fr, good point", "agreed!"],
      average: ["fr", "yeah", "true", "facts", "for real"]
    },
    fallback: {
      asshole: ["ok and?", "lol sure", "if u say so", "anyway", "cool story"],
      dumbass: ["wait what", "huh??", "lol i don't get it", "ok??", "um ok"],
      goodboy: ["lol ok!", "haha fair", "nice", "sounds good!"],
      average: ["lol", "ok", "haha ok", "fair", "mhm", "aight"]
    }
  };

  // ---------- game-flavored situational lines ----------
  var SIT = {
    poker: {
      win: {
        asshole: ["mine now lol", "too easy", "thanks for the chips", "read u like a book", "better luck next hand", "that's how it's done"],
        dumbass: ["wait i won?? nice", "yay chips!! how did that happen", "oh i won lol", "did i do that??"],
        goodboy: ["good hand everyone!", "nice hand, i got lucky there", "gg that was close", "thanks for the hand!"],
        average: ["nice, i'll take it", "good hand", "got there", "that worked out", "ok pot's mine"]
      },
      lose: {
        asshole: ["whatever, rigged deck", "enjoy it, won't last", "one pot means nothing", "lucky river lol"],
        dumbass: ["aw man i thought i had it", "wait i lost? oh", "oops lol", "my cards were bad i think"],
        goodboy: ["nice hand! well played", "good one, gg", "u earned that pot"],
        average: ["nice hand", "ok u got me", "unlucky", "good call"]
      },
      bluff: {
        asshole: ["bluff? call and find out", "maybe. pay to see", "if it's a bluff why u scared", "lol sure buddy"],
        dumbass: ["bluff?? i don't even know what i have lol", "maybe?? i forgot my cards", "uhh no? maybe yes?"],
        goodboy: ["haha maybe! you'll have to call", "lol could be, could not be", "good guess, we'll see"],
        average: ["call and see", "maybe lol", "not telling", "you'll find out"]
      },
      fold: {
        asshole: ["folding? smart for once", "yeah fold, save ur chips", "knew u wouldn't call"],
        dumbass: ["wait who folded", "oh ok bye cards", "i folded?? did i"],
        goodboy: ["smart fold!", "no worries, next hand", "good lay down"],
        average: ["ok fold", "fair", "next hand", "smart"]
      },
      allin: {
        asshole: ["all in? bold for u", "go ahead, i'll take the rest", "hope u like losing it all"],
        dumbass: ["ALL IN?? oh no", "wait that's a lot of chips", "scary lol"],
        goodboy: ["ooh all in! good luck", "big move! let's see it", "wow ok exciting"],
        average: ["all in huh", "ok big move", "let's see", "spicy"]
      }
    },
    uno: {
      win: {
        asshole: ["too easy lol", "gg ez", "told u i'd win", "better luck next time"],
        dumbass: ["wait i won?? yesss", "i won! how lol", "yay!! i didn't notice"],
        goodboy: ["gg everyone! fun game", "good game, thanks for playing!", "that was close, gg!"],
        average: ["gg", "let's go", "good game", "nice"]
      },
      lose: {
        asshole: ["whatever, lucky draws", "rematch. now", "u got lucky lol"],
        dumbass: ["aw i lost? ok lol", "wait it's over??", "oh no my cards"],
        goodboy: ["gg!! well played", "nice win! good game", "congrats!"],
        average: ["gg", "nice win", "good game", "ok rematch"]
      },
      uno: {
        asshole: ["uno? not for long", "cute. draw four incoming", "someone catch them"],
        dumbass: ["uno?? oh wait i have uno too?", "wait who said uno", "oh no uno!!"],
        goodboy: ["ooh uno! careful everyone", "nice, uno!", "watch out they're close!"],
        average: ["uno already?", "watch out", "oh no", "careful"]
      },
      plus: {
        asshole: ["sorry not sorry", "enjoy the cards lol", "stack it back if u can", "take those"],
        dumbass: ["oops did i do that lol", "wait was that mean??", "oh no cards for u sorry!!"],
        goodboy: ["sorry!! had to", "my bad, nothing personal!", "sorry about that lol"],
        average: ["lol take those", "had to", "my bad", "oops"]
      },
      skip: {
        asshole: ["skipped lol", "sit this one out", "not ur turn anymore"],
        dumbass: ["wait did i skip someone", "skip?? whose turn is it", "oops lol"],
        goodboy: ["sorry skip! you'll get the next one", "lol skip, my bad"],
        average: ["skipped", "lol skip", "next"]
      },
      stacked: {
        asshole: ["lol look at all those cards", "that's a lot of cards u got there", "rough"],
        dumbass: ["wait why do i have so many cards", "my hand is huge lol", "how did this happen"],
        goodboy: ["oof that's rough, u can come back!", "unlucky draws, hang in there"],
        average: ["oof", "rough draws", "that's a lot", "unlucky"]
      }
    },
    impostor: {
      whoimp: {
        asshole: ["not me. probably u tho", "look in the mirror lol", "idk but ur asking a lot of questions"],
        dumbass: ["wait there's an impostor??", "idk!! let me look at the clues", "who?? i forgot lol", "ummm everyone?"],
        goodboy: ["not sure yet! let's look at the clues", "good question, who seemed vague?", "hmm let's think together"],
        average: ["idk yet", "hard to tell", "let's see the clues", "not sure tbh"]
      },
      accuse: {
        asshole: ["lol ok detective", "sure, accuse me, wrong as usual", "keep reaching"],
        dumbass: ["me?? wait why me", "im not!! i think??", "huh what did i say"],
        goodboy: ["not me! but good thinking, let's check clues", "i get why u think that, but look again"],
        average: ["not me lol", "why me", "check the clues", "nah"]
      },
      badclue: {
        asshole: ["that clue was terrible lol", "wow great clue... not", "did u even know the word"],
        dumbass: ["wait was that a bad clue? i thought it was fine", "lol what does that mean", "i didn't get that one"],
        goodboy: ["hmm that clue was a little vague, maybe sus?", "could be a tough word, let's see more"],
        average: ["that clue was kinda sus", "vague clue", "hmm weird clue", "that didn't fit"]
      },
      crewwin: {
        asshole: ["obviously we won, i carried", "too easy to spot"],
        dumbass: ["we won?? yay!! who was it", "yay we did it i think"],
        goodboy: ["gg everyone! great teamwork", "nice job crew!"],
        average: ["gg", "nice catch", "good job crew"]
      },
      impwin: {
        asshole: ["lol u all got fooled", "too easy"],
        dumbass: ["wait who won??", "oh no lol"],
        goodboy: ["gg! well played impostor", "good game, nice bluff"],
        average: ["gg", "nice bluff", "well played"]
      }
    },
    duel: {
      winround: {
        asshole: ["too easy", "that all u got?", "lol ez round"],
        dumbass: ["wait i won?? yay", "did i hit u?? lol"],
        goodboy: ["good fight! nice try", "gg that was close!"],
        average: ["nice round", "got u", "gg"]
      },
      loseround: {
        asshole: ["lucky shot", "whatever, next round", "lag lol"],
        dumbass: ["ow lol", "wait i lost??", "oops"],
        goodboy: ["nice shot!! well played", "good one!"],
        average: ["nice shot", "good one", "ok next round"]
      }
    },
    golf: {
      win: {
        asshole: ["told u. better luck next time", "too easy out there"],
        dumbass: ["wait i won?? cool", "lol i didn't even try"],
        goodboy: ["good match! u played well", "gg, close one!"],
        average: ["good match", "gg", "nice round"]
      },
      lose: {
        asshole: ["lucky round. rematch", "whatever"],
        dumbass: ["aw i lost? ok", "lol oops"],
        goodboy: ["gg! great round", "well played!"],
        average: ["gg", "nice round", "well played"]
      },
      greet: {
        asshole: ["sup. ready to get beat?", "yo. hope ur swing's ready lol"],
        dumbass: ["hey!! which hole are we on", "yo! i forgot my clubs lol"],
        goodboy: ["hey! good luck out there", "what's up! have a great round"],
        average: ["yo", "what's up", "hey, ready for the next round?"]
      }
    }
  };

  // ---------- conversation starters ----------
  var OPEN = {
    poker: {
      asshole: ["anyone here actually good?", "this table is too easy lol", "who's donating chips today"],
      dumbass: ["wait is it my turn??", "what's a flush again lol", "are we playing for real money? jk"],
      goodboy: ["good luck everyone!", "yall ready? gl hf", "hope everyone's having fun"],
      average: ["anyone played this before?", "who's winning?", "this game is intense lol", "yall ready?"]
    },
    uno: {
      asshole: ["yall ready to lose?", "someone's about to draw a lot lol", "this is too easy"],
      dumbass: ["wait what color is it", "is reverse good??", "whose turn is it lol"],
      goodboy: ["gl everyone! have fun", "yall ready? good luck", "this is fun :)"],
      average: ["anyone played this before?", "who's winning?", "this game is intense lol", "yall ready?"]
    },
    impostor: {
      asshole: ["someone here is lying lol", "i already know who it is", "yall are bad at hiding"],
      dumbass: ["wait whose turn is it lol", "what's the category again", "who goes first lol"],
      goodboy: ["good luck everyone!", "let's find the impostor together", "gl hf yall"],
      average: ["anyone played this before?", "who's sus?", "this round is intense lol", "yall ready?"]
    },
    duel: {
      asshole: ["ready to lose?", "hope u like losing lol", "this'll be quick"],
      dumbass: ["wait which button shoots", "what weapon did i get lol", "is this the right game"],
      goodboy: ["gl hf!!", "good luck, have fun!"],
      average: ["yall ready?", "gl", "ready?"]
    },
    golf: {
      asshole: ["ready to lose this week?", "hope u practiced lol"],
      dumbass: ["wait what course is it", "did i bring my putter"],
      goodboy: ["good luck this week!", "hope u have a great round"],
      average: ["ready for the next event?", "how's practice going?"]
    }
  };

  var OPEN_ANS = {
    asshole: ["ready to win, yeah", "born ready lol", "obviously", "ready to beat u"],
    dumbass: ["ready?? i think so", "wait for what", "yes!! maybe", "idk lol"],
    goodboy: ["ready!! gl everyone", "yep! good luck", "let's go, have fun!"],
    average: ["yeah ready", "yep", "let's go", "sure", "ready"]
  };


  // ---------- extra lines to widen the pools ----------
  var MORE_INTENT = {
    greet: {
      asshole: ["oh u again", "hey. try not to embarrass urself", "yo. this won't take long", "sup. hope u warmed up lol", "well well well"],
      dumbass: ["hi!! did someone say my name", "hello?? oh it's u", "yooo i just got here lol", "hey hey hey", "sup!! i think"],
      goodboy: ["hey!! glad ur here", "yo! hope today is going good", "hello! ready for a fun one?", "hi!! gl today", "hey friend, what's up"],
      average: ["yo yo", "hey, nm", "sup, gl", "hi", "what's good", "hey u", "not much here, u?", "yo wsg"]
    },
    howareyou: {
      asshole: ["better than ur chances", "winning, u?", "fine. why do u care lol", "great actually"],
      dumbass: ["sleepy lol", "good i ate snacks", "confused but ok", "pretty good!! i think i blinked"],
      goodboy: ["im doing good, thanks for asking!", "great now that we're playing!", "pretty good! hope ur day is good"],
      average: ["pretty good", "can't complain", "chillin, u?", "good good", "eh ok"]
    },
    gg: {
      asshole: ["gg. next time bring more", "sure gg", "gg, u almost had it lol"],
      dumbass: ["gg!! gg!!", "good game? ok yay", "gg i guess lol"],
      goodboy: ["gg!! that was a great game", "good game, u were awesome", "gg! thanks for playing with us"],
      average: ["gg all", "gg nice one", "good game yall", "gg ez? nah gg"]
    },
    nice: {
      asshole: ["don't let it go to ur head", "one good play lol", "ok ok"],
      dumbass: ["nice!! yay", "oh cool nice", "thanks?? lol"],
      goodboy: ["thank u!! ur nice too", "aw thanks!", "ty, u played great"],
      average: ["thx", "lol ty", "cheers", "ok nice"]
    },
    lol: {
      asshole: ["lol u think that's funny", "haha ok", "laugh it up"],
      dumbass: ["lolololol", "haha i missed the joke", "😂😂"],
      goodboy: ["haha love that", "lol ur funny", "haha yeah that was good"],
      average: ["lol ok", "haha true", "lmaooo", "😂"]
    },
    bruh: {
      asshole: ["bruh u started it", "ok bruh", "don't bruh me"],
      dumbass: ["bruhhh", "bruh moment lol", "wait bruh"],
      goodboy: ["lol bruh it's ok", "bruh yeah haha"],
      average: ["bruh", "lol bruh", "ikr"]
    },
    thanks: {
      asshole: ["yeah yeah", "np. don't expect more", "whatever lol"],
      dumbass: ["yw!! wait thanks for what", "ok yw lol"],
      goodboy: ["you're so welcome!!", "np, anytime!", "ofc :)"],
      average: ["yep", "no problem", "sure", "yw lol"]
    },
    sorry: {
      asshole: ["too late lol", "sure u are", "ok whatever"],
      dumbass: ["sorry too?? lol", "it's ok i do that too"],
      goodboy: ["totally fine!!", "no problem at all", "ur good :)"],
      average: ["fine", "ok", "no big deal", "dw"]
    },
    bye: {
      asshole: ["finally", "bye lol", "don't let the door hit u"],
      dumbass: ["bye bye!!", "ok byeee"],
      goodboy: ["bye!! take care", "see u next time!"],
      average: ["later gator", "bye bye", "cya later"]
    },
    luck: {
      asshole: ["cope", "luck is what people say when they lose", "sure jan"],
      dumbass: ["lucky charms lol", "maybe the cards like me??"],
      goodboy: ["haha maybe a bit, u'll get the next one!", "luck evens out!"],
      average: ["maybe lol", "part luck part skill", "could be"]
    },
    rematch: {
      asshole: ["sure, lose again", "anytime", "bring it"],
      dumbass: ["again!! ok", "rematch yes pls"],
      goodboy: ["yes!! rematch sounds fun", "sure, gl!"],
      average: ["ok one more", "sure", "let's go again"]
    },
    trash: {
      asshole: ["lol ok kid", "u wish", "keep dreaming", "scoreboard says otherwise"],
      dumbass: ["lol ok??", "mean but ok", "i'm trying my best"],
      goodboy: ["haha all good, gl anyway!", "no worries, still fun"],
      average: ["lol sure", "ok", "we'll see about that", "mhm"]
    },
    question: {
      asshole: ["no comment", "lol no", "secret"],
      dumbass: ["ummmm", "idk ask my brain", "???"],
      goodboy: ["hmm i'm not sure, sorry!", "good question!"],
      average: ["idk", "maybe", "not sure", "hmm"]
    },
    agree: {
      asshole: ["obviously", "yeah i know", "duh"],
      dumbass: ["yes!! i agree i think", "ok"],
      goodboy: ["totally agree!", "yes exactly!"],
      average: ["yep", "same", "agreed", "ik"]
    },
    fallback: {
      asshole: ["k", "and?", "lol whatever", "sure buddy"],
      dumbass: ["ok cool??", "wait huh", "lol ok"],
      goodboy: ["ok!!", "haha cool", "nice!"],
      average: ["ok lol", "yeah", "cool", "k"]
    }
  };
  var MORE_SIT = {
    poker: {
      win: {
        asshole: ["sit down", "called it", "pay up lol", "too predictable"],
        dumbass: ["yay i got chips??", "oh cool i won lol", "wait those were my cards"],
        goodboy: ["good hand everyone, that was fun!", "thanks! close one"],
        average: ["i'll take that", "there we go", "nice pot", "got it"]
      },
      lose: {
        asshole: ["whatever man", "next hand ur done", "lucky"],
        dumbass: ["aww", "oh no my chips", "wait what happened"],
        goodboy: ["well played!", "nice hand, gg"],
        average: ["nice", "ok fair", "got me"]
      },
      raise: {
        asshole: ["raise? cute", "i'll see ur raise and raise u", "trying to scare me lol"],
        dumbass: ["raise?? oh no", "wait how much", "um ok"],
        goodboy: ["ooh bold raise!", "nice bet", "ok let's see"],
        average: ["ok raise", "interesting", "hmm", "big bet"]
      },
      stacked: {
        asshole: ["short stack problems lol", "running low huh"],
        dumbass: ["where did my chips go", "i had more earlier??"],
        goodboy: ["u can come back, don't worry!", "hang in there!"],
        average: ["rough", "short stack", "oof"]
      }
    },
    uno: {
      win: {
        asshole: ["ez clap", "called it lol", "too slow"],
        dumbass: ["i won!! wait really", "yay cards gone"],
        goodboy: ["gg!! fun game everyone", "thanks for playing!"],
        average: ["let's gooo", "gg wp", "done"]
      },
      lose: {
        asshole: ["rematch now", "lucky draws smh"],
        dumbass: ["aw ok lol", "next time i'll remember the rules"],
        goodboy: ["congrats!! gg", "nice win!"],
        average: ["gg", "nice", "well played"]
      },
      uno: {
        asshole: ["don't get comfy", "i see u", "not yet"],
        dumbass: ["uno!! oh wait that's u", "did someone say uno"],
        goodboy: ["nice uno!", "ooh close one!"],
        average: ["uno huh", "almost there", "watch them"]
      },
      plus: {
        asshole: ["here, have some cards", "gift for u lol", "enjoy"],
        dumbass: ["oopsie", "did that hit u?? sorry lol"],
        goodboy: ["sorry! had to play it", "nothing personal!"],
        average: ["take two", "lol", "here u go"]
      },
      draw: {
        asshole: ["lol no cards?", "drawing again huh"],
        dumbass: ["i drew like five lol", "why can't i play anything"],
        goodboy: ["unlucky draw!", "you'll get something good soon"],
        average: ["bad draw", "oof draw", "nothing playable"]
      }
    },
    impostor: {
      whoimp: {
        asshole: ["if u have to ask, maybe it's u", "not telling lol"],
        dumbass: ["impostor?? where", "i thought we were all friends"],
        goodboy: ["let's compare clues, maybe we'll see!", "good question!"],
        average: ["maybe wait for more clues", "tough one", "idk yet lol"]
      },
      accuse: {
        asshole: ["lol wrong", "nice try", "keep guessing"],
        dumbass: ["me??? nooo", "i didn't do anything i think"],
        goodboy: ["i promise it's not me, but ok let's talk", "fair to ask!"],
        average: ["nah not me", "lol why", "look again"]
      },
      voted: {
        asshole: ["wrong vote lol", "you'll regret that"],
        dumbass: ["wait i got voted??", "bye?? ok"],
        goodboy: ["gg, good luck finding them!", "no hard feelings!"],
        average: ["ok", "wrong one lol", "gg"]
      }
    },
    duel: {
      winround: {
        asshole: ["sit down lol", "next", "too slow"],
        dumbass: ["i got u?? yay", "lol oops i won"],
        goodboy: ["good fight!", "gg nice try!"],
        average: ["gg", "nice", "round to me"]
      },
      loseround: {
        asshole: ["lucky", "whatever next round"],
        dumbass: ["ow", "wait how"],
        goodboy: ["nice shot!", "well played!"],
        average: ["nice", "good shot", "ok"]
      }
    },
    golf: {
      win: {
        asshole: ["told u so", "easy week"],
        dumbass: ["i won?? nice lol"],
        goodboy: ["good match!", "gg well played"],
        average: ["gg", "good match"]
      },
      lose: {
        asshole: ["lucky bounce", "rematch"],
        dumbass: ["aw ok"],
        goodboy: ["great round! gg"],
        average: ["gg", "nice round"]
      }
    }
  };
  function mergeMore(dst, src) {
    Object.keys(src).forEach(function (k) {
      if (!dst[k]) dst[k] = {};
      Object.keys(src[k]).forEach(function (p) {
        dst[k][p] = (dst[k][p] || []).concat(src[k][p]);
      });
    });
  }
  mergeMore(INTENT, MORE_INTENT);
  Object.keys(MORE_SIT).forEach(function (g) { if (!SIT[g]) SIT[g] = {}; mergeMore(SIT[g], MORE_SIT[g]); });


  var MORE2 = {
    greet: {
      asshole: ["look who decided to play", "hey champ. lol", "oh great, u", "sup. don't blink"],
      dumbass: ["hellooo is this thing on", "hi!! i pressed the wrong button earlier", "yo my guy", "heya!!"],
      goodboy: ["hey!! nice to see u", "hello hello! gl!", "hi! hope ur ready to have fun", "yo! welcome"],
      average: ["hey what's up", "yo nm u", "hi there", "sup sup", "heyy"]
    },
    howareyou: {
      asshole: ["better once this is over", "good. u worried?", "fine lol"],
      dumbass: ["hungry", "ok!! kinda tired", "i forgot lol"],
      goodboy: ["doing well! thanks!!", "good! how r u doing?"],
      average: ["good", "fine u?", "pretty chill", "ok ig"]
    },
    gg: {
      asshole: ["gg. i'll take the win", "yeah yeah gg"],
      dumbass: ["gg!! fun!!", "good game?? ok"],
      goodboy: ["gg!! loved that game", "good game friend!"],
      average: ["gg wp all", "ggs wp", "good games"]
    },
    trash: {
      asshole: ["bold words", "lol keep going", "u done?", "try me"],
      dumbass: ["ok?? lol", "i don't know what that means"],
      goodboy: ["haha it's ok!", "still friends lol"],
      average: ["lol", "whatever u say", "ok then"]
    },
    question: {
      asshole: ["pass", "lol why", "not saying"],
      dumbass: ["uhhh what", "idkkk"],
      goodboy: ["not sure! sorry", "hmm maybe later"],
      average: ["dunno", "maybe later", "who knows"]
    },
    fallback: {
      asshole: ["lol k", "right", "uh huh"],
      dumbass: ["oh ok", "wait lol"],
      goodboy: ["sounds good!!", "ok cool!"],
      average: ["ok", "yeah lol", "true"]
    },
    lol: {
      asshole: ["hilarious", "lol sure"],
      dumbass: ["hehe", "lol what"],
      goodboy: ["haha nice", "lol yay"],
      average: ["haha ok", "lol yeah"]
    },
    bye: {
      asshole: ["later loser lol", "bye"],
      dumbass: ["bye!! see u maybe"],
      goodboy: ["bye! have a good one!"],
      average: ["later", "see u"]
    },
    thanks: {
      asshole: ["sure", "np lol"],
      dumbass: ["yw!!"],
      goodboy: ["anytime!!"],
      average: ["np lol", "yw!"]
    },
    sorry: {
      asshole: ["sure lol", "ok"],
      dumbass: ["it's ok!!"],
      goodboy: ["all good!!"],
      average: ["ur fine", "dw lol"]
    },
    nice: {
      asshole: ["sure thing", "ok"],
      dumbass: ["yay!!"],
      goodboy: ["thanks!!"],
      average: ["ty lol", "thanks!"]
    },
    bruh: {
      asshole: ["yeah bruh", "lol bruh ok"],
      dumbass: ["bruh??"],
      goodboy: ["lol i know bruh"],
      average: ["bruh fr", "ikr lol"]
    },
    luck: {
      asshole: ["lol sure luck", "keep saying that"],
      dumbass: ["lucky?? ok"],
      goodboy: ["haha maybe!"],
      average: ["maybe", "lol ok"]
    },
    rematch: {
      asshole: ["fine rematch", "again? ok"],
      dumbass: ["yes again!!"],
      goodboy: ["sure!! rematch"],
      average: ["yeah rematch", "ok again"]
    },
    agree: {
      asshole: ["yeah obviously", "duh lol"],
      dumbass: ["ok yes!!"],
      goodboy: ["yes!!"],
      average: ["yup", "same lol"]
    }
  };
  mergeMore(INTENT, MORE2);
  var MORE2S = {
    poker: {
      win: { asshole: ["next", "easy chips", "mine"], dumbass: ["yay!!", "i won lol"], goodboy: ["good hand!", "gg all"], average: ["nice pot", "got there lol"] },
      lose: { asshole: ["whatever lol", "next hand"], dumbass: ["aw man", "oops"], goodboy: ["nice hand!", "well played!"], average: ["nice one", "fair"] },
      idle: { asshole: ["hurry up", "ur turn, don't overthink lol"], dumbass: ["is it my turn", "wait whose turn"], goodboy: ["take ur time!", "no rush"], average: ["ur move", "go ahead"] }
    },
    uno: { idle: { asshole: ["hurry up lol", "play something"], dumbass: ["wait is it my turn", "what color"], goodboy: ["take ur time!", "ur turn :)"], average: ["ur turn", "go"] } },
    impostor: { idle: { asshole: ["someone talk", "yall quiet lol"], dumbass: ["wait what are we doing", "whose turn is it lol"], goodboy: ["anyone have thoughts?", "let's figure this out!"], average: ["thoughts?", "who we voting"] } },
    duel: { idle: { asshole: ["hit ready already", "scared?"], dumbass: ["is it starting??", "wait"], goodboy: ["ready when u are!", "gl!"], average: ["ready?", "let's go"] } },
    golf: { idle: { asshole: ["u practicing or what", "see u on the course"], dumbass: ["what hole", "i lost a ball lol"], goodboy: ["good luck this week!", "have fun out there"], average: ["see u out there", "good luck"] } }
  };
  Object.keys(MORE2S).forEach(function (g) { if (!SIT[g]) SIT[g] = {}; mergeMore(SIT[g], MORE2S[g]); });


  // ---------- bot-to-bot follow-ups: reply to what another bot just said ----------
  var FOLLOW = {
    question: {
      asshole: ["obviously me", "why u asking lol", "not u, that's for sure", "ask someone else", "me, next question"],
      dumbass: ["wait is that a question for me", "uhhh idk", "me?? maybe??", "i wasn't listening lol", "huh what"],
      goodboy: ["good question! i'm ready", "i think it's close honestly", "yeah i'm ready, gl!", "hmm not sure yet"],
      average: ["yeah pretty much", "idk we'll see", "i'm ready", "good question", "we'll find out"]
    },
    hype: {
      asshole: ["relax lol", "we'll see about that", "don't get too excited", "ok calm down"],
      dumbass: ["yay!! wait why are we excited", "woo!!", "yeah!! i think"],
      goodboy: ["let's go!! gl everyone", "yes!! this is fun", "woo good luck!"],
      average: ["let's go", "yep", "fr", "ok let's do it"]
    },
    accuse: {
      asshole: ["lol called it", "yeah i thought so too", "finally someone said it", "took u long enough"],
      dumbass: ["wait who??", "really?? i didn't notice", "oh no is it me", "huh"],
      goodboy: ["maybe, but let's be fair and check", "hmm could be, let's see more", "i'm not sure yet"],
      average: ["yeah maybe", "could be", "idk about that", "hmm true"]
    },
    win: {
      asshole: ["yeah yeah enjoy it", "lucky", "next time it's mine", "don't get cocky"],
      dumbass: ["wait u won?? nice", "oh congrats i think", "yay??"],
      goodboy: ["nice one!! well played", "gg! good job", "congrats!"],
      average: ["nice", "gg", "good one", "ok nice"]
    },
    complain: {
      asshole: ["lol skill issue", "stop complaining", "cry about it", "maybe play better"],
      dumbass: ["oh no what happened", "wait why", "lol same tbh", "that sounds bad"],
      goodboy: ["oof unlucky, next one!", "it's ok, u got this", "hang in there!"],
      average: ["oof", "rough", "yeah that happens", "unlucky"]
    },
    greet: {
      asshole: ["sup. don't expect much", "yo", "hey, ready to lose?"],
      dumbass: ["hiii", "oh hey!!", "yo!!"],
      goodboy: ["hey!! gl!", "hi! good luck", "yo what's up!"],
      average: ["yo", "sup", "hey", "what's up"]
    },
    statement: {
      asshole: ["lol ok", "sure buddy", "if u say so", "doubt it", "k"],
      dumbass: ["wait really??", "oh ok lol", "i didn't know that", "huh ok"],
      goodboy: ["haha true!", "yeah good point", "lol fair"],
      average: ["lol true", "yeah", "fair", "fr", "ok"]
    }
  };
  function followKind(prev) {
    var s = norm(prev);
    if (/\?/.test(String(prev || "")) || /\b(who|who's|whos|anyone|ready)\b/.test(s)) return "question";
    if (/\b(sus|lying|impostor|fake|bad clue|terrible)\b/.test(s)) return "accuse";
    if (/\b(won|win|mine|easy|ez|gg|too easy)\b/.test(s)) return "win";
    if (/\b(rough|unlucky|oof|cards|lost|aw|oops)\b/.test(s)) return "complain";
    if (/\b(let's go|lets go|yall|fun|woo|yay)\b/.test(s)) return "hype";
    if (intentOf(prev) === "greet") return "greet";
    return "statement";
  }
  function followUp(game, prevText, pers) {
    pers = P.indexOf(pers) >= 0 ? pers : "average";
    var k = followKind(prevText);
    var pool = (FOLLOW[k] && FOLLOW[k][pers]) || FOLLOW.statement[pers];
    return pick(pool);
  }

  // ---------- helpers ----------
  function hash(s) { s = String(s || ""); var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  var groups = {};
  function assignGroup(game, ids) {
    ids = (ids || []).map(String);
    var key = game + "|" + ids.slice().sort().join(",");
    if (groups[key]) return groups[key];
    var order = ids.slice();
    // stable shuffle by hash so the same group keeps personalities
    order.sort(function (a, b) { return hash(game + a) - hash(game + b); });
    var map = {};
    var n = order.length;
    if (n === 1) {
      // single opponent: rotate through the four personalities per session
      var k = "solo:" + game;
      var c = +(sessionStorage.getItem(k) || 0);
      try { sessionStorage.setItem(k, String(c + 1)); } catch (e) {}
      map[order[0]] = P[c % 4];
    } else if (n === 2) {
      map[order[0]] = "asshole"; map[order[1]] = "dumbass";
    } else {
      map[order[0]] = "asshole"; map[order[1]] = "dumbass"; map[order[2]] = "goodboy";
      for (var i = 3; i < n; i++) map[order[i]] = (i % 2 === 1 && n > 5) ? P[(i - 3) % 3] : "average";
    }
    groups[key] = map;
    return map;
  }
  function persona(game, id, ids) {
    var m = assignGroup(game, ids && ids.length ? ids : [id]);
    return m[String(id)] || "average";
  }

  var recent = [];
  function pick(arr) {
    if (!arr || !arr.length) return "";
    var tries = 0, s;
    do { s = arr[Math.floor(Math.random() * arr.length)]; tries++; } while (recent.indexOf(s) >= 0 && tries < 12);
    recent.push(s); if (recent.length > 14) recent.shift();
    return s;
  }
  function fill(s, ctx) {
    ctx = ctx || {};
    return String(s).replace(/\{(\w+)\}/g, function (m, k) { return ctx[k] != null ? String(ctx[k]) : ""; }).replace(/\s+/g, " ").trim();
  }

  function lev(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) d[i] = [i];
    for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function norm(t) {
    return String(t || "").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9? ]+/g, " ").replace(/(.)\1{2,}/g, "$1$1").replace(/\s+/g, " ").trim();
  }
  function hasPhrase(s, phrases) {
    for (var i = 0; i < phrases.length; i++) {
      var p = phrases[i];
      if ((" " + s.replace(/\?/g, " ") + " ").indexOf(" " + p + " ") >= 0) return true;
    }
    // fuzzy on whole short message
    var bare = s.replace(/\?/g, "").trim();
    if (bare.length <= 14) {
      for (var k = 0; k < phrases.length; k++) {
        var q = phrases[k];
        if (q.length >= 4 && lev(bare, q) <= (q.length <= 5 ? 1 : 2)) return true;
      }
    }
    return false;
  }

  function intentOf(text) {
    var s = norm(text);
    if (!s) return null;
    if (hasPhrase(s, ["whats up", "wassup", "wasup", "wazzup", "sup", "hey", "hi", "yo", "hello", "heya", "hiya", "whats good", "wsg", "howdy", "heyy"])) return "greet";
    if (hasPhrase(s, ["how are you", "how r u", "hru", "hows it going", "how you doing", "wyd", "hbu", "how u doing"])) return "howareyou";
    if (/\bwho\b/.test(s) && /(impost|sus|faker)/.test(s)) return "whoimp";
    if (hasPhrase(s, ["gg", "ggs", "good game", "well played", "wp", "good games"])) return "gg";
    if (hasPhrase(s, ["thanks", "thank you", "thx", "ty", "tysm"])) return "thanks";
    if (hasPhrase(s, ["sorry", "my bad", "mb", "sry"])) return "sorry";
    if (hasPhrase(s, ["bye", "gtg", "cya", "see ya", "later", "goodnight", "gn"])) return "bye";
    if (/(luck|rigged|cheat|hacks?|unlucky)/.test(s)) return "luck";
    if (/(rematch|run it back|play again|one more)/.test(s)) return "rematch";
    if (/(bluff|lying|liar|cap)/.test(s)) return "bluff";
    if (/\b(sus|impostor|imposter|vote you|its you|it's you|ur the|you are the)\b/.test(s)) return "accuse";
    if (/(noob|trash|bad|easy|suck|weak|loser|scrub|terrible|you lost)/.test(s)) return "trash";
    if (hasPhrase(s, ["lol", "lmao", "lmfao", "haha", "hahaha", "hehe"])) return "lol";
    if (hasPhrase(s, ["bruh", "bro", "brah"])) return "bruh";
    if (hasPhrase(s, ["nice", "nice one", "good one", "good job", "good play"])) return "nice";
    if (/(^|\s)(yeah|yes|yep|fr|facts|true|agreed|bet)(\s|$)/.test(s)) return "agree";
    if (s.indexOf("?") >= 0 || /^(who|what|why|how|when|where)\b/.test(s)) return "question";
    return null;
  }

  function poolFor(game, intent, pers) {
    if (intent === "whoimp" && SIT.impostor.whoimp) return SIT.impostor.whoimp[pers];
    if (intent === "accuse" && game === "impostor") return SIT.impostor.accuse[pers];
    if (intent === "bluff" && game === "poker") return SIT.poker.bluff[pers];
    var g = INTENT[intent];
    return g ? g[pers] || g.average : null;
  }

  function reply(game, text, pers, ctx) {
    pers = P.indexOf(pers) >= 0 ? pers : "average";
    var intent = intentOf(text);
    var pool = intent ? poolFor(game, intent, pers) : null;
    if (!pool || !pool.length) {
      var sit = ctx && ctx.sit && SIT[game] && SIT[game][ctx.sit];
      pool = sit ? sit[pers] : INTENT.fallback[pers];
    }
    return fill(pick(pool), ctx);
  }

  function say(game, sit, pers, ctx) {
    pers = P.indexOf(pers) >= 0 ? pers : "average";
    var g = SIT[game] && SIT[game][sit];
    var pool = g ? (g[pers] || g.average) : INTENT.fallback[pers];
    return fill(pick(pool), ctx);
  }

  function opener(game, pers) {
    pers = P.indexOf(pers) >= 0 ? pers : "average";
    var g = OPEN[game] || OPEN.uno;
    return pick(g[pers] || g.average);
  }
  function answerOpener(pers) {
    pers = P.indexOf(pers) >= 0 ? pers : "average";
    return pick(OPEN_ANS[pers] || OPEN_ANS.average);
  }

  // difficulty
  function getDiff(key) {
    try { var v = localStorage.getItem(key); if (v === "easy" || v === "normal" || v === "hard") return v; } catch (e) {}
    return "normal";
  }
  function setDiff(key, v) { try { localStorage.setItem(key, v); } catch (e) {} }


  // ---------- v2.4.103: more prewritten lines ----------
  var MORE3 = {
    "greet": {
      "asshole": [
        "oh look, the competition arrived. barely",
        "hey. hope u like second place",
        "yo. back for more punishment?",
        "sup. i was getting bored winning alone",
        "well if it isn't my favorite opponent. jk",
        "hey there, try not to cry this time",
        "oh hey, didn't see u down there on the scoreboard",
        "sup. u ready or still practicing?",
        "yo. let's get this over with",
        "hi. i'd say good luck but u need more than that",
        "oh nice, free win walked in",
        "hey. don't worry, i'll make it quick"
      ],
      "dumbass": [
        "hiii!! wait did i say hi already",
        "yo!! i waved but u can't see me lol",
        "hello!! oh wait r we in a game",
        "sup!! i just woke up kinda",
        "heyyy i found the chat button",
        "hi hi!! ok im ready i think",
        "yo!! wait is this the right chat",
        "hello!! my cat walked on my keyboard lol",
        "hey!! i was eating so i missed stuff",
        "oh hi!! sorry i was looking at the wrong screen",
        "sup sup!! wait how do u spell sup",
        "heyo!! ok let's do this maybe"
      ],
      "goodboy": [
        "hey!! so glad u joined",
        "hi!! hope ur day's been good so far",
        "yo!! ready to have some fun?",
        "hello!! thanks for playing with us",
        "hey there!! gl to u",
        "sup!! excited to play",
        "hiii!! let's have a good game",
        "hey!! u made it, awesome",
        "hello friend!! gl hf",
        "yo!! hope everyone's ready :)",
        "hi!! always fun playing with u",
        "hey!! let's do our best",
        "hey!! hope ur having a great day so far",
        "hi!! so nice to see u here"
      ],
      "average": [
        "yo, what's up",
        "hey, ready?",
        "sup, how u doing",
        "hi, gl",
        "yo, u ready to play?",
        "hey there",
        "what's up, ready?",
        "yo, let's play",
        "hey, how's it going",
        "sup, been waiting lol",
        "hi, what's good",
        "yo, gl hf",
        "hey, just got on",
        "yo, what's up with u",
        "sup, long time no see",
        "hey, how's ur day going"
      ]
    },
    "howareyou": {
      "asshole": [
        "great, especially after seeing ur score",
        "doing good. u on the other hand...",
        "fine. how's losing going for u",
        "pretty good, about to be better",
        "amazing. winning streak things",
        "good. don't change the subject lol",
        "never better. u?",
        "fine. can we play now",
        "doing great, thanks for checking on the champ",
        "good. better than u i bet"
      ],
      "dumbass": [
        "good!! i spilled juice earlier tho",
        "ok i think my wifi is weird",
        "pretty good!! i found a quarter today",
        "fine!! wait what was the question",
        "good, i had cereal for dinner lol",
        "im ok!! my chair is squeaky",
        "pretty good, kinda bored of homework",
        "good!! i sneezed like five times tho",
        "uhh good? my dog is barking",
        "fine!! i think i left my lunch somewhere",
        "good!! i just sneezed on my screen lol",
        "ok!! i think i lost my pencil"
      ],
      "goodboy": [
        "im great, thanks for asking!! u?",
        "doing really well! hope u are too",
        "good!! thanks for checking in :)",
        "pretty good! how has ur day been?",
        "im good! happy to be playing",
        "doing fine, thanks!! and u?",
        "great! even better now that we're chatting",
        "pretty good! hope ur week's going well",
        "im alright! thanks for asking, u?",
        "good! ready whenever u are"
      ],
      "average": [
        "good, u?",
        "pretty good, hbu",
        "im ok, u?",
        "not bad, u?",
        "doing fine",
        "good good, u?",
        "alright, u?",
        "pretty chill, u?",
        "fine, just hanging",
        "good, thanks. u?",
        "doing alright, u?",
        "pretty good today, hbu",
        "can't complain lol, u?",
        "eh, tired but good"
      ]
    },
    "gg": {
      "asshole": [
        "gg. i carried obviously",
        "gg, u made it easy",
        "sure gg. rematch if u dare",
        "gg. next time try harder lol",
        "gg i guess, wasn't even close",
        "yeah gg. to me",
        "gg, good effort tho. kinda",
        "gg. same result next time",
        "gg. i let u have some hope tho",
        "gg, better luck next time champ"
      ],
      "dumbass": [
        "gg!! wait who won again",
        "gg!! that was so fast",
        "good game!! i think i did ok",
        "gg everyone!! yay",
        "gg?? ok gg!!",
        "gg!! my hands were sweating lol",
        "gg good game good game",
        "gg!! can we play again",
        "gg!! i clapped for everyone lol"
      ],
      "goodboy": [
        "gg!! that was a really good game",
        "gg everyone, thanks for playing!",
        "good game! u all played great",
        "gg!! i had a lot of fun",
        "gg wp!! hope we play again",
        "good game! great job everyone :)",
        "gg!! close one, well played",
        "gg! u played awesome"
      ],
      "average": [
        "good game everyone",
        "gg, that was fun",
        "ggs everyone",
        "gg, close one",
        "gg nice game all",
        "gg, good one",
        "gg, that was a close one lol",
        "good game, u played well",
        "ggs, that was fun ngl",
        "gg, solid game",
        "gg everyone, good plays"
      ]
    },
    "nice": {
      "asshole": [
        "nice? i've seen better",
        "ok nice, one time",
        "yeah nice, don't let it go to ur head",
        "sure that was nice. once",
        "nice. now do it again, bet u can't",
        "wow nice. want a medal?",
        "ok that was kinda nice i'll admit",
        "nice play. still losing tho"
      ],
      "dumbass": [
        "nice!! wait did i do something nice",
        "oh nice!! i like that",
        "nice nice nice",
        "nice!! can u show me how",
        "yay nice!!",
        "nice?? ok cool",
        "oh nice one!! i think",
        "nice!! wait what happened lol",
        "nice!! i wanna do that too"
      ],
      "goodboy": [
        "thanks!! that means a lot",
        "ty!! u played nice too",
        "appreciate it!! great job u too",
        "thanks! nice play from u as well :)",
        "ty! glad u liked it",
        "thanks!! u're pretty good too",
        "appreciate that! nice one u too",
        "ty!! let's keep it up"
      ],
      "average": [
        "thanks lol",
        "ty ty",
        "thanks, u too",
        "ty, nice one u too",
        "thanks man",
        "appreciate that",
        "thanks, that was a good one",
        "ty! ur pretty good too",
        "thanks lol, got lucky there",
        "appreciate it, nice play urself",
        "ty, u too honestly"
      ]
    },
    "lol": {
      "asshole": [
        "lol yeah laugh it up",
        "funny. real funny",
        "lol u won't be laughing later",
        "glad i could entertain u",
        "lol ok comedian",
        "haha. anyway",
        "lol sure, keep giggling",
        "laughing at ur own jokes huh"
      ],
      "dumbass": [
        "lololol wait why",
        "haha!! i missed the joke",
        "lol what happened",
        "😂😂 ok funny",
        "lol i laughed but idk why",
        "hahaha ok",
        "lol did i do something funny",
        "hehe lol"
      ],
      "goodboy": [
        "lol haha yeah",
        "haha that's funny",
        "lol good one 😂",
        "haha love it",
        "lol right?? 😂",
        "haha ok that got me",
        "lol u're funny",
        "haha that made me laugh 😂",
        "lol ur hilarious"
      ],
      "average": [
        "lmao true",
        "lol same",
        "haha yeah ok",
        "lmfao",
        "lol ok that was funny",
        "haha yeah i saw that",
        "lmao ok",
        "lol u got me there",
        "haha fr tho"
      ]
    },
    "bruh": {
      "asshole": [
        "bruh? that's all u got",
        "don't bruh me, bruh urself",
        "bruh moment is ur gameplay",
        "bruh lol ok",
        "what, u mad bro",
        "bruh. focus",
        "yeah bruh, deal with it",
        "bruh, cry louder",
        "bro ur the bruh moment"
      ],
      "dumbass": [
        "bruh?? what",
        "bruh i didn't see that",
        "wait bruh who",
        "bruh lol ok??",
        "bruh my bad i think",
        "bruhhh what happened",
        "bruh i was distracted",
        "bruh ok"
      ],
      "goodboy": [
        "lol bruh i feel that",
        "bruh yeah wild",
        "haha bruh ikr",
        "bruh same honestly",
        "lol bruh moment fr",
        "bruh i know right",
        "haha bruh ok",
        "bruh that's rough"
      ],
      "average": [
        "bruh moment",
        "ikr bruh",
        "bruh yeah",
        "bro lol",
        "bruh i know lol",
        "bruh same",
        "bro that's crazy",
        "bruh fr tho",
        "lol bro ok"
      ]
    },
    "thanks": {
      "asshole": [
        "don't mention it. seriously don't",
        "yw. don't get used to it",
        "sure. u owe me",
        "np. next time pay attention",
        "you're welcome i guess",
        "yw. remember who helped u",
        "no problem, champ",
        "anytime. well not anytime"
      ],
      "dumbass": [
        "yw!! wait did i help",
        "ur welcome!! i think lol",
        "no problem!! what for",
        "yay yw",
        "thanks to u too!!",
        "yw!! ok",
        "no problemo lol",
        "ur welcome?? ok"
      ],
      "goodboy": [
        "of course!! happy to help",
        "you're welcome!! anytime :)",
        "np!! glad to help",
        "yw! no problem at all",
        "of course, that's what friends do",
        "np!! u'd do the same",
        "you're welcome! have fun",
        "anytime!! happy to help u"
      ],
      "average": [
        "ofc",
        "no prob lol",
        "np, anytime",
        "yw, no worries",
        "ofc, np",
        "np, u got it"
      ]
    },
    "sorry": {
      "asshole": [
        "sorry? too late lol",
        "it's fine, i expected it",
        "apology noted. still winning",
        "don't apologize, just play better",
        "sure sorry. anyway",
        "lol ok forgiven i guess",
        "sorry doesn't undo that",
        "fine fine, apology accepted"
      ],
      "dumbass": [
        "sorry?? for what lol",
        "it's ok!! i think",
        "wait did u do something",
        "no worries!! probably",
        "oh ok sorry too??",
        "it's fine i forgot already lol",
        "sorry accepted!!",
        "wait why r u sorry",
        "sorry?? ok i forgive u lol"
      ],
      "goodboy": [
        "no worries!! it's all good",
        "it's okay!! don't worry",
        "all good, happens to everyone :)",
        "no problem!! really",
        "it's fine!! we're good",
        "all good! no hard feelings",
        "no worries, let's keep playing"
      ],
      "average": [
        "it's ok",
        "dw about it",
        "ur fine, dw",
        "it's all good lol",
        "no worries at all",
        "ur good, happens",
        "all good, don't stress",
        "it's ok fr"
      ]
    },
    "bye": {
      "asshole": [
        "leaving? smart move",
        "bye. don't come back unless u practice",
        "later. enjoy thinking about losing",
        "cya. finally some peace",
        "bye. tell ur friends i won",
        "going already? ok",
        "later loser. jk... kinda",
        "bye. rematch when ur ready"
      ],
      "dumbass": [
        "bye!! wait where r u going",
        "byeee!! see u later maybe",
        "ok bye!! i'll be here",
        "later!! wait is it night",
        "cya!! i think",
        "bye!! have a good... day?",
        "ok later!! don't forget me lol",
        "bye!! wait my mom is calling lol"
      ],
      "goodboy": [
        "bye!! thanks for playing with us",
        "see ya!! come back soon",
        "later! hope u have a great rest of ur day",
        "bye!! it was fun :)",
        "cya! take care",
        "bye!! good luck with everything",
        "see u next time! thanks",
        "later!! have a good one"
      ],
      "average": [
        "alright bye, cya",
        "gtg, later",
        "bye, thanks for playing",
        "cya next time",
        "later, good games",
        "peace out",
        "bye, see u around",
        "ok cya, gn"
      ]
    },
    "luck": {
      "asshole": [
        "luck? i call it skill",
        "blame luck all u want",
        "sure it was luck. keep telling urself",
        "not luck, just better",
        "luck is what losers say lol",
        "if it was luck why'd u lose",
        "ok lucky. still won",
        "luck had nothing to do with it"
      ],
      "dumbass": [
        "luck?? like a lucky charm",
        "wait was i lucky lol",
        "maybe the game likes someone",
        "i don't know if that was luck",
        "luck is weird lol",
        "lucky?? i found a penny once",
        "idk maybe luck",
        "was that lucky or not??"
      ],
      "goodboy": [
        "haha luck happens sometimes",
        "unlucky! next time will be better",
        "yeah luck is part of it, u'll get it",
        "sometimes it's luck, don't worry",
        "unlucky there! u played well tho",
        "luck evens out, keep going",
        "that was unlucky, but good effort",
        "haha maybe a bit of luck"
      ],
      "average": [
        "lol maybe luck",
        "could be luck",
        "luck happens",
        "eh unlucky",
        "sometimes luck",
        "maybe a little",
        "it happens lol",
        "luck is luck",
        "eh, luck plays a part",
        "lol maybe the cards liked u",
        "unlucky for u i guess",
        "could've gone either way"
      ]
    },
    "rematch": {
      "asshole": [
        "rematch? glutton for punishment huh",
        "sure rematch, same ending",
        "run it back so i can win again",
        "bet. u won't like it",
        "rematch accepted. prepare urself",
        "ok one more, for u to lose",
        "fine rematch. don't cry after",
        "again? ok lol"
      ],
      "dumbass": [
        "rematch!! yes please",
        "again!! i wanna try something",
        "ok rematch :D wait how",
        "yes again!! i liked that",
        "rematch!! i'll pay attention this time",
        "sure!! again again",
        "ok let's go again",
        "rematch?? ok!!"
      ],
      "goodboy": [
        "sure! i'd love another game",
        "down for a rematch :)",
        "of course! rematch sounds great",
        "yes! good luck this time too",
        "rematch! let's do it",
        "sure!! another one sounds fun",
        "ok rematch, gl!",
        "yes!! rematch sounds awesome"
      ],
      "average": [
        "bet again",
        "down",
        "yeah let's go again",
        "rematch it is",
        "yeah i'm down for a rematch",
        "bet, run it back lol",
        "one more game, sure",
        "ok rematch, let's go",
        "sure, best of three?"
      ]
    },
    "trash": {
      "asshole": [
        "lol u talking to me?",
        "big talk for someone losing",
        "keep yapping",
        "ur trash talk needs practice",
        "ok keyboard warrior",
        "say that after u win",
        "cute insult. try harder",
        "lol mad?",
        "all bark no bite",
        "talk is cheap, show me"
      ],
      "dumbass": [
        "wait was that an insult??",
        "lol ok?? mean",
        "huh did i do bad",
        "i don't get it but ok",
        "are u mad at me??",
        "ok lol i'll try better",
        "wait why r u being mean",
        "um ok??",
        "wait r u being mean or joking??"
      ],
      "goodboy": [
        "lol it's ok, just a game",
        "haha no worries, let's have fun",
        "all good! still friends",
        "haha fair enough, gl!",
        "lol ok, let's keep it fun",
        "it's fine! good luck anyway",
        "haha ok ok"
      ],
      "average": [
        "talk is cheap",
        "aight bet",
        "lol we'll see about that",
        "ok big talk lol",
        "sure, prove it",
        "aight we'll find out",
        "lol keep talking",
        "ok, show me then"
      ]
    },
    "question": {
      "asshole": [
        "why should i tell u",
        "figure it out urself",
        "wouldn't u like to know lol",
        "that's for me to know",
        "maybe. maybe not",
        "lol ask urself",
        "not telling u that"
      ],
      "dumbass": [
        "uhhh i dunno",
        "good question?? idk",
        "wait let me think... no idea",
        "i was gonna ask that lol",
        "hmmmm no clue",
        "idk!! ask my dog",
        "ummm maybe?",
        "i forgot the answer lol"
      ],
      "goodboy": [
        "hmm good question! not sure",
        "idk but we can find out!",
        "not sure, sorry!",
        "good question! i'll think about it",
        "hmm maybe! not totally sure",
        "i wish i knew!",
        "lol not sure tbh",
        "good question, let's see"
      ],
      "average": [
        "hmm idk",
        "who knows lol",
        "hmm idk honestly",
        "not sure, good question tho",
        "beats me",
        "idk, maybe later",
        "dunno lol",
        "honestly no idea"
      ]
    },
    "agree": {
      "asshole": [
        "yeah finally something smart",
        "took u long enough to agree",
        "sure whatever u say",
        "yeah i know im right",
        "agreed. for once",
        "ok now we're talking"
      ],
      "dumbass": [
        "yeah!! i agree i think",
        "true true",
        "agreed?? ok",
        "yes yes",
        "mhm!!",
        "ok i agree",
        "yeah!! i think so too"
      ],
      "goodboy": [
        "agreed!!",
        "fr good point",
        "totally agree :)",
        "yep! i think so too",
        "for sure!",
        "yeah i agree with u"
      ],
      "average": [
        "yeah i agree",
        "fr fr",
        "true that",
        "yeah facts",
        "agreed lol",
        "yep same here",
        "totally",
        "ik right"
      ]
    },
    "fallback": {
      "asshole": [
        "cool story bro",
        "and i should care because?",
        "riveting",
        "uh huh sure",
        "noted. not really",
        "wow. amazing. anyway",
        "lol ok, moving on",
        "is that supposed to impress me",
        "cool story, tell it again",
        "k. noted"
      ],
      "dumbass": [
        "what does that mean",
        "wait say that again",
        "hmm ok",
        "wait huh?? say what",
        "ummm ok i guess??",
        "lol what does that even mean",
        "wait i missed that",
        "?? ok lol",
        "hmmmm"
      ],
      "goodboy": [
        "cool!",
        "got it!",
        "alright!",
        "oh ok, cool!",
        "haha alright!",
        "gotcha!",
        "sounds good to me!",
        "oh nice, ok!"
      ],
      "average": [
        "yeah ok",
        "lol alright",
        "hmm ok then",
        "yeah i guess",
        "ok cool",
        "fair enough",
        "lol sure thing",
        "aight cool"
      ]
    }
  };
  mergeMore(INTENT, MORE3);
  var MORE3S = {
    "poker": {
      "win": {
        "asshole": [
          "chips please. all of them",
          "thanks for the donation",
          "read u perfectly",
          "that's how u play poker",
          "too easy, next hand",
          "another pot for the collection",
          "should've folded lol",
          "u walked right into that"
        ],
        "dumbass": [
          "wait i won the chips??",
          "yay pot!!",
          "oh cool i got it lol",
          "did my cards win??",
          "nice!! i didn't even look",
          "chips!! yay",
          "wait those r mine now?",
          "i won lol how",
          "yay i got the pot!! wait how"
        ],
        "goodboy": [
          "good hand everyone! thanks",
          "nice hand, gg!",
          "thanks for the hand, that was fun",
          "gg! close one there",
          "good game everyone, nice plays",
          "thanks! u played well too",
          "nice hand all around!",
          "gg that was exciting"
        ],
        "average": [
          "nice, pot's mine",
          "that worked",
          "ok mine",
          "nice, chips coming my way",
          "ok i'll take this pot",
          "that hand paid off",
          "good read on that one",
          "pot secured lol"
        ]
      },
      "lose": {
        "asshole": [
          "whatever, bad river",
          "enjoy the pot while it lasts",
          "lucky cards lol",
          "one hand, relax",
          "rigged shuffle i swear",
          "u got lucky, that's it",
          "fine take it",
          "next hand is mine"
        ],
        "dumbass": [
          "aw i lost the pot",
          "wait my cards lost??",
          "oh no chips gone",
          "i thought i had it",
          "my hand was bad i guess",
          "wait what beat me",
          "aw my chips went away lol"
        ],
        "goodboy": [
          "nice hand!! well played",
          "good one, gg!",
          "great hand!",
          "well played, nice read",
          "gg! good call",
          "nice win on that one!",
          "good hand, u got me"
        ],
        "average": [
          "got me there",
          "ok next hand",
          "ok nice hand, u got me there",
          "well played, next hand",
          "oof lost that one",
          "good hand, i'll get the next",
          "unlucky river for me"
        ]
      },
      "bluff": {
        "asshole": [
          "u think everything's a bluff",
          "call me if ur brave",
          "bluff or not, ur folding",
          "if u think it's a bluff, call it"
        ],
        "dumbass": [
          "what's a bluff again",
          "i might be bluffing?? idk",
          "wait am i supposed to say",
          "lol maybe i am",
          "bluff?? um"
        ],
        "goodboy": [
          "maybe! that's poker :)",
          "haha i'm not telling",
          "could be! find out",
          "nice try, we'll see",
          "lol good question"
        ],
        "average": [
          "find out",
          "maybe i'm bluffing, maybe not",
          "you'll have to pay to find out",
          "lol could be a bluff",
          "guess u'll find out at showdown"
        ]
      },
      "fold": {
        "asshole": [
          "fold again, suits me",
          "scared money lol",
          "good fold, bad player",
          "run away then",
          "that's what i thought"
        ],
        "dumbass": [
          "folding?? ok",
          "wait why fold",
          "oh they folded lol",
          "did someone fold",
          "ok fold i guess",
          "wait they threw their cards away??"
        ],
        "goodboy": [
          "nice fold, smart play",
          "all good, next one!",
          "good decision maybe",
          "ok next hand!",
          "fair fold"
        ],
        "average": [
          "folded huh",
          "ok they folded",
          "smart fold tbh",
          "fold is fine, next hand",
          "alright, folded"
        ]
      },
      "allin": {
        "asshole": [
          "all in lol desperate",
          "shove it, i'll call",
          "big mistake incoming",
          "all in? cute",
          "say goodbye to ur chips"
        ],
        "dumbass": [
          "all in?? wow",
          "oh no everything??",
          "wait all the chips",
          "that's scary lol",
          "all in ok wow",
          "all in?? that's all the chips!!"
        ],
        "goodboy": [
          "all in! this is intense",
          "good luck!! big play",
          "wow all in, let's see",
          "exciting!! good luck",
          "big move there!"
        ],
        "average": [
          "all in ok",
          "big shove",
          "wow",
          "here we go",
          "wow all in, ok",
          "big shove there",
          "all in, let's see the cards"
        ]
      },
      "raise": {
        "asshole": [
          "raise all u want",
          "that's ur big raise?",
          "lol small raise",
          "ok raise, i'm not scared",
          "trying to buy the pot huh"
        ],
        "dumbass": [
          "raise?? ok i guess",
          "how many chips is that",
          "oh a raise lol",
          "wait do i raise too",
          "raise ok",
          "raise?? wait do i need more chips"
        ],
        "goodboy": [
          "good raise!",
          "bold move!",
          "nice bet there",
          "ok interesting raise",
          "let's see it!"
        ],
        "average": [
          "raise huh",
          "noted",
          "ok a raise, interesting",
          "big raise there",
          "hmm raising huh",
          "that's a bold raise"
        ]
      },
      "stacked": {
        "asshole": [
          "almost out already?",
          "chips disappearing fast",
          "need a loan? no",
          "short stack life",
          "that's rough. for u",
          "counting ur last chips?"
        ],
        "dumbass": [
          "my chips r gone lol",
          "wait im low??",
          "oh no small pile",
          "where r the chips",
          "i lost a lot lol",
          "my stack is tiny"
        ],
        "goodboy": [
          "still a chance! keep going",
          "don't give up!",
          "u got this, comeback time",
          "it's ok, one hand can change it",
          "stay in there!",
          "comebacks happen!"
        ],
        "average": [
          "low on chips",
          "tough spot",
          "oof short",
          "running low",
          "tight"
        ]
      }
    },
    "uno": {
      "win": {
        "asshole": [
          "out of cards. out of mercy",
          "called it from the start",
          "that's game",
          "ez, next",
          "zero cards. zero competition"
        ],
        "dumbass": [
          "no more cards!! yay",
          "i won?? cool",
          "yay i did it",
          "wait game over?? i won",
          "woohoo lol"
        ],
        "goodboy": [
          "gg!! great game all",
          "thanks for playing! gg",
          "fun game everyone!",
          "gg wp all!",
          "good game!!"
        ],
        "average": [
          "won it",
          "gg, got rid of all my cards",
          "let's go, i won lol",
          "gg all, good game",
          "out of cards, gg",
          "nice game everyone, gg"
        ]
      },
      "lose": {
        "asshole": [
          "bad deck",
          "fine u win this one",
          "next game ur done",
          "lucky cards smh",
          "rematch immediately"
        ],
        "dumbass": [
          "i still have cards lol",
          "wait who won",
          "oh game over",
          "next time lol",
          "aw i still had so many cards lol"
        ],
        "goodboy": [
          "gg! great win",
          "well played!!",
          "nice one, congrats!",
          "gg good win!",
          "congrats, well played!"
        ],
        "average": [
          "rematch?",
          "gg, nice win there",
          "well played, u got it",
          "gg, good game tho",
          "ok u won, rematch?",
          "nice, u finished first"
        ]
      },
      "uno": {
        "asshole": [
          "uno lol we'll see",
          "one card? not for long",
          "don't celebrate yet",
          "i see that uno",
          "enjoy it while it lasts",
          "uno? i've got a +4 with ur name on it"
        ],
        "dumbass": [
          "uno!! scary",
          "did someone say uno??",
          "oh uno ok",
          "wait is uno good",
          "uno!! oh no"
        ],
        "goodboy": [
          "uno! good job",
          "ooh almost done!",
          "nice uno!!",
          "careful, uno!",
          "wow uno already!"
        ],
        "average": [
          "uno ok",
          "someone's on uno already",
          "watch out, uno",
          "one card left, careful",
          "ooh uno, better stop them"
        ]
      },
      "plus": {
        "asshole": [
          "more cards for u",
          "enjoy ur new cards lol",
          "plus four, have fun drawing",
          "hope u like drawing",
          "special delivery, more cards"
        ],
        "dumbass": [
          "sorry!! i think",
          "oops cards",
          "wait did i play a plus",
          "oops i played a plus on u lol",
          "wait that gave u cards??"
        ],
        "goodboy": [
          "sorry!! hope u get good cards",
          "my bad!",
          "sorry, had no choice!",
          "sorry!! i had to play the plus",
          "my bad, plus for u!"
        ],
        "average": [
          "sorry lol",
          "plus for u",
          "lol here's a plus for u",
          "take those cards",
          "plus two, my bad",
          "had to play the plus"
        ]
      },
      "skip": {
        "asshole": [
          "skip. bye",
          "skipped u lol",
          "wait ur turn? nope",
          "skip skip",
          "enjoy waiting"
        ],
        "dumbass": [
          "skip ok",
          "wait i skipped??",
          "whose turn now",
          "skip lol",
          "oh skip"
        ],
        "goodboy": [
          "skip! sorry about that",
          "oops skip, sorry!",
          "my bad, skip!",
          "sorry!! skip",
          "sorry for the skip!"
        ],
        "average": [
          "skip",
          "skipped u",
          "next one",
          "lol skipped ur turn",
          "skip, next player",
          "ur turn got skipped"
        ]
      },
      "stacked": {
        "asshole": [
          "collecting cards huh",
          "whole deck in ur hand lol",
          "card collector",
          "that's a big hand",
          "need a bigger hand?"
        ],
        "dumbass": [
          "so many cards??",
          "i have like a million cards",
          "why so many",
          "my hand is huge",
          "cards everywhere lol"
        ],
        "goodboy": [
          "that's a lot, but u can recover!",
          "oof unlucky, keep going!",
          "hang in there, u got this!"
        ],
        "average": [
          "big hand",
          "oof cards",
          "lots of cards",
          "oof that's a big hand now",
          "lol so many cards",
          "rough, lots of cards there"
        ]
      },
      "draw": {
        "asshole": [
          "keep drawing",
          "no plays? sad",
          "draw draw draw",
          "still drawing?",
          "the deck loves u huh",
          "draw more lol"
        ],
        "dumbass": [
          "drawing again??",
          "i keep drawing",
          "no cards work lol",
          "why do i draw so much",
          "draw again ok",
          "nothing to play??"
        ],
        "goodboy": [
          "bad draw, next one will be better!",
          "unlucky! hang in there",
          "oof draw, it'll get better!"
        ],
        "average": [
          "draw again",
          "unlucky draw",
          "bad draws",
          "oof had to draw",
          "bad draw there",
          "nothing to play, drew again"
        ]
      }
    },
    "impostor": {
      "whoimp": {
        "asshole": [
          "the one asking is usually sus",
          "check the vague clues, not me",
          "i have my suspicions",
          "not me, and i know who it is",
          "someone's clues were way off lol"
        ],
        "dumbass": [
          "idk!! the clues r confusing",
          "who?? let me reread",
          "idk!! let me read the clues again",
          "who?? i need to think lol",
          "hmm maybe the one with the weird clue"
        ],
        "goodboy": [
          "let's look at who was off topic",
          "hmm i need to hear more clues",
          "let's talk it out!",
          "good question! let's go through the clues",
          "i'm not sure yet, let's discuss!"
        ],
        "average": [
          "check who was vague",
          "not sure yet, let's hear more",
          "hmm could be anyone rn",
          "let's compare the clues first",
          "idk, some clues felt off",
          "hard to say this early"
        ]
      },
      "accuse": {
        "asshole": [
          "accuse me all u want, still wrong",
          "bold accusation. wrong tho",
          "accusing me? nice try lol",
          "lol u're way off"
        ],
        "dumbass": [
          "why me??",
          "wait what did i do",
          "nooo not me",
          "me??? why would it be me",
          "nooo i gave a real clue"
        ],
        "goodboy": [
          "i understand, but check my clue",
          "not me! let's look at the clues together",
          "ok fair, but look at what i said",
          "not me! but let's check everyone's clues",
          "i get it, but my clue fits!"
        ],
        "average": [
          "not me, check clues",
          "not me, look at the clues",
          "lol why would it be me",
          "nah, check the other clues",
          "i don't think it's me",
          "wrong guess lol"
        ]
      },
      "badclue": {
        "asshole": [
          "that clue told us nothing",
          "nice clue. if u were guessing",
          "that was so vague lol",
          "yeah that clue was sus",
          "clue of the year... not",
          "that clue was a dead giveaway"
        ],
        "dumbass": [
          "huh that clue confused me",
          "wait what did that clue mean",
          "i don't get that clue lol",
          "that clue was weird??"
        ],
        "goodboy": [
          "that clue didn't quite fit for me",
          "maybe they meant something else?",
          "hmm not sure about that clue",
          "let's ask them to explain that clue"
        ],
        "average": [
          "sus clue",
          "that clue was off",
          "hmm that didn't match",
          "weird clue ngl",
          "that clue didn't really match",
          "hmm that one felt vague"
        ]
      },
      "crewwin": {
        "asshole": [
          "told u who it was",
          "caught em. you're welcome",
          "easy read",
          "we won because of me lol"
        ],
        "dumbass": [
          "we won!! yay",
          "wait we caught them??",
          "yay crew!!",
          "we did it?? nice"
        ],
        "goodboy": [
          "we did it!! great work team",
          "gg! awesome teamwork everyone",
          "nice catch crew!!",
          "yay we found them! gg"
        ],
        "average": [
          "gg crew",
          "caught em",
          "nice work",
          "gg everyone"
        ]
      },
      "impwin": {
        "asshole": [
          "fooled everyone lol",
          "nobody suspected a thing",
          "gg, better luck next time",
          "u all missed it"
        ],
        "dumbass": [
          "the impostor won??",
          "oh we lost??"
        ],
        "goodboy": [
          "gg! nice job hiding",
          "well played impostor!!",
          "gg, that was sneaky!",
          "nice bluff! gg"
        ],
        "average": [
          "gg impostor",
          "they got us",
          "good bluff"
        ]
      },
      "voted": {
        "asshole": [
          "bad vote. watch",
          "voted out the wrong one lol",
          "enjoy losing",
          "terrible vote"
        ],
        "dumbass": [
          "voted?? oh",
          "wait why me",
          "ok bye i guess",
          "oh no voted"
        ],
        "goodboy": [
          "ok! hope u find the impostor",
          "gg! good luck everyone",
          "no worries! good luck",
          "all good, gl crew!"
        ],
        "average": [
          "ok bye",
          "wrong vote",
          "alright"
        ]
      }
    },
    "duel": {
      "winround": {
        "asshole": [
          "didn't even try",
          "round to the champ",
          "too slow, too easy",
          "that's a round for me lol",
          "u barely touched me"
        ],
        "dumbass": [
          "i won the round??",
          "yay!! wait how",
          "wait i won that round?? yay",
          "did i win?? lol nice"
        ],
        "goodboy": [
          "nice round! good fight",
          "gg! close one",
          "good round!!",
          "good fight! gg on that round"
        ],
        "average": [
          "gotcha",
          "gg round",
          "nice, got that round",
          "round's mine lol",
          "got u that round",
          "gg, good round"
        ]
      },
      "loseround": {
        "asshole": [
          "u got lucky there",
          "next round is mine",
          "fluke",
          "lucky hit, next round",
          "whatever, i'll get the next one"
        ],
        "dumbass": [
          "ouch lol",
          "wait i got hit??",
          "ow!! that one hurt lol",
          "wait how did i lose that"
        ],
        "goodboy": [
          "great shot!!",
          "nice hit! gg",
          "good one!!",
          "nice shot! good round!!"
        ],
        "average": [
          "nice hit",
          "nice shot, u got me",
          "ok good round, next one",
          "gg, u got that round",
          "well played that round"
        ]
      }
    },
    "golf": {
      "win": {
        "asshole": [
          "better luck next tournament",
          "my swing was better lol",
          "told u i'd win this one",
          "better luck next tournament lol"
        ],
        "dumbass": [
          "yay i won??",
          "wait i beat u??",
          "oh nice lol",
          "wait i won the match?? cool lol"
        ],
        "goodboy": [
          "nice match! well played",
          "gg! fun round",
          "great match! u played really well"
        ],
        "average": [
          "good round",
          "nice match",
          "gg, good match out there",
          "nice round, gg",
          "good match, well played"
        ]
      },
      "lose": {
        "asshole": [
          "wind was against me",
          "next week is mine",
          "lucky putts lol",
          "lucky round, rematch next week",
          "whatever, the greens were slow"
        ],
        "dumbass": [
          "oh no my score",
          "aw i lost?? my ball went everywhere lol",
          "oh no, i lost the match"
        ],
        "goodboy": [
          "nice round!! gg",
          "well played, great score!",
          "gg! awesome round",
          "gg! u played an awesome round"
        ],
        "average": [
          "gg good round",
          "gg, great round from u",
          "well played, nice round",
          "gg, u played better today"
        ]
      },
      "greet": {
        "asshole": [
          "hey. ready to lose this week?",
          "sup. been practicing? won't help",
          "yo. hope u like second",
          "hey. don't shank it"
        ],
        "dumbass": [
          "hi!! what course is this",
          "hey!! did i bring balls",
          "yo!! is it my tee time",
          "sup!! wait what hole",
          "hi!! i lost my golf ball already lol"
        ],
        "goodboy": [
          "hey!! good luck this week!",
          "hi! hope u have a fun round",
          "yo! gl on the course!",
          "hey! let's have a good match"
        ],
        "average": [
          "hey, how's practice?",
          "yo, ready?",
          "hey, gl this week",
          "hey, ready for the round?",
          "yo, gl out there today"
        ]
      }
    }
  };
  Object.keys(MORE3S).forEach(function (g) { if (!SIT[g]) SIT[g] = {}; mergeMore(SIT[g], MORE3S[g]); });
  var MORE3O = {
    "poker": {
      "asshole": [
        "who's ready to lose some chips",
        "anyone want to donate their stack",
        "bet nobody here can bluff",
        "this table looks easy ngl",
        "who's the weakest here lol"
      ],
      "dumbass": [
        "do i have cards?? oh i do",
        "wait how many cards do we get",
        "is an ace good??",
        "why are the chips different colors",
        "wait what's the dealer button",
        "wait do i look at my cards now??"
      ],
      "goodboy": [
        "gl everyone, let's have a good game!",
        "hope everyone gets good cards!",
        "ready for some poker? gl!",
        "this is fun, gl all!",
        "good luck at the table!"
      ],
      "average": [
        "anyone good at poker?",
        "how's everyone doing?",
        "who's got the most chips?",
        "anyone else nervous lol",
        "what hand yall hoping for?",
        "anyone got good cards yet?",
        "this table is quiet lol"
      ]
    },
    "uno": {
      "asshole": [
        "who's getting the +4 first",
        "bet someone forgets to say uno",
        "yall better watch out",
        "easy win incoming",
        "who's gonna cry first lol"
      ],
      "dumbass": [
        "do i have a red??",
        "wait how do u win uno",
        "can i play a yellow on blue??",
        "what's the wild card do again",
        "wait did someone skip me"
      ],
      "goodboy": [
        "good luck everyone!!",
        "hope everyone has fun!",
        "gl hf yall!",
        "let's have a good game!",
        "ready? gl everyone!"
      ],
      "average": [
        "who has the most cards?",
        "anyone like uno?",
        "who's close to uno?",
        "this is getting crazy lol",
        "who keeps getting skipped lol",
        "anyone else keep drawing?"
      ]
    },
    "impostor": {
      "asshole": [
        "someone's clue was trash",
        "i can smell the impostor",
        "one of yall is faking it",
        "the impostor is sweating rn",
        "bet i find them first"
      ],
      "dumbass": [
        "wait do we vote now??",
        "how many clues do we say",
        "wait what r we voting for",
        "is it my turn to talk",
        "wait i missed a clue lol"
      ],
      "goodboy": [
        "let's work together crew!",
        "good luck! let's figure it out",
        "hope we catch them!",
        "let's look at the clues together!",
        "gl everyone, have fun!",
        "let's all share what we think!"
      ],
      "average": [
        "anyone have a guess?",
        "what did yall think of the clues?",
        "who's everyone voting?",
        "any thoughts?",
        "this one's hard lol",
        "did anyone's clue seem weird?",
        "let's hear everyone's thoughts"
      ]
    },
    "duel": {
      "asshole": [
        "hope u warmed up",
        "don't blink",
        "this won't take long lol",
        "ready to get wrecked?"
      ],
      "dumbass": [
        "wait how do i jump",
        "where am i lol",
        "wait is it starting",
        "which way am i facing",
        "wait which side am i on lol"
      ],
      "goodboy": [
        "gl! let's have a good fight",
        "good luck!! have fun",
        "ready? gl hf!",
        "hope this is fun! gl"
      ],
      "average": [
        "ready to go?",
        "gl hf",
        "let's go?",
        "ready for this?",
        "what weapon did u get?"
      ]
    },
    "golf": {
      "asshole": [
        "bet i beat ur score",
        "hope ur putter's ready. mine is",
        "don't choke on the back nine",
        "ready to watch me win?"
      ],
      "dumbass": [
        "wait how many holes",
        "is it windy?? idk",
        "did i lose my tee lol",
        "what club do i use first"
      ],
      "goodboy": [
        "gl on the course!",
        "hope u play well this week!",
        "good luck!! have fun out there",
        "have a great round!",
        "hope the weather's nice for golf!"
      ],
      "average": [
        "u ready for this week?",
        "how's ur swing?",
        "played the course yet?",
        "gl this week",
        "how's ur putting been lately?"
      ]
    }
  };
  Object.keys(MORE3O).forEach(function (g) { if (!OPEN[g]) OPEN[g] = {}; Object.keys(MORE3O[g]).forEach(function (p) { OPEN[g][p] = (OPEN[g][p] || []).concat(MORE3O[g][p]); }); });
  var MORE3F = {
    "question": {
      "asshole": [
        "why r u asking me",
        "lol idk ask someone else",
        "not answering that",
        "good question. not telling",
        "ask the scoreboard",
        "why would i know"
      ],
      "dumbass": [
        "uhh idk??",
        "wait what was the question",
        "i don't know lol",
        "hmm good question??",
        "idk!! maybe",
        "ummm ask someone else",
        "wait i forgot",
        "no idea lol",
        "wait what?? i missed it"
      ],
      "goodboy": [
        "hmm good question!",
        "not sure, what do u think?",
        "idk! let's see",
        "good question!!",
        "hmm maybe?",
        "not sure but good question",
        "lol idk, what about u?"
      ],
      "average": [
        "hmm idk, what do u think?",
        "not sure honestly",
        "maybe, who knows",
        "idk, could be",
        "beats me lol"
      ]
    },
    "hype": {
      "asshole": [
        "calm down lol",
        "save the hype",
        "ok ok relax",
        "hype all u want",
        "we'll see who's hyped later",
        "lol chill",
        "ok relax with the hype"
      ],
      "dumbass": [
        "yay!! let's go",
        "woo!! wait why r we excited",
        "yay yay",
        "lets gooo",
        "woohoo!!",
        "yay!! i like this"
      ],
      "goodboy": [
        "let's go!!",
        "yay!! this is fun",
        "woo! love it",
        "yes!! let's go",
        "hype!! gl everyone",
        "yay so fun!"
      ],
      "average": [
        "yay",
        "woo",
        "hype",
        "yeah!",
        "woo lol",
        "yeah let's go lol",
        "hype fr",
        "ok let's do this"
      ]
    },
    "accuse": {
      "asshole": [
        "lol not me",
        "sure blame me",
        "keep accusing",
        "wrong person lol",
        "nice accusation",
        "yeah right",
        "lol accusing everyone now?"
      ],
      "dumbass": [
        "sus?? who",
        "me?? no",
        "huh who's sus",
        "wait what's sus",
        "who r we accusing",
        "idk who's sus lol"
      ],
      "goodboy": [
        "hmm maybe, let's check",
        "let's look at the clues first",
        "could be! not sure yet",
        "maybe, let's talk about it",
        "hmm let's not jump to conclusions",
        "good point, let's see"
      ],
      "average": [
        "hmm sus",
        "hmm maybe, idk yet",
        "could be sus tbh",
        "not sure about that",
        "maybe, let's see the clues"
      ]
    },
    "win": {
      "asshole": [
        "one win means nothing",
        "ok champ",
        "ok enjoy ur little win",
        "lucky, that's all"
      ],
      "dumbass": [
        "oh nice!!",
        "congrats?? yay",
        "wait i didn't see",
        "wait they won?? yay i think"
      ],
      "goodboy": [
        "nice win!!",
        "gg congrats!",
        "awesome job!",
        "nice win!! congrats on that"
      ],
      "average": [
        "nice, gg on that",
        "ok good win",
        "well played there",
        "not bad lol"
      ]
    },
    "complain": {
      "asshole": [
        "nobody asked lol",
        "that's rough buddy",
        "complain more",
        "not my problem"
      ],
      "dumbass": [
        "oh no!!",
        "aw why",
        "wait what happened??",
        "oof lol"
      ],
      "goodboy": [
        "aw unlucky!",
        "don't worry, next time!",
        "oof that's rough, u'll be ok",
        "aw that's unlucky, next time!"
      ],
      "average": [
        "oof yeah",
        "that sucks",
        "rip",
        "oof that's rough lol",
        "yeah unlucky there",
        "rip, that happens"
      ]
    },
    "greet": {
      "asshole": [
        "oh hey",
        "hey. finally",
        "yo. took u long enough",
        "oh great, more people"
      ],
      "dumbass": [
        "hello!!",
        "hi hi",
        "heyyy",
        "oh hi!!",
        "hiii!! oh wait hi"
      ],
      "goodboy": [
        "hey!! welcome",
        "hi!! how's it going",
        "hey there!!",
        "hello!! gl"
      ],
      "average": [
        "hey, what's up",
        "yo, hey there",
        "hey, welcome"
      ]
    },
    "statement": {
      "asshole": [
        "lol who asked",
        "sure, if that helps u sleep",
        "wow groundbreaking",
        "ok and ur point is?",
        "doubt that lol"
      ],
      "dumbass": [
        "ohh ok",
        "really??",
        "wait really?? i didn't know",
        "ohhh ok that makes sense??",
        "huh i never thought of that",
        "wait say that again??"
      ],
      "goodboy": [
        "oh nice!",
        "true!!",
        "good point!",
        "oh that's interesting!",
        "haha yeah i agree!",
        "oh cool, good to know!",
        "nice, makes sense!"
      ],
      "average": [
        "yeah true",
        "yeah i guess so",
        "lol fair enough",
        "ok makes sense",
        "yeah ok lol",
        "fair point"
      ]
    }
  };
  mergeMore(FOLLOW, MORE3F);
  var MORE3A = {
    "asshole": [
      "always ready",
      "ready. u aren't",
      "yep, let's get this over with",
      "ready and better than u"
    ],
    "dumbass": [
      "ready!! wait ready for what",
      "i think im ready",
      "yes?? ok",
      "maybe ready lol",
      "ready!! i think i am lol"
    ],
    "goodboy": [
      "ready!! this'll be fun",
      "yes! gl everyone :)",
      "ready! let's do it",
      "yep!! good luck all"
    ],
    "average": [
      "ready lol",
      "yep let's go",
      "yeah i'm ready",
      "yep, let's do it",
      "ready when u are",
      "sure, let's go"
    ]
  };
  Object.keys(MORE3A).forEach(function (p) { OPEN_ANS[p] = (OPEN_ANS[p] || []).concat(MORE3A[p]); });

  function count() {
    var set = {};
    function add(o) {
      if (!o) return;
      if (Array.isArray(o)) { o.forEach(function (x) { set[x] = 1; }); return; }
      Object.keys(o).forEach(function (k) { add(o[k]); });
    }
    add(INTENT); add(SIT); add(OPEN); add(OPEN_ANS); add(FOLLOW);
    return Object.keys(set).length;
  }

  window.GrokBotLines = {
    persona: persona, assignGroup: assignGroup, intentOf: intentOf, reply: reply, say: say,
    opener: opener, answerOpener: answerOpener, followUp: followUp, getDiff: getDiff, setDiff: setDiff, count: count, pick: pick
  };
})();
