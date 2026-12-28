/* ==========================================================================
   TVER.JS – ÉN TV FOR HVER TIDSEPOKE
   ==========================================================================
   Hver funksjon her bygger én TV av enkle former: bokser, sylindre og kuler.
   Målene er omtrentlige «meter» i 3D-stua. Midten av TV-en er (0, 0, 0):
     x = høyre/venstre   y = opp/ned   z = fram mot deg/bakover

   Selve TV-bildet er vanlig HTML som ligger BAK 3D-bildet. Derfor har hver TV
   et usynlig «hull» der skjermen skal være, og bildet synes gjennom hullet.

   Hver funksjon gir tilbake:
     skjerm      Hvor hullet er: { x, y, z, b (bredde), h (høyde) }
     oppdater    (valgfri) Kjøres for hvert bilde, for ting som beveger seg.

   Helt nederst ligger EPOKER, lista som kobler navnet i kanaler.js til
   riktig TV, tapet og lysfarge.
   ========================================================================== */

/* «v» er verktøykassa fra stue3d.js. De viktigste verktøyene:
     v.T            three.js, 3D-biblioteket
     v.stoff(farge, valg)               lager en overflate
     v.boks(b, h, d, stoff, x, y, z)    lager en boks
     v.sylinder(topp, bunn, h, stoff, x, y, z)
     v.kule(radius, stoff, x, y, z)
     v.plate(form, dybde, stoff, x, y, z, kant)   lager en plate med runde kanter
     v.rund(b, h, r)  /  v.buet(b, h)   omrisset til en plate / en gammel skjerm
     v.hull(omriss, x, y, z)            hullet der TV-bildet synes
     v.klikk(ting, navn)                gjør en ting trykkbar                     */

/* ---- Deler som flere TV-er bruker ---- */

// En ramme: en plate med hull i midten.
function ramme(v, ytre, indre, dybde, stoff, x, y, z, kant = 0.02) {
  ytre.holes.push(indre);
  return v.plate(ytre, dybde, stoff, x, y, z, kant);
}

// En dreiebryter med rød strek. Gir tilbake gruppa, så den kan snurres.
function bryter(v, x, y, z, r, navn) {
  const g = v.gruppe(x, y, z);
  for (const [radius, stoff, dybde] of [
    [r, v.krom, 0.08],
    [r * 0.8, v.sortPlast, 0.2],
  ]) {
    const skive = v.sylinder(radius * 0.93, radius, 0.16, stoff, 0, 0, dybde, g);
    skive.rotation.x = Math.PI / 2; // sylindre står oppreist, så vi legger dem ned
    v.klikk(skive, navn);
  }
  v.boks(0.045, r * 0.62, 0.03, v.stoff('#d8321f', { emissive: '#d8321f', emissiveIntensity: 0.35 }), 0, r * 0.4, 0.285, g);
  return g;
}

// Strømknapp og lampe. Lampa lyser grønt når TV-en er på.
function stromknapp(v, x, y, z) {
  v.klikk(v.boks(0.26, 0.15, 0.08, v.stoff('#d8321f', { roughness: 0.35 }), x, y, z), 'strom');
  const lampe = v.kule(0.035, v.stoff('#7dff8a', { emissive: '#4dff6a' }), x + 0.32, y, z + 0.03);
  return (paa) => (lampe.material.emissiveIntensity = paa ? 3 : 0);
}

// Et felt med vannrette striper, som ligner et høyttalergitter.
function gitter(v, x, y, z, b, antall, mellomrom = 0.062, stoff = v.sortPlast) {
  for (let i = 0; i < antall; i++) v.boks(b, 0.026, 0.03, stoff, x, y - i * mellomrom, z);
}

// En lav TV-benk som TV-en står på.
function benk(v, stoff, topp, b = 5.2, ben = false) {
  const gulv = v.GULV;
  if (ben) {
    v.boks(b, 0.1, 1.5, stoff, 0, topp - 0.05, -0.75);
    for (const x of [-b / 2 + 0.2, b / 2 - 0.2]) v.boks(0.08, topp - gulv, 1.3, v.krom, x, (topp + gulv) / 2 - 0.05, -0.75);
    v.boks(b - 0.5, 0.06, 1.2, stoff, 0, gulv + 0.35, -0.75);
  } else {
    v.boks(b, topp - gulv - 0.08, 1.5, stoff, 0, (topp + gulv + 0.08) / 2, -0.75);
    for (const x of [-b / 4, b / 4]) v.boks(0.5, 0.03, 0.03, v.krom, x, topp - 0.24, 0.02);
  }
}

