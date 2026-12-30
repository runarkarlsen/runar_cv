/* ==========================================================================
   APP.JS – STYRER TV-EN OG RESTEN AV SIDEN
   ==========================================================================
   Innhold:
     1. Oppstart og små hjelpere
     2. Tegne bildene på skjermen
     3. Bytte kanal, bilde og strøm
     4. Lyd: effekter og musikk
     5. Knapper, tastatur og sveip
     6. Programoversikt og studiepoeng
     7. Skjult e-post og telefonnummer
     8. Start av siden og 3D-stua

   Tekster og bilder ligger i kanaler.js, ikke her.
   ========================================================================== */

import { KANALER, UTDANNING } from './kanaler.js';

/* ---------- 1. OPPSTART OG SMÅ HJELPERE ---------------------------------- */

// Kort måte å hente et element på: hent('skjerm') finner id="skjerm" i HTML-en.
const hent = (id) => document.getElementById(id);

// Noen har skrudd av animasjoner på maskinen sin. Da holder vi siden rolig.
const rolig = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Disse TV-ene har bred skjerm (16:9). Resten har gammeldags skjerm (4:3).
const BREDE_TVER = ['lcd', 'led', 'oled', 'holo'];
const erBred = (kanal) => BREDE_TVER.includes(kanal.tv);

let kanal = KANALER[0]; // kanalen som vises nå
let paa = true; // er TV-en på?
let lydPaa = false; // er lyden på? Nettlesere krever at den starter avslått.
const bildeNr = {}; // hvor langt vi har bladd på hver kanal, f.eks. { 1: 3 }

/* ---------- 2. TEGNE BILDENE PÅ SKJERMEN --------------------------------- */

// Skjermen er en SVG (en tegneflate) som er 400 x 300 enheter på gamle TV-er
// og 533 x 300 på brede. Funksjonene her lager innholdet som tekst.

// Ett vanlig bilde som fyller hele skjermen.
const vanligBilde = (b, bredde) =>
  `<image href="bilder/${b.fil}" width="${bredde}" height="300" preserveAspectRatio="xMidYMid slice"/>`;

// En logo midt på lys bakgrunn. Logoen er gjennomsiktig, så bakgrunnen synes.
// Begge logoene får samme høyde, så de blir like store på kanal 6 og 7.
const logo = (b, bredde) => `
  <defs><radialGradient id="lys"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#ffd98a"/></radialGradient></defs>
  <rect width="${bredde}" height="300" fill="url(#lys)"/>
  <image href="bilder/${b.fil}" x="0" y="${140 - bredde * 0.06}" width="${bredde}" height="${bredde * 0.12}"/>`;

// Portrettet på kanal 0, med solstråler som snurrer sakte.
const portrett = (b, bredde) => {
  const midt = bredde / 2;
  let straaler = '';
  for (let i = 0; i < 12; i++) {
    straaler += `<path d="M0 0-42-330H42z" fill="#f3ac1f" transform="rotate(${i * 30})"/>`;
  }
  return `
    <rect width="${bredde}" height="300" fill="#2bb3aa"/>
    <g transform="translate(${midt} 150)"><g class="snurr">${straaler}</g></g>
    <circle cx="${midt}" cy="140" r="112" fill="#d8321f"/>
    <circle cx="${midt}" cy="140" r="101" fill="#fff1cf"/>
    <clipPath id="rund"><circle cx="${midt}" cy="140" r="94"/></clipPath>
    <image href="${b.fil}" x="${midt - 98}" y="46" width="196" height="188" clip-path="url(#rund)"/>`;
};

// Fire bilder på en gang, med hver sin merkelapp.
const fireBilder = (b, bredde) =>
  b.ruter
    .map(([fil, navn], i) => {
      const w = bredde / 2 - 2;
      const x = (i % 2) * (w + 4); // venstre eller høyre
      const y = i > 1 ? 152 : 0; // øverst eller nederst
      return `
      <svg x="${x}" y="${y}" width="${w}" height="148">
        <image href="bilder/${fil}" width="${w}" height="148" preserveAspectRatio="xMidYMid slice"/>
        <rect x="8" y="8" width="${navn.length * 11 + 18}" height="24" rx="5" fill="#120810" fill-opacity=".85"/>
        <text x="17" y="26" font-size="15" fill="#fff" font-family="Bowlby One, Impact, sans-serif">${navn}</text>
      </svg>`;
    })
    .join('');

