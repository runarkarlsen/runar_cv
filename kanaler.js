/* ==========================================================================
   KANALER.JS – ALT INNHOLDET PÅ TV-EN
   ==========================================================================
   Dette er fila du endrer når du vil bytte tekst eller bilder.
   Du trenger ikke røre de andre filene.

   Hver kanal står mellom { og }, og har disse feltene:

     nr        Nummeret på fjernkontrollen (0–9). 99 er den hemmelige kanalen.
     tv        Hvilken TV som vises. Se lista «EPOKER» nederst i tver.js.
     tittel    Overskriften i den lyse boksen.
     tid       Årstallene over overskriften.
     historie  Teksten under overskriften.
     linje     Kort tekst i Programoversikt lenger ned på siden.
     knapp     Teksten på den røde knappen.
     lyd       Lydeffekten når kanalen åpnes (en fil i mappa lyd/fx, uten .mp3).
     bilder    Bildene som vises, i rekkefølge.

   Slik er ett bilde bygd opp:

     { fil: 'pute.jpg', tekst: 'Teksten nederst på skjermen.' }

   VIL DU BYTTE ET BILDE?
     1. Legg det nye bildet i mappa «bilder».
     2. Skriv filnavnet etter «fil:».
     3. Endre teksten etter «tekst:».

   ANBEFALT STØRRELSE:
     Kanal 0–5 har gammeldags skjerm (4:3):   840 x 630 piksler.
     Kanal 6–9 har bred skjerm (16:9):       1280 x 720 piksler.
     Andre størrelser virker også, men da blir kantene kuttet.

   HUSK: Hver tekst må stå mellom to like fnutter ('...'), og det skal være
   komma mellom hver linje.
   ========================================================================== */

