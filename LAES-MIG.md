# Nattens Asfalt

Åbn `nattens-asfalt.html` i en browser. Ingen installation. Kræver en browser med WebGL2.

På nettet kan spillet også installeres som app med sit eget ikon, og så kører det uden net. Brug `Installér som app` på forsiden eller under Valg. På iPhone og iPad: tryk på Del, og vælg Føj til hjemmeskærm. Der har appen sit eget lager, så et spil fra browseren følger ikke med af sig selv.

Under Valg kan du vælge `Flyt dit spil` og gemme fremgangen som en kode eller en tekstfil. På den anden enhed vælger du `Hent et spil` på forsiden eller under Valg. Dagens medaljer følger med, men ikke dit spøgelse. Det spil, der bliver erstattet, kan hentes tilbage samme sted.

Bilerne er egne modeller af virkelige biltyper, uden logoer. Effekt og vægt er omtrentlige. Bilproducenterne har ingen forbindelse til spillet.

## Styring
- Duel: → gas, mellemrum kobling og gear, N nitro
- Landevej: ← → skift bane, mellemrum gear, ↑ hop, ↓ brems, N nitro. Bilen giver selv gas og skifter selv ned, men du skifter op
- Telefon og tablet: swipe til siden, op eller ned på landevejen, og tryk for at skifte gear. Nitro har sin egen knap. Under Valg kan du skifte til knapper. I duellen er der knapper, men du kan også holde på venstre side af skærmen for gas og trykke på højre for gear
- Controller: styrekryds eller pind skifter bane, RB eller Y skifter gear, A hopper, B bremser, X giver nitro. I duellen er RT gas og A kobling og gear. Menuerne styres med styrekrydset, A og B, og LB og RB skifter side. Knapperne vises med de navne, de har på din controller
- Pause: Esc, P, pauseknappen eller Menu-knappen på controlleren. Spillet holder selv pause, hvis du skifter væk fra det

Landevejen er spillets hovedløb: de fleste tilbud og rivaler kører her, og kun én rival i hvert distrikt vil hellere køre duel. Landevejen er set bagfra bilen og har tre baner. Gearet skifter du selv op, helst i det gule felt: perfekte skift er godt et sekund værd på 2,5 km, og står viseren på begrænseren, kommer bilen ingen vegne. Stribede bomme kan du hoppe over. Containere, halmballer og kasser skal du uden om. Modkørende kommer i venstre bane. Politiet kører på banen som de andre, undviger forhindringer og lægger sig ved siden af dig. Skift bane ind i patruljevognen for at skubbe den tilbage. Ligger den tæt på i cirka 16 sekunder, bliver du stoppet. Letter bilen på en bakketop, og lander den hårdt, koster det fart og karrosseri. `OB` i `js/road.js` styrer forhindringerne.

Ligger du lige bag en anden bil, kommer du i dens kølvand: du trækker hurtigere og kan køre op til 10 % over topfarten, og det holder lidt, når du svinger ud. Rivalen kan gøre det samme bag dig. Skifter du bane i sidste øjeblik før en bil eller en forhindring, får du et lille skub, og nitroen fyldes lidt op, mest ved trafik. Den delvist fyldte plads ses på speedometeret, og du kan højst have fire. Kørt rent er det op mod et sekund værd på 2,5 km. `SUG` i `js/sim.js` og `KOLV` og `TAET` i `js/road.js` styrer det.

Undervejs er der en eller to genveje til højre. Tavler og gule pile viser, hvor de begynder. Hold i højre bane, og skift til højre en gang til, så er du på en smal sidevej med to baner og flere forhindringer, hvor du kommer 22 % hurtigere frem. Den fører selv tilbage på vejen. Rivalen vælger også, og de dygtige tager den oftest. Politibilen bliver på hovedvejen. Meget korte løb og politijagter har ingen genveje. `GENV` i `js/road.js` styrer det, og `genvejMesh` i `js/world.js` tegner dem.

På de farlige steder ligger der ting, du kan samle op: over en bom, lige bag en forhindring eller klemt ind på genvejen. En blå flaske giver én nitro, og et grønt bundt giver 4 % af løbets præmie, dog mindst 100 kr. Pengene er kun dine, hvis du når i mål. Rivalen kan snuppe en flaske før dig. I dagens løb og i udfordringer er der kun flasker. `TING` i `js/road.js` styrer det.

Rivalerne på landevejen laver færre fejl, jo dygtigere de er. Er de bagud, presser de bilen til det yderste, og har de et stort forspring, kører de mere sikkert. `KOER` i `js/road.js` styrer det hele.

I en politijagt er der ingen rival. Patruljevogne kommer i bølger, og du skal nå over jernbanen, før toget spærrer for dem. Ligger de tæt på, fyldes den blå måler, og er den fuld, er du taget. En vogn i dit kølvand kan ikke se forhindringerne, så et baneskift i sidste øjeblik får den til at køre galt. Skub en vogn væk for at tømme noget af måleren. Undervejs er der vejspærringer og sømmåtter, som du kan hoppe over.