// Kobler ordet etter «type:» i kanaler.js til riktig funksjon over.
const TEGNERE = { portrett, logo, fire: fireBilder };

// Finner bildet vi har kommet til, og viser det med teksten sin.
function tegn() {
  const nr = (bildeNr[kanal.nr] || 0) % kanal.bilder.length; // begynner forfra etter siste bilde
  const b = kanal.bilder[nr];
  const bredde = erBred(kanal) ? 533.33 : 400;
  const tegner = TEGNERE[b.type] || vanligBilde;

  const flate = hent('bilde');
  flate.setAttribute('viewBox', `0 0 ${bredde} 300`);
  flate.setAttribute('aria-label', `${kanal.tittel}: ${b.tekst}`); // leses opp for blinde
  flate.innerHTML = tegner(b, bredde);
  hent('tekst').textContent = b.tekst;

  // Hent neste bilde i bakgrunnen, så det kommer med en gang ved neste trykk.
  const neste = kanal.bilder[(nr + 1) % kanal.bilder.length];
  if (neste.fil && !neste.type) new Image().src = `bilder/${neste.fil}`;
}

// Tegner svarthvitt «snø» på skjermen når kanalen skifter.
const snoFlate = hent('sno').getContext('2d');
function tegnSno() {
  const punkter = snoFlate.createImageData(100, 75);
  for (let i = 0; i < punkter.data.length; i += 4) {
    const styrke = Math.random() * 230;
    punkter.data[i] = punkter.data[i + 1] = punkter.data[i + 2] = styrke; // rød, grønn og blå
    punkter.data[i + 3] = 255; // helt tett
  }
  snoFlate.putImageData(punkter, 0, 0);
}

let snoKlokke;
function visSno() {
  if (rolig) return;
  let runder = 0;
  clearInterval(snoKlokke);
  hent('skjerm').classList.add('sus');
  tegnSno();
  snoKlokke = setInterval(() => {
    tegnSno();
    if (++runder > 5) {
      clearInterval(snoKlokke);
      hent('skjerm').classList.remove('sus');
    }
  }, 50);
}

/* ---------- 3. BYTTE KANAL, BILDE OG STRØM ------------------------------- */

// 3D-stua (stue3d.js) legger inn sine egne funksjoner her når den er klar.
// Uten 3D er de tomme, og siden virker likevel.
const stue = { kanalByttet() {}, bildeByttet() {}, strommen() {} };

function visKanal(nr, forsteGang = false) {
  kanal = KANALER.find((k) => k.nr === nr) || KANALER[0];
  if (!paa) settStrom(true);

  // Fyll inn tekstene i den lyse boksen.
  hent('kanalnr').textContent = kanal.nr;
  hent('tid').textContent = kanal.tid;
  hent('tittel').textContent = kanal.tittel;
  hent('historie').textContent = kanal.historie;
  hent('gjor').textContent = kanal.knapp;
  hent('skjerm').dataset.tv = kanal.tv; // stil.css bruker denne til å velge utseende

  // Marker riktig knapp på fjernkontrollen.
  document.querySelectorAll('[data-tall]').forEach((knapp) => {
    knapp.setAttribute('aria-current', knapp.dataset.tall === String(kanal.nr));
  });

  tegn();
  if (forsteGang) return;

  visSno();
  spillKanalbytte();
  stue.kanalByttet(kanal);
  // Legg kanalen i adressen, så den kan deles: …/#kanal-4
  history.replaceState(null, '', `#kanal-${kanal.nr}`);
}

// Ett hakk fram (1) eller tilbake (-1). Etter 9 kommer 0.
function steg(retning) {
  if (kanal.nr === 99) return visKanal(retning > 0 ? 0 : 9);
  visKanal((kanal.nr + retning + 10) % 10);
}

function nesteBilde() {
  if (!paa) return settStrom(true);
  bildeNr[kanal.nr] = (bildeNr[kanal.nr] || 0) + 1;
  tegn();
  stue.bildeByttet();
}

// Den røde knappen: starter sendingen på kanal 0, ellers viser den neste bilde.
function rodKnapp() {
  if (kanal.nr === 0 && paa) return visKanal(1);
  nesteBilde();
}

function settStrom(p) {
  paa = p;
  hent('skjerm').classList.toggle('av', !p);
  hent('strom').setAttribute('aria-pressed', p);
  stue.strommen(p);
}

