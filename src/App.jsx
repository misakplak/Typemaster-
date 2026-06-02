import { useState, useEffect, useRef, useCallback } from "react";

// ══════════════════════════════════════════════════════════════
//  LANGUAGE DATA
// ══════════════════════════════════════════════════════════════
const LANG_DATA = {
  en: {
    words_easy: ["the","and","for","are","but","not","you","all","can","had","her","was","one","our","out","day","get","has","him","his","how","man","new","now","old","see","two","way","who","boy","did","its","let","put","say","she","too","use","cat","dog","sun","run","fun","big","red","hot","cup","bat","fan","hat","mat","rat","sat","tap","wax","sit","mix","fix","fit","hit","bit","pit","dim","dip","lip","sip","tip","zip","bay","hay","lay","pay","ray","say","way","sky","fly","dry","cry","try","spy"],
    words_medium: ["about","above","after","again","along","asked","being","bring","built","clean","close","comes","could","doing","early","earth","every","faced","falls","farms","feel","feet","fine","fire","fish","five","form","four","free","full","game","gave","give","goes","gold","good","gray","grew","grow","half","hand","hard","have","head","hear","help","here","high","hill","hold","home","hope","hour","idea","into","iron","join","just","keep","kind","knew","know","land","late","lead","left","life","like","line","live","long","look","made","make","many","mark","mean","meet","mind","mine","more","most","move","much","must","name","near","need","next","once","only","open","over","pair","part","past","path","peak","pick","plan","play","poor","race","rain","read","real","rest","rich","ride","rise","road","rock","role","roll","room","rose","rule","rush","safe","salt","same","save","seek","self","send","ship","shop","show","side","sign","sing","sink","site","size","skin","slow","some","song","sort","soul","step","stop","such","sure","swim","take","talk","tall","task","tell","them","then","they","thin","this","time","told","tone","took","torn","town","tree","true","turn","type","upon","used","very","view","vote","wait","walk","wall","want","warm","wash","wave","week","well","went","were","west","what","when","wide","wild","will","wind","wine","wing","wish","with","wolf","wood","word","wore","work","worn","wrap","year","your"],
    words_hard: ["according","achieve","acknowledge","actually","additional","although","analysis","another","anything","approach","appropriate","approximately","article","attention","authority","available","beautiful","because","become","between","brought","business","calculate","century","certain","challenge","character","children","circumstance","community","comparison","complete","concept","condition","consider","continue","control","correct","countries","creative","critical","culture","current","decision","define","describe","despite","develop","difficult","direction","discover","distance","distribute","document","dynamic","education","efficient","elements","emphasis","environment","establish","evaluate","evidence","exactly","example","excellent","exercise","experience","experiment","explain","extraordinary","facilitate","financial","following","forward","frequently","function","generate","government","identify","immediate","important","improve","including","indicate","individual","influence","information","instance","interest","introduce","involved","knowledge","language","leadership","material","maximum","mechanical","mention","minimum","multiple","natural","necessary","numbers","observe","opinion","opportunity","organize","original","particular","perform","physical","position","possible","practical","practice","prepare","present","prevent","principle","problem","process","produce","property","provide","question","realize","reason","recognize","reduce","refer","relate","remember","require","research","resource","respond","result","schedule","section","sentence","similar","situation","solution","sometimes","specific","statement","strength","structure","subject","success","suggest","support","surface","through","throughout","together","understand","universal","various","whether","without","written"],
    sentences: [
      "The quick brown fox jumps over the lazy dog.",
      "Pack my box with five dozen liquor jugs.",
      "How vexingly quick daft zebras jump.",
      "Bright vixens jump dozing fowl quacks.",
      "Sphinx of black quartz judge my vow.",
      "Two driven jocks help fax my big quiz.",
      "Five quacking zephyrs jolt my wax bed.",
      "The five boxing wizards jump quickly.",
      "Jackdaws love my big sphinx of quartz.",
      "We promptly judged antique ivory buckles.",
    ],
    ui: {
      title_sub: "7 GAMES • ALL 10 FINGERS • BUILT TO SHRED",
      back: "← BACK",
      start: "START",
      retry: "RETRY",
      playAgain: "PLAY AGAIN",
      chooseTime: "CHANGE TIME",
      chooseDrill: "CHOOSE DRILL",
      repeat: "REPEAT",
      easy: "EASY", medium: "MEDIUM", hard: "HARD",
      startMission: "START MISSION",
      launch: "LAUNCH",
      play: "PLAY",
      typeWord: "TYPE THE WORD...",
      typeCatch: "TYPE TO CATCH...",
      typeDestroy: "TYPE TO DESTROY...",
      typeHere: "Type here...",
      typeBegin: "Start typing to begin...",
      typeSpace: "Type and press SPACE...",
      clickFirst: "Click here first, then type",
      complete: "COMPLETE!",
      missionFailed: "MISSION FAILED",
      washedOut: "WASHED OUT",
      earthDestroyed: "EARTH DESTROYED",
      sprintDone: "SPRINT COMPLETE!",
      timeUp: "TIME'S UP!",
      drillDone: "DRILL COMPLETE!",
      score: "Score", level: "Level",
      errors: "Errors", accuracy: "Accuracy",
      wpm: "WPM", acc: "ACC", time: "TIME", err: "ERR",
      words: "WORDS",
      finalWpm: "FINAL WPM",
      sniperDesc: "Words fall from the sky. Type them before they escape!",
      rainDesc: "Catch falling words before they hit the ground!",
      meteorDesc: "Defend Earth! Type the words to destroy incoming meteors.",
      sprintDesc: "Race through sentences one after another with a finger guide.",
      speedDesc: "Type as many words as possible. Press space to submit each word.",
      tips: [
        ["🖐 Home Row","Keep fingers resting on ASDF JKL; — always return here after reaching"],
        ["👆 10 Fingers","Every key has an assigned finger. Use the color guide on the keyboard."],
        ["⚡ Consistency","Rhythm beats speed. Aim for smooth, even keystrokes, not bursts."],
      ],
      games: [
        { id:"tutorial", icon:"📖", name:"Tutorial", desc:"Learn 10-finger typing step by step", color:"#a9e34b", gradient:"linear-gradient(135deg,#1a2e0a,#080f03)" },
        { id:"sniper",   icon:"🎯", name:"Sniper Type", desc:"Hunt floating words before they escape", color:"#74c0fc", gradient:"linear-gradient(135deg,#1a3a5a,#0a1a2e)" },
        { id:"rain",     icon:"🌧", name:"Word Rain", desc:"Catch falling words with combo streaks", color:"#69db7c", gradient:"linear-gradient(135deg,#0d2e1a,#050f0a)" },
        { id:"meteor",   icon:"☄",  name:"Meteor Type", desc:"Defend Earth from incoming word meteors", color:"#ffa94d", gradient:"linear-gradient(135deg,#2e1a0a,#0f0805)" },
        { id:"sprint",   icon:"🏁", name:"Sentence Sprint", desc:"Race through full sentences with finger guide", color:"#da77f2", gradient:"linear-gradient(135deg,#2a1a3e,#0f0a18)" },
        { id:"speed",    icon:"⚡", name:"Speed Challenge", desc:"Max words in 15, 30, 60 or 120 seconds", color:"#ffd43b", gradient:"linear-gradient(135deg,#2e2800,#0f0e00)" },
        { id:"drill",    icon:"🖐", name:"Finger Drills", desc:"Practice specific rows and finger positions", color:"#f783ac", gradient:"linear-gradient(135deg,#2e0a1a,#0f0508)" },
        { id:"classic",  icon:"⌨", name:"Classic WPM", desc:"30-word test with accuracy + finger guide", color:"#c084fc", gradient:"linear-gradient(135deg,#2a1a3e,#0f0a18)" },
      ],
      drills: [
        { name:"Home Row", keys:"ASDF JKL;", desc:"The foundation of all typing", chars:"asdfghjkl;" },
        { name:"Top Row",  keys:"QWER UIOP", desc:"Reach upward with confidence", chars:"qwertyuiop" },
        { name:"Bottom Row", keys:"ZXCV NM,.", desc:"Reach down precisely", chars:"zxcvbnm,./" },
        { name:"All Fingers", keys:"All keys", desc:"Full keyboard mastery", chars:"abcdefghijklmnopqrstuvwxyz" },
        { name:"Capital Letters", keys:"Shift+keys", desc:"Shift key practice", chars:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdef" },
      ],
      tutorialSteps: [
        { title:"Welcome to TypeMaster!", icon:"👋", desc:"This tutorial will teach you to type with all 10 fingers correctly. Follow each step and take your time — muscle memory takes practice!", action:null },
        { title:"Home Row Position", icon:"🏠", desc:"Place your fingers on the HOME ROW — this is your base position. Left hand: A S D F. Right hand: J K L ;. Your thumbs rest on the SPACE bar.", action:"homerow" },
        { title:"Left Pinky — A key", icon:"🤙", desc:"Your LEFT PINKY controls: A, Q, Z. Try pressing A a few times. Always return to home position!", action:"drill", keys:"aaaa qqqq zzzz aaaa", finger:"L-Pinky" },
        { title:"Left Ring — S key", icon:"💍", desc:"Your LEFT RING finger controls: S, W, X. Practice hitting S without moving other fingers.", action:"drill", keys:"ssss wwww xxxx ssss", finger:"L-Ring" },
        { title:"Left Middle — D key", icon:"🖕", desc:"Your LEFT MIDDLE finger controls: D, E, C. The middle finger has the longest reach upward.", action:"drill", keys:"dddd eeee cccc dddd", finger:"L-Middle" },
        { title:"Left Index — F key", icon:"☝️", desc:"Your LEFT INDEX controls: F, R, V, T, G, B — it covers the most keys! The bump on F is your anchor.", action:"drill", keys:"ffff rrrr vvvv tttt gggg bbbb", finger:"L-Index" },
        { title:"Right Index — J key", icon:"☝️", desc:"Your RIGHT INDEX controls: J, U, H, N, Y, M. Feel the bump on J — it mirrors F on the left.", action:"drill", keys:"jjjj uuuu hhhh nnnn yyyy mmmm", finger:"R-Index" },
        { title:"Right Middle — K key", icon:"🖕", desc:"Your RIGHT MIDDLE finger controls: K, I, and comma (,). Straight up and down from K.", action:"drill", keys:"kkkk iiii kkkk iiii", finger:"R-Middle" },
        { title:"Right Ring — L key", icon:"💍", desc:"Your RIGHT RING finger controls: L, O, and period (.). Try typing words like 'oil' and 'low'.", action:"drill", keys:"llll oooo llll oooo", finger:"R-Ring" },
        { title:"Right Pinky — ; key", icon:"🤙", desc:"Your RIGHT PINKY handles: ; P and /. It's the weakest finger so it needs the most practice!", action:"drill", keys:"pppp pppp pppp pppp", finger:"R-Pinky" },
        { title:"Thumbs — Space bar", icon:"👍", desc:"Both thumbs share the SPACE bar. Use whichever feels natural — most people use their right thumb.", action:"drill", keys:"the cat sat on a mat", finger:"Thumbs" },
        { title:"Putting It Together", icon:"🎯", desc:"Now let's combine everything. Type these common words using all the correct fingers. Don't rush!", action:"drill", keys:"ask for the old dog and see who did it", finger:null },
        { title:"You're Ready!", icon:"🏆", desc:"Excellent work! You now know the basics of 10-finger typing. Head to the games to practice — start with Classic WPM or Finger Drills!", action:null },
      ],
    },
  },

  cs: {
    words_easy: ["ten","ten","pro","ale","kdo","jak","tam","kde","kdy","byl","ona","ono","oni","ano","jen","tak","pak","než","bez","nad","pod","před","při","přes","mezi","nebo","také","jako","jsou","být","mít","moc","víc","dát","vzít","říct","vidět","jít","jde","byl","šel","dal","věc","den","rok","čas","svět","život","lidé","dům","věk","pes","kůň","les","voda","zem","obec","stát","kraj","jméno","práce"],
    words_medium: ["člověk","přijít","říkal","první","druhý","třetí","čtvrtý","každý","jiný","velký","malý","starý","nový","dobrý","špatný","krásný","mladý","celý","příliš","opravdu","protože","přesto","nikdy","vždy","teprve","alespoň","možná","vlastně","zřejmě","samozřejmě","pravděpodobně","například","zejména","přiblížit","pomáhat","pracovat","mluvit","myslet","vidět","slyšet","cítit","rozumět","věřit","znát","chtít","muset","smět","moci","počítat","psát","číst","učit","hrát","žít","bydlet","pracovat","cestovat","navštívit","koupit","prodat","otevřít","zavřít","začít","skončit","pokračovat","vrátit","přijít","odejít","vstát","lehnout","sednout","stát","běžet","letět","plavat","jíst","pít","spát"],
    words_hard: ["demokratický","mezinárodní","hospodářský","průmyslový","technologický","vzdělávací","zdravotnický","kulturní","politický","ekonomický","environmentální","společenský","historický","geografický","biologický","chemický","fyzikální","matematický","lingvistický","filozofický","psychologický","sociologický","antropologický","archeologický","astronomický","meteorologický","hydrologický","geologický","ekologický","energetický","komunikační","informační","administrativní","organizační","manažerský","strategický","analytický","systematický","komplexní","specifický","individuální","kolektivní","mezinárodní","národní","regionální","místní","globální","lokální","centrální","decentralizovaný","demokratický"],
    sentences: [
      "Příliš žluťoučký kůň úpěl ďábelské ódy.",
      "Zavřeme se za chvíli a pak jdeme domů.",
      "Každý den se učím něco nového a zajímavého.",
      "Praha je krásné město s bohatou historií.",
      "Čeština je složitý jazyk plný háčků a čárek.",
      "Dnes je krásný den a slunce svítí jasně.",
      "Počítač mi pomáhá pracovat rychleji a lépe.",
      "Všichni lidé mají právo na vzdělání a svobodu.",
      "Naučit se psát všemi deseti prsty chce čas.",
      "Rychlý hnědý liška skočila přes líného psa.",
    ],
    ui: {
      title_sub: "7 HER • VŠECH 10 PRSTŮ • NAUČTE SE PSÁT",
      back: "← ZPĚT",
      start: "ZAČÍT",
      retry: "ZNOVU",
      playAgain: "HRÁT ZNOVU",
      chooseTime: "ZMĚNIT ČAS",
      chooseDrill: "VYBRAT CVIČENÍ",
      repeat: "OPAKOVAT",
      easy: "LEHKÉ", medium: "STŘEDNÍ", hard: "TĚŽKÉ",
      startMission: "SPUSTIT MISI",
      launch: "ODPÁLIT",
      play: "HRÁT",
      typeWord: "NAPIŠTE SLOVO...",
      typeCatch: "NAPIŠTE SLOVO...",
      typeDestroy: "NAPIŠTE SLOVO...",
      typeHere: "Pište zde...",
      typeBegin: "Začněte psát...",
      typeSpace: "Pište a stiskněte MEZERNÍK...",
      clickFirst: "Nejprve klikněte sem, pak pište",
      complete: "HOTOVO!",
      missionFailed: "MISE SELHALA",
      washedOut: "PROPADLI JSTE",
      earthDestroyed: "ZEMĚ ZNIČENA",
      sprintDone: "SPRINT DOKONČEN!",
      timeUp: "ČAS VYPRŠEL!",
      drillDone: "CVIČENÍ HOTOVO!",
      score: "Skóre", level: "Úroveň",
      errors: "Chyby", accuracy: "Přesnost",
      wpm: "ZPM", acc: "PŘES", time: "ČAS", err: "CHYB",
      words: "SLOV",
      finalWpm: "KONEČNÉ ZPM",
      sniperDesc: "Slova padají z nebe. Napište je dřív, než uniknou!",
      rainDesc: "Chyťte padající slova dřív, než dopadnou na zem!",
      meteorDesc: "Braňte Zemi! Napište slova a zničte meteory.",
      sprintDesc: "Projeďte věty za sebou s průvodcem prstů.",
      speedDesc: "Co nejvíce slov. Mezerník potvrdí každé slovo.",
      tips: [
        ["🖐 Domácí řada","Prsty odpočívají na ASDF JKL; — vždy se sem vraťte po každém stisku"],
        ["👆 10 prstů","Každá klávesa má přiřazený prst. Používejte barevného průvodce."],
        ["⚡ Rytmus","Rytmus je důležitější než rychlost. Rovnoměrné úhozy!"],
      ],
      games: [
        { id:"tutorial", icon:"📖", name:"Tutoriál", desc:"Naučte se psát deseti prsty krok za krokem", color:"#a9e34b", gradient:"linear-gradient(135deg,#1a2e0a,#080f03)" },
        { id:"sniper",   icon:"🎯", name:"Odstřelovač", desc:"Lovte plovoucí slova dřív než uniknou", color:"#74c0fc", gradient:"linear-gradient(135deg,#1a3a5a,#0a1a2e)" },
        { id:"rain",     icon:"🌧", name:"Déšť slov", desc:"Chyťte padající slova s combo bonusem", color:"#69db7c", gradient:"linear-gradient(135deg,#0d2e1a,#050f0a)" },
        { id:"meteor",   icon:"☄",  name:"Meteory", desc:"Braňte Zemi před příchozími meteory", color:"#ffa94d", gradient:"linear-gradient(135deg,#2e1a0a,#0f0805)" },
        { id:"sprint",   icon:"🏁", name:"Sprint vět", desc:"Projíždějte věty s průvodcem prstů", color:"#da77f2", gradient:"linear-gradient(135deg,#2a1a3e,#0f0a18)" },
        { id:"speed",    icon:"⚡", name:"Rychlostní výzva", desc:"Max slov za 15, 30, 60 nebo 120 sekund", color:"#ffd43b", gradient:"linear-gradient(135deg,#2e2800,#0f0e00)" },
        { id:"drill",    icon:"🖐", name:"Cvičení prstů", desc:"Trénujte konkrétní řady a pozice prstů", color:"#f783ac", gradient:"linear-gradient(135deg,#2e0a1a,#0f0508)" },
        { id:"classic",  icon:"⌨", name:"Klasický test", desc:"30-slovný test s přesností a průvodcem", color:"#c084fc", gradient:"linear-gradient(135deg,#2a1a3e,#0f0a18)" },
      ],
      drills: [
        { name:"Domácí řada", keys:"ASDF JKL;", desc:"Základ všeho psaní", chars:"asdfghjkl;" },
        { name:"Horní řada",  keys:"QWER UIOP", desc:"Natáhněte se nahoru s jistotou", chars:"qwertyuiop" },
        { name:"Dolní řada",  keys:"ZXCV NM,.", desc:"Natáhněte se dolů přesně", chars:"zxcvbnm,./" },
        { name:"Všechny prsty", keys:"Vše", desc:"Úplné ovládání klávesnice", chars:"abcdefghijklmnopqrstuvwxyz" },
        { name:"Velká písmena", keys:"Shift+klávesy", desc:"Praxe klávesy Shift", chars:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdef" },
      ],
      tutorialSteps: [
        { title:"Vítejte v TypeMasteru!", icon:"👋", desc:"Tento tutoriál vás naučí psát všemi 10 prsty správně. Postupujte krok za krokem a neberte to ve spěchu — svalová paměť vyžaduje praxi!", action:null },
        { title:"Pozice domácí řady", icon:"🏠", desc:"Položte prsty na DOMÁCÍ ŘADU — to je vaše základní poloha. Levá ruka: A S D F. Pravá ruka: J K L ;. Palce leží na MEZERNÍKU.", action:"homerow" },
        { title:"Levý malíček — klávesa A", icon:"🤙", desc:"Váš LEVÝ MALÍČEK ovládá: A, Q, Z. Zkuste několikrát stisknout A. Vždy se vraťte do domácí polohy!", action:"drill", keys:"aaaa qqqq zzzz aaaa", finger:"L-Pinky" },
        { title:"Levý prsteník — klávesa S", icon:"💍", desc:"Váš LEVÝ PRSTENÍK ovládá: S, W, X. Procvičujte S bez pohybu ostatních prstů.", action:"drill", keys:"ssss wwww xxxx ssss", finger:"L-Ring" },
        { title:"Levý prostředník — klávesa D", icon:"🖕", desc:"Váš LEVÝ PROSTŘEDNÍK ovládá: D, E, C. Prostředník má nejdelší dosah nahoru.", action:"drill", keys:"dddd eeee cccc dddd", finger:"L-Middle" },
        { title:"Levý ukazovák — klávesa F", icon:"☝️", desc:"Váš LEVÝ UKAZOVÁK ovládá: F, R, V, T, G, B — pokrývá nejvíce kláves! Hrbolka na F je váš kotevní bod.", action:"drill", keys:"ffff rrrr vvvv tttt gggg bbbb", finger:"L-Index" },
        { title:"Pravý ukazovák — klávesa J", icon:"☝️", desc:"Váš PRAVÝ UKAZOVÁK ovládá: J, U, H, N, Y, M. Ucítíte hrbolku na J — zrcadlí F na levé straně.", action:"drill", keys:"jjjj uuuu hhhh nnnn yyyy mmmm", finger:"R-Index" },
        { title:"Pravý prostředník — klávesa K", icon:"🖕", desc:"Váš PRAVÝ PROSTŘEDNÍK ovládá: K, I a čárku (,). Pohyb nahoru a dolů z K.", action:"drill", keys:"kkkk iiii kkkk iiii", finger:"R-Middle" },
        { title:"Pravý prsteník — klávesa L", icon:"💍", desc:"Váš PRAVÝ PRSTENÍK ovládá: L, O a tečku (.). Zkuste slova jako 'lov' a 'olej'.", action:"drill", keys:"llll oooo llll oooo", finger:"R-Ring" },
        { title:"Pravý malíček — klávesa ;", icon:"🤙", desc:"Váš PRAVÝ MALÍČEK ovládá: ; P a /. Je to nejslabší prst, takže potřebuje nejvíce praxe!", action:"drill", keys:"pppp pppp pppp pppp", finger:"R-Pinky" },
        { title:"Palce — mezerník", icon:"👍", desc:"Oba palce sdílejí MEZERNÍK. Používejte ten, který se cítí přirozněji — většina lidí používá pravý palec.", action:"drill", keys:"pes les les pes les", finger:"Thumbs" },
        { title:"Vše dohromady", icon:"🎯", desc:"Nyní zkombinujeme vše. Napište tato slova pomocí správných prstů. Nespěchejte!", action:"drill", keys:"pes les rok den voda zem dům stát kraj", finger:null },
        { title:"Jste připraveni!", icon:"🏆", desc:"Výborná práce! Nyní znáte základy psaní deseti prsty. Přejděte do her — začněte Klasickým testem nebo Cvičením prstů!", action:null },
      ],
    },
  },
};

// ══════════════════════════════════════════════════════════════
//  FINGER COLORS & KEYBOARD
// ══════════════════════════════════════════════════════════════
const FINGER_COLORS = {
  "L-Pinky":"#ff6b6b","L-Ring":"#ffa94d","L-Middle":"#ffd43b","L-Index":"#69db7c",
  "R-Index":"#74c0fc","R-Middle":"#da77f2","R-Ring":"#f783ac","R-Pinky":"#a9e34b",
  "Thumbs":"#dee2e6",
};
const KEY_FINGER = {
  q:"L-Pinky",a:"L-Pinky",z:"L-Pinky",
  w:"L-Ring",s:"L-Ring",x:"L-Ring",
  e:"L-Middle",d:"L-Middle",c:"L-Middle",
  r:"L-Index",f:"L-Index",v:"L-Index",t:"L-Index",g:"L-Index",b:"L-Index",
  y:"R-Index",h:"R-Index",n:"R-Index",u:"R-Index",j:"R-Index",m:"R-Index",
  i:"R-Middle",k:"R-Middle",",":"R-Middle",
  o:"R-Ring",l:"R-Ring",".":"R-Ring",
  p:"R-Pinky",";":"R-Pinky","?":"R-Pinky",
  " ":"Thumbs",
};
const KB_ROWS = [
  ["q","w","e","r","t","y","u","i","o","p"],
  ["a","s","d","f","g","h","j","k","l",";"],
  ["z","x","c","v","b","n","m",",",".","?"],
];

function Keyboard({ activeKey, nextChar, errorKey, highlightFinger }) {
  const getColor = (k) => {
    const f = KEY_FINGER[k] || "Thumbs";
    if (highlightFinger && f !== highlightFinger) return "#111120";
    if (k === activeKey) return "#fff";
    if (k === nextChar?.toLowerCase()) return FINGER_COLORS[f];
    if (highlightFinger && f === highlightFinger) return `${FINGER_COLORS[f]}44`;
    return "#1a1a2e";
  };
  const getBorder = (k) => {
    const f = KEY_FINGER[k] || "Thumbs";
    if (k === errorKey) return "2px solid #ff4757";
    if (k === nextChar?.toLowerCase()) return `2px solid ${FINGER_COLORS[f]}`;
    if (highlightFinger && f === highlightFinger) return `2px solid ${FINGER_COLORS[f]}66`;
    return "2px solid #2d2d4e";
  };
  return (
    <div style={{ userSelect:"none", marginTop:16 }}>
      {KB_ROWS.map((row, ri) => (
        <div key={ri} style={{ display:"flex", justifyContent:"center", gap:6, marginBottom:6, marginLeft: ri===1?14:ri===2?28:0 }}>
          {row.map(k => (
            <div key={k} style={{
              width:44, height:44, display:"flex", alignItems:"center", justifyContent:"center",
              borderRadius:8, fontSize:14, fontWeight:700, fontFamily:"'JetBrains Mono',monospace",
              background: getColor(k), border: getBorder(k),
              color: k === nextChar?.toLowerCase() ? "#0a0a1a" : "#8888aa",
              boxShadow: k === nextChar?.toLowerCase() ? `0 0 12px ${FINGER_COLORS[KEY_FINGER[k]||"Thumbs"]}88` : "none",
              transition:"all 0.1s",
              transform: k === activeKey ? "scale(0.92)" : "scale(1)",
            }}>{k.toUpperCase()}</div>
          ))}
        </div>
      ))}
      <div style={{ display:"flex", justifyContent:"center", marginTop:6 }}>
        <div style={{
          width:260, height:38, borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center",
          background: nextChar===" " || highlightFinger==="Thumbs" ? FINGER_COLORS["Thumbs"] : "#1a1a2e",
          border: nextChar===" " || highlightFinger==="Thumbs" ? "2px solid #dee2e6" : "2px solid #2d2d4e",
          color: "#8888aa", fontSize:12, fontWeight:700, fontFamily:"'JetBrains Mono',monospace",
          boxShadow: nextChar===" " ? "0 0 12px #dee2e688" : "none",
          transition:"all 0.1s",
        }}>SPACE</div>
      </div>
      <div style={{ display:"flex", justifyContent:"center", gap:12, marginTop:14, flexWrap:"wrap" }}>
        {Object.entries(FINGER_COLORS).map(([f,c]) => (
          <div key={f} style={{ display:"flex", alignItems:"center", gap:5, fontSize:11, color: highlightFinger && f!==highlightFinger ? "#333" : "#6666aa", transition:"all 0.2s" }}>
            <div style={{ width:10, height:10, borderRadius:2, background: highlightFinger && f!==highlightFinger ? "#222" : c, transition:"all 0.2s" }} />
            {f}
          </div>
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  UTILITY
// ══════════════════════════════════════════════════════════════
function wpm(chars, seconds) { return seconds > 0 ? Math.round((chars / 5) / (seconds / 60)) : 0; }
function accuracy(correct, total) { return total > 0 ? Math.round((correct / total) * 100) : 100; }

// ══════════════════════════════════════════════════════════════
//  TUTORIAL
// ══════════════════════════════════════════════════════════════
function Tutorial({ lang, onBack }) {
  const { ui } = LANG_DATA[lang];
  const steps = ui.tutorialSteps;
  const [step, setStep] = useState(0);
  const [drillInput, setDrillInput] = useState("");
  const [drillPos, setDrillPos] = useState(0);
  const [drillErrors, setDrillErrors] = useState(0);
  const [drillDone, setDrillDone] = useState(false);
  const [activeKey, setActiveKey] = useState("");
  const divRef = useRef();
  const inputRef = useRef();

  const current = steps[step];
  const isLast = step === steps.length - 1;
  const isFirst = step === 0;
  const hasDrill = current.action === "drill";
  const hasHomerow = current.action === "homerow";

  const drillSeq = hasDrill ? current.keys.split("") : [];

  const goNext = () => {
    setStep(s => s + 1);
    setDrillInput(""); setDrillPos(0); setDrillErrors(0); setDrillDone(false);
    setTimeout(() => (hasDrill ? divRef.current : inputRef.current)?.focus?.(), 50);
  };
  const goPrev = () => {
    setStep(s => s - 1);
    setDrillInput(""); setDrillPos(0); setDrillErrors(0); setDrillDone(false);
  };

  const handleDrillKey = (e) => {
    if (drillDone) return;
    const ch = e.key === " " ? " " : e.key;
    if (ch.length !== 1) return;
    setActiveKey(ch);
    setTimeout(() => setActiveKey(""), 150);
    if (ch === drillSeq[drillPos]) {
      const np = drillPos + 1;
      setDrillPos(np);
      if (np >= drillSeq.length) setDrillDone(true);
    } else {
      setDrillErrors(er => er + 1);
    }
  };

  const progressPct = ((step) / (steps.length - 1)) * 100;

  return (
    <div style={{ minHeight:"100vh", background:"#07070f", color:"#fff", fontFamily:"'JetBrains Mono',monospace", padding:24 }}
         onKeyDown={hasDrill ? handleDrillKey : undefined} tabIndex={0} ref={divRef} style={{ outline:"none", minHeight:"100vh", background:"#07070f", color:"#fff", fontFamily:"'JetBrains Mono',monospace", padding:24 }}>
      <div style={{ maxWidth:800, margin:"0 auto" }}>
        {/* Header */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <button onClick={onBack} style={{ background:"transparent", border:"1px solid #333", color:"#888", padding:"6px 14px", borderRadius:6, cursor:"pointer", fontFamily:"inherit", fontSize:12 }}>{ui.back}</button>
          <div style={{ fontSize:12, color:"#555", letterSpacing:2 }}>STEP {step+1} / {steps.length}</div>
        </div>
        {/* Progress bar */}
        <div style={{ height:4, background:"#1a1a3e", borderRadius:2, marginBottom:28, overflow:"hidden" }}>
          <div style={{ height:"100%", width:`${progressPct}%`, background:"linear-gradient(90deg,#74c0fc,#a9e34b)", borderRadius:2, transition:"width 0.4s" }} />
        </div>

        {/* Step card */}
        <div style={{ background:"#0d0d1e", border:"1px solid #1a1a3e", borderRadius:16, padding:"32px 28px", marginBottom:20 }}>
          <div style={{ fontSize:44, marginBottom:12, textAlign:"center" }}>{current.icon}</div>
          <div style={{ fontSize:20, fontWeight:700, textAlign:"center", marginBottom:12, color:"#fff" }}>{current.title}</div>
          <div style={{ color:"#888", fontSize:14, lineHeight:1.8, textAlign:"center", maxWidth:500, margin:"0 auto 24px" }}>{current.desc}</div>

          {hasHomerow && (
            <div style={{ display:"flex", justifyContent:"center", gap:8, flexWrap:"wrap", marginBottom:8 }}>
              {["A","S","D","F","·","J","K","L",";"].map((k,i) => (
                <div key={i} style={{ width:52, height:52, display:"flex", alignItems:"center", justifyContent:"center", borderRadius:8, fontWeight:700, fontSize:20,
                  background: k==="·" ? "transparent" : k==="F"||k==="J" ? "#1a3a5a" : "#1a1a3e",
                  border: k==="·" ? "none" : k==="F"||k==="J" ? "2px solid #74c0fc" : "2px solid #2d2d4e",
                  color: k==="·" ? "transparent" : "#fff",
                  boxShadow: (k==="F"||k==="J") ? "0 0 16px #74c0fc55" : "none",
                }}>{k}</div>
              ))}
              <div style={{ width:"100%", textAlign:"center", color:"#444", fontSize:11, marginTop:8 }}>F and J have bumps you can feel without looking</div>
            </div>
          )}

          {hasDrill && (
            <div>
              {/* Drill sequence */}
              <div style={{ background:"#090915", border:"1px solid #1a1a3e", borderRadius:12, padding:16, marginBottom:12 }}>
                <div style={{ display:"flex", flexWrap:"wrap", gap:4, justifyContent:"center" }}>
                  {drillSeq.map((ch, i) => (
                    <span key={i} style={{
                      display:"inline-flex", alignItems:"center", justifyContent:"center",
                      width: ch===" " ? 24 : 36, height:36, borderRadius:6, fontSize: ch===" " ? 10 : 16, fontWeight:700,
                      background: i < drillPos ? "#0d2e0d" : i === drillPos ? "#1a1a4e" : "#0e0e1e",
                      border: i < drillPos ? "2px solid #2f9e44" : i === drillPos ? "2px solid #74c0fc" : "2px solid #1a1a3e",
                      color: i < drillPos ? "#69db7c" : i === drillPos ? "#fff" : "#333",
                      boxShadow: i === drillPos ? "0 0 12px #74c0fc55" : "none",
                    }}>{ch === " " ? "·" : ch}</span>
                  ))}
                </div>
                <div style={{ marginTop:12, height:3, background:"#1a1a3e", borderRadius:2 }}>
                  <div style={{ height:"100%", width:`${(drillPos/drillSeq.length)*100}%`, background:"linear-gradient(90deg,#74c0fc,#69db7c)", borderRadius:2, transition:"width 0.1s" }} />
                </div>
              </div>
              {drillDone && (
                <div style={{ textAlign:"center", padding:"8px 0", color:"#69db7c", fontSize:14 }}>
                  ✓ {lang==="cs" ? "Výborně!" : "Well done!"} {lang==="cs" ? "Chyby" : "Errors"}: <span style={{color:"#ff6b6b"}}>{drillErrors}</span>
                </div>
              )}
              {!drillDone && <div style={{ textAlign:"center", color:"#333", fontSize:11, marginTop:8 }}>{ui.clickFirst}</div>}
              <Keyboard nextChar={drillSeq[drillPos]} activeKey={activeKey} highlightFinger={current.finger || null} />
            </div>
          )}
        </div>

        {/* Nav buttons */}
        <div style={{ display:"flex", gap:12, justifyContent:"center" }}>
          {!isFirst && (
            <button onClick={goPrev} style={{ background:"transparent", border:"1px solid #333", color:"#888", padding:"10px 24px", borderRadius:8, cursor:"pointer", fontFamily:"inherit", fontSize:13 }}>← {lang==="cs"?"Zpět":"Back"}</button>
          )}
          {isLast ? (
            <button onClick={onBack} style={{ background:"linear-gradient(135deg,#a9e34b,#2f9e44)", border:"none", color:"#050510", padding:"12px 28px", borderRadius:8, cursor:"pointer", fontFamily:"inherit", fontSize:14, fontWeight:700, letterSpacing:2 }}>
              {lang==="cs" ? "DO HER! →" : "TO THE GAMES! →"}
            </button>
          ) : (
            <button onClick={goNext} disabled={hasDrill && !drillDone && drillSeq.length > 0}
              style={{ background: hasDrill && !drillDone && drillSeq.length > 0 ? "#1a1a3e" : "linear-gradient(135deg,#74c0fc,#4dabf7)", border:"none", color: hasDrill && !drillDone && drillSeq.length > 0 ? "#555" : "#050510", padding:"12px 28px", borderRadius:8, cursor: hasDrill && !drillDone && drillSeq.length > 0 ? "not-allowed" : "pointer", fontFamily:"inherit", fontSize:14, fontWeight:700, letterSpacing:2 }}>
              {hasDrill && !drillDone && drillSeq.length > 0 ? (lang==="cs"?"Dokončete cvičení →":"Complete drill →") : (lang==="cs"?"Další →":"Next →")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  SNIPER GAME  (auto-clear on correct word)
// ══════════════════════════════════════════════════════════════
function SniperGame({ lang, onBack }) {
  const { ui, words_easy, words_medium } = LANG_DATA[lang];
  const WORDS = [...words_easy, ...words_medium];
  const [targets, setTargets] = useState([]);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(5);
  const [input, setInput] = useState("");
  const [gameState, setGameState] = useState("idle");
  const [level, setLevel] = useState(1);
  const [combo, setCombo] = useState(0);
  const [particles, setParticles] = useState([]);
  const [flash, setFlash] = useState(false);
  const inputRef = useRef();

  const spawnTarget = useCallback(() => {
    const word = WORDS[Math.floor(Math.random() * WORDS.length)];
    const speed = 0.3 + level * 0.12;
    setTargets(t => [...t, { id:Date.now()+Math.random(), word, x:5+Math.random()*80, y:10+Math.random()*55, progress:0, speed, color:`hsl(${Math.random()*360},80%,65%)` }]);
  }, [level, WORDS]);

  useEffect(() => {
    if (gameState !== "playing") return;
    const t = setInterval(() => {
      setTargets(prev => {
        const next = prev.map(t => ({...t, progress:t.progress+t.speed}));
        const esc = next.filter(t => t.progress >= 100);
        if (esc.length) {
          setFlash(true); setTimeout(() => setFlash(false), 300);
          setLives(l => { const nl=l-esc.length; if(nl<=0){setGameState("dead");} return Math.max(0,nl); });
        }
        return next.filter(t => t.progress < 100);
      });
    }, 100);
    const spawn = setInterval(spawnTarget, Math.max(800, 2200 - level*180));
    return () => { clearInterval(t); clearInterval(spawn); };
  }, [gameState, level, spawnTarget]);

  useEffect(() => { if(score>0 && score%8===0) setLevel(l=>Math.min(l+1,10)); }, [score]);

  const startGame = () => {
    setTargets([]); setScore(0); setLives(5); setInput(""); setLevel(1); setCombo(0); setGameState("playing");
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleInput = (e) => {
    const val = e.target.value;
    const hit = targets.find(t => t.word === val.trim());
    if (hit) {
      setTargets(t => t.filter(x => x.id !== hit.id));
      setScore(s => s+(combo+1)); setCombo(c=>c+1);
      setInput(""); // auto-clear
      setParticles(p => [...p, {id:Date.now(), x:hit.x, y:hit.y, combo}]);
      setTimeout(() => setParticles(p => p.slice(1)), 800);
    } else {
      setInput(val);
      setCombo(0);
    }
  };

  return (
    <div style={{ minHeight:"100vh", background: flash?"#1a0000":"#050510", color:"#fff", fontFamily:"'JetBrains Mono',monospace", position:"relative", overflow:"hidden", transition:"background 0.1s" }}>
      <style>{`@keyframes twinkle{0%,100%{opacity:0.3}50%{opacity:1}} @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}} @keyframes burst{0%{transform:scale(0);opacity:1}100%{transform:scale(2.5);opacity:0}}`}</style>
      {[...Array(50)].map((_,i) => <div key={i} style={{ position:"absolute", width:i%5===0?2:1, height:i%5===0?2:1, borderRadius:"50%", background:`rgba(255,255,255,${0.2+Math.random()*0.5})`, top:`${Math.random()*100}%`, left:`${Math.random()*100}%`, animation:`twinkle ${2+Math.random()*3}s ease-in-out infinite`, animationDelay:`${Math.random()*3}s` }} />)}
      <div style={{ position:"relative", zIndex:2, padding:20 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
          <button onClick={onBack} style={{ background:"transparent", border:"1px solid #333", color:"#888", padding:"6px 14px", borderRadius:6, cursor:"pointer", fontFamily:"inherit", fontSize:12 }}>{ui.back}</button>
          <div style={{ display:"flex", gap:20, alignItems:"center" }}>
            <span style={{color:"#ffd43b",fontSize:13}}>{ui.level} {level}</span>
            <span style={{color:"#74c0fc",fontSize:13}}>✦ {score}</span>
            <span style={{color:"#ff6b6b",fontSize:13}}>{"❤".repeat(lives)}{"🖤".repeat(Math.max(0,5-lives))}</span>
            {combo>1 && <span style={{color:"#69db7c",fontSize:13,fontWeight:700}}>×{combo} COMBO!</span>}
          </div>
        </div>
        <div style={{ position:"relative", height:"60vh", border:"1px solid #1a1a3e", borderRadius:12, background:"rgba(5,5,20,0.8)", overflow:"hidden" }}>
          {gameState==="idle" && <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:20}}>
            <div style={{fontSize:48}}>🎯</div>
            <div style={{fontSize:26,fontWeight:700,letterSpacing:4,color:"#74c0fc"}}>{lang==="cs"?"ODSTŘELOVAČ":"SNIPER TYPE"}</div>
            <div style={{color:"#555",fontSize:13,textAlign:"center"}}>{ui.sniperDesc}</div>
            <button onClick={startGame} style={{background:"linear-gradient(135deg,#74c0fc,#4dabf7)",border:"none",color:"#050510",padding:"12px 32px",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontSize:14,fontWeight:700,letterSpacing:2}}>{ui.startMission}</button>
          </div>}
          {gameState==="dead" && <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16,background:"rgba(0,0,0,0.7)"}}>
            <div style={{fontSize:38}}>💀</div>
            <div style={{fontSize:22,fontWeight:700,color:"#ff6b6b",letterSpacing:3}}>{ui.missionFailed}</div>
            <div style={{color:"#888"}}>{ui.score}: <span style={{color:"#ffd43b"}}>{score}</span></div>
            <button onClick={startGame} style={{background:"linear-gradient(135deg,#ff6b6b,#c92a2a)",border:"none",color:"#fff",padding:"10px 28px",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontSize:13,fontWeight:700}}>{ui.retry}</button>
          </div>}
          {targets.map(t => (
            <div key={t.id} style={{ position:"absolute",left:`${t.x}%`,top:`${t.progress*0.88}%`,transform:"translate(-50%,-50%)",background:"rgba(10,10,30,0.9)",border:`2px solid ${t.color}`,borderRadius:8,padding:"5px 12px",fontSize:14,fontWeight:700,color:t.color,boxShadow:`0 0 14px ${t.color}66`,animation:"float 3s ease-in-out infinite",whiteSpace:"nowrap",transition:"top 0.1s linear" }}>
              {t.word}
            </div>
          ))}
          {particles.map(p => (
            <div key={p.id} style={{position:"absolute",left:`${p.x}%`,top:`${p.y}%`,transform:"translate(-50%,-50%)",color:"#ffd43b",fontWeight:900,fontSize:18,animation:"burst 0.8s forwards",pointerEvents:"none"}}>+{p.combo+1}</div>
          ))}
        </div>
        {gameState==="playing" && (
          <div style={{marginTop:14,display:"flex",justifyContent:"center"}}>
            <input ref={inputRef} value={input} onChange={handleInput} placeholder={ui.typeWord}
              style={{background:"rgba(20,20,50,0.9)",border:"2px solid #333",borderRadius:10,padding:"14px 24px",color:"#fff",fontFamily:"inherit",fontSize:18,fontWeight:700,letterSpacing:2,width:360,outline:"none",textAlign:"center",boxShadow:"0 0 20px #74c0fc22"}}
              autoComplete="off" autoCorrect="off" spellCheck={false} />
          </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  WORD RAIN  (auto-clear)
// ══════════════════════════════════════════════════════════════
function WordRain({ lang, onBack }) {
  const { ui, words_easy, words_medium } = LANG_DATA[lang];
  const [cols, setCols] = useState([]);
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState("idle");
  const [combo, setCombo] = useState(0);
  const inputRef = useRef();
  const COL_COUNT = 8;
  const colors = ["#ff6b6b","#ffa94d","#ffd43b","#69db7c","#74c0fc","#da77f2","#f783ac","#a9e34b"];

  const startGame = () => {
    setCols(Array.from({length:COL_COUNT},(_,i) => ({col:i,words:[],timer:i*400})));
    setScore(0); setLives(3); setCombo(0); setInput(""); setGameState("playing");
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  useEffect(() => {
    if (gameState !== "playing") return;
    const iv = setInterval(() => {
      setCols(prev => prev.map(col => {
        let words = col.words.map(w => ({...w,y:w.y+0.7+score*0.004}));
        const esc = words.filter(w => w.y >= 95);
        if (esc.length) {
          setLives(l => { const nl=l-esc.length; if(nl<=0)setGameState("dead"); return Math.max(0,nl); });
          words = words.filter(w => w.y < 95);
        }
        if (words.length===0||(words.every(w=>w.y>25)&&Math.random()<0.08)) {
          const pool = score>20 ? words_medium : words_easy;
          words = [...words,{id:Date.now()+col.col,word:pool[Math.floor(Math.random()*pool.length)],y:0}];
        }
        return {...col,words};
      }));
    }, 80);
    return () => clearInterval(iv);
  }, [gameState, score]);

  const handleInput = (e) => {
    const val = e.target.value;
    let hit = null;
    setCols(prev => prev.map(col => {
      const w = col.words.find(w => w.word===val.trim());
      if (w) { hit=w; return {...col,words:col.words.filter(x=>x.id!==w.id)}; }
      return col;
    }));
    if (hit) { setScore(s=>s+(combo+1)); setCombo(c=>c+1); setInput(""); }
    else { setInput(val); if(val.length>0) setCombo(0); }
  };

  return (
    <div style={{minHeight:"100vh",background:"linear-gradient(180deg,#020208 0%,#050520 100%)",color:"#fff",fontFamily:"'JetBrains Mono',monospace",position:"relative",overflow:"hidden"}}>
      <style>{`@keyframes pulse{0%,100%{opacity:0.7}50%{opacity:1}}`}</style>
      <div style={{position:"relative",zIndex:2,padding:20}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
          <button onClick={onBack} style={{background:"transparent",border:"1px solid #333",color:"#888",padding:"6px 14px",borderRadius:6,cursor:"pointer",fontFamily:"inherit",fontSize:12}}>{ui.back}</button>
          <div style={{display:"flex",gap:20}}>
            <span style={{color:"#74c0fc"}}>✦ {score}</span>
            <span style={{color:"#ff6b6b"}}>{"❤".repeat(lives)}</span>
            {combo>1&&<span style={{color:"#ffd43b"}}>COMBO ×{combo}!</span>}
          </div>
        </div>
        <div style={{position:"relative",height:"62vh",border:"1px solid #1a1a3e",borderRadius:12,background:"rgba(2,2,12,0.95)",overflow:"hidden"}}>
          <div style={{position:"absolute",inset:0,backgroundImage:"repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,50,0.15) 2px,rgba(0,0,50,0.15) 4px)",pointerEvents:"none",zIndex:5}}/>
          {gameState==="idle" && <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:20,zIndex:10}}>
            <div style={{fontSize:44}}>🌧</div>
            <div style={{fontSize:24,fontWeight:700,letterSpacing:4,color:"#69db7c"}}>{lang==="cs"?"DÉŠŤ SLOV":"WORD RAIN"}</div>
            <div style={{color:"#555",fontSize:13}}>{ui.rainDesc}</div>
            <button onClick={startGame} style={{background:"linear-gradient(135deg,#69db7c,#2f9e44)",border:"none",color:"#050510",padding:"12px 32px",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontSize:14,fontWeight:700,letterSpacing:2}}>{ui.play}</button>
          </div>}
          {gameState==="dead" && <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16,zIndex:10,background:"rgba(0,0,0,0.7)"}}>
            <div style={{fontSize:24,fontWeight:700,color:"#ff6b6b",letterSpacing:3}}>{ui.washedOut}</div>
            <div style={{color:"#888"}}>{ui.score}: <span style={{color:"#ffd43b"}}>{score}</span></div>
            <button onClick={startGame} style={{background:"linear-gradient(135deg,#69db7c,#2f9e44)",border:"none",color:"#050510",padding:"10px 24px",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontSize:13,fontWeight:700}}>{ui.retry}</button>
          </div>}
          {cols.map((col,ci) => col.words.map(w => (
            <div key={w.id} style={{position:"absolute",left:`${(ci/COL_COUNT)*100+4}%`,top:`${w.y}%`,color:colors[ci],fontSize:13,fontWeight:700,whiteSpace:"nowrap",textShadow:`0 0 10px ${colors[ci]}88`,animation:"pulse 1s ease-in-out infinite",transition:"top 0.08s linear"}}>{w.word}</div>
          )))}
        </div>
        {gameState==="playing" && (
          <div style={{marginTop:14,display:"flex",justifyContent:"center"}}>
            <input ref={inputRef} value={input} onChange={handleInput} placeholder={ui.typeCatch}
              style={{background:"rgba(5,5,20,0.95)",border:"2px solid #1a3a1a",borderRadius:10,padding:"14px 24px",color:"#69db7c",fontFamily:"inherit",fontSize:18,fontWeight:700,letterSpacing:2,width:360,outline:"none",textAlign:"center"}}
              autoComplete="off" spellCheck={false}/>
          </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  CLASSIC WPM  (auto-clear after full word typed with space)
// ══════════════════════════════════════════════════════════════
function ClassicTest({ lang, onBack }) {
  const { ui, words_easy, words_medium, words_hard } = LANG_DATA[lang];
  const [textWords, setTextWords] = useState([]);
  const [wordIdx, setWordIdx] = useState(0);
  const [input, setInput] = useState("");
  const [wordErrors, setWordErrors] = useState([]);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [totalErrors, setTotalErrors] = useState(0);
  const [keystrokes, setKeystrokes] = useState(0);
  const [activeKey, setActiveKey] = useState("");
  const [errorKey, setErrorKey] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const inputRef = useRef();
  const timerRef = useRef();

  const buildWords = useCallback((diff) => {
    const pool = diff==="easy" ? words_easy : diff==="hard" ? words_hard : words_medium;
    return Array.from({length:40}, () => pool[Math.floor(Math.random()*pool.length)]);
  }, [words_easy, words_medium, words_hard]);

  const reset = useCallback(() => {
    setTextWords(buildWords(difficulty));
    setWordIdx(0); setInput(""); setWordErrors([]); setStarted(false); setFinished(false);
    setStartTime(null); setElapsed(0); setTotalErrors(0); setKeystrokes(0);
    clearInterval(timerRef.current);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [difficulty, buildWords]);

  useEffect(() => { reset(); }, [difficulty]);
  useEffect(() => {
    if (started && !finished) { timerRef.current = setInterval(() => setElapsed(Date.now()-startTime), 100); }
    return () => clearInterval(timerRef.current);
  }, [started, finished, startTime]);

  const handleChange = (e) => {
    const val = e.target.value;
    if (!started && val.length>0) { setStarted(true); setStartTime(Date.now()); }
    if (val.length > input.length) {
      const ch = val[val.length-1];
      setActiveKey(ch); setTimeout(() => setActiveKey(""), 100);
    }
    // Space = submit word
    if (val.endsWith(" ")) {
      const typed = val.trim();
      const correct = typed === textWords[wordIdx];
      if (!correct) { setTotalErrors(e=>e+1); setWordErrors(we => [...we, wordIdx]); }
      setKeystrokes(k=>k+typed.length+1);
      const next = wordIdx + 1;
      if (next >= textWords.length) { setFinished(true); clearInterval(timerRef.current); setElapsed(Date.now()-startTime); }
      else { setWordIdx(next); setInput(""); }
      return;
    }
    // Character error check
    if (val.length > 0 && textWords[wordIdx]) {
      const ch = val[val.length-1];
      if (val.length <= textWords[wordIdx].length && ch !== textWords[wordIdx][val.length-1]) {
        setErrorKey(ch); setTimeout(() => setErrorKey(""), 300);
      }
    }
    setInput(val);
  };

  const currentWpm = wpm(wordIdx*5, elapsed/1000);
  const acc = accuracy(keystrokes-totalErrors, keystrokes);
  const nextChar = (textWords[wordIdx]||"")[input.length] || " ";

  return (
    <div style={{minHeight:"100vh",background:"#080814",color:"#fff",fontFamily:"'JetBrains Mono',monospace",padding:24}}>
      <div style={{maxWidth:820,margin:"0 auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <button onClick={onBack} style={{background:"transparent",border:"1px solid #333",color:"#888",padding:"6px 14px",borderRadius:6,cursor:"pointer",fontFamily:"inherit",fontSize:12}}>{ui.back}</button>
          <div style={{display:"flex",gap:8}}>
            {["easy","medium","hard"].map(d=>(
              <button key={d} onClick={()=>setDifficulty(d)} style={{background:difficulty===d?"#1a1a4e":"transparent",border:`1px solid ${difficulty===d?"#74c0fc":"#333"}`,color:difficulty===d?"#74c0fc":"#555",padding:"5px 14px",borderRadius:6,cursor:"pointer",fontFamily:"inherit",fontSize:11,letterSpacing:1,textTransform:"uppercase"}}>{ui[d]}</button>
            ))}
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:20}}>
          {[[ui.wpm,currentWpm,"#74c0fc"],[ui.acc,acc+"%","#69db7c"],[ui.time,(elapsed/1000).toFixed(1)+"s","#ffd43b"],[ui.err,totalErrors,"#ff6b6b"]].map(([l,v,c])=>(
            <div key={l} style={{background:"#0e0e1e",border:`1px solid ${c}22`,borderRadius:10,padding:"12px 16px",textAlign:"center"}}>
              <div style={{color:"#444",fontSize:11,letterSpacing:2,marginBottom:4}}>{l}</div>
              <div style={{color:c,fontSize:24,fontWeight:700}}>{v}</div>
            </div>
          ))}
        </div>
        {!finished ? (
          <>
            {/* Word display */}
            <div style={{background:"#0c0c1c",border:"1px solid #1a1a3e",borderRadius:12,padding:20,marginBottom:12,minHeight:100,display:"flex",flexWrap:"wrap",gap:8,alignContent:"flex-start"}}>
              {textWords.map((w,i) => {
                const isPast = i < wordIdx;
                const isCurrent = i === wordIdx;
                const isError = wordErrors.includes(i);
                return (
                  <span key={i} style={{
                    fontSize:18, fontWeight:700, padding:"3px 6px", borderRadius:5,
                    color: isPast ? (isError?"#ff6b6b55":"#2d4a2d") : isCurrent ? "#fff" : "#333",
                    background: isCurrent ? "#1a1a4e" : "transparent",
                    border: isCurrent ? "1px solid #74c0fc44" : "1px solid transparent",
                    textDecoration: isPast&&isError ? "line-through" : "none",
                  }}>
                    {isCurrent ? (
                      w.split("").map((ch,ci) => (
                        <span key={ci} style={{color: ci<input.length ? (input[ci]===ch?"#69db7c":"#ff6b6b") : ci===input.length ? "#fff" : "#555"}}>{ch}</span>
                      ))
                    ) : w}
                  </span>
                );
              })}
            </div>
            <input ref={inputRef} value={input} onChange={handleChange}
              style={{width:"100%",background:"#0c0c1c",border:"2px solid #1a1a3e",borderRadius:10,padding:"14px 20px",color:"#ffd43b",fontFamily:"inherit",fontSize:16,outline:"none",boxSizing:"border-box",letterSpacing:1}}
              autoComplete="off" spellCheck={false} placeholder={!started?ui.typeBegin:""} />
            <div style={{color:"#333",fontSize:11,marginTop:6,textAlign:"center"}}>{lang==="cs"?"Mezerník potvrdí slovo":"Space bar submits each word"}</div>
            <Keyboard nextChar={nextChar} activeKey={activeKey} errorKey={errorKey} />
          </>
        ) : (
          <div style={{background:"#0c0c1c",border:"1px solid #69db7c33",borderRadius:16,padding:40,textAlign:"center"}}>
            <div style={{fontSize:52,marginBottom:8}}>🏆</div>
            <div style={{fontSize:22,fontWeight:700,color:"#69db7c",letterSpacing:3,marginBottom:20}}>{ui.complete}</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:24}}>
              <div style={{background:"#0a0a1e",borderRadius:10,padding:20}}><div style={{color:"#444",fontSize:11,letterSpacing:2}}>{ui.finalWpm}</div><div style={{color:"#74c0fc",fontSize:36,fontWeight:700,marginTop:4}}>{currentWpm}</div></div>
              <div style={{background:"#0a0a1e",borderRadius:10,padding:20}}><div style={{color:"#444",fontSize:11,letterSpacing:2}}>{ui.acc}</div><div style={{color:"#69db7c",fontSize:36,fontWeight:700,marginTop:4}}>{acc}%</div></div>
            </div>
            <button onClick={reset} style={{background:"linear-gradient(135deg,#74c0fc,#4dabf7)",border:"none",color:"#050510",padding:"12px 32px",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontSize:14,fontWeight:700,letterSpacing:2}}>{ui.retry}</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  METEOR TYPE  (auto-clear)
// ══════════════════════════════════════════════════════════════
function MeteorType({ lang, onBack }) {
  const { ui, words_easy, words_medium } = LANG_DATA[lang];
  const [meteors, setMeteors] = useState([]);
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState("idle");
  const [combo, setCombo] = useState(0);
  const inputRef = useRef();

  const startGame = () => {
    setMeteors([]); setScore(0); setLives(3); setCombo(0); setInput(""); setGameState("playing");
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  useEffect(() => {
    if (gameState !== "playing") return;
    const spawnTimer = setInterval(() => {
      const pool = score>30 ? [...words_easy,...words_medium] : words_easy;
      const word = pool[Math.floor(Math.random()*pool.length)];
      const angle = Math.random()*Math.PI*2;
      setMeteors(m => [...m,{id:Date.now()+Math.random(),word,x:50+Math.cos(angle)*58,y:50+Math.sin(angle)*55,vx:-Math.cos(angle)*(0.15+Math.random()*0.1),vy:-Math.sin(angle)*(0.15+Math.random()*0.1),color:`hsl(${20+Math.random()*40},90%,65%)`,size:Math.random()*8+14}]);
    }, Math.max(1200,2500-score*18));
    const moveTimer = setInterval(() => {
      setMeteors(prev => {
        const next = prev.map(m=>({...m,x:m.x+m.vx,y:m.y+m.vy}));
        const hit = next.filter(m=>m.x>42&&m.x<58&&m.y>42&&m.y<58);
        if (hit.length) { setLives(l=>{const nl=l-hit.length;if(nl<=0)setGameState("dead");return Math.max(0,nl);}); }
        return next.filter(m=>!(m.x>42&&m.x<58&&m.y>42&&m.y<58)&&m.x>-20&&m.x<120&&m.y>-20&&m.y<120);
      });
    }, 50);
    return () => { clearInterval(spawnTimer); clearInterval(moveTimer); };
  }, [gameState, score]);

  const handleInput = (e) => {
    const val = e.target.value;
    let hit = null;
    setMeteors(prev => {
      const m = prev.find(m=>m.word===val.trim());
      if (m) { hit=m; return prev.filter(x=>x.id!==m.id); }
      return prev;
    });
    if (hit) { setScore(s=>s+combo+1); setCombo(c=>c+1); setInput(""); }
    else { setInput(val); if(val.length>0) setCombo(0); }
  };

  return (
    <div style={{minHeight:"100vh",background:"#030308",color:"#fff",fontFamily:"'JetBrains Mono',monospace",position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",inset:0}}>{[...Array(80)].map((_,i)=><div key={i} style={{position:"absolute",width:i%8===0?2:1,height:i%8===0?2:1,borderRadius:"50%",background:`rgba(255,255,255,${0.1+Math.random()*0.5})`,top:`${Math.random()*100}%`,left:`${Math.random()*100}%`}}/>)}</div>
      <div style={{position:"relative",zIndex:2,padding:20}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
          <button onClick={onBack} style={{background:"transparent",border:"1px solid #333",color:"#888",padding:"6px 14px",borderRadius:6,cursor:"pointer",fontFamily:"inherit",fontSize:12}}>{ui.back}</button>
          <div style={{display:"flex",gap:20}}>
            <span style={{color:"#ffa94d"}}>✦ {score}</span>
            <span style={{color:"#ff6b6b"}}>{"❤".repeat(lives)}</span>
            {combo>1&&<span style={{color:"#ffd43b"}}>×{combo}</span>}
          </div>
        </div>
        <div style={{position:"relative",height:"62vh",border:"1px solid #1a1a3e",borderRadius:12,overflow:"hidden"}}>
          <div style={{position:"absolute",left:"50%",top:"50%",transform:"translate(-50%,-50%)",width:56,height:56,borderRadius:"50%",background:"radial-gradient(circle at 35% 35%,#4dabf7,#1864ab)",boxShadow:"0 0 30px #4dabf755",zIndex:10}}/>
          {[90,130].map(r=><div key={r} style={{position:"absolute",left:"50%",top:"50%",transform:"translate(-50%,-50%)",width:r*2,height:r*2,borderRadius:"50%",border:"1px solid #1a1a3e"}}/>)}
          {gameState==="idle"&&<div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16,zIndex:20}}>
            <div style={{fontSize:24,fontWeight:700,letterSpacing:4,color:"#ffa94d"}}>{lang==="cs"?"METEORY":"METEOR TYPE"}</div>
            <div style={{color:"#555",fontSize:13,textAlign:"center"}}>{ui.meteorDesc}</div>
            <button onClick={startGame} style={{background:"linear-gradient(135deg,#ffa94d,#e67700)",border:"none",color:"#050510",padding:"12px 28px",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontSize:14,fontWeight:700,letterSpacing:2}}>{ui.launch}</button>
          </div>}
          {gameState==="dead"&&<div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16,zIndex:20,background:"rgba(0,0,0,0.8)"}}>
            <div style={{fontSize:32}}>💥</div>
            <div style={{fontSize:20,fontWeight:700,color:"#ff6b6b",letterSpacing:3}}>{ui.earthDestroyed}</div>
            <div style={{color:"#888"}}>{ui.score}: <span style={{color:"#ffd43b"}}>{score}</span></div>
            <button onClick={startGame} style={{background:"linear-gradient(135deg,#ffa94d,#e67700)",border:"none",color:"#050510",padding:"10px 24px",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontSize:13,fontWeight:700}}>{ui.retry}</button>
          </div>}
          {meteors.map(m=>(
            <div key={m.id} style={{position:"absolute",left:`${m.x}%`,top:`${m.y}%`,transform:"translate(-50%,-50%)",color:m.color,fontSize:m.size,fontWeight:700,textShadow:`0 0 12px ${m.color}`,whiteSpace:"nowrap",zIndex:5,transition:"left 0.05s linear,top 0.05s linear"}}>☄ {m.word}</div>
          ))}
        </div>
        {gameState==="playing"&&(
          <div style={{marginTop:14,display:"flex",justifyContent:"center"}}>
            <input ref={inputRef} value={input} onChange={handleInput} placeholder={ui.typeDestroy}
              style={{background:"rgba(5,5,15,0.9)",border:"2px solid #1a2a3a",borderRadius:10,padding:"13px 22px",color:"#ffa94d",fontFamily:"inherit",fontSize:17,fontWeight:700,letterSpacing:2,width:340,outline:"none",textAlign:"center"}}
              autoComplete="off" spellCheck={false}/>
          </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  SENTENCE SPRINT
// ══════════════════════════════════════════════════════════════
function SentenceSprint({ lang, onBack }) {
  const { ui, sentences } = LANG_DATA[lang];
  const [list] = useState(() => [...sentences].sort(()=>Math.random()-0.5).slice(0,5));
  const [current, setCurrent] = useState(0);
  const [input, setInput] = useState("");
  const [started, setStarted] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [totalErrors, setTotalErrors] = useState(0);
  const [done, setDone] = useState(false);
  const [activeKey, setActiveKey] = useState("");
  const inputRef = useRef();
  const timerRef = useRef();

  useEffect(() => {
    if (started && !done) { timerRef.current = setInterval(()=>setElapsed(Date.now()-startTime),100); }
    return () => clearInterval(timerRef.current);
  }, [started,done,startTime]);

  const handleChange = (e) => {
    const val = e.target.value;
    if (!started) { setStarted(true); setStartTime(Date.now()); }
    if (val.length>input.length) {
      const ch=val[val.length-1]; setActiveKey(ch); setTimeout(()=>setActiveKey(""),100);
      if (ch!==list[current][val.length-1]) setTotalErrors(er=>er+1);
    }
    setInput(val);
    if (val===list[current]) {
      const next=current+1;
      if (next>=list.length) { setDone(true); clearInterval(timerRef.current); setElapsed(Date.now()-startTime); }
      else { setCurrent(next); setInput(""); setTimeout(()=>inputRef.current?.focus(),50); }
    }
  };

  const totalChars = list.slice(0,current).reduce((a,s)=>a+s.length,0)+input.length;
  const currentWpm = wpm(totalChars,elapsed/1000);

  const renderTarget = (s) => s.split("").map((ch,i) => {
    let color="#333";
    if (i<input.length) color=input[i]===ch?"#69db7c":"#ff6b6b";
    else if (i===input.length) color="#fff";
    return <span key={i} style={{color,background:i===input.length?"#1a1a4e":"transparent",borderRadius:2}}>{ch}</span>;
  });

  return (
    <div style={{minHeight:"100vh",background:"#060611",color:"#fff",fontFamily:"'JetBrains Mono',monospace",padding:24}}>
      <div style={{maxWidth:800,margin:"0 auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:20}}>
          <button onClick={onBack} style={{background:"transparent",border:"1px solid #333",color:"#888",padding:"6px 14px",borderRadius:6,cursor:"pointer",fontFamily:"inherit",fontSize:12}}>{ui.back}</button>
          <div style={{display:"flex",gap:20}}>
            <span style={{color:"#74c0fc",fontSize:13}}>{ui.wpm}: {currentWpm}</span>
            <span style={{color:"#555",fontSize:13}}>{current+1}/{list.length}</span>
          </div>
        </div>
        <div style={{display:"flex",gap:6,marginBottom:20}}>
          {list.map((_,i)=><div key={i} style={{flex:1,height:4,borderRadius:2,background:i<current?"#69db7c":i===current?"#74c0fc22":"#1a1a3e",border:i===current?"1px solid #74c0fc":"none",transition:"all 0.3s"}}/>)}
        </div>
        {!done ? (
          <>
            <div style={{background:"#0c0c1c",border:"1px solid #1a1a3e",borderRadius:12,padding:24,fontSize:18,lineHeight:2,marginBottom:12,minHeight:80}}>
              {renderTarget(list[current])}
            </div>
            <input ref={inputRef} value={input} onChange={handleChange}
              style={{width:"100%",background:"#0c0c1c",border:"2px solid #1a1a3e",borderRadius:10,padding:"14px 20px",color:"transparent",caretColor:"#74c0fc",fontFamily:"inherit",fontSize:17,outline:"none",boxSizing:"border-box"}}
              autoComplete="off" spellCheck={false} autoFocus placeholder={ui.typeHere}/>
            <Keyboard nextChar={list[current][input.length]} activeKey={activeKey}/>
          </>
        ) : (
          <div style={{textAlign:"center",padding:"40px 0"}}>
            <div style={{fontSize:48}}>🏁</div>
            <div style={{fontSize:22,fontWeight:700,color:"#69db7c",letterSpacing:3,margin:"16px 0"}}>{ui.sprintDone}</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16,marginBottom:24}}>
              {[[ui.wpm,currentWpm,"#74c0fc"],[ui.err,totalErrors,"#ff6b6b"],[ui.time,(elapsed/1000).toFixed(1)+"s","#ffd43b"]].map(([l,v,c])=>(
                <div key={l} style={{background:"#0e0e1e",borderRadius:10,padding:20}}>
                  <div style={{color:"#444",fontSize:11,letterSpacing:2}}>{l}</div>
                  <div style={{color:c,fontSize:32,fontWeight:700,marginTop:4}}>{v}</div>
                </div>
              ))}
            </div>
            <button onClick={onBack} style={{background:"linear-gradient(135deg,#74c0fc,#4dabf7)",border:"none",color:"#050510",padding:"12px 28px",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontSize:14,fontWeight:700}}>{ui.back}</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  SPEED CHALLENGE  (space submits, auto-clear)
// ══════════════════════════════════════════════════════════════
function SpeedChallenge({ lang, onBack }) {
  const { ui, words_easy, words_medium } = LANG_DATA[lang];
  const [timeLeft, setTimeLeft] = useState(60);
  const [input, setInput] = useState("");
  const [words, setWords] = useState([]);
  const [wordIdx, setWordIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [errors, setErrors] = useState(0);
  const [gameState, setGameState] = useState("idle");
  const [duration, setDuration] = useState(60);
  const inputRef = useRef();
  const timerRef = useRef();

  const genWords = () => {
    const pool = [...words_easy,...words_medium];
    return Array.from({length:300},()=>pool[Math.floor(Math.random()*pool.length)]);
  };

  const start = (dur) => {
    setDuration(dur); setTimeLeft(dur); setWords(genWords()); setWordIdx(0);
    setCorrect(0); setErrors(0); setInput(""); setGameState("playing");
    setTimeout(()=>inputRef.current?.focus(),50);
    timerRef.current = setInterval(()=>{
      setTimeLeft(t=>{ if(t<=1){clearInterval(timerRef.current);setGameState("done");return 0;} return t-1; });
    },1000);
  };

  useEffect(()=>()=>clearInterval(timerRef.current),[]);

  const handleChange = (e) => {
    const val = e.target.value;
    if (val.endsWith(" ")) {
      const typed = val.trim();
      if (typed===words[wordIdx]) setCorrect(c=>c+1); else setErrors(er=>er+1);
      setWordIdx(i=>i+1);
      setInput("");
    } else setInput(val);
  };

  const pct = (timeLeft/duration)*100;

  return (
    <div style={{minHeight:"100vh",background:"#08080f",color:"#fff",fontFamily:"'JetBrains Mono',monospace",padding:24}}>
      <div style={{maxWidth:800,margin:"0 auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:20}}>
          <button onClick={onBack} style={{background:"transparent",border:"1px solid #333",color:"#888",padding:"6px 14px",borderRadius:6,cursor:"pointer",fontFamily:"inherit",fontSize:12}}>{ui.back}</button>
          {gameState==="playing"&&<div style={{display:"flex",gap:20,alignItems:"center"}}>
            <span style={{color:"#69db7c"}}>✓ {correct}</span>
            <span style={{color:"#ff6b6b"}}>✗ {errors}</span>
            <span style={{color:timeLeft<=10?"#ff6b6b":timeLeft<=20?"#ffd43b":"#74c0fc",fontSize:22,fontWeight:700}}>{timeLeft}s</span>
          </div>}
        </div>
        {gameState==="idle"&&(
          <div style={{textAlign:"center",paddingTop:60}}>
            <div style={{fontSize:40,marginBottom:12}}>⚡</div>
            <div style={{fontSize:24,fontWeight:700,letterSpacing:4,marginBottom:8,color:"#ffd43b"}}>{lang==="cs"?"RYCHLOSTNÍ VÝZVA":"SPEED CHALLENGE"}</div>
            <div style={{color:"#555",marginBottom:32}}>{ui.speedDesc}</div>
            <div style={{display:"flex",gap:12,justifyContent:"center"}}>
              {[15,30,60,120].map(d=>(
                <button key={d} onClick={()=>start(d)} style={{background:"linear-gradient(135deg,#ffd43b,#e67700)",border:"none",color:"#050510",padding:"12px 24px",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontSize:16,fontWeight:700}}>{d}s</button>
              ))}
            </div>
          </div>
        )}
        {gameState==="playing"&&(
          <>
            <div style={{height:6,background:"#1a1a3e",borderRadius:3,marginBottom:20,overflow:"hidden"}}>
              <div style={{height:"100%",width:`${pct}%`,background:pct>50?"#69db7c":pct>20?"#ffd43b":"#ff6b6b",borderRadius:3,transition:"width 1s linear"}}/>
            </div>
            <div style={{background:"#0c0c1c",border:"1px solid #1a1a3e",borderRadius:12,padding:20,marginBottom:14,height:130,overflow:"hidden"}}>
              <div style={{display:"flex",flexWrap:"wrap",gap:10}}>
                {words.slice(Math.max(0,wordIdx-6),wordIdx+22).map((w,i)=>{
                  const abs=Math.max(0,wordIdx-6)+i;
                  return <span key={abs} style={{fontSize:18,fontWeight:700,padding:"4px 8px",borderRadius:6,color:abs<wordIdx?"#2a4a2a":abs===wordIdx?"#fff":"#555",background:abs===wordIdx?"#1a1a4e":"transparent",border:abs===wordIdx?"2px solid #74c0fc":"2px solid transparent"}}>{w}</span>;
                })}
              </div>
            </div>
            <input ref={inputRef} value={input} onChange={handleChange}
              style={{width:"100%",background:"#0c0c1c",border:"2px solid #1a1a3e",borderRadius:10,padding:"14px 20px",color:"#ffd43b",fontFamily:"inherit",fontSize:18,fontWeight:700,outline:"none",boxSizing:"border-box",letterSpacing:1}}
              autoComplete="off" spellCheck={false} placeholder={ui.typeSpace}/>
          </>
        )}
        {gameState==="done"&&(
          <div style={{textAlign:"center",paddingTop:40}}>
            <div style={{fontSize:44,marginBottom:8}}>🎯</div>
            <div style={{fontSize:22,fontWeight:700,color:"#ffd43b",letterSpacing:3,marginBottom:24}}>{ui.timeUp}</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16,marginBottom:28}}>
              {[[ui.words,correct,"#69db7c"],[ui.err,errors,"#ff6b6b"],[ui.wpm,Math.round(correct/(duration/60)),"#74c0fc"]].map(([l,v,c])=>(
                <div key={l} style={{background:"#0e0e1e",borderRadius:12,padding:24}}>
                  <div style={{color:"#444",fontSize:11,letterSpacing:2}}>{l}</div>
                  <div style={{color:c,fontSize:36,fontWeight:700,marginTop:6}}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{display:"flex",gap:12,justifyContent:"center"}}>
              <button onClick={()=>start(duration)} style={{background:"linear-gradient(135deg,#ffd43b,#e67700)",border:"none",color:"#050510",padding:"12px 28px",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontSize:14,fontWeight:700}}>{ui.playAgain}</button>
              <button onClick={()=>setGameState("idle")} style={{background:"transparent",border:"1px solid #333",color:"#888",padding:"12px 24px",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontSize:13}}>{ui.chooseTime}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  FINGER DRILL
// ══════════════════════════════════════════════════════════════
function FingerDrill({ lang, onBack }) {
  const { ui } = LANG_DATA[lang];
  const drills = ui.drills;
  const [drill, setDrill] = useState(null);
  const [sequence, setSequence] = useState([]);
  const [pos, setPos] = useState(0);
  const [errors, setErrors] = useState(0);
  const [done, setDone] = useState(false);
  const [activeKey, setActiveKey] = useState("");
  const divRef = useRef();

  const startDrill = (d) => {
    const seq = Array.from({length:60},()=>d.chars[Math.floor(Math.random()*d.chars.length)]);
    setDrill(d); setSequence(seq); setPos(0); setErrors(0); setDone(false);
    setTimeout(()=>divRef.current?.focus(),50);
  };

  const handleKey = (e) => {
    if (done||!drill) return;
    const ch = e.key===" "?" ":e.key;
    setActiveKey(ch); setTimeout(()=>setActiveKey(""),150);
    if (ch===sequence[pos]) { const np=pos+1; setPos(np); if(np>=sequence.length)setDone(true); }
    else setErrors(er=>er+1);
  };

  return (
    <div style={{minHeight:"100vh",background:"#07070f",color:"#fff",fontFamily:"'JetBrains Mono',monospace",padding:24,outline:"none"}} onKeyDown={handleKey} tabIndex={0} ref={divRef}>
      <div style={{maxWidth:800,margin:"0 auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <button onClick={onBack} style={{background:"transparent",border:"1px solid #333",color:"#888",padding:"6px 14px",borderRadius:6,cursor:"pointer",fontFamily:"inherit",fontSize:12}}>{ui.back}</button>
          <div style={{color:"#ffd43b",fontSize:13,letterSpacing:2}}>{lang==="cs"?"CVIČENÍ PRSTŮ":"FINGER DRILLS"}</div>
        </div>
        {!drill ? (
          <div>
            <div style={{color:"#444",fontSize:13,marginBottom:20,textAlign:"center"}}>{lang==="cs"?"Vyberte cvičení pro konkrétní prsty":"Choose a drill to practice specific fingers"}</div>
            <div style={{display:"grid",gap:12}}>
              {drills.map(d=>(
                <button key={d.name} onClick={()=>startDrill(d)} style={{background:"#0e0e1e",border:"1px solid #1a1a3e",borderRadius:12,padding:"20px 24px",cursor:"pointer",textAlign:"left",fontFamily:"inherit",color:"#fff",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div><div style={{fontSize:16,fontWeight:700,marginBottom:4}}>{d.name}</div><div style={{color:"#555",fontSize:12}}>{d.desc}</div></div>
                  <div style={{color:"#333",fontSize:13,background:"#151530",padding:"6px 12px",borderRadius:6}}>{d.keys}</div>
                </button>
              ))}
            </div>
          </div>
        ) : done ? (
          <div style={{textAlign:"center",paddingTop:60}}>
            <div style={{fontSize:44}}>✅</div>
            <div style={{fontSize:22,fontWeight:700,color:"#69db7c",letterSpacing:3,margin:"16px 0"}}>{ui.drillDone}</div>
            <div style={{color:"#666",marginBottom:24}}>{ui.errors}: <span style={{color:"#ff6b6b"}}>{errors}</span> / {ui.accuracy}: <span style={{color:"#69db7c"}}>{accuracy(sequence.length,sequence.length+errors)}%</span></div>
            <div style={{display:"flex",gap:12,justifyContent:"center"}}>
              <button onClick={()=>startDrill(drill)} style={{background:"linear-gradient(135deg,#ffd43b,#e67700)",border:"none",color:"#050510",padding:"10px 24px",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontSize:13,fontWeight:700}}>{ui.repeat}</button>
              <button onClick={()=>setDrill(null)} style={{background:"transparent",border:"1px solid #333",color:"#888",padding:"10px 24px",borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontSize:13}}>{ui.chooseDrill}</button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:16}}>
              <div style={{color:"#ffd43b",fontSize:13}}>{drill.name}</div>
              <div style={{display:"flex",gap:16}}>
                <span style={{color:"#74c0fc",fontSize:13}}>{pos}/{sequence.length}</span>
                <span style={{color:"#ff6b6b",fontSize:13}}>{ui.err}: {errors}</span>
              </div>
            </div>
            <div style={{background:"#0c0c1c",border:"1px solid #1a1a3e",borderRadius:12,padding:16,marginBottom:12}}>
              <div style={{width:"100%",height:5,background:"#1a1a3e",borderRadius:3,marginBottom:14}}>
                <div style={{height:"100%",background:"linear-gradient(90deg,#74c0fc,#69db7c)",borderRadius:3,width:`${(pos/sequence.length)*100}%`,transition:"width 0.1s"}}/>
              </div>
              <div style={{display:"flex",flexWrap:"wrap",gap:4,justifyContent:"center"}}>
                {sequence.map((ch,i)=>(
                  <span key={i} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:36,height:36,borderRadius:6,fontSize:18,fontWeight:700,background:i<pos?"#0d2e0d":i===pos?"#1a1a4e":"#0e0e1e",border:i<pos?"2px solid #2f9e44":i===pos?"2px solid #74c0fc":"2px solid #1a1a3e",color:i<pos?"#69db7c":i===pos?"#fff":"#333",boxShadow:i===pos?"0 0 12px #74c0fc55":"none"}}>{ch===" "?"␣":ch}</span>
                ))}
              </div>
            </div>
            <Keyboard nextChar={sequence[pos]} activeKey={activeKey}/>
            <div style={{textAlign:"center",color:"#333",fontSize:12,marginTop:10}}>{ui.clickFirst}</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  MAIN MENU
// ══════════════════════════════════════════════════════════════
export default function App() {
  const [screen, setScreen] = useState("menu");
  const [lang, setLang] = useState("en");
  const { ui } = LANG_DATA[lang];

  const sharedProps = { lang, onBack: () => setScreen("menu") };

  if (screen==="tutorial") return <Tutorial {...sharedProps}/>;
  if (screen==="sniper")   return <SniperGame {...sharedProps}/>;
  if (screen==="rain")     return <WordRain {...sharedProps}/>;
  if (screen==="meteor")   return <MeteorType {...sharedProps}/>;
  if (screen==="sprint")   return <SentenceSprint {...sharedProps}/>;
  if (screen==="speed")    return <SpeedChallenge {...sharedProps}/>;
  if (screen==="drill")    return <FingerDrill {...sharedProps}/>;
  if (screen==="classic")  return <ClassicTest {...sharedProps}/>;

  return (
    <div style={{minHeight:"100vh",background:"#050510",color:"#fff",fontFamily:"'JetBrains Mono',monospace",position:"relative",overflow:"hidden"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700;800&display=swap');
        *{box-sizing:border-box;}
        ::-webkit-scrollbar{width:6px;} ::-webkit-scrollbar-track{background:#0a0a1a;} ::-webkit-scrollbar-thumb{background:#2a2a4a;border-radius:3px;}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
        @keyframes glow{0%,100%{opacity:0.5}50%{opacity:1}}
        .game-card:hover{transform:translateY(-4px) scale(1.02)!important;border-color:rgba(255,255,255,0.15)!important;}
        .lang-btn:hover{opacity:1!important;}
      `}</style>

      {/* BG grid */}
      <div style={{position:"fixed",inset:0,backgroundImage:"linear-gradient(rgba(74,120,252,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(74,120,252,0.03) 1px,transparent 1px)",backgroundSize:"40px 40px",pointerEvents:"none"}}/>
      <div style={{position:"fixed",top:"20%",left:"15%",width:300,height:300,borderRadius:"50%",background:"radial-gradient(circle,rgba(74,120,252,0.08),transparent 70%)",pointerEvents:"none"}}/>
      <div style={{position:"fixed",bottom:"25%",right:"10%",width:250,height:250,borderRadius:"50%",background:"radial-gradient(circle,rgba(105,219,124,0.06),transparent 70%)",pointerEvents:"none"}}/>

      <div style={{position:"relative",zIndex:2,maxWidth:920,margin:"0 auto",padding:"40px 24px"}}>

        {/* Language switcher */}
        <div style={{display:"flex",justifyContent:"flex-end",marginBottom:16,gap:8}}>
          {["en","cs"].map(l=>(
            <button key={l} className="lang-btn" onClick={()=>setLang(l)} style={{
              background:lang===l?"rgba(116,192,252,0.15)":"transparent",
              border:`1px solid ${lang===l?"#74c0fc":"#2a2a4a"}`,
              color:lang===l?"#74c0fc":"#555",
              padding:"6px 16px",borderRadius:20,cursor:"pointer",fontFamily:"inherit",
              fontSize:12,letterSpacing:2,fontWeight:700,opacity:lang===l?1:0.6,
              transition:"all 0.2s",
            }}>
              {l==="en"?"🇬🇧 EN":"🇨🇿 CS"}
            </button>
          ))}
        </div>

        {/* Header */}
        <div style={{textAlign:"center",marginBottom:48}}>
          <div style={{fontSize:11,letterSpacing:8,color:"#333",marginBottom:12,textTransform:"uppercase"}}>{lang==="cs"?"SADA PRO PSANÍ":"TYPING SUITE"}</div>
          <div style={{fontSize:52,fontWeight:800,letterSpacing:-1,lineHeight:1,marginBottom:12}}>
            <span style={{color:"#fff"}}>TYPE</span><span style={{background:"linear-gradient(90deg,#74c0fc,#69db7c)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>MASTER</span>
          </div>
          <div style={{color:"#444",fontSize:13,letterSpacing:2}}>{ui.title_sub}</div>
          <div style={{display:"flex",justifyContent:"center",gap:8,marginTop:18,flexWrap:"wrap"}}>
            {Object.entries(FINGER_COLORS).map(([f,c])=>(
              <div key={f} style={{display:"flex",alignItems:"center",gap:5,fontSize:10,color:"#444",background:"#0c0c1c",padding:"4px 10px",borderRadius:20,border:`1px solid ${c}33`}}>
                <div style={{width:8,height:8,borderRadius:2,background:c}}/>{f}
              </div>
            ))}
          </div>
        </div>

        {/* Game grid */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:14}}>
          {ui.games.map(g=>(
            <button key={g.id} className="game-card" onClick={()=>setScreen(g.id)} style={{
              background:g.gradient,border:`1px solid ${g.color}22`,borderRadius:16,padding:"26px 22px",
              cursor:"pointer",textAlign:"left",fontFamily:"inherit",color:"#fff",
              transition:"all 0.2s",position:"relative",overflow:"hidden",
            }}>
              <div style={{position:"absolute",top:0,right:0,width:100,height:100,borderRadius:"50%",background:`radial-gradient(circle,${g.color}15,transparent 70%)`,pointerEvents:"none"}}/>
              <div style={{fontSize:30,marginBottom:12,animation:"float 3s ease-in-out infinite",display:"block"}}>{g.icon}</div>
              <div style={{fontSize:15,fontWeight:700,marginBottom:5,color:g.color}}>{g.name}</div>
              <div style={{color:"#444",fontSize:11,lineHeight:1.6}}>{g.desc}</div>
              {g.id==="tutorial"&&<div style={{position:"absolute",top:12,right:12,background:"#69db7c",color:"#050510",fontSize:9,fontWeight:700,padding:"2px 8px",borderRadius:10,letterSpacing:1}}>{lang==="cs"?"ZAČNĚTE TADY":"START HERE"}</div>}
              <div style={{position:"absolute",bottom:14,right:18,color:g.color,fontSize:16,opacity:0.35}}>→</div>
            </button>
          ))}
        </div>

        {/* Tips */}
        <div style={{marginTop:36,background:"#0c0c1c",border:"1px solid #1a1a3e",borderRadius:12,padding:22,display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20}}>
          {ui.tips.map(([t,d])=>(
            <div key={t}>
              <div style={{fontSize:13,fontWeight:700,marginBottom:6}}>{t}</div>
              <div style={{color:"#444",fontSize:11,lineHeight:1.7}}>{d}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
