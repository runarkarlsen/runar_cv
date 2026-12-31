/* ==========================================================================
   STUE3D.JS – STUA I 3D
   ==========================================================================
   Bruker three.js, et ferdig bibliotek for 3D i nettleseren.

   Innhold:
     1. Lerret, kamera og scene
     2. Verktøykassa som bygger former
     3. Lys
     4. Rommet: tapeter, gulv, lampe, planter og bilder på veggen
     5. TV-ene: hentes fra tver.js og byttes når kanalen skifter
     6. Popkornet når siden åpner
     7. Plassering: legger TV-bildet nøyaktig bak hullet i 3D-TV-en
     8. Mus og berøring
     9. Tegningen, som gjentas opptil 60 ganger i sekundet

   VIL DU ENDRE NOE?
     Farger på tapet:     TAPETER i del 4.
     Bilder på veggen:    VEGGBILDER i del 4.
     Hvordan TV-ene ser ut: tver.js.
     Overflater:          bildene i mappa stua. De som slutter på _n er relieff,
                          og de som slutter på _r er hvor blank flaten er.

   Romlyset i stua/rom.png er laget av et ekte 360-graders bilde av et rom
   («Lebombo» fra Poly Haven, fritt å bruke, CC0). Resten av bildene i mappa er
   laget med et program for denne siden.
   ========================================================================== */

import * as T from './three.module.min.js';
import { EPOKER } from './tver.js';

const VEGGBILDER = [
  // [bilde i mappa bilder, x, y, bredde, høyde, hvor skjevt det henger]
  ['voss.jpg', -4.55, 1.75, 1.25, 0.95, 0.05],
  ['stjernehopp.jpg', -6.05, 1.3, 1.15, 0.88, -0.04],
  ['tog2.jpg', -4.75, 0.45, 1.05, 0.8, -0.03],
  ['svane.jpg', 6.6, 2.6, 1.2, 0.9, 0.04],
  ['gull.jpg', 8.1, 2.1, 1.1, 0.84, -0.05],
];

const GULV = -2.42; // høyden på gulvet
const POPKORN = 30; // antall popkorn når siden åpner. Sett til 0 for å slå av.
const POPKORN_TID = 2; // hvor mange sekunder hvert popkorn er i lufta

// Mobiler og nettbrett får en lett utgave av stua: enklere flater, færre skygger,
// ingen popkorn og 30 bilder i sekundet. Ellers kan grafikkbrikka gå tom for minne.
const LETT = matchMedia('(pointer: coarse)').matches || innerWidth <= 860 || (navigator.deviceMemory || 8) <= 3;

// Lakkert overflate. Den lette utgaven hopper over selve lakklaget.
const fysisk = ({ clearcoat, clearcoatRoughness, ...resten }) =>
  LETT ? new T.MeshStandardMaterial(resten) : new T.MeshPhysicalMaterial({ clearcoat, clearcoatRoughness, ...resten });