/* ---- 1. TREMØBELET (60- og 70-tallet, kanal 0 og 1) ---- */
function tre(v) {
  const { T } = v;
  const skjerm = { x: -0.56, y: 0.085, z: 0.05, b: 3.02, h: 2.265 };

  v.plate(v.rund(4.7, 3.12, 0.34), 1.7, v.treverk, 0, 0, -1.85, 0.09); // kassa
  ramme(v, v.rund(4.42, 2.84, 0.24), v.rund(4.34, 2.76, 0.21, true), 0.05, v.gull, 0, 0, -0.02, 0.012); // gullist
  v.plate(v.rund(4.32, 2.74, 0.2), 0.03, v.stoff('#2a1722', { roughness: 0.55 }), 0, 0, -0.03, 0.012); // front
  v.hull(v.buet(skjerm.b, skjerm.h), skjerm.x, skjerm.y, skjerm.z);
  ramme(v, v.buet(skjerm.b + 0.36, skjerm.h + 0.24), v.buet(skjerm.b, skjerm.h, true), 0.12, v.sortPlast, skjerm.x, skjerm.y, 0.03, 0.055);
  v.glass(skjerm);

  // Panelet til høyre med kanalvelger, volum, høyttaler og strøm
  const px = 1.68;
  v.plate(v.rund(0.86, 2.5, 0.13), 0.03, v.stoff('#c8bda6', { metalness: 0.75, roughness: 0.38 }), px, 0.02, 0, 0.012);
  // Tallene 0–9 rundt kanalvelgeren
  v.skilt(0.86, 0.86, 512, 512, px, 0.74, 0.047, (c, w) => {
    c.translate(w / 2, w / 2);
    c.fillStyle = '#21101a';
    c.font = '46px VT323';
    c.textAlign = 'center';
    for (let i = 0; i < 10; i++) {
      c.save();
      c.rotate((i * Math.PI) / 5);
      c.fillText(i, 0, -205);
      c.restore();
    }
  });
  const kanalbryter = bryter(v, px, 0.74, 0.05, 0.29, 'kanal');
  const lydbryter = bryter(v, px, 0.02, 0.05, 0.21, 'lyd');
  v.tekst('KANAL', px, 1.18, 0.047, 0.62, '#21101a');
  v.tekst('LYD', px, -0.29, 0.047, 0.55, '#21101a');
  gitter(v, px, -0.44, 0.05, 0.62, 8);
  const lampe = stromknapp(v, px - 0.12, -1.06, 0.06);
  v.tekst('KANAL RUNAR', skjerm.x, -1.265, 0.05, 1.05, '#f0c070');

  // Fire skrå bein med messingføtter
  for (const side of [-1, 1]) {
    for (const z of [-0.35, -1.5]) {
      const bein = v.sylinder(0.085, 0.045, 0.95, v.treverk, side * 1.85, -1.95, z);
      bein.rotation.set(z > -1 ? -0.16 : 0.16, 0, side * 0.16);
      const fot = v.sylinder(0.05, 0.045, 0.13, v.gull, side * 1.935, -2.36, z + (z > -1 ? 0.07 : -0.07));
      fot.rotation.copy(bein.rotation);
    }
  }

  // Antenne med to pinner («kaninører»)
  const ant = v.gruppe(0.85, 1.56, -0.95);
  const kuppel = v.legg(new T.SphereGeometry(0.26, 32, 16, 0, 7, 0, Math.PI / 2), v.sortPlast, 0, 0, 0, ant);
  kuppel.scale.y = 0.7;
  const pinner = [-1, 1].map((side) => {
    const g = v.gruppe(0, 0.14, 0, ant);
    const lengde = side < 0 ? 1.35 : 1.55;
    v.sylinder(0.012, 0.02, lengde, v.krom, 0, lengde / 2, 0, g);
    v.kule(0.045, v.stoff('#d8321f'), 0, lengde, 0, g);
    return g;
  });

  return {
    skjerm,
    oppdater({ tid, paa, lyd, hakk, dult }) {
      lampe(paa);
      kanalbryter.rotation.z += (hakk - kanalbryter.rotation.z) * 0.15;
      lydbryter.rotation.z += ((lyd ? -2.1 : 0) - lydbryter.rotation.z) * 0.15;
      pinner.forEach((p, i) => (p.rotation.z = (i ? -0.62 : 0.62) + Math.sin(tid * 15) * 0.16 * dult + Math.sin(tid * 0.8 + i) * 0.012));
    },
  };
}