// Kanal 0 blar av seg selv hvert femte sekund.
if (!rolig) {
  setInterval(() => {
    if (kanal.nr === 0 && paa && !document.hidden) {
      bildeNr[0] = (bildeNr[0] || 0) + 1;
      tegn();
    }
  }, 5000);
}

/* ---------- 4. LYD: EFFEKTER OG MUSIKK ----------------------------------- */

let lydmotor; // nettleserens lydmotor, startes når noen trykker på «Lyd»
const lydfiler = {}; // lydene vi allerede har hentet
let spillerNaa = null;

// Spiller en fil fra lyd/fx. Runar har laget lydene selv.
async function spillEffekt(navn, styrke = 0.3) {
  if (!lydPaa || !lydmotor || !navn) return;
  try {
    if (!lydfiler[navn]) {
      const svar = await fetch(`lyd/fx/${navn}.mp3`);
      lydfiler[navn] = await lydmotor.decodeAudioData(await svar.arrayBuffer());
    }
    if (!lydPaa) return;
    if (spillerNaa) spillerNaa.stop();
    const kilde = lydmotor.createBufferSource();
    const volum = lydmotor.createGain();
    volum.gain.value = styrke;
    kilde.buffer = lydfiler[navn];
    kilde.connect(volum).connect(lydmotor.destination);
    kilde.start();
    spillerNaa = kilde;
  } catch (feil) {
    console.warn('Fikk ikke spilt lyden', navn, feil);
  }
}

// Kort sus, og så kanalens egen lyd.
function spillKanalbytte() {
  if (!lydPaa || !lydmotor) return;
  const lengde = lydmotor.sampleRate * 0.28;
  const sus = lydmotor.createBuffer(1, lengde, lydmotor.sampleRate);
  const verdier = sus.getChannelData(0);
  for (let i = 0; i < lengde; i++) verdier[i] = (Math.random() * 2 - 1) * 0.07;
  const kilde = lydmotor.createBufferSource();
  kilde.buffer = sus;
  kilde.connect(lydmotor.destination);
  kilde.start();
  spillEffekt(kanal.lyd);
}

function byttLyd() {
  lydPaa = !lydPaa;
  try {
    lydmotor = lydmotor || new AudioContext();
    lydmotor.resume();
  } catch {
    lydPaa = false; // nettleseren har ikke lyd
  }
  hent('lyd').setAttribute('aria-pressed', lydPaa);
  hent('lyd').textContent = lydPaa ? 'Lyd på' : 'Lyd av';
  spillKanalbytte();
}

// Musikk-knappen spiller reggaelåta «Hva med nå?», som Runar har laget.
function byttMusikk() {
  const musikk = hent('musikkfil');
  if (musikk.paused) {
    musikk.volume = 0.45;
    musikk.play().catch(() => {});
  } else {
    musikk.pause();
  }
  hent('musikk').setAttribute('aria-pressed', !musikk.paused);
}

/* ---------- 5. KNAPPER, TASTATUR OG SVEIP --------------------------------- */

// Tallknappene. To raske 9-ere åpner den hemmelige kanalen.
let forrigeTall = '';
let vent;
function trykkTall(tall) {
  clearTimeout(vent);
  if (forrigeTall === '9' && tall === '9') {
    forrigeTall = '';
    return visKanal(99);
  }
  forrigeTall = tall;
  if (tall !== '9') return visKanal(Number(tall));
  hent('kanalnr').textContent = '9-'; // venter litt, i tilfelle det kommer en 9-er til
  vent = setTimeout(() => {
    forrigeTall = '';
    visKanal(9);
  }, 650);
}

hent('fjern').addEventListener('click', (hendelse) => {
  const knapp = hendelse.target.closest('[data-tall]');
  if (knapp) trykkTall(knapp.dataset.tall);
});
hent('gjor').onclick = rodKnapp;
hent('neste').onclick = () => steg(1);
hent('vri').onclick = () => steg(1);
hent('forrige').onclick = () => steg(-1);
hent('strom').onclick = () => settStrom(!paa);
hent('lyd').onclick = byttLyd;
hent('musikk').onclick = byttMusikk;
hent('opp').onclick = () => scrollTo({ top: 0 });

// Sveip på skjermen bytter kanal, et trykk viser neste bilde.
let sveipStart = null;
hent('skjerm').onpointerdown = (e) => (sveipStart = e.clientX);
hent('skjerm').onpointercancel = () => (sveipStart = null);
hent('skjerm').onpointerup = (e) => {
  if (sveipStart === null) return;
  const lengde = e.clientX - sveipStart;
  sveipStart = null;
  if (Math.abs(lengde) > 40) steg(lengde < 0 ? 1 : -1);
  else if (Math.abs(lengde) < 12) nesteBilde();
};