/* «app» er forbindelsen til app.js: hvilken kanal som vises, om TV-en er på osv. */
export async function startStue(app) {
  const hent = (id) => document.getElementById(id);
  const stue = document.querySelector('.stue');
  const plass = document.querySelector('.tv'); // ruta der TV-en skal stå
  const skjerm = hent('skjerm'); // HTML-skjermen med bildet

  /* ---------- 1. LERRET, KAMERA OG SCENE ---------- */

  const lerret = document.createElement('canvas');
  lerret.className = 'rom3d';
  lerret.setAttribute('aria-hidden', 'true');

  const maler = new T.WebGLRenderer({ canvas: lerret, antialias: true, alpha: true, powerPreference: LETT ? 'default' : 'high-performance' });
  let skarphet = LETT ? 1.5 : 1.75; // høyeste oppløsning. Senkes hvis maskinen strever
  maler.shadowMap.enabled = true;
  maler.shadowMap.type = T.PCFSoftShadowMap;
  maler.toneMapping = T.ACESFilmicToneMapping; // mykere overgang mellom lys og mørke
  maler.toneMappingExposure = 1.1;
  maler.setClearColor(0, 0);

  // Vent på skriftene, ellers blir teksten på TV-ene feil.
  await Promise.all(['40px "Bowlby One"', '40px VT323'].map((f) => document.fonts.load(f).catch(() => {})));

  // Hent overflatene før vi bygger. Mangler et bilde, bruker vi bare fargen i stedet.
  const flater = {};
  const hentBilde = new T.TextureLoader();
  await Promise.all(
    (LETT ? ['tre', 'gulv'] : ['tre', 'tre_n', 'gulv', 'gulv_n', 'gulv_r', 'vegg_n', 'vev_n', 'teppe_n']).map(async (navn) => {
      try {
        const t = await hentBilde.loadAsync(`stua/${navn}.jpg`);
        if (LETT) {
          // Halv størrelse bruker en fjerdedel av minnet
          const lite = document.createElement('canvas');
          lite.width = lite.height = 512;
          lite.getContext('2d').drawImage(t.image, 0, 0, 512, 512);
          t.image = lite;
        }
        t.wrapS = t.wrapT = T.RepeatWrapping;
        t.anisotropy = LETT ? 2 : 8;
        if (!navn.includes('_')) t.colorSpace = T.SRGBColorSpace;
        flater[navn] = t;
      } catch {
        flater[navn] = null;
      }
    }),
  );
  // Samme bilde med en annen størrelse på mønsteret
  const flate = (navn, bort, opp) => {
    if (!flater[navn]) return null;
    const t = flater[navn].clone();
    t.repeat.set(bort, opp);
    return t;
  };

  const scene = new T.Scene();
  const kamera = new T.PerspectiveCamera(30, 1, 0.1, 80);

  /* ---------- 2. VERKTØYKASSA ---------- */

  // Lager en overflate: farge, ruhet (roughness) og metall (metalness).
  const stoff = (farge, valg = {}) => new T.MeshStandardMaterial({ color: farge, roughness: 0.75, ...valg });
  const lakk = (farge) => fysisk({ color: farge, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 });

  // Lager et bilde ved å tegne på et lite lerret. Brukes til tapet, gulv og skilt.
  const tegnet = (b, h, tegn, gjenta) => {
    const c = document.createElement('canvas');
    c.width = b;
    c.height = h;
    tegn(c.getContext('2d'), b, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = LETT ? 2 : 8;
    if (gjenta) {
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(...gjenta);
    }
    return t;
  };

  // «tvNaa» er TV-en som bygges akkurat nå. Former havner der hvis ikke annet er sagt.
  let tvNaa = scene;
  const klikkbare = [];

  const legg = (form, overflate, x = 0, y = 0, z = 0, forelder = tvNaa) => {
    const ting = new T.Mesh(form, overflate);
    ting.position.set(x, y, z);
    ting.castShadow = ting.receiveShadow = true;
    forelder.add(ting);
    return ting;
  };
  const boks = (b, h, d, s, x, y, z, f) => legg(new T.BoxGeometry(b, h, d), s, x, y, z, f);
  const kule = (r, s, x, y, z, f) => legg(new T.SphereGeometry(r, 20, 14), s, x, y, z, f);
  const sylinder = (topp, bunn, h, s, x, y, z, f) => legg(new T.CylinderGeometry(topp, bunn, h, 40), s, x, y, z, f);
  const gruppe = (x, y, z, forelder = tvNaa) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    forelder.add(g);
    return g;
  };

  // Firkant med runde hjørner. somHull = true når den skal være et hull i en annen form.
  const rund = (b, h, r, somHull = false, dx = 0, dy = 0) => {
    const f = somHull ? new T.Path() : new T.Shape();
    const x = b / 2;
    const y = h / 2;
    f.moveTo(dx - x + r, dy - y);
    f.lineTo(dx + x - r, dy - y);
    f.quadraticCurveTo(dx + x, dy - y, dx + x, dy - y + r);
    f.lineTo(dx + x, dy + y - r);
    f.quadraticCurveTo(dx + x, dy + y, dx + x - r, dy + y);
    f.lineTo(dx - x + r, dy + y);
    f.quadraticCurveTo(dx - x, dy + y, dx - x, dy + y - r);
    f.lineTo(dx - x, dy - y + r);
    f.quadraticCurveTo(dx - x, dy - y, dx - x + r, dy - y);
    return f;
  };

  // Den buede formen på gamle bilderør. Høyere tall for «n» gir firkantet form.
  const buet = (b, h, somHull = false, n = 4.6, dx = 0, dy = 0) => {
    const f = somHull ? new T.Path() : new T.Shape();
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const x = dx + (Math.sign(c) * Math.abs(c) ** (2 / n) * b) / 2;
      const y = dy + (Math.sign(s) * Math.abs(s) ** (2 / n) * h) / 2;
      if (i) f.lineTo(x, y);
      else f.moveTo(x, y);
    }
    return f;
  };

  // Gir en flat form tykkelse og avrundede kanter.
  const plate = (form, dybde, s, x, y, z, kant = 0.05) =>
    legg(
      new T.ExtrudeGeometry(form, { depth: dybde, bevelThickness: kant, bevelSize: kant, bevelOffset: -kant, bevelSegments: 4, curveSegments: 16 }),
      s, x, y, z,
    );

  // Gjør en ting trykkbar. Navnet avgjør hva som skjer (se del 8).
  const klikk = (ting, navn) => {
    ting.userData.navn = navn;
    klikkbare.push(ting);
    return ting;
  };

  // Hullet: «maler» helt gjennomsiktig, slik at HTML-skjermen bak synes.
  const hull = (form, x, y, z) => {
    const h = new T.Mesh(
      new T.ShapeGeometry(form),
      new T.MeshBasicMaterial({ color: 0, opacity: 0, transparent: true, blending: T.NoBlending, toneMapped: false }),
    );
    h.position.set(x, y, z);
    h.renderOrder = 1;
    tvNaa.add(h);
    klikk(h, 'skjerm');
  };

  // Et skilt der vi tegner selv, og en enklere variant med bare tekst.
  const skilt = (b, h, pb, ph, x, y, z, tegn) => {
    const s = new T.Mesh(new T.PlaneGeometry(b, h), new T.MeshStandardMaterial({ map: tegnet(pb, ph, tegn), transparent: true, roughness: 0.5 }));
    s.position.set(x, y, z);
    tvNaa.add(s);
  };
  const tekst = (ord, x, y, z, bredde, farge) =>
    skilt(bredde, bredde * 0.16, 1000, 160, x, y, z, (c, w, h) => {
      c.fillStyle = farge;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `${Math.min(110, 1300 / ord.length)}px "Bowlby One"`;
      c.fillText(ord, w / 2, h / 2);
    });

  // Glasset på gamle TV-er. Dette er en «shader», et lite program som kjører på
  // skjermkortet. Det tegner speilbildet av et vindu og en lampe i det buede glasset.
  const glassStoff = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneFactor,
    blendSrcAlpha: T.ZeroFactor,
    blendDstAlpha: T.OneFactor,
    uniforms: { styrke: { value: 1 }, blink: { value: 0 } },
    vertexShader: `
      varying vec3 n, v; varying vec2 u;
      void main() {
        u = uv;
        n = normalize(mat3(modelMatrix) * normal);
        vec4 w = modelMatrix * vec4(position, 1.);
        v = normalize(w.xyz - cameraPosition);
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      varying vec3 n, v; varying vec2 u; uniform float styrke, blink;
      float rute(vec2 p, vec2 b, float e) { vec2 d = abs(p) - b; return 1. - smoothstep(-e, e, max(d.x, d.y)); }
      void main() {
        vec3 N = normalize(n), R = reflect(v, N);
        vec2 p = R.xy / max(.18, R.z), vp = p - vec2(-.72, .52), lp = p - vec2(.75, .3);
        float vindu = rute(vp, vec2(.34, .36), .02) * (1. - rute(vp, vec2(.018, .5), .006)) * (1. - rute(vp, vec2(.5, .018), .006));
        float lampe = exp(-dot(lp, lp) * 26.);
        float kant = pow(1. - max(dot(-v, N), 0.), 3.);
        vec3 c = vec3(.95, .97, 1.) * vindu * .2 + vec3(1., .66, .3) * lampe * .42 + vec3(.5, .55, .7) * kant * .5;
        c += vec3(.8, .95, 1.) * blink * exp(-pow((u.y - .5) * mix(60., 2., blink), 2.)); /* hvitt blink ved kanalbytte */
        gl_FragColor = vec4(c * styrke, 0.);
      }`,
  });
  // Buet glass foran en gammel skjerm. «bul» er hvor mye det buler ut.
  const glass = (s, bul = 0.13) => {
    const form = new T.PlaneGeometry(s.b, s.h, 40, 30);
    const p = form.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i) / (s.b / 2);
      const b = p.getY(i) / (s.h / 2);
      p.setZ(i, bul * (1 - a * a * 0.62) * (1 - b * b * 0.62));
    }
    form.computeVertexNormals();
    const g = new T.Mesh(form, glassStoff);
    g.position.set(s.x, s.y, s.z - 0.03);
    g.renderOrder = 3;
    tvNaa.add(g);
  };
  // Flate skjermer får bare det hvite blinket ved kanalbytte, og litt skinn i kantene.
  const gjenskinn = (s) => glass({ ...s, z: s.z + 0.032 }, 0.012);

  // En myk, rund lysflekk. Brukes til lyset bak OLED-TV-en.
  const mykFlekk = () =>
    tegnet(256, 256, (c) => {
      const g = c.createRadialGradient(128, 128, 20, 128, 128, 128);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.45, '#888');
      g.addColorStop(1, '#000');
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
    });

  // Valnøtt med lakk
  const treverk = fysisk({
    color: flater.tre ? '#ffffff' : '#7f3f18', map: flate('tre', 0.3, 0.42),
    normalMap: flate('tre_n', 0.3, 0.42), normalScale: new T.Vector2(0.35, 0.35),
    roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.14,
  });
  const krom = stoff('#e8e2d6', { metalness: 1, roughness: 0.2 });
  const gull = stoff('#e0a84a', { metalness: 1, roughness: 0.28 });
  const sortPlast = lakk('#1b1216');

  /* ---------- 3. LYS ---------- */

  // Et ekte rom rundt oss, som speiler seg i lakk, metall og glass. Bildet er pakket
  // slik at øverste halvdel er farger og nederste halvdel er lysstyrke. Da kan et
  // vindu være mange ganger lysere enn det hviteste hvite i et vanlig bilde.
  try {
    const bilde = await new T.ImageLoader().loadAsync('stua/rom.png');
    const w = bilde.width, h = bilde.height / 2;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h * 2;
    const penn = c.getContext('2d', { willReadFrequently: true });
    penn.drawImage(bilde, 0, 0);
    const p = penn.getImageData(0, 0, w, h * 2).data;
    const lys = new Uint16Array(w * h * 4);
    for (let i = 0; i < w * h; i++) {
      const rad = h - 1 - Math.floor(i / w); // three.js teller nedenfra
      const ut = (rad * w + (i % w)) * 4;
      const styrke = 2 ** (p[(i + w * h) * 4] - 128) / 255;
      for (let k = 0; k < 3; k++) lys[ut + k] = T.DataUtils.toHalfFloat(p[i * 4 + k] * styrke);
      lys[ut + 3] = T.DataUtils.toHalfFloat(1);
    }
    const kart = new T.DataTexture(lys, w, h, T.RGBAFormat, T.HalfFloatType);
    kart.mapping = T.EquirectangularReflectionMapping;
    kart.magFilter = kart.minFilter = T.LinearFilter;
    kart.needsUpdate = true;
    scene.environment = new T.PMREMGenerator(maler).fromEquirectangular(kart).texture;
    scene.environmentRotation.y = 2.5; // vinduet bak oss, litt til venstre
    scene.environmentIntensity = 0.42;
  } catch (feil) {
    console.warn('Romlyset mangler', feil);
  }
  const romlys = new T.HemisphereLight('#ffe9c8', '#5a3a30', 0.5); // jevnt lys overalt
  scene.add(romlys);
  const taklys = new T.SpotLight('#ffe2bd', 150, 30, 0.62, 0.8, 1.7); // lager skyggene
  taklys.position.set(-5.5, 7.5, 8.5);
  taklys.target.position.set(0.4, -0.6, -0.6);
  taklys.castShadow = true;
  taklys.shadow.mapSize.setScalar(LETT ? 1024 : 2048);
  maler.shadowMap.autoUpdate = false; // skyggene tegnes på nytt bare når noe flyttes, se visTv
  taklys.shadow.bias = -0.0006;
  taklys.shadow.normalBias = 0.02;
  taklys.shadow.radius = 5;
  scene.add(taklys, taklys.target);

  // Sola gjennom et vindu bak oss. Bildet under er vinduet: fire ruter med sprosser,
  // og skyggen av noen blader utenfor.
  const sol = new T.SpotLight('#ffd49a', 260, 40, 0.3, 0.25, 1.5);
  sol.position.set(-9.5, 6.4, 11);
  sol.target.position.set(1.5, 0.1, -2.7);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  sol.shadow.bias = -0.0008;
  sol.shadow.normalBias = 0.03;
  sol.shadow.radius = 4;
  sol.map = tegnet(512, 512, (c, w) => {
    c.fillStyle = '#000';
    c.fillRect(0, 0, w, w);
    c.filter = 'blur(5px)';
    c.fillStyle = '#fff';
    for (const [x, y] of [[96, 84], [264, 84], [96, 262], [264, 262]]) c.fillRect(x, y, 152, 164);
    c.filter = 'blur(7px)';
    c.fillStyle = 'rgba(0,0,0,.62)';
    for (let i = 0; i < 26; i++) {
      c.save();
      c.translate(300 + Math.sin(i * 2.1) * 130, 120 + ((i * 37) % 190));
      c.rotate(i * 1.7);
      c.beginPath();
      c.ellipse(0, 0, 30, 9, 0, 0, 7);
      c.fill();
      c.restore();
    }
  });
  if (!LETT) scene.add(sol, sol.target);
  const lampelys = new T.PointLight('#ff9a4a', 14, 9, 1.8);
  const skjermlys = new T.PointLight('#7fd8ff', 16, 9, 1.6);
  skjermlys.position.set(-0.5, -0.1, 1.7);
  scene.add(lampelys, skjermlys);

  /* ---------- 4. ROMMET ---------- */

  const rom = gruppe(0, 0, 0, scene);

  // Litt korn, så flatene ikke ser ut som plast
  const korn = (c, w, h, antall = 4000) => {
    c.globalAlpha = 0.05;
    for (let i = 0; i < antall; i++) {
      c.fillStyle = i % 2 ? '#000' : '#fff';
      c.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    c.globalAlpha = 1;
  };

  // Ett tapet for hver tid. Hvert tapet er en firkant på 512 x 512 som gjentas.
  const TAPETER = {
    // 60- og 70-tallet: store sirkler
    sirkler: () => tegnet(512, 512, (c, w) => {
      c.fillStyle = '#d39a3c';
      c.fillRect(0, 0, w, w);
      const sirkel = (x, y, r, f) => {
        c.fillStyle = f;
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
      };
      for (const [x, y] of [[128, 128], [384, 128], [128, 384], [384, 384]]) {
        sirkel(x, y, 126, '#c27a2a');
        sirkel(x, y, 94, '#e8c682');
        sirkel(x, y, 60, '#b5552a');
        sirkel(x, y, 28, '#efdcae');
      }
      korn(c, w, w);
    }, [22, 6.5]),
    // Tidlig 80-tall: brune og beige striper
    striper: () => tegnet(512, 512, (c, w) => {
      ['#d9b48a', '#b9834f', '#e8cfa8', '#8d5a34', '#e8cfa8', '#c79562', '#d9b48a', '#a56f42'].forEach((f, i) => {
        c.fillStyle = f;
        c.fillRect(i * 64, 0, 64, w);
      });
      korn(c, w, w);
    }, [15, 4]),
    // Sent 80-tall: lyst med små fargeklatter
    pastell: () => tegnet(512, 512, (c, w) => {
      c.fillStyle = '#f3dfe0';
      c.fillRect(0, 0, w, w);
      const farger = ['#4fb8b0', '#ef7f9c', '#f2b84b', '#7a86d6'];
      for (let i = 0; i < 22; i++) {
        c.save();
        c.translate((i * 197) % 480 + 16, (i * 131) % 480 + 16);
        c.rotate(i * 1.3);
        c.strokeStyle = c.fillStyle = farger[i % 4];
        c.lineWidth = 9;
        if (i % 3 === 0) {
          c.beginPath();
          c.moveTo(-22, 0);
          c.lineTo(-8, -12);
          c.lineTo(8, 8);
          c.lineTo(22, -6);
          c.stroke();
        } else if (i % 3 === 1) c.fillRect(-9, -9, 18, 18);
        else {
          c.beginPath();
          c.arc(0, 0, 10, 0, 7);
          c.fill();
        }
        c.restore();
      }
    }, [13, 3.8]),
    // 90-tallet: svampmalt vegg
    svamp: () => tegnet(512, 512, (c, w) => {
      c.fillStyle = '#8fb3a8';
      c.fillRect(0, 0, w, w);
      for (let i = 0; i < 900; i++) {
        c.globalAlpha = 0.12;
        c.fillStyle = i % 2 ? '#c9dcd2' : '#6d9488';
        c.beginPath();
        c.arc(Math.random() * w, Math.random() * w, 6 + Math.random() * 16, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
    }, [9, 2.7]),
    // 2000-tallet: rolig malt vegg
    rolig: () => tegnet(256, 256, (c, w) => {
      c.fillStyle = '#c9c0ae';
      c.fillRect(0, 0, w, w);
      korn(c, w, w, 2500);
    }, [12, 3.5]),
    // I dag: mørke trespiler
    spiler: () => tegnet(512, 512, (c, w) => {
      c.fillStyle = '#17130f';
      c.fillRect(0, 0, w, w);
      for (let i = 0; i < 8; i++) {
        const g = c.createLinearGradient(i * 64, 0, i * 64 + 44, 0);
        g.addColorStop(0, '#5e4531');
        g.addColorStop(0.5, '#86654a');
        g.addColorStop(1, '#4c3727');
        c.fillStyle = g;
        c.fillRect(i * 64, 0, 44, w);
      }
      korn(c, w, w);
    }, [16, 3]),
    // Framtiden: mørkt rom med lysende rutenett
    framtid: () => tegnet(512, 512, (c, w) => {
      c.fillStyle = '#141433';
      c.fillRect(0, 0, w, w);
      c.strokeStyle = '#3b4fb8';
      c.lineWidth = 3;
      for (let i = 0; i <= 4; i++) {
        c.beginPath();
        c.moveTo(i * 128, 0);
        c.lineTo(i * 128, w);
        c.moveTo(0, i * 128);
        c.lineTo(w, i * 128);
        c.stroke();
      }
      c.fillStyle = '#9adfff';
      for (let i = 0; i < 9; i++) c.fillRect(((i * 3) % 4) * 128 - 4, ((i * 5) % 4) * 128 - 4, 9, 9);
    }, [14, 4]),
  };
  const ferdigeTapeter = {}; // tapetene lages første gang de trengs
  const veggstoff = stoff('#ffffff', { roughness: 0.88, normalMap: flate('vegg_n', 26, 7.7), normalScale: new T.Vector2(0.5, 0.5), envMapIntensity: 0.7 });
  const settTapet = (navn) => {
    veggstoff.map = ferdigeTapeter[navn] = ferdigeTapeter[navn] || TAPETER[navn]();
    veggstoff.needsUpdate = true;
  };
  legg(new T.PlaneGeometry(44, 13), veggstoff, 0, 3.4, -2.75, rom);
  boks(44, 0.42, 0.12, stoff('#e9e0cd', { roughness: 0.4 }), 0, GULV + 0.2, -2.68, rom); // gulvlist
  boks(44, 0.05, 0.16, stoff('#e9e0cd', { roughness: 0.4 }), 0, GULV + 0.03, -2.64, rom);

  // Eikeparkett med relieff og blanke flekker
  const gulv = legg(
    new T.PlaneGeometry(44, 13),
    stoff(flater.gulv ? '#ffffff' : '#6b4426', {
      map: flate('gulv', 11, 3.25), normalMap: flate('gulv_n', 11, 3.25), roughnessMap: flate('gulv_r', 11, 3.25), roughness: 0.95, envMapIntensity: 1.5,
    }),
    0, GULV, 3.6, rom,
  );
  gulv.rotation.x = -Math.PI / 2;

  // Rundt teppe med ringer
  const teppebilde = tegnet(512, 512, (c, w) => {
    ['#a93a24', '#cf7134', '#e9dcc0', '#3f8f89', '#3d1f33', '#cf972f'].forEach((f, i) => {
      c.fillStyle = f;
      c.beginPath();
      c.arc(w / 2, w / 2, w / 2 - i * 42, 0, 7);
      c.fill();
    });
    korn(c, w, w, 9000);
  });
  sylinder(3.5, 3.5, 0.05, stoff('#fff', { roughness: 1, map: teppebilde, normalMap: flate('teppe_n', 3, 3), normalScale: new T.Vector2(1.6, 1.6), envMapIntensity: 0.4 }), 0, GULV + 0.03, 1.2, rom).scale.z = 0.62;

  // Stålampa. Trykk på skjermen for å slå den av og på.
  const lampe = gruppe(-3.45, GULV, -1.2, rom);
  sylinder(0.36, 0.4, 0.07, gull, 0, 0.04, 0, lampe);
  sylinder(0.03, 0.03, 3.7, gull, 0, 1.9, 0, lampe);
  // Pæra skinner sterkest gjennom stoffet på midten
  const lampeglod = tegnet(8, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    [[0, '#7a4a26'], [0.35, '#e8b482'], [0.6, '#fff0d8'], [0.8, '#eab586'], [1, '#8a5630']].forEach(([p, f]) => g.addColorStop(p, f));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  const lampeskjerm = legg(
    new T.CylinderGeometry(0.42, 0.72, 0.8, 40, 1, true),
    stoff('#e08a4a', { emissive: '#ff8a3a', emissiveMap: lampeglod, side: T.DoubleSide, roughness: 0.95, normalMap: flate('vev_n', 12, 3) }),
    0, 3.95, 0, lampe,
  );
  lampeskjerm.castShadow = false;
  klikk(lampeskjerm, 'lampe');
  lampelys.position.set(-3.45, GULV + 3.9, -1.1);

  // Potteplanter. Bladene er bøyd, og har årer og blank overflate.
  const blader = [];
  const bladbilde = tegnet(256, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    [[0, '#2c5a2a'], [0.45, '#4c8440'], [0.5, '#8fb668'], [0.55, '#4a8040'], [1, '#28532a']].forEach(([p, f]) => g.addColorStop(p, f));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      const y = h - 20 - i * 32;
      for (const side of [-1, 1]) {
        c.strokeStyle = 'rgba(176,206,130,.5)';
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(w / 2, y);
        c.quadraticCurveTo(w / 2 + side * 70, y - 24, w / 2 + side * 128, y - 78);
        c.stroke();
        c.strokeStyle = 'rgba(12,34,12,.28)';
        c.lineWidth = 7;
        c.beginPath();
        c.moveTo(w / 2, y + 14);
        c.quadraticCurveTo(w / 2 + side * 70, y - 8, w / 2 + side * 128, y - 60);
        c.stroke();
      }
    }
    korn(c, w, h, 3000);
  });
  // Et blad er et rutenett som smalner i endene, brettes langs midten og henger ned i spissen.
  const bladform = (heng) => {
    const f = new T.PlaneGeometry(1, 1, 8, 16);
    const p = f.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) * 2; // -1 til 1 på tvers
      const t = p.getY(i) + 0.5; // 0 ved stilken, 1 i spissen
      const b = 0.36 * Math.sin(Math.PI * t ** 0.72) ** 0.8;
      const bolge = Math.sin(t * 17 + u * 2) * 0.018 * Math.abs(u);
      p.setXYZ(i, u * b, t * 1.15 * (1 - heng * 0.25 * t), Math.abs(u) * b * 0.42 + bolge - heng * t * t * 0.62);
    }
    f.computeVertexNormals();
    return f;
  };
  const bladformer = [bladform(0.35), bladform(0.7), bladform(1.05)];
  const bladstoff = ['#ffffff', '#d6e8c8', '#b6d4b0'].map(
    (f) => fysisk({ color: f, map: bladbilde, side: T.DoubleSide, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.4 }),
  );
  const stilkstoff = stoff('#5f8a48', { roughness: 0.6 });
  const plante = (x, z, hoyde) => {
    const g = gruppe(x, GULV, z, rom);
    // Potte av glasert keramikk, dreid i ett stykke
    const profil = [[0, 0], [0.27, 0], [0.3, 0.03], [0.4, 0.5], [0.42, 0.6], [0.41, 0.64], [0.37, 0.64], [0.35, 0.56], [0, 0.55]].map(([a, b]) => new T.Vector2(a, b));
    legg(new T.LatheGeometry(profil, 48), fysisk({ color: '#d9cbb0', roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.2 }), 0, 0, 0, g);
    sylinder(0.355, 0.355, 0.02, stoff('#2c1c12', { roughness: 1, normalMap: flate('teppe_n', 1, 1) }), 0, 0.575, 0, g);
    for (let i = 0; i < 15; i++) {
      const lengde = hoyde * (0.4 + ((i * 5) % 7) / 9);
      const retning = gruppe(0, 0.56, 0, g);
      retning.rotation.y = i * 2.4;
      const stilk = gruppe(0, 0, 0, retning);
      stilk.rotation.x = 0.16 + ((i * 3) % 5) * 0.12;
      sylinder(0.012, 0.022, lengde, stilkstoff, 0, lengde / 2, 0, stilk);
      const b = legg(bladformer[i % 3], bladstoff[(i * 2) % 3], 0, lengde - 0.03, 0, stilk);
      b.rotation.set(0.5 + (i % 4) * 0.12, Math.PI * 0 + ((i % 3) - 1) * 0.35, 0);
      b.scale.setScalar(0.72 + (i % 4) * 0.13);
      blader.push({ stilk, hvile: stilk.rotation.x, i });
    }
  };
  plante(-5.1, -1.5, 1.7);
  plante(6.6, -1.6, 2.2);

  // Myke skygger der ting møtes. Det er slike som får et rom til å se ekte ut.
  const mykSkygge = (b, h, styrke, x, y, z, flatt = false) => {
    const m = new T.Mesh(
      new T.PlaneGeometry(b, h),
      new T.MeshBasicMaterial({ map: skyggebilde, color: '#000', transparent: true, opacity: styrke, depthWrite: false, toneMapped: false }),
    );
    m.position.set(x, y, z);
    if (flatt) m.rotation.x = -Math.PI / 2;
    rom.add(m);
    return m;
  };
  const skyggebilde = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const p = c.getContext('2d');
    const g = p.createRadialGradient(64, 64, 4, 64, 64, 64);
    [[0, 1], [0.35, 0.72], [0.7, 0.22], [1, 0]].forEach(([sted, a]) => g.addColorStop(sted, `rgba(255,255,255,${a})`));
    p.fillStyle = g;
    p.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  })();
  mykSkygge(7.4, 3.2, 0.72, 0, GULV + 0.062, -0.75, true); // under TV-en
  mykSkygge(7.6, 6, 0.42, 0.25, -0.35, -2.735); // på veggen bak TV-en
  mykSkygge(70, 1.5, 0.6, 0, GULV + 0.008, -2.5, true); // der veggen møter gulvet
  mykSkygge(70, 1.3, 0.35, 0, GULV + 0.5, -2.74);
  mykSkygge(1.5, 1.2, 0.6, -5.1, GULV + 0.012, -1.5, true); // under plantene og lampa
  mykSkygge(1.5, 1.2, 0.6, 6.6, GULV + 0.012, -1.6, true);
  mykSkygge(1.2, 1, 0.55, -3.45, GULV + 0.012, -1.2, true);

  // Innrammede bilder på veggen
  const bildelaster = new T.TextureLoader();
  VEGGBILDER.forEach(([fil, x, y, b, h, skjev]) => {
    const g = gruppe(x, y, -2.66, rom);
    g.rotation.z = skjev;
    mykSkygge(b + 0.75, h + 0.75, 0.5, x + 0.05, y - 0.08, -2.74);
    boks(b + 0.18, h + 0.18, 0.07, treverk, 0, 0, 0, g);
    boks(b + 0.08, h + 0.08, 0.075, stoff('#fff6e2'), 0, 0, 0.002, g);
    bildelaster.load(`bilder/${fil}`, (t) => {
      t.colorSpace = T.SRGBColorSpace;
      legg(new T.PlaneGeometry(b, h), fysisk({ color: '#d8d8d8', map: t, roughness: 0.5, clearcoat: 0.8, clearcoatRoughness: 0.05 }), 0, 0, 0.045, g);
    });
  });

  // Diskokule til den hemmelige kanalen
  const disko = gruppe(2.6, 7.5, 0.3, scene);
  legg(
    new T.IcosahedronGeometry(0.46, 4),
    new T.MeshStandardMaterial({ color: '#fff', metalness: 0.8, roughness: 0.22, flatShading: true, envMapIntensity: 4, emissive: '#8fa3b8', emissiveIntensity: 0.22 }),
    0, 0, 0, disko,
  );
  sylinder(0.012, 0.012, 6, krom, 0, 3.4, 0, disko);

  /* ---------- 5. TV-ENE ---------- */

  // Verktøykassa som tver.js får bruke
  const verktoy = {
    T, GULV, stoff, lakk, legg, boks, kule, sylinder, gruppe, plate, rund, buet, klikk, hull, skilt, tekst, glass, gjenskinn, mykFlekk,
    treverk, krom, gull, sortPlast,
    rundHullFlyttet: (s, n) => buet(s.b, s.h, true, n, s.x, s.y),
    get tv() { return tvNaa; },
  };

  const ferdigeTver = {}; // hver TV bygges første gang den trengs
  let tv; // TV-en som vises nå: { gruppe, skjerm, oppdater, epoke, ... }

  // Bygger TV-en hvis den ikke finnes fra før.
  function hentTv(navn) {
    if (!ferdigeTver[navn]) {
      const g = new T.Group();
      scene.add(g);
      tvNaa = g; // alt som bygges nå, havner i denne gruppa
      const deler = EPOKER[navn].bygg(verktoy);
      tvNaa = scene;
      ferdigeTver[navn] = { navn, gruppe: g, epoke: EPOKER[navn], ...deler };
    }
    return ferdigeTver[navn];
  }

  function visTv(navn) {
    if (tv && tv.navn === navn) return;
    if (tv) {
      tv.gruppe.visible = false;
      // Frigjør minnet til den gamle TV-en. Den hentes fram igjen når den trengs.
      if (LETT) {
        tv.gruppe.traverse((ting) => {
          ting.geometry?.dispose();
          ting.material?.map?.dispose();
        });
      }
    }
    tv = hentTv(navn);
    tv.gruppe.visible = true;
    maler.shadowMap.needsUpdate = true;
    settTapet(tv.epoke.tapet);
    // Nye TV-er har ingen knapper. Der ligger fjernkontrollen klar i stedet for hintet.
    hint.hidden = !!tv.epoke.fjern;

    // Brede TV-er trenger bredere HTML-skjerm. Høyden er alltid 600.
    skjermBredde = Math.round((600 * tv.skjerm.b) / tv.skjerm.h);
    skjerm.style.width = `${skjermBredde}px`;
    // Hjørnene på hullet, med bitte litt ekstra så det ikke blir glipper
    const { x, y, z, b, h } = tv.skjerm;
    hjorner = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => new T.Vector3(x + sx * (b / 2 + 0.01), y + sy * (h / 2 + 0.01), z));
  }
  let skjermBredde = 800;
  let hjorner = [];

  /* ---------- 6. POPKORNET ---------- */

  const popkorn = [];
  function kastPopkorn(antall) {
    if (app.rolig || LETT) return;
    const form = new T.SphereGeometry(0.06, 10, 8);
    const lyst = stoff('#fff1cf', { roughness: 0.45 });
    const gult = stoff('#ffd062', { roughness: 0.45 });
    for (let i = 0; i < antall; i++) {
      const g = gruppe((Math.random() - 0.5) * 1.9, (Math.random() - 0.5) * 1.2, 0.3, scene);
      // Fire små kuler klumpet sammen ser ut som et popkorn
      [[0.04, 0, 0, lyst], [-0.04, 0.02, 0.02, lyst], [0, 0.05, -0.03, gult], [0, -0.03, 0.04, lyst]].forEach(([x, y, z, s]) => (legg(form, s, x, y, z, g).castShadow = false));
      g.scale.setScalar(0.01);
      g.visible = false;
      popkorn.push({
        g,
        vent: i * 0.025,
        alder: 0,
        fart: new T.Vector3((Math.random() - 0.5) * 4.4, 1.4 + Math.random() * 3.2, 2.2 + Math.random() * 3.4),
        spinn: Math.random() * 8 - 4,
      });
    }
  }
  function flyttPopkorn(d) {
    for (let i = popkorn.length - 1; i >= 0; i--) {
      const p = popkorn[i];
      if ((p.vent -= d) > 0) continue;
      p.g.visible = true;
      p.alder += d;
      p.fart.y -= 6.4 * d; // tyngdekraften
      p.g.position.addScaledVector(p.fart, d);
      if (p.g.position.y < GULV + 0.12 && p.fart.y < 0) {
        p.g.position.y = GULV + 0.12; // spretter litt på gulvet
        p.fart.multiplyScalar(0.7);
        p.fart.y *= -0.5;
      }
      p.g.rotation.x += p.spinn * d;
      p.g.rotation.z += p.spinn * d;
      p.g.scale.setScalar(Math.max(0.001, Math.min(1, p.alder * 4.5) * Math.min(1, Math.max(0, (POPKORN_TID - p.alder) * 2.2))));
      if (p.alder > POPKORN_TID) {
        scene.remove(p.g);
        popkorn.splice(i, 1);
      }
    }
  }

  /* ---------- 7. PLASSERING ---------- */

  const AVSTAND = 10.2; // fra kameraet til TV-en
  let bredde = 1, hoyde = 1; // størrelsen på 3D-bildet
  let midtX = 0, midtY = 0, plassBredde = 1; // hvor på siden TV-en skal stå

  // Måler siden på nytt når vinduet endrer størrelse.
  const mal = () => {
    const s = stue.getBoundingClientRect();
    const p = plass.getBoundingClientRect();
    bredde = Math.round(s.width);
    hoyde = Math.round(innerWidth <= 860 ? p.bottom - s.top + 26 : s.height); // på mobil stopper stua under TV-en
    midtX = p.left - s.left + p.width / 2;
    midtY = p.top - s.top + p.height * 0.575;
    plassBredde = p.width;
    lerret.style.width = `${bredde}px`;
    lerret.style.height = `${hoyde}px`;
    // Store skjermer får litt lavere oppløsning, så det aldri blir for mange punkter å tegne.
    const tak = Math.sqrt((LETT ? 1.2e6 : 2.6e6) / (bredde * hoyde));
    maler.setPixelRatio(Math.min(devicePixelRatio || 1, skarphet, tak));
    maler.setSize(bredde, hoyde, false);
    vekk(1);
  };

  // Stiller kameraet slik at TV-en fyller plassen sin.
  const stillKamera = () => {
    kamera.fov = (2 * Math.atan((5 * hoyde) / (2 * AVSTAND * plassBredde)) * 180) / Math.PI;
    kamera.aspect = bredde / hoyde;
    kamera.setViewOffset(bredde, hoyde, bredde / 2 - midtX, hoyde / 2 - midtY, bredde, hoyde);
    kamera.updateProjectionMatrix();
  };

  // Vrir HTML-skjermen så den passer nøyaktig bak hullet. Vi regner ut hvor de
  // fire hjørnene havner på siden, og lager en CSS-transform som treffer dem.
  const punkt = new T.Vector3();
  let sistVridd = '';
  const leggSkjerm = () => {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = hjorner.map((hj) => {
      punkt.copy(hj).applyMatrix4(tv.gruppe.matrixWorld).project(kamera);
      return [((punkt.x + 1) / 2) * bredde, ((1 - punkt.y) / 2) * hoyde];
    });
    const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3;
    const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
    const n = dx1 * dy2 - dx2 * dy1;
    const g = (dx3 * dy2 - dx2 * dy3) / n;
    const h = (dx1 * dy3 - dx3 * dy1) / n;
    const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3;
    const d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
    const W = skjermBredde, H = 600;
    const vridd = `matrix3d(${a / W},${d / W},0,${g / W},${b / H},${e / H},0,${h / H},0,0,1,0,${x0},${y0},0,1)`;
    if (vridd !== sistVridd) skjerm.style.transform = sistVridd = vridd;
  };

  /* ---------- 8. MUS OG BERØRING ---------- */

  // Stua tegnes for fullt bare når noe rører seg. Ellers hviler den.
  let vaakenTil = 0;
  function vekk(sekunder) {
    vaakenTil = Math.max(vaakenTil, performance.now() + sekunder * 1000);
  }

  let musX = 0, musY = 0, harMus = false; // musas plass, fra -1 til 1
  let folgerFinger = 0; // sekunder igjen som kameraet følger fingeren
  let trykk = null;
  let lampePaa = true;
  const strale = new T.Raycaster();
  const peker = new T.Vector2();

  let truffet; // tingen strålen traff sist

  // Sender en tenkt stråle fra kameraet gjennom musepekeren, og ser hva den treffer.
  const treff = (e) => {
    const r = lerret.getBoundingClientRect();
    peker.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    strale.setFromCamera(peker, kamera);
    const synlige = klikkbare.filter((k) => {
      for (let f = k; f; f = f.parent) if (!f.visible) return false;
      return true;
    });
    truffet = strale.intersectObjects(synlige, false)[0]?.object;
    return truffet?.userData.navn || '';
  };

  let sistSjekket = 0;
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      harMus = true;
      musX = (e.clientX / innerWidth) * 2 - 1;
      musY = (e.clientY / innerHeight) * 2 - 1;
      if (e.timeStamp - sistSjekket < 50) return; // sjekker hva musa peker på 20 ganger i sekundet
      sistSjekket = e.timeStamp;
      if (e.target === lerret) lerret.style.cursor = treff(e) ? 'pointer' : '';
    } else if (trykk) {
      musX = Math.max(-1, Math.min(1, trykk.musX + (e.clientX - trykk.x) / 160));
      folgerFinger = 2.5;
      vekk(0.5);
    }
  }, { passive: true });

  lerret.onpointerdown = (e) => (trykk = { x: e.clientX, y: e.clientY, navn: treff(e), musX });
  lerret.onpointercancel = () => (trykk = null);
  lerret.onpointerup = (e) => {
    if (!trykk) return;
    vekk(1.5);
    const dx = e.clientX - trykk.x;
    const dy = e.clientY - trykk.y;
    const { navn } = trykk;
    trykk = null;
    if (navn === 'skjerm' && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) return app.steg(dx < 0 ? 1 : -1); // sveip
    if (Math.hypot(dx, dy) > 12) return; // dro i stedet for å trykke
    if (navn === 'skjerm') app.nesteBilde();
    if (truffet) (truffet.userData.knapp || truffet).userData.nede = 1; // knappen trykkes ned
    if (navn === 'bilde') app.nesteBilde();
    if (navn === 'kanalNed') app.steg(-1);
    if (navn === 'kanal') app.steg(1);
    if (navn === 'lyd') app.byttLyd();
    if (navn === 'strom') app.byttStrom();
    if (navn === 'lampe') {
      lampePaa = !lampePaa;
      app.spillEffekt(lampePaa ? 'hopp' : 'glid');
    }
  };

  /* ---------- 9. TEGNINGEN ---------- */

  let dult = 0; // hvor mye TV-en rister, minker av seg selv
  let blink = 0; // hvitt blink på skjermen
  let hakk = 0; // hvor langt kanalbryteren er vridd

  // app.js kaller disse når noe skjer med TV-en.
  app.stue.kanalByttet = (kanal) => {
    visTv(kanal.tv);
    hakk -= (Math.PI * 2) / 10;
    dult = 0.35;
    blink = 1;
    vekk(1.8);
  };
  app.stue.bildeByttet = () => {
    dult = 0.1;
    vekk(0.8);
  };
  app.stue.strommen = () => {
    blink = 1;
    vekk(1.5);
  };

  // Sett 3D-bildet inn på siden, og flytt HTML-skjermen bak det.
  stue.prepend(lerret);
  stue.insertBefore(skjerm, lerret);
  hent('bred').append(hent('lyd'), hent('strom'));
  const hint = document.createElement('p');
  hint.className = 'hint3d';
  hint.textContent = 'Trykk på skjermen, vri på knappene og prøv lampa';
  plass.append(hint);
  document.documentElement.classList.add('d3'); // slår på 3D-reglene i stil.css
  visTv(app.kanalNaa().tv);
  mal();
  new ResizeObserver(mal).observe(stue);

  // Tegner bare når stua synes på skjermen, for å spare strøm.
  let synlig = true;
  let forrige = performance.now();
  new IntersectionObserver((e) => {
    synlig = e[0].isIntersecting;
    forrige = performance.now();
  }).observe(lerret);

  // Går mykt fra a mot b. Høyere k går raskere.
  const mykt = (a, b, k, d) => a + (b - a) * (1 - Math.exp(-k * d));

  let tid = 0, inn = app.rolig ? 1 : 0, kamX = 0, kamY = 0, lampestyrke = 1;
  let treghet = 0.02, malt = 0, kvalitet = 0;
  const lysfarge = new T.Color(EPOKER[app.kanalNaa().tv].lys);
  const maalfarge = new T.Color();

  const tegnRamme = (naa, fullFart = false) => {
    const ekte = (naa - forrige) / 1000;
    const d = Math.min(0.1, Math.max(0, ekte)); // sekunder siden forrige bilde
    forrige = naa;
    tid += d;

    // Går det tregt på maskinen, senker vi oppløsningen i inntil tre trinn.
    if (fullFart && ekte > 0 && ekte < 0.3) {
      treghet = treghet * 0.93 + ekte * 0.07;
      if (++malt > 35 && treghet > (LETT ? 0.043 : 0.025) && kvalitet < 3) {
        kvalitet++;
        malt = 0;
        treghet = 0.02;
        skarphet = Math.min(maler.getPixelRatio(), skarphet) * 0.78;
        mal();
      }
    }

    // Kameraet: glir inn ved start, og følger så musa.
    inn = Math.min(1, inn + d / 1.7);
    const start = (1 - inn) ** 3;
    folgerFinger -= d;
    let maalX = musX, maalY = musY;
    if (app.rolig) maalX = maalY = 0;
    else if (LETT && folgerFinger < 0) maalX = maalY = 0; // på mobil står kameraet i ro
    else if (!harMus && folgerFinger < 0) {
      maalX = Math.sin(tid * 0.5) * 0.62; // uten mus svinger det sakte av seg selv
      maalY = Math.sin(tid * 0.37) * 0.4;
    }
    kamX = mykt(kamX, maalX, 4, d);
    kamY = mykt(kamY, maalY, 4, d);
    if (Math.abs(kamX - maalX) + Math.abs(kamY - maalY) > 0.004) vekk(0.2);
    const sidevinkel = kamX * 0.5 - start * 0.75;
    const hoydevinkel = 0.035 - kamY * 0.17 + start * 0.35;
    const avstand = AVSTAND * (1 + start * 0.9);
    kamera.position.set(
      Math.sin(sidevinkel) * Math.cos(hoydevinkel) * avstand,
      Math.max(Math.sin(hoydevinkel) * avstand, GULV + 0.4),
      Math.cos(sidevinkel) * Math.cos(hoydevinkel) * avstand - 0.35,
    );
    kamera.lookAt(0, -0.12, -0.35);
    stillKamera();

    // TV-en: rister litt ved kanalbytte. Hologrammet svever.
    dult *= Math.exp(-5 * d);
    blink *= Math.exp(-7 * d);
    tv.gruppe.rotation.z = Math.sin(tid * 46) * 0.02 * dult;
    tv.gruppe.position.set(Math.sin(tid * 61) * 0.05 * dult, Math.abs(Math.sin(tid * 30)) * 0.07 * dult, 0);
    if (tv.svever && !app.rolig) tv.gruppe.position.y += Math.sin(tid * 1.3) * 0.045;
    tv.oppdater?.({ tid, paa: app.erPaa(), lyd: app.harLyd(), hakk, dult });

    // Lyset: lampa, skjermens farge og diskokula.
    lampestyrke = mykt(lampestyrke, lampePaa ? 1 : 0, 5, d);
    lampelys.intensity = 15 * lampestyrke;
    lampeskjerm.material.emissiveIntensity = 0.08 + 1.05 * lampestyrke;
    lysfarge.lerp(maalfarge.set(tv.epoke.lys), 1 - Math.exp(-4 * d));
    skjermlys.color.copy(lysfarge);
    skjermlys.intensity = app.erPaa() ? 9 + blink * 60 + Math.sin(tid * 13) * Math.sin(tid * 7.3) * 1.6 : 0;
    const framtid = tv.epoke.tapet === 'framtid';
    taklys.intensity = mykt(taklys.intensity, framtid ? 95 : 150, 3, d); // dempet lys i framtiden
    scene.environmentIntensity = mykt(scene.environmentIntensity, framtid ? 0.22 : 0.42, 3, d);
    sol.intensity = mykt(sol.intensity, framtid ? 0 : 260, 3, d);
    glassStoff.uniforms.blink.value = blink;
    disko.position.y = mykt(disko.position.y, app.kanalNaa().nr === 99 ? 2.35 : 7.5, 2.2, d);
    disko.rotation.y = tid * 0.8;
    if (disko.position.y < 7.4) {
      maler.shadowMap.needsUpdate = true;
      vekk(0.2);
    }
    if (inn < 1 || popkorn.length || tv.svever) vekk(0.2);

    // Bladene vaier litt.
    blader.forEach((b) => (b.stilk.rotation.x = b.hvile + Math.sin(tid * 0.9 + b.i) * 0.02));

    flyttPopkorn(d);
    scene.updateMatrixWorld(true);
    maler.render(scene, kamera);
    leggSkjerm();
  };

  // Går grafikkbrikka tom for minne, forsvinner 3D-bildet. Da setter vi inn den
  // enkle TV-en i stedet, og husker det til fanen lukkes. Siden blir aldri hvit.
  let stoppet = false;
  lerret.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    stoppet = true;
    try {
      sessionStorage.setItem('enkelTv', '1');
    } catch {
      // nettleseren lagrer ikke, og det går fint
    }
    Object.assign(app.stue, { kanalByttet() {}, bildeByttet() {}, strommen() {} });
    document.documentElement.classList.remove('d3');
    skjerm.style.cssText = '';
    plass.prepend(skjerm);
    hint.remove();
    lerret.remove();
  });

  // Når noe rører seg, tegnes stua så ofte skjermen klarer (30 ganger i sekundet på
  // mobil). Når alt er i ro, holder det med noen få ganger i sekundet.
  let sistMalt = 0, varVaaken = false;
  const gaa = (naa) => {
    if (stoppet) return;
    requestAnimationFrame(gaa);
    if (!synlig || document.hidden) return;
    const vaaken = naa < vaakenTil || Math.abs(musX - sistMusX) + Math.abs(musY - sistMusY) > 0.002;
    const pause = vaaken ? (LETT ? 30 : 0) : LETT ? 250 : 110;
    if (naa - sistMalt < pause) return;
    sistMalt = naa;
    sistMusX = musX;
    sistMusY = musY;
    tegnRamme(naa, vaaken && varVaaken);
    varVaaken = vaaken;
  };
  let sistMusX = 0, sistMusY = 0;
  vekk(3);
  tegnRamme(performance.now());
  requestAnimationFrame(gaa);
  setTimeout(() => kastPopkorn(POPKORN), 1300);

  // Mens stua hviler, bygges de andre TV-ene i kulissene. Da går kanalbyttet uten rykk.
  if (!LETT) {
    const venter = Object.keys(EPOKER);
    const byggNeste = () => {
      if (stoppet || !venter.length) return;
      if (!document.hidden && performance.now() > vaakenTil) {
        const navn = venter.shift();
        if (!ferdigeTver[navn]) {
          const ny = hentTv(navn);
          maler.compile(ny.gruppe, kamera, scene);
          ny.gruppe.traverse((ting) => ting.material?.map && maler.initTexture(ting.material.map));
          ny.gruppe.visible = false;
        }
      }
      setTimeout(byggNeste, 500);
    };
    setTimeout(byggNeste, 5000);
  }
}