/* ---- 2. BRUN PLAST MED TRYKKNAPPER (tidlig 80-tall, kanal 2) ---- */
function plast(v) {
  const skjerm = { x: -0.5, y: 0.02, z: 0.05, b: 3.2, h: 2.4 };
  const brun = v.stoff('#4a3527', { roughness: 0.5 });
  const solv = v.stoff('#b9b2a4', { metalness: 0.7, roughness: 0.35 });

  benk(v, v.treverk, -1.56);
  v.plate(v.rund(4.7, 3.0, 0.14), 1.4, brun, 0, 0, -1.5, 0.06);
  v.plate(v.rund(4.5, 2.8, 0.1), 0.05, v.stoff('#241a15', { roughness: 0.45 }), 0, 0, -0.03, 0.015);
  v.hull(v.buet(skjerm.b, skjerm.h), skjerm.x, skjerm.y, skjerm.z);
  ramme(v, v.rund(skjerm.b + 0.26, skjerm.h + 0.22, 0.2), v.buet(skjerm.b, skjerm.h, true), 0.1, solv, skjerm.x, skjerm.y, 0.03, 0.03);
  v.glass(skjerm);

  // Åtte trykknapper, én for hver kanal. Den valgte lyser rødt.
  const px = 1.77;
  v.plate(v.rund(0.72, 2.56, 0.07), 0.03, solv, px, 0, 0.02, 0.012);
  const knapper = [];
  for (let i = 0; i < 8; i++) {
    const knapp = v.boks(0.42, 0.095, 0.07, v.stoff('#1b1216', { emissive: '#ff3a1a', emissiveIntensity: 0 }), px, 1.08 - i * 0.14, 0.08);
    v.klikk(knapp, 'kanal');
    knapper.push(knapp);
  }
  v.klikk(v.boks(0.42, 0.05, 0.08, v.krom, px, -0.14, 0.08), 'lyd'); // skyvebryter for volum
  gitter(v, px, -0.32, 0.06, 0.52, 9);
  const lampe = stromknapp(v, px - 0.12, -1.08, 0.08);
  v.tekst('RUNAR COLOR 83', skjerm.x, -1.335, 0.05, 0.85, '#d9c9a8');

  // Teleskopantenne
  const ant = v.gruppe(1.6, 1.5, -0.8);
  v.sylinder(0.012, 0.022, 1.3, v.krom, 0, 0.62, 0, ant);
  v.kule(0.035, v.krom, 0, 1.28, 0, ant);
  ant.rotation.z = -0.5;

  return {
    skjerm,
    oppdater({ paa, tid, dult }) {
      lampe(paa);
      knapper.forEach((k, i) => (k.material.emissiveIntensity = paa && i === 1 ? 1.6 : 0));
      ant.rotation.z = -0.5 + Math.sin(tid * 15) * 0.12 * dult;
    },
  };
}

/* ---- 3. SVART KUBE MED HØYTTALERE PÅ SIDENE (sent 80-tall, kanal 3) ---- */
function kube(v) {
  const skjerm = { x: 0, y: 0.14, z: 0.05, b: 3.24, h: 2.43 };
  const sort = v.stoff('#17171b', { roughness: 0.42 });
  const stoffM = v.stoff('#2a2a30', { roughness: 1 });

  benk(v, v.stoff('#e9e4da', { roughness: 0.4 }), -1.56);
  v.plate(v.rund(3.56, 3.0, 0.07), 1.5, sort, 0, 0, -1.6, 0.04);
  v.hull(v.buet(skjerm.b, skjerm.h, false, 7), skjerm.x, skjerm.y, skjerm.z);
  ramme(v, v.rund(3.54, 2.98, 0.06), v.rundHullFlyttet(skjerm, 7), 0.09, sort, 0, 0, 0.0, 0.02);
  v.glass(skjerm);

  // Høyttalerne kan løsne fra TV-en, slik de gjorde den gang
  const membraner = [];
  for (const side of [-1, 1]) {
    const x = side * 2.17;
    v.plate(v.rund(0.62, 2.96, 0.05), 1.0, sort, x, 0, -1.1, 0.03);
    v.plate(v.rund(0.52, 2.8, 0.04), 0.03, stoffM, x, 0, -0.04, 0.01);
    for (const [y, r] of [[-0.75, 0.21], [0.05, 0.21], [0.85, 0.11]]) {
      const ring = v.sylinder(r, r, 0.04, v.stoff('#3c3c44', { metalness: 0.5, roughness: 0.4 }), x, y, 0.02);
      const membran = v.sylinder(r * 0.8, r * 0.4, 0.05, v.sortPlast, x, y, 0.045);
      ring.rotation.x = membran.rotation.x = Math.PI / 2;
      membraner.push(membran);
    }
  }
  v.tekst('RUNAR STEREO', -0.95, -1.27, 0.12, 1.0, '#cfd3da');
  for (let i = 0; i < 6; i++) v.klikk(v.boks(0.14, 0.06, 0.05, v.stoff('#3c3c44'), 0.05 + i * 0.19, -1.27, 0.11), i < 3 ? 'kanal' : 'lyd');
  const lampe = stromknapp(v, 1.32, -1.27, 0.1);

  return {
    skjerm,
    oppdater({ tid, paa }) {
      lampe(paa);
      membraner.forEach((m, i) => (m.position.z = 0.045 + (paa ? Math.sin(tid * 18 + i) * 0.006 : 0))); // bassen dunker
    },
  };
}

/* ---- 4. BEIGE REISE-TV MED HÅNDTAK (rundt 1990, kanal 4) ---- */