De fleste landevejsløb køres i mørke, resten ved solopgang. Kortet på træffet viser hvilket. I mørke har forhindringerne lygter: gule kan du hoppe over, røde skal du uden om. `isNight` i `js/econ.js` bestemmer tidspunktet, og `NITE` og `NITEW` i `js/world.js` styrer lyset i tørvejr og regn.

## Forløbet
- Hver nat kører du ét løb eller tager en vagt. Nattens løb skifter: opvarmning, klasseløb med loft, veteranløb, regnløb, politinat, politijagt og storløb. Er du mindst 40 % eftersøgt, er der altid en politijagt. Slipper du væk, falder tallet, og hver vogn, du slipper af med, giver 10 % ekstra
- En nattevagt giver penge, men koster 6 i respekt og gør dig træt (højst 3). Træthed gør det gule felt smallere, får øjnene til at falde i, gør styringen på landevejen langsommere og sænker lønnen på næste vagt. Ved 3 kan du ikke tage flere. Et løb fjerner én træthed, `Sov ud` fjerner dem alle, men koster en nat
- Løb giver penge og respekt. Ved 100 i respekt vil distriktets leder køre mod dig, og en sejr åbner næste distrikt og næste trin i værkstedet
- 25 biler fra årgang 1967 til 2024
- 6 distrikter, 28 rivaler. Efter Vesper kan du starte en ny og hårdere sæson med dine egne biler
- Klassetallet viser, hvor hurtig en bil er i god stand. Slid trækker ned

## Opgradér eller skift
- Hvert trin koster mere og giver mindre end det forrige, og hver bil har et loft
- En ny bil starter højere og kan nå længere, men den gamle bils dele tæller kun 55 % i bytteprisen
- Løb i samme bil giver rutine: hurtigere skift, bedre greb og op til 20 % rabat på dele. Rutinen forsvinder, når du skifter
- Alle dele kan ses på bilen, også på rivalernes: udstødning, hjelm, vinge, skørter, fælge og striber. Peg på en del i værkstedet for at prøve den, før du køber
- Værkstedet regner ud, hvor langt dine penge rækker ad begge veje

## Den bløde start
- Et nyt spil begynder med en prøvetur hos Lange Lis. Du lærer landevejen og duellen trin for trin, og tiden venter på dig. Den kan springes over og tages igen under Valg
- I garagen står de første fire skridt. Når de er taget, giver Lis dig 1.500 kr. Hjælpen kan skjules
- De første tre løb er modstanderne i opvarmningen lettere, og Lis dækker din indsats, hvis du taber

## Rivaler med hukommelse
- Alle, du kører mod, husker jeres løb: stilling, margin, bil og måden, det skete på. Det kan ses og høres på træffet
- Skubber du til en rival mere end to gange i et løb, eller tager du deres bil, kan de bære nag. Så venter de på dig og spærrer vejen på landevejen
- Tætte løb giver respekt. Taber du til en, der respekterer dig, koster det kun det halve, og du hører oftere om biler i lader
- Rivaler, du slår, tuner bilen til næste gang. Vinder de over dig flere gange i træk, sætter de mere på højkant
- En slået rival kan kræve revanche i den løbstype, de ikke tabte i. Du har tre nætter. Præmien er halvanden gang så stor, men bliver du væk, falder respekten med 5

## Dagens løb
- Hver dato har sin egen bane, bil og sit eget vejr, og de er ens for alle. Bilen er til låns, og løbet koster hverken penge, slid eller en nat
- Første gang kører du mod spøgelset af Ekko. Derefter er spøgelsesbilen dit eget bedste løb i dag. Du kan køre lige igennem den
- Bronze, sølv og guld giver penge. Præmien gælder den bedste medalje pr. dag og stiger 10 % for hver dag i træk, højst 50 %
- Tider og medaljer gemmes for sig selv, så et nyt spil ikke sletter dem

## Udfordr en ven
- Efter et løb på landevejen eller i en duel kan du lave et link. Din ven kører samme bane i samme bil mod dit spøgelse, også uden at have spillet før
- Slår din ven dig, kan du få et link tilbage med det nye løb
- Hele løbet ligger i linket, så der er ingen server. Navnet, du skriver, kan ses af alle, der får linket
- Ændres banerne eller bilernes fart i en ny version af spillet, kan gamle links ikke køres længere

## Ladefund
- Når du vinder, kan du få et rygte om en bil i en lade. Det står i garagen og holder i fem nætter. Der er kun ét rygte eller projekt ad gangen
- Bilen står under en presenning. Gætter du den på formen, slår ejeren 15 % af prisen. Derefter kan du undersøge to af tre ting med lygten: motor, bund og papirer
- Et køb koster natten. Bilen skal igennem fire trin, før den kan køre løb: vask, motor, bund og lak. Skruer du selv, koster det det halve og en nat pr. trin, og du får rutine i bilen. Værkstedet gør det med det samme, men så giver mange fund tab
- En færdig bil giver 10 i respekt. Komplette papirer hæver værdien 12 %
- 16 klassikere kan findes