// Tastaturet: tall 0–9 og pil venstre/høyre.
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (/^\d$/.test(e.key)) trykkTall(e.key);
  else if (e.key === 'ArrowRight') steg(1);
  else if (e.key === 'ArrowLeft') steg(-1);
});

/* ---------- 6. PROGRAMOVERSIKT OG STUDIEPOENG ----------------------------- */

// Lager én knapp for hver kanal som har feltet «linje» i kanaler.js.
hent('program').innerHTML = KANALER.filter((k) => k.linje)
  .map(
    (k) => `
    <li><button data-kanal="${k.nr}">
      <b>${k.tid.replace('2015 til i dag', '2015–i dag')}</b>
      <div><h3>${k.tittel}</h3><span>${k.linje}</span></div>
    </button></li>`,
  )
  .join('');
hent('program').addEventListener('click', (e) => {
  const knapp = e.target.closest('[data-kanal]');
  if (!knapp) return;
  visKanal(Number(knapp.dataset.kanal));
  scrollTo({ top: 0 });
});

// Regner sammen studiepoengene og lager søyle og liste.
const norskTall = (tall) => String(tall).replace('.', ',');
hent('sum').textContent = norskTall(UTDANNING.reduce((sum, u) => sum + u[2], 0));
hent('soyle').innerHTML = UTDANNING.map((u) => `<i style="flex:${u[2]};background:${u[3]}"></i>`).join('');
hent('studier').innerHTML = UTDANNING.map(
  ([aar, tekst, poeng, farge]) => `
    <li><i style="background:${farge}"></i><b>${aar}</b><span>${tekst}</span><strong>${norskTall(poeng)}</strong></li>`,
).join('');

/* ---------- 7. SKJULT E-POST OG TELEFONNUMMER -----------------------------
   Roboter leter gjennom nettsider etter e-postadresser og telefonnumre.
   Derfor står de ikke i klartekst noe sted. De er snudd bak fram og gjort om
   til koder, og settes først sammen når et menneske trykker på knappen.

   Det stopper de fleste roboter, men er ikke en lås: Den som virkelig vil,
   kan finne dem.

   BYTTE ADRESSE ELLER NUMMER? Trykk F12 i nettleseren, velg «Console», skriv
     btoa([...'ny@adresse.no'].reverse().join(''))
   og lim svaret inn mellom fnuttene under.
   -------------------------------------------------------------------------- */
const HEMMELIG = {
  epost: 'b24ubmVzbHJha25laWxpbWFmQHJhbnVy',
  telefon: 'Njc4IDA5IDA5OQ==',
};
const lesHemmelig = (hva) => [...atob(HEMMELIG[hva])].reverse().join('');

document.querySelectorAll('[data-vis]').forEach((knapp) => {
  knapp.addEventListener('click', () => {
    const hva = knapp.dataset.vis;
    const verdi = lesHemmelig(hva);
    const lenke = document.createElement('a');
    lenke.textContent = verdi;
    lenke.href = hva === 'epost' ? `mailto:${verdi}` : `tel:+47${verdi.replaceAll(' ', '')}`;
    knapp.replaceWith(lenke); // knappen blir til en vanlig lenke
    lenke.focus();
  });
});

/* ---------- 8. START AV SIDEN OG 3D-STUA ---------------------------------- */

// Står det #kanal-4 i adressen, åpner vi kanal 4. Ellers kanal 0.
const kanalFraAdressen = () => Number(location.hash.match(/^#kanal-(\d+)$/)?.[1] || 0);
addEventListener('hashchange', () => {
  if (kanalFraAdressen() !== kanal.nr) visKanal(kanalFraAdressen());
});
visKanal(kanalFraAdressen(), true);

// 3D-stua hentes til slutt. Klarer ikke maskinen 3D, brukes den enkle TV-en.
import('./stue3d.js')
  .then((modul) =>
    modul.startStue({
      stue, // her legger 3D-stua inn sine egne funksjoner
      rolig,
      kanalNaa: () => kanal,
      erPaa: () => paa,
      harLyd: () => lydPaa,
      steg,
      nesteBilde,
      byttLyd,
      byttStrom: () => settStrom(!paa),
      spillEffekt,
    }),
  )
  .catch((feil) => console.warn('3D-stua hviler. Vanlig TV brukes i stedet.', feil));