// Et lite mønster av prikker (korn) eller streker (børstet metall).
// Brukes som «bumpMap»: lyse og mørke punkter blir små humper i overflaten,
// så plast ser ut som plast og ikke som blank lakk.
function humper(v, gjenta, streker = false) {
  const lerret = document.createElement('canvas');
  lerret.width = lerret.height = 256;
  const c = lerret.getContext('2d');
  c.fillStyle = '#808080';
  c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) {
    const lys = 70 + Math.random() * 120;
    c.fillStyle = `rgb(${lys},${lys},${lys})`;
    c.fillRect(Math.random() * 256, Math.random() * 256, streker ? 60 : 2, streker ? 1 : 2);
  }
  const bilde = new v.T.CanvasTexture(lerret);
  bilde.wrapS = bilde.wrapT = v.T.RepeatWrapping;
  bilde.repeat.set(gjenta, gjenta);
  return bilde;
}

function reise(v) {
  const { T } = v;
  const skjerm = { x: -0.5, y: -0.02, z: 0.07, b: 3.04, h: 2.28 };
  const korn = humper(v, 2);
  // Vil du ha en annen farge på TV-en? Bytt fargekoden i «beige».
  const beige = v.stoff('#c9bda2', { roughness: 0.62, bumpMap: korn, bumpScale: 0.6 });
  const mork = v.stoff('#2b2826', { roughness: 0.6, bumpMap: korn, bumpScale: 0.5 });
  const metall = v.stoff('#b5b1a8', { metalness: 0.75, roughness: 0.42, bumpMap: humper(v, 1, true), bumpScale: 0.3 });

  benk(v, v.stoff('#e9e4da', { roughness: 0.4 }), -1.6);
  // Kassa: bakdel og fordel med en mørk skjøt imellom, slik ekte TV-er har
  v.plate(v.rund(4.4, 2.7, 0.3), 0.75, beige, 0, -0.04, -1.45, 0.14);
  v.plate(v.rund(4.5, 2.78, 0.3), 0.04, mork, 0, -0.04, -0.6, 0.02);
  v.plate(v.rund(4.58, 2.86, 0.3), 0.5, beige, 0, -0.04, -0.52, 0.06);
  for (const side of [-1, 1]) v.boks(0.6, 0.07, 0.8, mork, side * 1.5, -1.55, -0.6); // gummiføtter
  v.hull(v.buet(skjerm.b, skjerm.h), skjerm.x, skjerm.y, skjerm.z + 0.03);
  ramme(v, v.rund(skjerm.b + 0.24, skjerm.h + 0.2, 0.16), v.buet(skjerm.b, skjerm.h, true), 0.1, mork, skjerm.x, skjerm.y, 0.05, 0.04);
  v.glass(skjerm);

  // Håndtaket: matt plast med et metallfeste i hver ende
  const hank = v.legg(new T.TorusGeometry(1.1, 0.085, 14, 48, Math.PI), mork, 0, 1.38, -0.55);
  hank.scale.set(1.35, 0.36, 1);
  for (const side of [-1, 1]) v.boks(0.26, 0.12, 0.3, metall, side * 1.485, 1.43, -0.55);

  // Panelet til høyre: radioskala, bryter og høyttaler
  const px = 1.62;
  v.plate(v.rund(0.94, 2.44, 0.08), 0.03, metall, px, -0.04, 0.035, 0.01);
  v.plate(v.rund(0.8, 0.42, 0.04), 0.02, v.stoff('#14110f', { roughness: 0.25 }), px, 0.9, 0.07, 0.01);
  v.tekst('88 92 96 104', px, 0.99, 0.115, 0.68, '#e8d9b0');
  for (let i = 0; i < 17; i++) v.boks(0.008, i % 4 ? 0.05 : 0.09, 0.01, v.stoff('#e8d9b0'), px - 0.32 + i * 0.04, 0.84, 0.11);
  const viser = v.boks(0.016, 0.2, 0.02, v.stoff('#e0572f', { emissive: '#e0572f', emissiveIntensity: 0.6 }), px, 0.83, 0.12);
  const kanalbryter = bryter(v, px, 0.34, 0.09, 0.24, 'kanal');
  // Høyttaleren: mange små, mørke hull i metallet. Trykk på den for lyd av/på.
  v.klikk(v.sylinder(0.38, 0.38, 0.02, metall, px, -0.42, 0.08), 'lyd').rotation.x = Math.PI / 2;
  for (let ring = 0; ring < 7; ring++) {
    for (let i = 0; i < (ring ? ring * 6 : 1); i++) {
      const a = (i / (ring * 6 || 1)) * Math.PI * 2;
      const lite = v.sylinder(0.018, 0.018, 0.01, v.stoff('#0d0b0a'), px + Math.cos(a) * ring * 0.055, -0.42 + Math.sin(a) * ring * 0.055, 0.092);
      lite.rotation.x = Math.PI / 2;
    }
  }
  const lampe = stromknapp(v, px - 0.12, -1.06, 0.1);

  // Teleskopantenne: tynnere og tynnere ledd
  const ant = v.gruppe(-1.7, 1.36, -1.0);
  [0.03, 0.022, 0.014].forEach((r, i) => v.sylinder(r, r, 0.62, v.krom, 0, 0.3 + i * 0.6, 0, ant));
  v.kule(0.035, v.krom, 0, 1.82, 0, ant);

  // Rund sløyfeantenne bak
  const slyng = v.legg(new T.TorusGeometry(0.42, 0.014, 8, 48), v.krom, 1.75, 1.9, -1.0);

  return {
    skjerm: { ...skjerm, z: skjerm.z + 0.03 },
    oppdater({ tid, paa, hakk, dult }) {
      lampe(paa);
      viser.position.x = px + Math.sin(tid * 0.4) * 0.31; // leter etter Radio Sjøboden
      kanalbryter.rotation.z += (hakk - kanalbryter.rotation.z) * 0.15;
      slyng.rotation.y = Math.sin(tid * 14) * 0.3 * dult;
      ant.rotation.z = 0.55 + Math.sin(tid * 15) * 0.1 * dult;
    },
  };
}