## Ret i spillet
- `js/start.js`: prøveturen, de første skridt og Lis' råd. `OEVE` er trinnene på landevejen, `SKRIDT` er skridtene i garagen
- `js/udfordring.js`: udfordringer til venner. `udfKode` er formatet i linket. Skift `UDFV`, hvis det ændres. `gv` fortæller, om banen har genveje og ting på vejen, så gamle links kan køres som før
- `js/styring.js`: controller, telefonknapper, pause, vibration og valg
- `js/daglig.js`: dagens løb og spøgelsesbilen. `MEDALJE` styrer tider og præmier, `dagens` vælger bil og vejr, og `dagRef` finder den bedst mulige tid. Skift `REFV`, hvis bilernes fart eller banerne ændres
- `js/minde.js`: rivalernes hukommelse. `MINDE` er replikkerne og sindet, `REV` og `OPG` styrer revancher og tuning
- `js/lade.js`: ladefund. `PRIS`, `SELV`, `RABAT`, `TRIN` og `FUND` styrer økonomien, `SPOR` er ejerens replikker, og `ladeMesh` er laden. Presenningen formes i `mesh.presenning` i `js/cars.js`
- `js/data.js`: biler, priser, dele, rivaler, replikker, distrikter
- `js/econ.js`: klassetal, delpriser (`STEP`), præmier (`PRIZE`), respekt, nattens løb, brugtmarked
- `js/sim.js`: køretøjsfysik
- `js/cars.js`: bilernes former. Hver bil er en sideprofil i meter, målt op på et sidefoto af den rigtige bil (fotoene er ikke med i spillet). Forklaret øverst i filen
- Synlig tuning: `mesh.kit` i `js/cars.js` bygger delene, `wheelMesh` laver fælgene, og `ser` i `PARTS` i `js/data.js` er teksterne
- `js/faces.js`: for- og bagende på hver bil (lygter, grill, kofangere), målt op på fotos forfra og bagfra og lagt ud på karrosseriet. Forklaret øverst i filen
- `js/gl.js`: grafikmotoren (WebGL2)
- `js/tegninger.js`: alle 25 biler tegnet af Gemini til spillet, set fra siden og bagfra, og forfra (omkring 4,8 MB). Lakken skal være præcis #FF00B6 i tegningerne; er den rødere, bliver bilen for mørk og får røde streger, når den males om. Bilerne er kort i en 3D-verden: et kort vender altid den tegnede side, der ligger nærmest, mod kameraet, og hældning, hop og spin sker i skærmens plan. Drejes bilen i garagen, vendes den som et kort mellem siderne, forfra og bagfra. Lys, nitro og røg tager deres plads fra tegningen: lygterne, udstødningsrørene og baghjulet er målt op i billederne (`TEGN.punkt` i `js/cars.js`). Elbilerne har ingen rør og får en blå gløde under bunden i stedet for flammer
- `js/atlas.js`: pixel-sprites tegnet i kode (folk, træer, buske, blomster)
- `js/world.js`: garage, havn set fra siden og landevej set bagfra som pixel-diorama, plus kamera og lys (`dof` styrer uskarpheden)
- `js/land.js`: landevejens landskaber. `LAND` bestemmer, hvilke strækninger hvert distrikt har, og himlens farver. `ZONE` bygger strækningerne. `STRIP` er dragbanerne i distrikt 1-5 (havnen ligger i `quay` i `js/world.js`)
- `js/drag.js` og `js/road.js`: duel og landevejsløb
- `js/chase.js`: politijagten. `FANG` styrer sværhedsgraden: hvor hurtigt måleren fyldes, og hvor stærke og opmærksomme patruljevognene er
- `js/audio.js`: al lyd. Hver bils motor står i `ENG` øverst: antal tændinger og deres rytme, omdrejninger, udstødningens klang, turbo og knald
- `js/flyt.js`: flytning af spillet mellem enheder. `tjek` afviser koder med forkert indhold. Skift `FLYTV`, hvis formatet ændres
- `js/app.js`: installation som app. `manifest.webmanifest` er navn, farver og ikoner, og billederne ligger i `ikoner`. `del.jpg` vises, når linket deles
- `sw.js`: gemmer spillet på enheden. Med net hentes altid den nyeste version. Tilføjer du en fil, der ikke står i `index.html`, skal den også i `net` i `build.mjs`
- `js/main.js`: skærme, styring

`index.html` bruger filerne direkte. Kør `node build.mjs` for at samle alt i `nattens-asfalt.html` igen og skrive den nye version i `index.html` og `sw.js`. Glemmer du det, får spillere med appen ikke ændringen.