export const KANALER = [
  {
    nr: 0,
    tv: 'tre',
    tittel: 'Velkommen',
    tid: 'Kanal Runar',
    historie:
      'Én mann, ti kanaler og ingen ferdig plan. Vri på knappen, bruk fjernkontrollen eller sveip over skjermen. TV-en blir nyere for hver kanal. Du er ferdig på et par minutter.',
    knapp: 'Start sendingen',
    lyd: '',
    bilder: [
      // «portrett» tegner solstråler rundt portrettbildet ditt
      { type: 'portrett', fil: 'portrett.jpg', tekst: 'God kveld, og velkommen til mitt liv.' },
      { fil: 'tvgutt.jpg', tekst: 'Runar venter på Kanal Runar.' },
      { fil: 'skjorte.jpg', tekst: 'Kanal Runar. Nå også på T-skjorte.' },
    ],
  },
  {
    nr: 1,
    tv: 'tre',
    tittel: 'Barne-TV fra Undrumsdal',
    tid: 'Fram til 1982',
    historie:
      'Oppvokst på landet i Undrumsdal, mellom Tønsberg, Horten og Holmestrand. Det gikk i turn, langrenn, slalom, fotball og skolekorps.',
    linje: 'Oppvekst på landet, fire idretter og skolekorps',
    knapp: 'Neste bilde',
    lyd: 'hane',
    bilder: [
      { fil: 'pute.jpg', tekst: 'Dagens gjest: Runar. Han har ikke forberedt noe.' },
      { fil: 'trehjul.jpg', tekst: 'Første kjøretøy. Piggfritt.' },
      { fil: 'tog2.jpg', tekst: 'Første driftsansvar. Alle tog er i rute.' },
      { fil: 'gull.jpg', tekst: 'Sportsnytt: Gull med krans til Runar, etter mange år med turn!' },
      { fil: 'stjernehopp.jpg', tekst: 'Hemsedal, 1982. Runar i stjernehopp.' },
      { fil: 'duo.jpg', tekst: 'Samme bakke, samme gule hjelm. Nå på bakken.' },
    ],
  },
  {
    nr: 2,
    tv: 'plast',
    tittel: 'Ut i naturen',
    tid: '1983–1986',
    historie:
      'Realfag på videregående, med matte, fysikk og kjemi. Så et friår på Voss folkehøgskole, med nye gode venner, friluftsliv og ski.',
    linje: 'Realfag på Re vgs, så Voss folkehøgskole',
    knapp: 'Hør fortelleren',
    lyd: 'fugl',
    bilder: [
      { fil: 'russ1.jpg', tekst: '«Mai 1985: Realfagseleven skifter farge til rødt. Her med farmor.»' },
      { fil: 'svane.jpg', tekst: '«På russerevyen danser hannen Svanens død.»' },
      { fil: 'voss.jpg', tekst: '«Så trekker han vestover, til folkehøgskolen på Voss.»' },
      { fil: 'finse3.jpg', tekst: '«Arten trives best i snø og sol. Her på Finse.»' },
      { fil: 'godstol.jpg', tekst: '«Han kommer hjem. Han vet fortsatt ikke hva han vil bli.»' },
    ],
  },
  {
    nr: 3,
    tv: 'kube',
    tittel: 'Økonominytt',
    tid: '1986–1990',
    historie:
      'Så prøvde jeg økonomi. Først ett år med handelsgym og bedriftsøkonomi, senere norsk, økonomi og regnskap på Bankakademiet. Jeg lærte mye om tall, og aller mest at jeg ikke skulle leve av dem.',
    linje: 'Handelsgym, Bankakademiet og en viktig konklusjon',
    knapp: 'Neste børsmelding',
    lyd: 'tlf',
    bilder: [
      { fil: 'slips.jpg', tekst: 'Arkivbilde: Slipset var klart lenge før handelsgymnaset.' },
      { fil: 'syden.jpg', tekst: 'Jappetid. Bukseselene var klare for børsen. Runar var det ikke.' },
      { fil: 'rosa87.jpg', tekst: 'Bank, regnskap og økonomi. Interessen faller kraftig.' },
      { fil: 'frakk.jpg', tekst: 'Konklusjon: Det blir ikke økonom. Men kaffepausene var gode.' },
    ],
  },
  {
    nr: 4,
    tv: 'reise',
    tittel: 'Radio på TV',
    tid: '1988–1992',
    historie:
      'Journalistkurs, siviltjeneste i Radio Sjøboden med fem kvarter nyhetsmagasin hver dag, og egen toppliste. Etterpå freelancer for NRK Buskerud og Vestfold.',
    linje: 'Radio Sjøboden, siviltjeneste og NRK Buskerud/Vestfold',
    knapp: 'Skift frekvens',
    lyd: 'fanfare',
    bilder: [
      { fil: 'sofa87.jpg', tekst: 'Du hører på Radio Sjøboden i Tønsberg. Radioansikt? Bedøm selv.' },
      { fil: 'kanokaffe.jpg', tekst: 'Reporteren har kaffepause. 1989.' },
      { fil: 'skagen2.jpg', tekst: 'NRK Buskerud og Vestfold. Freelanceren er på lufta!' },
    ],
  },
  {
    nr: 5,
    tv: 'solv',
    tittel: 'Feil på linja',
    tid: '1992–2004',
    historie:
      'Fast jobb i AGS Gruppen: først servicetekniker, så servicesjef og til slutt teknisk sjef.',
    linje: 'Fra servicetekniker til teknisk sjef i AGS Gruppen',
    knapp: 'Skru av og på igjen',
    lyd: 'wah',
    bilder: [
      { fil: 'dings.jpg', tekst: 'Har du prøvd å skru den av og på igjen?' },
      { fil: 'kart.jpg', tekst: 'Serviceteknikeren er klar til utrykning. Riktignok i gokart.' },
      { fil: 'kost.jpg', tekst: 'Servicesjef, så teknisk sjef. Noen dager gikk det litt fort.' },
    ],
  },
  {
    nr: 6,
    tv: 'lcd',
    tittel: 'Egen sjef',
    tid: '2004–2024',
    historie:
      'Startet IT-systemer as sammen med en venn. Kunder fra første stund, overskudd og på det meste åtte ansatte. I januar 2024 solgte jeg meg ut.',
    linje: 'IT-systemer as, med kunder fra første stund',
    knapp: 'Neste bilde',
    lyd: 'boing',
    bilder: [
      // «logo» viser en gjennomsiktig logo på lys bakgrunn
      { type: 'logo', fil: 'logo-itsystemer.png', tekst: 'Eget firma!' },
      { fil: 'itstart.jpg', tekst: 'Første firmabil. Og nummer to.' },
    ],
  },
  {
    nr: 7,
    tv: 'led',
    tittel: 'Aldri helt ferdig',
    tid: '2018–2024',
    historie:
      'Ascentia as, der jeg laget reklamevideoer, firmaprofiler og nettsider. Jeg blir aldri helt fornøyd med kreative ting, og det passer dårlig med deadline. I januar 2024 solgte jeg meg ut.',
    linje: 'Ascentia as: reklamefilm, profil og nettsider',
    knapp: 'Neste bilde',
    lyd: 'glid',
    bilder: [
      { type: 'logo', fil: 'logo-ascentia.png', tekst: 'Logoen ble faktisk ferdig.' },
      { fil: 'ascentia.jpg', tekst: 'Tre gründere og én bil. Den ble også ferdig.' },
    ],
  },
  {
    nr: 8,
    tv: 'oled',
    tittel: 'Læreren',
    tid: '2015 til i dag',
    historie:
      'Begynte som hjelpelærer på Sandefjord vgs og tok lærerutdanning ved siden av jobben. Nå er jeg Adjunkt 1 på IM-linja på Greveskogen vgs. Det handler om fag, men mest om mestring og trygge ungdommer.',
    linje: 'Sandefjord vgs, bachelor ved siden av, så Greveskogen vgs',
    knapp: 'Neste time',
    lyd: 'fele',
    bilder: [
      { fil: 'klasserom.jpg', tekst: 'Dagens mål: litt fag og mye mestring.' },
      {
        // «fire» deler skjermen i fire bilder med hver sin merkelapp
        type: 'fire',
        ruter: [
          ['fire-it.jpg', 'IT-FIRMA'],
          ['fire-design.jpg', 'DESIGN'],
          ['fire-laerer.jpg', 'LÆRER'],
          ['fire-student.jpg', 'STUDENT'],
        ],
        tekst: '2018–2021: Fire sendinger samtidig.',
      },
      { fil: 'skoledag.jpg', tekst: 'Arkivbilde: Første skoledag. Han kom tilbake som lærer.' },
      { fil: 'skolevei.jpg', tekst: 'På vei til skolen. Han er der fortsatt.' },
    ],
  },
  {
    nr: 9,
    tv: 'holo',
    tittel: 'Når jeg blir stor',
    tid: 'Kommer snart',
    historie:
      'Jeg vet ennå ikke helt. Jeg tror det blir lærer i ti år til. Så leverer jeg stafettpinnen videre til KI.',
    linje: 'Ti år til som lærer, så tar KI over stafettpinnen',
    knapp: 'Spør fremtiden',
    lyd: 'rakett',
    bilder: [
      { fil: 'latter.jpg', tekst: 'Hva skal Runar bli når han blir stor?' },
      { fil: 'tog.jpg', tekst: 'Lokfører?' },
      { fil: 'maler.jpg', tekst: 'Maler?' },
      { fil: 'seil.jpg', tekst: 'Kaptein?' },
      { fil: 'grill.jpg', tekst: 'Kokk?' },
      { fil: 'super.jpg', tekst: 'Supermann?' },
      { fil: 'blaaser.jpg', tekst: 'Han ønsker seg en yrkesplan.' },
      { fil: 'klasserom.jpg', tekst: 'Lærer! Ti år til. Så tar du over, KI.' },
    ],
  },
  {
    // Den hemmelige kanalen: trykk 9 to ganger
    nr: 99,
    tv: 'holo',
    tittel: 'Den hemmelige kanalen',
    tid: '99 % ferdig',
    historie:
      'Du fant den! Her går alt jeg nesten ble ferdig med. Denne nettsiden er selvfølgelig på lista. Takk for at du zappet innom.',
    knapp: 'Let etter siste prosent',
    lyd: 'fanfare2',
    bilder: [
      { fil: 'leter.jpg', tekst: 'Gratulerer! Runar leter fortsatt etter den siste prosenten.' },
      { fil: 'leter.jpg', tekst: '99,1 %. Den er ikke under teppet.' },
      { fil: 'leter.jpg', tekst: '99,2 %. Den er ikke bak gardinen heller.' },
    ],
  },
];