/* ---- 5. STOR SØLVGRÅ BOKS (90-tallet, kanal 5) ---- */
function solv(v) {
  const skjerm = { x: 0, y: 0.17, z: 0.06, b: 3.44, h: 2.58 };
  const graa = v.stoff('#b4b8c0', { metalness: 0.55, roughness: 0.36 });
  const mork = v.stoff('#2c2f36', { roughness: 0.5 });

  benk(v, v.stoff('#8fb0b8', { metalness: 0.2, roughness: 0.1, transparent: true, opacity: 0.75 }), -1.66, 4.8, true);
  v.plate(v.rund(4.3, 3.2, 0.12), 0.5, graa, 0, 0, -0.6, 0.07);
  v.plate(v.rund(3.6, 2.6, 0.5), 1.0, mork, 0, 0.05, -1.7, 0.2); // den tunge baksiden
  v.hull(v.buet(skjerm.b, skjerm.h, false, 9), skjerm.x, skjerm.y, skjerm.z);
  ramme(v, v.rund(skjerm.b + 0.26, skjerm.h + 0.22, 0.1), v.buet(skjerm.b, skjerm.h, true, 9), 0.09, mork, skjerm.x, skjerm.y, 0.0, 0.025);
  v.glass(skjerm, 0.05); // flatere glass enn før

  for (const side of [-1, 1]) for (let i = 0; i < 17; i++) v.boks(0.035, 1.9, 0.03, mork, side * 1.98 + (i % 3) * 0.07 - 0.07, 0.1, 0.0);
  v.tekst('RUNAR FLATRON 100 Hz', 0, -1.35, 0.03, 1.7, '#4a4e58');
  for (let i = 0; i < 4; i++) v.klikk(v.kule(0.055, v.krom, 1.0 + i * 0.17, -1.35, 0.02), i < 2 ? 'kanal' : 'lyd');
  const lampe = stromknapp(v, -1.75, -1.35, 0.01);
  return { skjerm, oppdater: ({ paa }) => lampe(paa) };
}

/* ---- Felles for de flate TV-ene: tynn plate, hull og ramme ---- */
function flatskjerm(v, s, kant, dybde, stoff, bunn = kant) {
  const b = s.b + kant * 2;
  const h = s.h + kant + bunn;
  const y = s.y + (kant - bunn) / 2;
  v.plate(v.rund(b, h, Math.min(0.06, kant)), dybde, v.stoff('#15161a', { roughness: 0.5 }), s.x, y, s.z - dybde - 0.03, 0.01);
  v.hull(v.rund(s.b, s.h, 0.001), s.x, s.y, s.z);
  const indre = v.rund(s.b, s.h, 0.001, true, 0, s.y - y);
  ramme(v, v.rund(b, h, Math.min(0.08, kant + 0.01)), indre, 0.05, stoff, s.x, y, s.z - 0.035, 0.008);
  v.gjenskinn(s);
}

