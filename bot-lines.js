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