/* --------------------------------------------------------------------------
   UTDANNING: lista under «Skole-TV»
   Hver linje: [år, tekst, studiepoeng, farge på ruta]
   -------------------------------------------------------------------------- */
export const UTDANNING = [
  ['2018–2021', 'OsloMet: Bachelor, yrkesfaglærer i service og samferdsel', 180, '#35102a'],
  ['2022', 'OsloMet: Digital kompetanse for lærere', 30, '#a82213'],
  ['2023–2024', 'Universitetet i Agder: IKT og e-læring i klasserom og på nett', 30, '#0d5f59'],
  ['2024', 'Universitetet i Agder: Kunstig intelligens for lærere', 2.5, '#fff1cf'],
  ['2025', 'Gokstad Akademiet: Praktisk programmering og webutvikling. <b>Fire emner, fire A-er</b>', 30, '#23488c'],
];

/* --------------------------------------------------------------------------
   LÅTER: lista som kommer opp når du trykker på «Musikk»
   Hver linje: [fil i mappa «lyd» uten .mp3, tittel]
   -------------------------------------------------------------------------- */
export const LAATER = [
  ['hvamed', 'Hva med nå?'],
  ['snor', 'Det snør, og byen holder pusten'],
  ['funky', 'Ffffunky'],
  ['tamtam', 'Tam-Tam'],
  ['rainbow', 'Rainbow Calling'],
  ['jazz', 'Talkin’ all that jazz'],
  ['steel', 'Steel Guitar'],
];