/* ---- Fjernkontrollen ---- */
// De nye TV-ene har ingen knapper på forsiden, akkurat som i virkeligheten.
// Derfor ligger det en fjernkontroll på et lite bord foran dem. Alle knappene virker.
// framtid = true gir en gjennomsiktig utgave som svever, uten bord.
function fjernkontroll(v, framtid = false) {
  const { T } = v;
  const g = v.gruppe(0, framtid ? -1.62 : -1.72, 0.95);
  g.rotation.x = -0.62; // vippes bakover, så knappene peker mot deg

  // Selve kassa
  const kasse = framtid
    ? v.stoff('#10314a', { transparent: true, opacity: 0.75, emissive: '#0d6a80', emissiveIntensity: 0.5, roughness: 0.2 })
    : v.stoff('#121317', { roughness: 0.85 });
  g.add(v.plate(v.rund(3.06, 0.78, 0.2), 0.12, kasse, 0, 0, -0.14, 0.04));

  // Tegner et tegn eller et ord på en gjennomsiktig flate.
  const trykk = (b, h, tegn, x, y, z, forelder) => {
    const lerret = document.createElement('canvas');
    lerret.width = 256;
    lerret.height = Math.round((256 * h) / b);
    const c = lerret.getContext('2d');
    c.fillStyle = c.strokeStyle = framtid ? '#c9fbff' : '#f4f1ea';
    c.lineWidth = 20;
    c.lineCap = c.lineJoin = 'round';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    tegn(c);
    const bilde = new T.CanvasTexture(lerret);
    bilde.colorSpace = T.SRGBColorSpace;
    bilde.anisotropy = 8;
    const flate = new T.Mesh(new T.PlaneGeometry(b, h), new T.MeshBasicMaterial({ map: bilde, transparent: true, depthWrite: false, toneMapped: false }));
    flate.position.set(x, y, z);
    forelder.add(flate);
  };
  const strek = (c, punkter) => {
    c.beginPath();
    punkter.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  };

  // [hva knappen gjør, ord under, plass, farge, tegning]
  const knapper = [
    ['strom', 'AV/PÅ', -1.2, '#c62b1c', (c) => {
      c.beginPath();
      c.arc(128, 136, 66, -0.9, Math.PI + 0.9);
      c.stroke();
      strek(c, [[128, 50], [128, 122]]);
    }],
    ['lyd', 'LYD', -0.6, '#2c2e36', (c) => {
      c.beginPath();
      [[52, 102], [90, 102], [136, 62], [136, 194], [90, 154], [52, 154]].forEach(([x, y]) => c.lineTo(x, y));
      c.fill();
      for (const r of [36, 72]) {
        c.beginPath();
        c.arc(142, 128, r, -0.7, 0.7);
        c.stroke();
      }
    }],
    ['kanalNed', 'KANAL −', 0, '#2c2e36', (c) => strek(c, [[152, 70], [92, 128], [152, 186]])],
    ['kanal', 'KANAL +', 0.6, '#2c2e36', (c) => strek(c, [[104, 70], [164, 128], [104, 186]])],
    ['bilde', 'BILDE', 1.2, '#0f8f86', (c) => {
      c.strokeRect(54, 72, 148, 112);
      strek(c, [[60, 176], [106, 122], [138, 156], [160, 136], [196, 172]]);
    }],
  ].map(([navn, ord, x, farge, tegning]) => {
    const knapp = v.legg(new T.CylinderGeometry(0.2, 0.22, 0.12, 40), v.stoff(farge, { roughness: 0.8, emissive: farge, emissiveIntensity: framtid ? 0.3 : 0 }), x, 0.09, 0.07, g);
    knapp.rotation.x = Math.PI / 2;
    v.klikk(knapp, navn);
    const topp = v.gruppe(0, 0.063, 0, knapp);
    topp.rotation.x = -Math.PI / 2; // tegnet ligger flatt oppå knappen
    trykk(0.3, 0.3, tegning, 0, 0, 0, topp);
    trykk(0.56, 0.14, (c) => {
      c.font = '800 46px Figtree, Arial, sans-serif';
      c.fillText(ord, 128, 34);
    }, x, -0.25, 0.025, g);
    // En usynlig, større flate rundt knappen gjør den lett å treffe med fingeren.
    const flate = new T.Mesh(new T.PlaneGeometry(0.58, 0.76), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    flate.position.set(x, 0, 0.02);
    flate.userData.knapp = knapp;
    g.add(flate);
    v.klikk(flate, navn);
    return knapp;
  });

  // Lampa som blinker rødt når du trykker, som på en ekte fjernkontroll
  const diode = v.kule(0.035, v.stoff('#5a1410', { emissive: '#ff2a12', emissiveIntensity: 0 }), 0, 0.4, -0.04, g);

  if (!framtid) {
    // Et lite bord, og en kile som holder fjernkontrollen på skrå
    v.boks(3.7, 0.07, 1.1, v.treverk, 0, -2.02, 0.95);
    v.boks(2.5, 0.2, 0.3, v.sortPlast, 0, -1.9, 0.82);
    for (const x of [-1.7, 1.7]) for (const z of [0.5, 1.4]) v.boks(0.07, 0.38, 0.07, v.krom, x, -2.23, z);
  }

  // Kjøres for hvert bilde: knappen spretter opp igjen etter et trykk.
  return () => {
    let mest = 0;
    knapper.forEach((k) => {
      const nede = (k.userData.nede = (k.userData.nede || 0) * 0.86);
      k.position.z = 0.07 - nede * 0.06;
      mest = Math.max(mest, nede);
    });
    diode.material.emissiveIntensity = mest * 5;
  };
}

/* ---- 6. FØRSTE FLATSKJERM, SØLV OG SVART (rundt 2004, kanal 6) ---- */
function lcd(v) {
  const skjerm = { x: 0, y: 0.2, z: 0.05, b: 4.2, h: 2.3625 };
  const solvM = v.stoff('#c9ccd2', { metalness: 0.6, roughness: 0.28 });
  benk(v, v.stoff('#5a3a28', { roughness: 0.45 }), -1.66);
  flatskjerm(v, skjerm, 0.16, 0.3, v.sortPlast, 0.2);
  // Sølvfarget høyttaler under hele skjermen
  v.plate(v.rund(4.5, 0.26, 0.12), 0.24, solvM, 0, -1.31, -0.2, 0.03);
  gitter(v, -1.3, -1.27, 0.08, 1.5, 3, 0.045, v.stoff('#6a6e78'));
  gitter(v, 1.3, -1.27, 0.08, 1.5, 3, 0.045, v.stoff('#6a6e78'));
  v.tekst('RUNAR LCD', 0, -1.31, 0.085, 0.8, '#3a3d45');
  const fot = v.sylinder(0.95, 1.05, 0.07, solvM, 0, -1.62, -0.35); // oval fot
  fot.scale.z = 0.5;
  v.boks(0.5, 0.25, 0.14, solvM, 0, -1.48, -0.35);
  const lampe = v.kule(0.022, v.stoff('#4db4ff', { emissive: '#4db4ff' }), 2.1, -1.31, 0.08);
  const fjern = fjernkontroll(v);
  return {
    skjerm,
    oppdater({ paa }) {
      lampe.material.emissiveIntensity = paa ? 3 : 0;
      fjern();
    },
  };
}

/* ---- 7. TYNN LED-TV PÅ TO FØTTER (2018, kanal 7) ---- */
function led(v) {
  const skjerm = { x: 0, y: 0.06, z: 0.04, b: 4.6, h: 2.5875 };
  benk(v, v.stoff('#f1ece2', { roughness: 0.35 }), -1.62, 5.6);
  flatskjerm(v, skjerm, 0.045, 0.1, v.stoff('#202227', { metalness: 0.6, roughness: 0.3 }), 0.08);
  for (const side of [-1, 1]) {
    for (const retning of [-1, 1]) {
      const fot = v.boks(0.05, 0.05, 0.62, v.krom, side * 1.75, -1.48, -0.05 + retning * 0.22);
      fot.rotation.x = retning * 0.45; // danner en omvendt V
    }
  }
  return { skjerm, oppdater: fjernkontroll(v) };
}

/* ---- 8. NESTEN BARE BILDE, MED LYS BAK (i dag, kanal 8) ---- */
function oled(v) {
  const { T } = v;
  const skjerm = { x: 0, y: 0.1, z: 0.03, b: 4.84, h: 2.7225 };
  benk(v, v.stoff('#2b2d33', { roughness: 0.4 }), -1.7, 6.2);
  flatskjerm(v, skjerm, 0.014, 0.04, v.stoff('#0c0d10', { metalness: 0.7, roughness: 0.25 }));
  // Lydplanke og liten fot
  v.plate(v.rund(2.7, 0.13, 0.06), 0.28, v.stoff('#1b1c21', { roughness: 0.9 }), 0, -1.6, 0.05, 0.02);
  v.boks(1.3, 0.05, 0.6, v.stoff('#0c0d10', { metalness: 0.6, roughness: 0.3 }), 0, -1.67, -0.3);
  v.boks(0.6, 0.45, 0.05, v.stoff('#0c0d10', { metalness: 0.6, roughness: 0.3 }), 0, -1.45, -0.12);
  const fjern = fjernkontroll(v);

  // Lyset på veggen bak: en myk, farget glød som skifter sakte
  const glod = new T.Mesh(
    new T.PlaneGeometry(9.5, 6.4),
    new T.MeshBasicMaterial({ map: v.mykFlekk(), transparent: true, depthWrite: false, blending: T.AdditiveBlending }),
  );
  glod.position.set(0, 0.1, -2.2);
  v.tv.add(glod);
  return {
    skjerm,
    oppdater({ tid, paa }) {
      fjern();
      glod.material.color.setHSL((0.48 + Math.sin(tid * 0.15) * 0.18 + 1) % 1, 0.8, 0.5);
      glod.material.opacity = paa ? 0.75 + Math.sin(tid * 0.7) * 0.1 : 0;
    },
  };
}

/* ---- 9. SVEVENDE HOLOGRAM (framtiden, kanal 9 og 99) ---- */
function holo(v) {
  const { T } = v;
  const skjerm = { x: 0, y: 0.18, z: 0, b: 4.3, h: 2.41875 };
  const lys = (farge) => new T.MeshBasicMaterial({ color: farge, toneMapped: false });
  const cyan = lys('#5ff0ff');
  const rosa = lys('#ff6ae6');
  const { b, h, x, y } = skjerm;
  v.hull(v.rund(b, h, 0.12), x, y, 0);
  v.gjenskinn(skjerm);

  // Lysende rammer i flere lag. Når du flytter musa, glir lagene mot hverandre
  // og gir dybde. Det er dette som gir 3D-følelsen.
  const lag = [];
  [[-0.9, 0.82, rosa, 0.012], [-0.45, 0.92, cyan, 0.012], [0, 1.015, cyan, 0.022], [0.42, 1.09, rosa, 0.012], [0.85, 1.16, cyan, 0.009]].forEach(([z, skala, farge, tykk]) => {
    const g = v.gruppe(x, y, z);
    const B = b * skala;
    const H = h * skala;
    // Bare hjørnene, så bildet i midten er fritt
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        const del = z === 0 ? 0.5 : 0.14; // rammen rundt selve bildet er hel
        const m1 = v.boks(B * del, tykk, tykk, farge, sx * (B / 2 - (B * del) / 2), (sy * H) / 2, 0, g);
        const m2 = v.boks(tykk, H * del, tykk, farge, (sx * B) / 2, sy * (H / 2 - (H * del) / 2), 0, g);
        m1.castShadow = m2.castShadow = false;
      }
    }
    lag.push(g);
  });

  // Projektoren på gulvet, med ringer og en lyskjegle opp mot bildet
  const gulv = v.GULV;
  const metall = v.stoff('#1a1d29', { metalness: 0.8, roughness: 0.25 });
  v.sylinder(1.15, 1.35, 0.14, metall, 0, gulv + 0.12, -0.3);
  v.sylinder(0.7, 0.9, 0.12, metall, 0, gulv + 0.24, -0.3);
  const ringer = [1.2, 0.78, 0.5].map((r, i) => {
    const ring = v.legg(new T.TorusGeometry(r, 0.022, 8, 64), i % 2 ? rosa : cyan, 0, gulv + 0.2 + i * 0.07, -0.3);
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = false;
    return ring;
  });
  const kjegle = new T.Mesh(
    new T.CylinderGeometry(2.0, 0.5, 1.15, 48, 1, true),
    new T.MeshBasicMaterial({ color: '#3fd8ff', transparent: true, opacity: 0.1, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }),
  );
  kjegle.position.set(0, gulv + 0.85, -0.3);
  kjegle.scale.z = 0.35;
  v.tv.add(kjegle);

  // Lyspunkter som svever rundt bildet
  const antall = 70;
  const punkter = [];
  for (let i = 0; i < antall; i++) {
    const p = v.kule(0.012 + (i % 4) * 0.006, i % 3 ? cyan : rosa, 0, 0, 0);
    p.castShadow = false;
    punkter.push(p);
  }

  const fjern = fjernkontroll(v, true); // svever, den også

  return {
    skjerm,
    svever: true, // stue3d.js lar TV-en duve opp og ned
    oppdater({ tid, paa }) {
      fjern();
      lag.forEach((g, i) => {
        g.visible = paa;
        if (i !== 2) g.scale.setScalar(1 + Math.sin(tid * 1.1 + i) * 0.012);
      });
      ringer.forEach((r, i) => r.scale.setScalar(1 + Math.sin(tid * 2 + i * 1.3) * 0.05));
      kjegle.material.opacity = paa ? 0.09 + Math.sin(tid * 3) * 0.02 : 0;
      punkter.forEach((p, i) => {
        const a = i * 2.4 + tid * (0.1 + (i % 5) * 0.03);
        const r = 2.45 + (i % 7) * 0.09;
        p.visible = paa;
        p.position.set(Math.cos(a) * r, 0.18 + Math.sin(a) * r * 0.58, Math.sin(a * 2 + i) * 0.8);
      });
    },
  };
}

/* --------------------------------------------------------------------------
   EPOKER: navnene du kan bruke etter «tv:» i kanaler.js.
     bygg     Funksjonen over som bygger TV-en.
     tapet    Tapetet på veggen (se TAPETER i stue3d.js).
     lys      Fargen på lyset som skjermen kaster ut i rommet.
   -------------------------------------------------------------------------- */
export const EPOKER = {
  tre: { bygg: tre, tapet: 'sirkler', lys: '#ffc46a' },
  plast: { bygg: plast, tapet: 'striper', lys: '#ffb27a' },
  kube: { bygg: kube, tapet: 'pastell', lys: '#6a9aff' },
  reise: { bygg: reise, tapet: 'pastell', lys: '#ff8ac0' },
  solv: { bygg: solv, tapet: 'svamp', lys: '#8aa8ff' },
  lcd: { bygg: lcd, tapet: 'rolig', lys: '#ffe08a', fjern: true },
  led: { bygg: led, tapet: 'rolig', lys: '#ffb27a', fjern: true },
  oled: { bygg: oled, tapet: 'spiler', lys: '#8affc0', fjern: true },
  holo: { bygg: holo, tapet: 'framtid', lys: '#5ff0ff', fjern: true },
};
