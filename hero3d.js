// ============================================================
// Héros de l'accueil : montage d'une charpente en lamellé-collé, en 3D.
// Séquence tirée des bonnes pratiques de levage du bois lamellé :
//  1. massifs béton et ferrures de pied en place ;
//  2. chaque portique est assemblé à plat, sur cales, au plus près de sa position ;
//  3. la grue le redresse à la verticale avec deux élingues textiles,
//     guidé depuis le sol par une corde, puis il est posé dans ses ferrures ;
//  4. le premier portique est tenu par des haubans provisoires ;
//  5. pannes travée par travée, croix de Saint-André dans les travées
//     de contreventement (les haubans sont alors retirés) ;
//  6. pose de la couverture en bac acier.
// La scène est jouée une fois puis reste sur le bâtiment monté.
// ============================================================
import * as THREE from './vendor/three.module.min.js';

const conteneur = document.querySelector('[data-scene-3d]');
const secours = conteneur && conteneur.querySelector('img');
const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);
const FIN_FORCEE = params.has('fin');
const T_FIXE = params.has('t') ? Number(params.get('t')) : null; // pour vérifier une étape précise

function webglDispo() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (e) { return false; }
}

if (conteneur && webglDispo()) demarrer();

function demarrer() {
  // ---------------------------------------------------------- moteur
  const rendu = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  rendu.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  rendu.outputColorSpace = THREE.SRGBColorSpace;
  rendu.toneMapping = THREE.ACESFilmicToneMapping;
  rendu.toneMappingExposure = 1.05;
  rendu.shadowMap.enabled = true;
  rendu.shadowMap.type = THREE.PCFSoftShadowMap;
  const toile = rendu.domElement;
  toile.className = 'scene-3d';
  toile.setAttribute('role', 'img');
  toile.setAttribute('aria-label', "Montage d'une charpente en lamellé-collé : une grue redresse les portiques un à un et les pose sur leurs ferrures, puis les pannes, le contreventement et la couverture sont posés.");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 720 / 620, 1, 300);
  const CIBLE = new THREE.Vector3(9.5, 4.2, -3.5);

  // ---------------------------------------------------------- lumière
  scene.add(new THREE.HemisphereLight(0xfff3df, 0x8a6a45, 1.25));
  const soleil = new THREE.DirectionalLight(0xfff1dc, 2.6);
  soleil.position.set(-12, 24, 16);
  soleil.target.position.set(8, 0, -2);
  soleil.castShadow = true;
  soleil.shadow.mapSize.set(2048, 2048);
  Object.assign(soleil.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 70 });
  soleil.shadow.bias = -0.0004;
  soleil.shadow.normalBias = 0.03;
  scene.add(soleil, soleil.target);

  // ---------------------------------------------------------- matières
  const aniso = rendu.capabilities.getMaxAnisotropy();
  function texture(dessin, w = 512, h = 512) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    dessin(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }
  // Lamellé-collé : lamelles de teintes légèrement différentes, joints de colle, fil du bois
  const texBois = texture((g, w, h) => {
    const n = 8, lh = h / n;
    let graine = 7;
    const hasard = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) {
      const l = 74 + hasard() * 8;
      g.fillStyle = `hsl(${33 + hasard() * 5} ${52 + hasard() * 10}% ${l}%)`;
      g.fillRect(0, i * lh, w, lh);
      for (let k = 0; k < 9; k++) { // fil du bois
        g.strokeStyle = `rgba(150, 96, 40, ${0.08 + hasard() * 0.1})`;
        g.lineWidth = 1 + hasard() * 1.5;
        const y0 = i * lh + 4 + hasard() * (lh - 8);
        g.beginPath(); g.moveTo(0, y0);
        for (let x = 0; x <= w; x += 32) g.lineTo(x, y0 + Math.sin(x / (40 + k * 9) + k) * 2.2);
        g.stroke();
      }
      g.fillStyle = 'rgba(120, 72, 28, .55)'; // joint de colle
      g.fillRect(0, i * lh, w, 2);
    }
  });
  const bois = new THREE.MeshStandardMaterial({ map: texBois, roughness: 0.72 });
  const boisCale = new THREE.MeshStandardMaterial({ color: 0xa8743d, roughness: 0.9 });
  const acier = new THREE.MeshStandardMaterial({ color: 0x3b3f44, metalness: 0.65, roughness: 0.42 });
  const platine = new THREE.MeshStandardMaterial({ color: 0x5d646b, metalness: 0.75, roughness: 0.38 });
  const acierGalva = new THREE.MeshStandardMaterial({ color: 0x9aa1a6, metalness: 0.7, roughness: 0.35 });
  const beton = new THREE.MeshStandardMaterial({ color: 0xd8d2c6, roughness: 0.95 });
  const texBac = texture((g, w, h) => {
    g.fillStyle = '#5b5f63'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) {
      g.fillStyle = '#787d82'; g.fillRect(x, 0, 6, h);
      g.fillStyle = '#44474b'; g.fillRect(x + 6, 0, 3, h);
    }
  }, 256, 64);
  const bac = new THREE.MeshStandardMaterial({ map: texBac, metalness: 0.5, roughness: 0.5, side: THREE.DoubleSide });
  const grueJaune = new THREE.MeshStandardMaterial({ color: 0xe0a12e, roughness: 0.5, metalness: 0.2 });
  const grueSombre = new THREE.MeshStandardMaterial({ color: 0x2b2622, roughness: 0.6, metalness: 0.3 });
  const pneu = new THREE.MeshStandardMaterial({ color: 0x1b1a19, roughness: 0.9 });
  const vitre = new THREE.MeshStandardMaterial({ color: 0x6f8790, roughness: 0.15, metalness: 0.6 });
  const elingue = new THREE.MeshStandardMaterial({ color: 0x6b3fa0, roughness: 0.8 }); // élingue ronde textile
  const corde = new THREE.MeshStandardMaterial({ color: 0xf2ede4, roughness: 0.9 });
  const hauban = new THREE.MeshStandardMaterial({ color: 0xd94f1e, roughness: 0.6 });
  const gilet = new THREE.MeshStandardMaterial({ color: 0xff7a1a, roughness: 0.7 });
  const casque = new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.4 });
  const pantalon = new THREE.MeshStandardMaterial({ color: 0x34393f, roughness: 0.9 });
  const peau = new THREE.MeshStandardMaterial({ color: 0xc89a78, roughness: 0.8 });

  // ---------------------------------------------------------- outils
  const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
  const v = (x, y, z) => new THREE.Vector3(x, y, z);
  function ombre(m) { m.castShadow = true; m.receiveShadow = true; return m; }

  // Pièce entre deux points : longueur selon l'axe, « hauteur » (lamelles) selon dirH
  function piece(p0, p1, dirH, hauteur, largeur, mat = bois) {
    const ax = p1.clone().sub(p0); const L = ax.length(); ax.normalize();
    const h = dirH.clone().sub(ax.clone().multiplyScalar(dirH.dot(ax))).normalize();
    const l = new THREE.Vector3().crossVectors(ax, h);
    const m = ombre(new THREE.Mesh(new THREE.BoxGeometry(L, hauteur, largeur), mat));
    m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ax, h, l));
    m.position.copy(p0).add(p1).multiplyScalar(0.5);
    return m;
  }
  function boite(w, h, d, mat, x, y, z) {
    const m = ombre(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat));
    m.position.set(x, y, z); return m;
  }
  // Tige ou câble entre deux points (mis à jour à chaque image)
  function tige(mat, r) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 8), mat);
    m.castShadow = true;
    m.relier = (a, b) => {
      const d = b.clone().sub(a); const L = d.length();
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.scale.set(1, Math.max(L, 0.001), 1);
      m.quaternion.setFromUnitVectors(Y, d.normalize());
    };
    return m;
  }
  const lisse = (t) => t * t * (3 - 2 * t);
  const doux = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const borne = (t) => Math.min(1, Math.max(0, t));
  const phase = (t, a, b) => borne((t - a) / (b - a));

  // ---------------------------------------------------------- sol
  const texSol = texture((g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    r.addColorStop(0, 'rgba(236, 225, 204, 1)');
    r.addColorStop(0.55, 'rgba(236, 225, 204, .92)');
    r.addColorStop(1, 'rgba(236, 225, 204, 0)');
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  });
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(64, 64), new THREE.MeshStandardMaterial({ map: texSol, transparent: true, roughness: 1, depthWrite: false }));
  sol.rotation.x = -Math.PI / 2; sol.position.set(8, -0.02, -2);
  scene.add(sol);
  const solOmbre = new THREE.Mesh(new THREE.PlaneGeometry(64, 64), new THREE.ShadowMaterial({ opacity: 0.28 }));
  solOmbre.rotation.x = -Math.PI / 2; solOmbre.position.set(8, 0, -2); solOmbre.receiveShadow = true;
  scene.add(solOmbre);

  // ---------------------------------------------------------- géométrie du bâtiment
  const XS = [0, 5, 10, 15];            // files de portiques, entraxe 5 m
  const DEMI = 6, SABLIERE = 4.5, FAITAGE = 6.6; // portée 12 m
  const HP = 0.5, LP = 0.2;             // section des poteaux et arbalétriers
  const DEB = 0.35;                     // débord de l'arbalétrier au-delà du poteau
  const uL = v(0, FAITAGE - SABLIERE, DEMI).normalize(); // direction de l'arbalétrier gauche (z<0 vers faîtage)
  const nL = v(0, uL.z, -uL.y);         // normale vers l'extérieur (vers le haut)
  const longArb = Math.hypot(DEMI, FAITAGE - SABLIERE);
  // point de l'arbalétrier (axe), côté s = -1 (z<0) ou +1, t = 0 au droit du poteau, 1 au faîtage
  function ptArb(s, t, decal = 0) {
    const p = v(0, SABLIERE + uL.y * longArb * t, -DEMI + uL.z * longArb * t);
    const n = nL.clone();
    p.add(n.multiplyScalar(decal));
    if (s > 0) p.z = -p.z;
    return p;
  }
  function normaleArb(s) { const n = nL.clone(); if (s > 0) n.z = -n.z; return n; }

  // Massifs et ferrures de pied (en place dès le départ)
  for (const x of XS) for (const s of [-1, 1]) {
    scene.add(boite(0.9, 0.55, 0.9, beton, x, -0.22, s * DEMI));
    scene.add(boite(0.36, 0.03, 0.62, acierGalva, x, 0.07, s * DEMI));
    scene.add(boite(0.02, 0.46, 0.5, acierGalva, x - 0.115, 0.31, s * DEMI));
    scene.add(boite(0.02, 0.46, 0.5, acierGalva, x + 0.115, 0.31, s * DEMI));
  }

  // Portique : poteaux, arbalétriers, platines d'assemblage (repère local : z = portée, y = haut)
  function portique() {
    const g = new THREE.Group();
    const membres = [];
    for (const s of [-1, 1]) {
      const pot = piece(v(0, 0.12, s * DEMI), v(0, SABLIERE, s * DEMI), Z, HP, LP);
      pot.userData.decal = v(0, -1.2, 0);
      const a = ptArb(s, 0); const u = s < 0 ? uL.clone() : v(0, uL.y, -uL.z);
      const arb = piece(a.clone().sub(u.clone().multiplyScalar(DEB)), ptArb(s, 1).add(u.clone().multiplyScalar(0.02)), normaleArb(s), HP, LP);
      arb.userData.decal = u.clone().multiplyScalar(1.4);
      membres.push(pot, arb);
      for (const cote of [-1, 1]) { // goussets métalliques au genou, des deux côtés
        const pl = boite(0.015, 0.62, 0.62, platine, cote * 0.108, SABLIERE + 0.02, s * (DEMI - 0.08));
        pl.userData.decal = v(0, 0, 0); pl.userData.platine = true; membres.push(pl);
      }
    }
    for (const cote of [-1, 1]) { // platine de faîtage
      const pl = boite(0.015, 0.5, 0.8, platine, cote * 0.108, FAITAGE - 0.05, 0);
      pl.userData.platine = true; membres.push(pl);
    }
    for (const m of membres) { m.userData.base = m.position.clone(); g.add(m); }
    g.userData.membres = membres;
    return g;
  }

  const PIVOT_COUCHE = 0.72;            // hauteur du portique couché sur ses cales
  const portiques = XS.map((x) => {
    const g = portique(); g.position.set(x, 0, 0); g.visible = false; scene.add(g);
    // cales sous le portique couché (bois de calage)
    const cales = new THREE.Group();
    for (const [lx, z] of [[2.3, -DEMI], [2.3, DEMI], [5.4, -3.2], [5.4, 3.2], [6.6, 0]]) {
      cales.add(boite(0.35, PIVOT_COUCHE - 0.1, 0.7, boisCale, x + lx, (PIVOT_COUCHE - 0.1) / 2, z));
    }
    cales.visible = false; scene.add(cales);
    return { g, cales, x };
  });

  // Points d'élingage : arbalétriers à mi-longueur, en repère local
  const ELING = [ptArb(-1, 0.5, HP / 2), ptArb(1, 0.5, HP / 2)];
  const HAUT_ELING = 3.4;

  // Pannes (lamellé-collé, 12 x 25) et contreventement par travée
  const TS = [0.06, 0.29, 0.52, 0.75, 0.97];
  const travees = [0, 1, 2].map((b) => {
    const x0 = XS[b], x1 = XS[b + 1];
    const pannes = [];
    for (const s of [-1, 1]) for (const t of TS) {
      const c = ptArb(s, t, HP / 2 + 0.125);
      const m = piece(v(x0 - (b === 0 ? 0.3 : 0.1), c.y, c.z), v(x1 + (b === 2 ? 0.3 : 0.1), c.y, c.z), normaleArb(s), 0.25, 0.12);
      m.userData.base = m.position.clone(); m.visible = false; scene.add(m); pannes.push(m);
    }
    const croix = [];
    if (b === 0 || b === 2) {
      for (const s of [-1, 1]) { // versants
        const a0 = ptArb(s, 0.06, HP / 2 + 0.02), a1 = ptArb(s, 0.97, HP / 2 + 0.02);
        croix.push([v(x0, a0.y, a0.z), v(x1, a1.y, a1.z)], [v(x0, a1.y, a1.z), v(x1, a0.y, a0.z)]);
        const zl = s * (DEMI + 0.13); // long-pans
        croix.push([v(x0, 0.5, zl), v(x1, SABLIERE - 0.3, zl)], [v(x0, SABLIERE - 0.3, zl), v(x1, 0.5, zl)]);
      }
    }
    const tiges = croix.map(([a, c]) => { const m = tige(acier, 0.035); m.visible = false; m.userData.ab = [a, c]; scene.add(m); return m; });
    // couverture bac acier de la travée, par versant
    const bacs = [-1, 1].map((s) => {
      const bas = ptArb(s, -DEB / longArb - 0.02, HP / 2 + 0.27), haut = ptArb(s, 1.0, HP / 2 + 0.27);
      const g = new THREE.Group();
      const largeur = x1 - x0 + (b === 0 ? 0.3 : 0) + (b === 2 ? 0.3 : 0);
      const lg = bas.distanceTo(haut);
      const t = texBac.clone(); t.needsUpdate = true; t.repeat.set(largeur / 1.0, 1);
      const m = new THREE.Mesh(new THREE.BoxGeometry(largeur, 0.04, lg), bac.clone());
      m.material.map = t; m.castShadow = true; m.receiveShadow = true;
      m.position.set(0, 0, lg / 2); // origine au bas de pente : on peut l'étirer vers le faîtage
      g.add(m);
      g.position.set((x0 + x1) / 2 + (b === 0 ? -0.15 : 0) + (b === 2 ? 0.15 : 0), bas.y, bas.z);
      const dir = haut.clone().sub(bas).normalize();
      g.quaternion.setFromUnitVectors(Z, v(0, dir.y, dir.z));
      g.visible = false; scene.add(g);
      return g;
    });
    return { pannes, tiges, bacs };
  });

  // Haubans provisoires du premier portique
  const haubans = [[ptArb(-1, 0.02, 0), v(-4.5, 0, -8.5)], [ptArb(1, 0.02, 0), v(-4.5, 0, 8.5)], [v(0, FAITAGE, 0), v(-5.5, 0, 0)]]
    .map(([a, b]) => { const m = tige(hauban, 0.03); m.visible = false; m.userData.ab = [a, b]; scene.add(m); return m; });
  const ancres = haubans.map((h) => { const m = boite(0.18, 0.3, 0.18, acier, h.userData.ab[1].x, 0.15, h.userData.ab[1].z); m.visible = false; scene.add(m); return m; });

  // ---------------------------------------------------------- grue mobile
  const CX = 7.5, CZ = -14.5;
  const grue = new THREE.Group(); grue.position.set(CX, 0, CZ); scene.add(grue);
  grue.add(boite(11, 1.1, 2.7, grueJaune, 0, 1.45, 0));                 // châssis
  grue.add(boite(2.2, 1.6, 2.6, grueJaune, 5.2, 1.9, 0));              // cabine de conduite
  grue.add(boite(0.05, 0.8, 2.2, vitre, 6.32, 2.2, 0));
  for (const x of [-4, -2.6, -1.2, 1.6, 3, 4.4]) for (const z of [-1.2, 1.2]) {
    const r = ombre(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.5, 18), pneu));
    r.rotation.x = Math.PI / 2; r.position.set(x, 0.62, z); grue.add(r);
  }
  for (const x of [-4.8, 4.0]) for (const s of [-1, 1]) { // stabilisateurs
    grue.add(boite(0.4, 0.35, 2.4, grueSombre, x, 1.0, s * 2.4));
    grue.add(boite(0.25, 0.9, 0.25, grueSombre, x, 0.5, s * 3.5));
    grue.add(boite(0.7, 0.08, 0.7, grueSombre, x, 0.04, s * 3.5));
  }
  const tourelle = new THREE.Group(); tourelle.position.set(-1.6, 2.0, 0); grue.add(tourelle);
  tourelle.add(ombre(new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.5, 24), grueSombre)));
  tourelle.add(boite(2.6, 1.3, 2.2, grueJaune, -1.2, 0.9, 0));         // superstructure
  tourelle.add(boite(1.2, 1.5, 0.9, grueJaune, 0.6, 1.0, -1.25));      // cabine de grutier
  tourelle.add(boite(0.03, 0.8, 0.7, vitre, 1.22, 1.15, -1.25));
  tourelle.add(boite(1.4, 1.2, 2.3, grueSombre, -2.9, 1.0, 0));        // contrepoids
  const PIVOT_FLECHE = v(0.4, 1.7, 0);                                  // repère de la tourelle
  const fleche = new THREE.Group(); fleche.position.copy(PIVOT_FLECHE); tourelle.add(fleche);
  const LONG_1 = 9;
  const f1 = boite(LONG_1, 0.85, 0.75, grueJaune, LONG_1 / 2, 0, 0); fleche.add(f1);
  const f2 = boite(1, 0.62, 0.55, grueJaune, 0, 0, 0); fleche.add(f2); // tronçon télescopique
  const tete = boite(0.6, 0.6, 0.5, grueSombre, 0, 0, 0); fleche.add(tete);
  const verin = tige(grueSombre, 0.16); scene.add(verin);
  const cable = tige(grueSombre, 0.025); scene.add(cable);
  const moufle = new THREE.Group(); scene.add(moufle);
  moufle.add(boite(0.5, 0.7, 0.32, grueJaune, 0, 0.35, 0));
  moufle.add(boite(0.08, 0.35, 0.08, acier, 0, -0.17, 0));
  const elingues = [tige(elingue, 0.045), tige(elingue, 0.045)]; elingues.forEach((e) => scene.add(e));
  const guide = tige(corde, 0.018); scene.add(guide);

  // ---------------------------------------------------------- compagnons
  function compagnon() {
    const g = new THREE.Group();
    g.add(boite(0.16, 0.85, 0.16, pantalon, 0, 0.43, -0.11), boite(0.16, 0.85, 0.16, pantalon, 0, 0.43, 0.11));
    g.add(boite(0.3, 0.62, 0.46, gilet, 0, 1.17, 0));
    g.add(boite(0.31, 0.05, 0.47, casque, 0, 1.22, 0)); // bande réfléchissante
    const tete = ombre(new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), peau)); tete.position.set(0, 1.62, 0); g.add(tete);
    const c = ombre(new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), casque)); c.position.set(0, 1.66, 0); g.add(c);
    g.add(boite(0.12, 0.55, 0.12, gilet, 0.12, 1.15, 0.28));
    scene.add(g); return g;
  }
  const ouvriers = [compagnon(), compagnon()];

  // ---------------------------------------------------------- chronologie
  const T0 = 0.5, D = 3.7;
  const debutPortique = (i) => T0 + i * D;
  const finPortiques = debutPortique(4);
  const debutPannes = (b) => debutPortique(b + 1) + 3.0;
  const debutCouverture = debutPannes(2) + 1.6;
  const COUVERTS = [[0, -1], [1, -1], [2, -1]]; // travée, versant : seul le versant arrière est couvert, la charpente reste visible
  const FIN = debutCouverture + COUVERTS.length * 0.45 + 1.2;
  const REPOS_CROCHET = v(17, 6, -12.5); // flèche inclinée, crochet relevé près de la grue

  const tmp = new THREE.Vector3();
  function crochetDe(p) { // crochet au-dessus du milieu des deux points d'élingage
    const a = p.g.localToWorld(ELING[0].clone()), b = p.g.localToWorld(ELING[1].clone());
    return { a, b, h: a.clone().add(b).multiplyScalar(0.5).add(v(0, HAUT_ELING, 0)) };
  }

  function placerPortique(p, angle, pivotY) {
    p.g.rotation.set(0, 0, -angle);          // couché vers +x quand angle = 90°
    p.g.position.set(p.x, pivotY - 0.12 * Math.cos(angle) , 0);
    p.g.updateMatrixWorld(true);
  }

  function etat(t) {
    let crochet = REPOS_CROCHET.clone(), elingage = null, guidage = null;
    let ouvrierCible = [v(-3, 0, 9), v(-3.6, 0, 8.2)];
    for (let i = 0; i < 4; i++) {
      const p = portiques[i], s = debutPortique(i);
      const kAss = doux(phase(t, s, s + 0.8));          // assemblage au sol
      const kLev = doux(phase(t, s + 1.1, s + 2.8));    // redressement
      p.g.visible = t >= s;
      p.cales.visible = t >= s && t < s + 1.5;
      const angle = (Math.PI / 2) * (1 - kLev);
      const pivotY = PIVOT_COUCHE + (0.12 - PIVOT_COUCHE) * lisse(phase(t, s + 1.4, s + 2.8)) + 0.18 * Math.sin(Math.PI * kLev);
      placerPortique(p, angle, kLev >= 1 ? 0.12 : pivotY);
      for (const m of p.g.userData.membres) {
        const d = m.userData.decal || tmp.set(0, 0, 0);
        m.position.copy(m.userData.base).addScaledVector(d, 1 - kAss);
        if (m.userData.platine) m.visible = kAss > 0.95;
      }
      // grue : rejoint le portique couché, le redresse, le relâche
      if (t >= s - 0.4 && t < s + 3.4) {
        const c = crochetDe(p);
        const kVa = doux(phase(t, s + 0.2, s + 1.1));
        const depart = i === 0 ? REPOS_CROCHET : crochetDe(portiques[i - 1]).h.add(v(0, 2.2, 0));
        if (t < s + 1.1) crochet = depart.clone().lerp(c.h, kVa);
        else if (t < s + 3.0) { crochet = c.h; }
        else crochet = c.h.clone().add(v(0, 2.2 * doux(phase(t, s + 3.0, s + 3.4)), 0));
        if (t >= s + 1.0 && t < s + 3.05) elingage = c;
        if (t >= s + 1.1 && t < s + 3.0) guidage = { de: p.g.localToWorld(ptArb(1, 0, 0).add(v(0, 0, 0))), vers: v(p.x + 2.2, 1.15, DEMI + 3.2) };
      }
      if (t >= s - 0.6) ouvrierCible = [v(p.x + 2.2, 0, DEMI + 3.2), v(p.x - 1.4, 0, -DEMI - 1.6)];
    }
    if (t >= finPortiques) ouvrierCible = [v(9, 0, DEMI + 2.5), v(4.5, 0, DEMI + 3.4)];
    if (t >= finPortiques - 0.3) crochet = crochetDe(portiques[3]).h.add(v(0, 2.2, 0)).lerp(REPOS_CROCHET, doux(phase(t, finPortiques - 0.3, finPortiques + 1.2)));

    // haubans du premier portique, retirés une fois la travée contreventée
    const kH = phase(t, debutPortique(0) + 2.9, debutPortique(0) + 3.3);
    const retrait = phase(t, debutPannes(0) + 1.8, debutPannes(0) + 2.1);
    haubans.forEach((h, j) => {
      h.visible = kH > 0 && retrait < 1; ancres[j].visible = h.visible;
      const [a, b] = h.userData.ab; const aw = a.clone().add(v(XS[0], 0, 0));
      h.relier(b, b.clone().lerp(aw, kH));
    });

    // pannes et croix de Saint-André
    travees.forEach((tr, b) => {
      const s = debutPannes(b);
      tr.pannes.forEach((m, k) => {
        const kk = doux(phase(t, s + k * 0.07, s + k * 0.07 + 0.45));
        m.visible = kk > 0;
        m.position.copy(m.userData.base).add(tmp.set(0, 1.6 * (1 - kk), 0));
      });
      tr.tiges.forEach((m, k) => {
        const kk = doux(phase(t, s + 0.9 + k * 0.08, s + 1.3 + k * 0.08));
        m.visible = kk > 0;
        const [a, c] = m.userData.ab; m.relier(a, a.clone().lerp(c, kk));
      });
    });

    // couverture
    COUVERTS.forEach(([b, sv], k) => {
      const g = travees[b].bacs[sv < 0 ? 0 : 1];
      const kk = doux(phase(t, debutCouverture + k * 0.45, debutCouverture + k * 0.45 + 0.6));
      g.visible = kk > 0.001; g.scale.set(1, 1, Math.max(kk, 0.001));
    });

    // compagnons : marchent vers le portique en cours
    ouvriers.forEach((o, j) => {
      if (!o.userData.pos) o.userData.pos = ouvrierCible[j].clone();
      const cible = ouvrierCible[j];
      const d = cible.clone().sub(o.userData.pos);
      const pas = Math.min(d.length(), (t - (o.userData.t ?? t)) * 2.4);
      if (d.length() > 0.01) { o.userData.pos.addScaledVector(d.normalize(), pas); o.rotation.y = Math.atan2(-d.z, d.x); }
      o.userData.t = t;
      o.position.copy(o.userData.pos);
    });
    ouvriers[0].rotation.y = guidage ? Math.atan2(-(guidage.de.z - guidage.vers.z), guidage.de.x - guidage.vers.x) : ouvriers[0].rotation.y;

    // grue : la tête de flèche se place à la verticale du crochet
    const teteW = v(crochet.x, Math.max(crochet.y + 5.5, 13.5), crochet.z);
    const tourW = v(CX - 1.6, 2.0, CZ);
    tourelle.rotation.y = -Math.atan2(teteW.z - tourW.z, teteW.x - tourW.x) - 0;
    tourelle.updateMatrixWorld(true);
    const pivotW = tourelle.localToWorld(PIVOT_FLECHE.clone());
    const dirF = teteW.clone().sub(pivotW); const L = dirF.length();
    const horiz = Math.hypot(dirF.x, dirF.z);
    fleche.rotation.set(0, 0, Math.atan2(dirF.y, horiz));
    const l2 = Math.max(L - LONG_1 + 0.6, 0.8);
    f2.scale.x = l2; f2.position.x = LONG_1 - 0.6 + l2 / 2;
    tete.position.x = L;
    fleche.updateMatrixWorld(true);
    verin.relier(tourelle.localToWorld(v(-0.2, 0.6, 0)), fleche.localToWorld(v(4.2, -0.3, 0)));
    const teteReelle = fleche.localToWorld(v(L + 0.1, -0.3, 0));
    cable.relier(teteReelle, crochet.clone().add(v(0, 0.7, 0)));
    moufle.position.copy(crochet);
    elingues.forEach((e, j) => { e.visible = !!elingage; if (elingage) e.relier(crochet, j ? elingage.b : elingage.a); });
    guide.visible = !!guidage;
    if (guidage) guide.relier(guidage.de, guidage.vers);

    // caméra : lent travelling pendant le montage
    const kc = doux(phase(t, 0, FIN));
    const az = THREE.MathUtils.degToRad(-58 + 10 * kc), dist = 52 - 3 * kc;
    camera.position.set(CIBLE.x + Math.sin(az) * dist, 13 - 1.5 * kc, CIBLE.z + Math.cos(az) * dist);
    camera.lookAt(CIBLE);
  }

  // ---------------------------------------------------------- affichage
  function taille() {
    const w = conteneur.clientWidth, h = conteneur.clientHeight || w * 620 / 720;
    rendu.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 36 : 30;
    camera.updateProjectionMatrix();
  }
  conteneur.append(toile);
  taille();

  let t0 = null, visible = true, raf = null, fini = false, tFige = 0;
  const statique = reduit || FIN_FORCEE;
  function image(maintenant) {
    if (t0 === null) t0 = maintenant;
    const t = T_FIXE !== null ? T_FIXE : statique ? FIN + 1 : (maintenant - t0) / 1000;
    etat(t);
    rendu.render(scene, camera);
    if (secours) secours.hidden = true;
    conteneur.classList.add('scene-prete');
    tFige = t;
    if (statique || T_FIXE !== null || t > FIN + 0.5) { fini = true; raf = null; conteneur.dataset.fini = '1'; return; }
    raf = visible ? requestAnimationFrame(image) : null;
    tFige = t;
  }
  function relancer() {
    if (fini) { etat(tFige); rendu.render(scene, camera); return; }
    if (!raf && visible) { t0 = performance.now() - tFige * 1000; raf = requestAnimationFrame(image); }
  }
  new ResizeObserver(() => { taille(); if (fini || !raf) { etat(tFige); rendu.render(scene, camera); } }).observe(conteneur);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) relancer(); }).observe(conteneur);
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) relancer(); });
  raf = requestAnimationFrame(image);
}
