// Alt spilindhold: biler, dele, rivaler. Tilføj frit nye linjer her.
// hk = hestekræfter, mass = kg, grip = vejgreb, top = topfart i m/s (gearing), drv = andel af vægten på drivhjulene
// Virkelige modeller. Effekt og vægt er afrundede fabrikstal; priser og vejgreb er spillets egne.
const MODELS = {
  p205:  {name:'Peugeot 205 XS',        year:1990, hk:85,  mass:810,  grip:.82, top:48, gears:5, drv:.61, price:11000},
  v240:  {name:'Volvo 240 stationcar',  year:1992, hk:116, mass:1340, grip:.80, top:51, gears:5, drv:.54, price:9000},
  mx5:   {name:'Mazda MX-5',            year:1991, hk:116, mass:955,  grip:.92, top:54, gears:5, drv:.53, price:26000},
  golf:  {name:'VW Golf GTI 16V',       year:1989, hk:139, mass:1010, grip:.88, top:58, gears:5, drv:.62, price:36000},
  e36:   {name:'BMW 320i',              year:1994, hk:150, mass:1330, grip:.88, top:60, gears:5, drv:.53, price:22000},
  s14:   {name:'Nissan 200SX',          year:1996, hk:200, mass:1270, grip:.92, top:65, gears:5, drv:.55, price:52000},
  id3:   {name:'VW ID.3',               year:2021, hk:204, mass:1730, grip:.93, top:45, gears:1, drv:.60, price:54000, ev:true},
  chal:  {name:'Dodge Challenger R/T',  year:1970, hk:335, mass:1690, grip:.90, top:62, gears:4, drv:.60, price:98000},
  sti:   {name:'Subaru Impreza WRX STI',year:2006, hk:280, mass:1495, grip:.98, top:70, gears:6, drv:.80, price:165000},
  supra: {name:'Toyota Supra Turbo',    year:1995, hk:330, mass:1570, grip:1.02,top:72, gears:6, drv:.68, price:172000},
  p911:  {name:'Porsche 911 Carrera S', year:2008, hk:385, mass:1425, grip:1.08,top:82, gears:6, drv:.72, price:290000},
  tm3:   {name:'Tesla Model 3 Performance',year:2023,hk:480,mass:1840,grip:1.03,top:72, gears:1, drv:1.0, price:340000, ev:true},
  gtr:   {name:'Nissan GT-R',           year:2012, hk:550, mass:1740, grip:1.10,top:87, gears:6, drv:1.0, price:520000},
  mini:  {name:'Mini Cooper S',         year:1967, hk:76,  mass:690,  grip:.82, top:43, gears:4, drv:.61, price:14000},
  amazon:{name:'Volvo Amazon 122S',     year:1967, hk:100, mass:1080, grip:.79, top:45, gears:4, drv:.54, price:8000},
  ae86:  {name:'Toyota Sprinter Trueno',year:1985, hk:130, mass:940,  grip:.88, top:55, gears:5, drv:.53, price:28000},
  m3:    {name:'BMW M3',                year:1988, hk:200, mass:1200, grip:.94, top:65, gears:5, drv:.53, price:62000},
  delta: {name:'Lancia Delta HF Integrale',year:1992,hk:210,mass:1300,grip:.96, top:61, gears:5, drv:.80, price:128000},
  mustang:{name:'Ford Mustang GT 390',  year:1967, hk:320, mass:1510, grip:.88, top:60, gears:4, drv:.58, price:84000},
  yaris: {name:'Toyota GR Yaris',       year:2021, hk:261, mass:1280, grip:1.02,top:64, gears:6, drv:.80, price:196000},
  r34:   {name:'Nissan Skyline GT-R',   year:1999, hk:330, mass:1560, grip:1.03,top:70, gears:6, drv:.82, price:228000},
  f40:   {name:'Ferrari F40',           year:1990, hk:478, mass:1250, grip:1.08,top:90, gears:5, drv:.72, price:430000},
  c8:    {name:'Chevrolet Corvette C8', year:2021, hk:495, mass:1530, grip:1.10,top:87, gears:8, drv:.70, price:380000},
  ioniq: {name:'Hyundai Ioniq 5 N',     year:2024, hk:650, mass:2200, grip:1.05,top:72, gears:1, drv:1.0, price:470000, ev:true},
  taycan:{name:'Porsche Taycan Turbo S',year:2022, hk:761, mass:2295, grip:1.15,top:72, gears:1, drv:1.0, price:600000, ev:true},
  arona: {name:'Seat Arona',            year:2022, hk:110, mass:1210, grip:.86, top:53, gears:6, drv:.61, price:17000},
  id4:   {name:'VW ID.4',               year:2022, hk:204, mass:2050, grip:.92, top:45, gears:1, drv:.60, price:39000, ev:true},
  mache: {name:'Ford Mustang Mach-E',   year:2022, hk:351, mass:2180, grip:.97, top:50, gears:1, drv:1.0, price:145000, ev:true},
};
// årgangen vises foran navnet overalt: ’23 Tesla Model 3 Performance
for (const m of Object.values(MODELS)) m.name = `’${String(m.year).slice(2)} ${m.name}`;
const COLORS = {'Signalrød':'#c8322b','Havblå':'#23639b','Flaskegrøn':'#1f6a4c','Kalk':'#c4c2b8','Sodium':'#e8941f','Grafit':'#4a5358','Petrol':'#17707a','Bordeaux':'#742338'};
// share = delens andel af prisen på et helt trin, se partCost i econ.js
const PARTS = {
  motor:  {name:'Motor',      ev:'Inverter', share:.25, text:'Mere effekt',       ser:['luftriste i hjelmen','større luftriste','pukkel på hjelmen','højere pukkel']},
  turbo:  {name:'Turbo',      ev:null,       share:.28, text:'Mest effekt, men varmere motor',ser:['større udstødning','ladeluftkøler i fronten','luftindtag på hjelmen','fire udstødningsrør']},
  gear:   {name:'Gearkasse',  ev:null,       share:.07, text:'Hurtigere skift, højere topfart',ser:['diffusor bagpå','større diffusor','sideskørter','skørter med rød kant']},
  daek:   {name:'Dæk',        share:.26, text:'Bedre start og højere fart over bakkerne',ser:['bredere dæk, lavere bil','hvide fælge','større fælge og skærmkanter','guldfælge']},
  vaegt:  {name:'Vægttab',    share:.12, text:'Lettere bil, bedre til alt',ser:['frontlæbe','hjelm i kulfiber','hækvinge','tag og vinge i kulfiber']},
  nitro:  {name:'Nitro',      ev:'Boost-pakke', share:.24, text:'Et ekstra skud pr. trin',ser:['sidestribe','dobbelt sidestribe','striber hen over bilen','startnummer på døren']},
};
// lo-hi: klassetal for distriktets modstandere. Distriktet bestemmer også, hvor høje trin værkstedet kan montere
const DISTRICTS = [
  {name:'Containerhavnen',  lo:130, hi:260,  text:'Lange lige kajer, ingen spørgsmål.'},
  {name:'Lystbådehavnen',   lo:270, hi:400,  text:'Blanke både, dyre vaner og folk, der ikke kan tåle at tabe.'},
  {name:'Svovlværket',      lo:410, hi:530,  text:'Nedlagt industri og hurtigere biler.'},
  {name:'Klintevejen',      lo:550, hi:680,  text:'Skarpe bakker og modkørende.'},
  {name:'Ringvejen',        lo:700, hi:830,  text:'Her kører dem, der har penge. Og dem, der har taget dem.'},
  {name:'Midnatsløbet',     lo:860, hi:960,  text:'Vespers inderkreds. Slå begge vagter, så kommer Vesper selv.'},
];
// r = klassetal. Bilen tunes automatisk op til tallet. Lederen kræver 100 i respekt i distriktet
const RIVALS = [
  {id:'mille', d:0, name:'Mille "Dynamo"', car:'p205', r:160, color:'Petrol',    skill:.45, mode:'drag', say:'Den er min mormors. Hun kørte hurtigere.'},
  {id:'bent',  d:0, name:'Pølse-Bent',     car:'v240', r:185, color:'Bordeaux',  skill:.50, mode:'road', say:'Jeg har ristede løg i handskerummet og benzin i blodet.'},
  {id:'sara',  d:0, name:'Sara Kran',      car:'e36',  r:215, color:'Kalk',      skill:.50, mode:'road', say:'Jeg kender hver en brosten på kajen.'},
  {id:'gurli', d:0, name:'Gurli Gearskift',car:'mx5',  r:250, color:'Havblå',    skill:.55, mode:'road', say:'Taget er nede, selv om det regner. Det er et princip.'},
  {id:'otto',  d:0, name:'Havnefogeden',   car:'golf', r:300, color:'Sodium',    skill:.62, mode:'road', boss:1, say:'Alle betaler havneafgift. Også dig.'},
  {id:'klaus', d:1, name:'Kaptajn Klaus',  car:'amazon', r:300, color:'Havblå',    skill:.58, mode:'road', say:'Den er bygget som et skib. Den drejer også sådan.'},
  {id:'signe', d:1, name:'Signe Splejs',   car:'mx5',  r:340, color:'Signalrød', skill:.60, mode:'road', say:'Jeg har splejset alt på den bil. To gange.'},
  {id:'rune',  d:1, name:'Regn-Rune',      car:'e36',  r:365, color:'Grafit',    skill:.64, mode:'road', say:'Tørvejr er for folk uden teknik.'},
  {id:'toft',  d:1, name:'Tvillingerne Toft',car:'mini',r:385,color:'Flaskegrøn',      skill:.62, mode:'drag', say:'Den ene kører, den anden skændes.'},
  {id:'baron', d:1, name:'Baronessen',     car:'s14',  r:435, color:'Bordeaux',  skill:.70, mode:'road', boss:1, say:'Du må gerne kigge på bilen. Bagfra.'},
  {id:'freja', d:2, name:'Freja Ampere',   car:'id3',  r:435, color:'Havblå',    skill:.70, mode:'drag', say:'Hør lige den lyd. Nå nej.'},
  {id:'jonas', d:2, name:'Jonas Lak',      car:'m3', r:460, color:'Signalrød', skill:.68, mode:'road', say:'Rør ikke ved lakken. Rør slet ikke ved lakken.'},
  {id:'kaj',   d:2, name:'Tromme-Kaj',     car:'ae86',  r:490, color:'Kalk',    skill:.72, mode:'road', say:'Jeg skifter gear i takt. Altid.'},
  {id:'nete',  d:2, name:'Nitte-Nete',     car:'delta',  r:510, color:'Flaskegrøn',skill:.72, mode:'road', say:'Hvis den falder fra hinanden, nitter jeg den sammen igen.'},
  {id:'ines',  d:2, name:'Svovl-Ines',     car:'chal', r:570, color:'Flaskegrøn',skill:.78, mode:'road', boss:1, say:'Otte cylindre, nul undskyldninger.'},
  {id:'amir',  d:3, name:'Amir Apex',      car:'s14',  r:575, color:'Kalk',      skill:.74, mode:'road', say:'Alle fire hjul på jorden. Det er hele hemmeligheden.'},
  {id:'bodil', d:3, name:'Bodil Bakketop', car:'yaris', r:605, color:'Kalk',  skill:.76, mode:'road', say:'Jeg kender bakkerne på fornavn.'},
  {id:'tove',  d:3, name:'Doktor Tove',    car:'sti',  r:635, color:'Havblå',    skill:.80, mode:'drag', say:'Jeg har vagt klokken seks. Lad os få det overstået.'},
  {id:'nikolaj',d:3,name:'Stille Nikolaj', car:'r34',  r:665, color:'Havblå',    skill:.82, mode:'road', say:'…'},
  {id:'liv',   d:3, name:'Liv fra Klinten',car:'p911', r:725, color:'Petrol',    skill:.84, mode:'road', boss:1, say:'Jeg er vokset op på den her vej. Du er på besøg.'},
  {id:'kurt',  d:4, name:'Kurt Kompressor',car:'supra',r:720, color:'Sodium',    skill:.80, mode:'drag', say:'Det, du hører, er penge, der bliver til lyd.'},
  {id:'viggo', d:4, name:'Volt-Viggo',     car:'tm3',  r:755, color:'Kalk',      skill:.82, mode:'road', say:'Den er opdateret i nat. Det er jeg ikke.'},
  {id:'ravn',  d:4, name:'Natravnen',      car:'p911', r:785, color:'Grafit',    skill:.84, mode:'road', say:'Jeg sover, når du har tabt.'},
  {id:'minna', d:4, name:'Minna Minus',    car:'f40',  r:815, color:'Signalrød', skill:.85, mode:'road', say:'Alt, der ikke gør den hurtigere, er skruet af.'},
  {id:'direk', d:4, name:'Direktøren',     car:'taycan', r:870, color:'Bordeaux',  skill:.87, mode:'road', boss:1, say:'Jeg ejer vejen. Det er ikke en talemåde.'},
  {id:'skygge',d:5, name:'Skyggen',        car:'ioniq',  r:910, color:'Grafit',    skill:.87, mode:'drag', say:'Du hørte mig ikke komme.'},
  {id:'ekko',  d:5, name:'Ekko',           car:'c8', r:935, color:'Kalk',      skill:.88, mode:'road', say:'Alt, du gør, har jeg set før.'},
  {id:'vesper',d:5, name:'Vesper',         car:'gtr',  r:1000,color:'Grafit',    skill:.91, mode:'both', boss:1, say:'Når du ser mine baglygter, er det allerede slut.'},
];
// tilfældige folk til nattens løb
const CREW=['Lange Lis','Benzin-Bo','Asta Asfalt','Skæve Sven','Dorte Drøn','Pladsmanden','Kis fra Kiosken','Træls-Troels','Gummi-Gerda','Onkel Oktan','Ulla Udstødning','Frede Fuldgas','Turbo-Tage','Mona Motorvej','Knud Kobling','Sidse Sidespejl'];
