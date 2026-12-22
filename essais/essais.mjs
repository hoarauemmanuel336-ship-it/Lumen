/* ============================================================
   LUMEN : les essais du site
   Ce que le visiteur fait chaque jour, refait dans un vrai navigateur sur le
   site fabriqué : ouvrir un chapitre, chercher un verset, écrire une note,
   ouvrir un cours, lire la vie d'un saint, lire hors ligne… Le compte et la
   base de données sont simulés (essais/faux-firebase.js), le serveur est le
   vrai (essais/serveur.mjs).
   Le robot des essais (.github/workflows/essais.yml) les lance à chaque
   dépôt ; à la main, depuis la racine du dépôt :
     node fabrication/build-bi.js && node essais/essais.mjs
     node essais/essais.mjs note            (les essais dont le nom contient « note »)
   Une panne corrigée ou une fonction nouvelle reçoit son essai ici, dans le
   même dépôt : c'est ce qui empêche une chose réparée de casser à nouveau.
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { sert } from './serveur.mjs';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const playwright = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const MOTEUR = process.env.MOTEUR || 'chromium'; /* ou webkit, le moteur de l'iPhone */
const FAUX = fs.readFileSync(path.join(ICI, 'faux-firebase.js'), 'utf8');
const BIBLE = JSON.parse(fs.readFileSync(path.join(ICI, '..', 'contenu', 'bible.json'), 'utf8'));
const COMPTE = { uid: 'essai', email: 'essai@exemple.fr' };

const serveur = await sert();
const navigateur = await playwright[MOTEUR].launch();

function vrai(x, quoi) { if (!x) throw new Error(quoi); }
function egal(a, b, quoi) { if (a !== b) throw new Error(`${quoi} : « ${a} », attendu « ${b} »`); }
/* le texte tel qu'on le lit : espaces insécables et retours à la ligne ramenés à une espace */
const net = t => String(t || '').replace(/[\s\u00a0\u202f]+/g, ' ').trim();

/* un visiteur : son appareil (stockage à lui), son compte s'il en a un, et ce
   que la page a signalé pendant l'essai */
async function visiteur({ compte = null, base = {}, telephone = false, sw = false } = {}) {
  const contexte = await navigateur.newContext({
    viewport: telephone ? { width: 390, height: 844 } : { width: 1280, height: 900 },
    hasTouch: telephone, isMobile: telephone, locale: 'fr-FR', timezoneId: 'Indian/Reunion',
    reducedMotion: 'reduce', serviceWorkers: sw ? 'allow' : 'block',
  });
  await contexte.route(/^https:\/\/www\.gstatic\.com\/firebasejs\//, r => r.fulfill({ contentType: 'application/javascript', headers: { 'access-control-allow-origin': '*' }, body: FAUX }));
  await contexte.addInitScript(d => {
    window.__FB_DEPART = d;
    window.__refus = [];
    document.addEventListener('securitypolicyviolation', e => window.__refus.push(e.violatedDirective + ' ' + (e.blockedURI || '')));
  }, { compte, base });
  const page = await contexte.newPage();
  page.setDefaultTimeout(12000);
  const pannes = [];
  /* le moteur de l'iPhone signale ainsi une mesure remise à l'image suivante :
     sans conséquence */
  page.on('pageerror', e => { if (!/ResizeObserver loop/.test(e.message)) pannes.push(e.message); });
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) pannes.push(m.text()); });
  return {
    page, contexte, pannes,
    va: chemin => page.goto(serveur.adresse + chemin),
    base: () => page.evaluate(() => window.__FB.base),
    async ferme() {
      const refus = (await Promise.all(page.frames().map(f => f.evaluate(() => window.__refus || []).catch(() => [])))).flat();
      await contexte.close();
      egal([...new Set(refus)].join(' | '), '', 'le navigateur a refusé ce que la page demandait');
      egal([...new Set(pannes)].join(' | '), '', 'erreurs dans la page');
    },
  };
}


const ESSAIS = {
  async 'accueil : le jour, l’office et la recherche'() {
    const u = await visiteur(), p = u.page;
    await u.va('/');
    await p.getByRole('link', { name: /^Prier/ }).first().waitFor();
    vrai(net(await p.locator('main h2').first().innerText()).length > 5, 'la fête du jour manque');
    await p.locator('#rech-ouvrir').click();
    await p.locator('#rech-champ').fill('mathieu 5:3 ; Rm 8, 28');
    egal(net(await p.locator('#rech-res .rech-item').first().innerText()), 'Matthieu 5:3, Romains 8:28', 'recherche de la barre du haut');
    await p.locator('#rech-champ').fill('Blandine');
    await p.locator('#rech-res .rech-item', { hasText: 'Blandine' }).waitFor();
    await p.locator('#rech-champ').fill('Jean 3:16');
    await p.locator('#rech-champ').press('Enter');
    await p.waitForURL(/bible/);
    await p.locator('#sel-barre #sb-refs', { hasText: 'Jean 3:16' }).waitFor();
    await u.ferme();
  },

  async 'accueil sur téléphone'() {
    const u = await visiteur({ telephone: true }), p = u.page;
    await u.va('/');
    await p.getByRole('link', { name: /^Prier/ }).first().waitFor();
    vrai(await p.locator('#nav-bas').isVisible(), 'la barre du bas manque');
    vrai(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'la page déborde de l’écran');
    await u.ferme();
  },

  async 'bible : lire un chapitre dans les deux traductions'() {
    const u = await visiteur(), p = u.page;
    await u.va('/bible.html#jean/3');
    await p.locator('#va-16').waitFor();
    vrai(/Dieu a tant aimé le monde/.test(net(await p.locator('#va-16').innerText())), 'Jean 3:16 manque ou a changé');
    egal(await p.locator('#vue .vst').count(), 36, 'nombre de versets de Jean 3');
    const cherubin = net(await p.locator('#va-1').innerText());
    await p.locator('.trad-ic:visible').first().click();
    await p.getByText('Séraphin', { exact: true }).first().click();
    await p.waitForFunction(t => { const e = document.getElementById('va-1'); return e && e.innerText.replace(/[\s\u00a0\u202f]+/g, ' ').trim() !== t; }, cherubin);
    await p.keyboard.press('ArrowRight');
    await p.waitForURL(/#jean\/4/);
    await u.ferme();
  },

  async 'bible : chercher plusieurs références et sélectionner les versets'() {
    const u = await visiteur(), p = u.page;
    await u.va('/bible.html');
    await p.locator('a[href="#genese"], a[href^="#genese"]').first().waitFor();
    await p.locator('#rech-ouvrir').click();
    await p.locator('#brech-champ').fill('Jean 3:16, 18 ; Rm 8, 28');
    egal(net(await p.locator('#brech-go').innerText()), 'Jean 3:16, Jean 3:18, Romains 8:28', 'résultat de la recherche');
    await p.locator('#brech-go').click();
    await p.locator('#sel-barre #sb-refs', { hasText: 'Romains 8:28' }).waitFor();
    await u.ferme();
  },

  async 'onglet Bible : ouvrir un passage depuis une autre page'() {
    const u = await visiteur(), p = u.page;
    await u.va('/saints/blandine.html');
    await p.getByRole('button', { name: 'Ouvrir la Bible' }).click();
    await p.locator('#bp-ref').fill('1ère lettre aux Corinthiens 13');
    await p.locator('#bp-aller').click();
    await p.frameLocator('#bp-cadre').locator('#va-13').waitFor();
    await u.ferme();
  },

  async 'note : écrire, recharger, retrouver sur un autre appareil'() {
    const u = await visiteur({ compte: COMPTE }), p = u.page;
    await u.va('/bible.html#ref=' + encodeURIComponent('Jean 3:16'));
    await p.locator('#sb-note').click();
    await p.locator('#nb-ti').fill('Le don du Fils');
    await p.locator('#nb-zone').fill('Une note d’essai.');
    await p.waitForFunction(() => Object.keys(window.__FB.base).some(k => /bibleNotes\/(?!lv-)/.test(k) && window.__FB.base[k].t === 'Une note d’essai.' && window.__FB.base[k].ti === 'Le don du Fils'));
    const base = await u.base();
    await p.reload();
    await u.va('/bible.html#notes');
    await p.getByText('Le don du Fils').first().waitFor();
    await u.ferme();
    const autre = await visiteur({ compte: COMPTE, base });
    await autre.va('/bible.html#notes');
    await autre.page.getByText('Le don du Fils').first().waitFor();
    await autre.ferme();
  },

  async 'surlignage : poser une couleur et la garder'() {
    const u = await visiteur({ compte: COMPTE }), p = u.page;
    await u.va('/bible.html#ref=' + encodeURIComponent('Jean 1:1'));
    await p.locator('#sb-surligner').click();
    await p.locator('#sb-surl [data-suc="#35ff6a"]').click();
    await p.waitForFunction(() => { const d = window.__FB.base['users/essai/bibleNotes/lv-surl']; return d && d.s && d.s['jean|1|1'] === '#35ff6a'; });
    await u.ferme();
  },

  async 'mémoriser : la connexion, les versets de base, mes versets et une série'() {
    const v = await visiteur();
    await v.va('/memoriser.html');
    await v.page.locator('#b-submit').waitFor();
    await v.ferme();
    /* une progression déjà faite reste intacte */
    const base = { 'users/essai/categories/c1': { name: { fr: 'Mes versets d’essai' }, verses: ['Jean 3:16', 'Jean 1:1', 'Romains 8:28', 'Jean 14:6', 'Psaume 23:1'].map((r, i) => ({ id: 'v' + i, fr: { ref: r, text: 'Texte ' + i } })) } };
    const u = await visiteur({ compte: COMPTE, base }), p = u.page;
    await u.va('/memoriser.html');
    await p.locator('#app.on').waitFor();
    await p.locator('#cat-list', { hasText: /La Révélation et sa transmission/i }).waitFor();
    await p.locator('#mode-v').click();
    await p.locator('#cat-list', { hasText: 'Mes versets d’essai' }).waitFor();
    /* une série : la catégorie est déjà cochée, une question se pose et reçoit une réponse */
    await p.locator('#start-btn').click();
    await p.locator('#opts [data-oid]').first().click();
    await p.locator('#opts .ok, #opts .reveal').first().waitFor();
    const apres = await u.base();
    egal(apres['users/essai/categories/c1'].verses.length, 5, 'versets de la catégorie');
    await u.ferme();
  },

  async 'étude : ouvrir le parcours, un thème, puis un cours'() {
    /* sw : bloquer les service workers ferait une erreur dans les cadres isolés */
    const u = await visiteur({ compte: COMPTE, sw: true }), p = u.page;
    await u.va('/etude.html');
    const parcours = p.frameLocator('iframe').first();
    const bloc = parcours.locator('.lv-b', { hasText: 'La liturgie et les sacrements' }).first();
    const theme = parcours.locator('.th-t', { hasText: 'L’onction des malades' }).locator('visible=true').first();
    /* le parcours reprend l'état gardé du compte peu après s'être affiché :
       un bloc touché avant se referme, on le touche alors de nouveau */
    for (let i = 0; i < 20 && !(await theme.isVisible()); i++) {
      if (await bloc.getAttribute('aria-expanded') !== 'true') await bloc.click();
      await p.waitForTimeout(400);
    }
    await theme.waitFor();
    await u.va('/etude.html#t/72-l-onction-des-malades.html');
    await p.locator('.et-choix a[data-l="l"]').click();
    /* le cours vit dans un cadre isolé, que la page ne peut pas lire : on le
       lit de l'extérieur, cadre par cadre */
    let texte = '';
    for (let i = 0; i < 80 && !/onction/i.test(texte.slice(0, 4000)); i++) {
      await p.waitForTimeout(150);
      const l = await Promise.all(p.frames().slice(1).map(f => f.evaluate(() => document.querySelector('.lv-b') ? '' : document.body.innerText).catch(() => '')));
      texte = l.sort((a, b) => b.length - a.length)[0] || '';
    }
    vrai(texte.length > 1500, 'le cours ne s’affiche pas');
    await u.ferme();
  },

  async 'étude : un coffre en panne le dit, sans montrer un autre cours'() {
    const u = await visiteur({ sw: true }), p = u.page;
    serveur.reglages.coffreEnPanne = true;
    try {
      egal((await u.contexte.request.get(serveur.adresse + '/parcours/cours/72-l-onction-des-malades.html')).status(), 503, 'réponse du serveur');
      await u.va('/etude.html#c/72-l-onction-des-malades.html');
      let dit = false;
      for (let i = 0; i < 60 && !dit; i++) {
        await p.waitForTimeout(300);
        dit = (await Promise.all(p.frames().slice(1).map(f => f.evaluate(() => /n’a pas pu être ouvert/.test(document.body.innerText)).catch(() => false)))).some(Boolean);
      }
      vrai(dit, 'la page ne dit pas que le cours n’a pas pu être ouvert');
    } finally { serveur.reglages.coffreEnPanne = false; }
    await u.ferme();
  },

  async 'saints : la liste et une vie'() {
    const u = await visiteur(), p = u.page;
    await u.va('/saints.html');
    await p.getByRole('link', { name: /Saint Joseph/ }).first().waitFor();
    await u.va('/saints/blandine.html');
    egal(net(await p.locator('h1').innerText()), 'Sainte Blandine', 'titre de la vie');
    await u.ferme();
  },

  async 'pages fixes : heures, nouveautés, confidentialité, page introuvable'() {
    const u = await visiteur(), p = u.page;
    for (const c of ['/heures.html', '/nouveautes.html', '/confidentialite.html']) {
      await u.va(c);
      vrai(net(await p.locator('body').innerText()).length > 200, c + ' est vide');
    }
    egal((await u.va('/cette-page-n-existe-pas')).status(), 404, 'adresse inconnue');
    await u.ferme();
  },

  async 'hors ligne : relire ce qui a déjà été ouvert'() {
    /* Playwright ne sait pas couper le réseau d'un service worker dans WebKit */
    if (MOTEUR === 'webkit') return 'non essayé dans ce moteur';
    const u = await visiteur({ sw: true }), p = u.page;
    await u.va('/bible.html#jean/3');
    await p.locator('#va-16').waitFor();
    await p.evaluate(() => navigator.serviceWorker.ready);
    await p.waitForFunction(() => !!navigator.serviceWorker.controller);
    await p.reload(); await p.locator('#va-16').waitFor();
    await p.waitForTimeout(1200);
    await u.contexte.setOffline(true);
    await p.reload();
    await p.locator('#va-16').waitFor();
    await u.contexte.setOffline(false);
    u.pannes.length = 0; /* hors ligne, le réseau qui manque se plaint à la console */
    await u.ferme();
  },

  async 'réseau lent : la page gardée s’affiche sans attendre, puis suit la mise en ligne'() {
    for (const [adresse, fichier, attend] of [['/bible.html#jean/3', '/bible.html', '#va-16'], ['/memoriser.html', '/memoriser.html', '#b-submit']]) {
      const u = await visiteur({ sw: true }), p = u.page;
      try {
        await u.va(adresse);
        await p.locator(attend).waitFor();
        await p.waitForFunction(() => !!navigator.serviceWorker.controller);
        await p.reload(); await p.locator(attend).waitFor(); await p.waitForTimeout(800);
        serveur.reglages.retard = 4000;
        const t = Date.now();
        await p.reload(); await p.locator(attend).waitFor();
        vrai(Date.now() - t < 2500, adresse + ' a attendu le réseau (' + (Date.now() - t) + ' ms)');
        /* le serveur finit par répondre la même page : rien ne bouge */
        await p.evaluate(() => { window.__ouverte = 1; });
        await p.waitForTimeout(4500);
        vrai(await p.evaluate(() => window.__ouverte === 1), adresse + ' s’est rechargée sans raison');
        /* une mise en ligne : la page gardée s'affiche, puis la nouvelle la remplace */
        const page = fs.readFileSync(path.join(ICI, '..', 'site', fichier), 'utf8');
        serveur.reglages.remplace[fichier] = page.replace('</body>', '<i id="version-neuve"></i></body>');
        await p.reload(); await p.locator(attend).waitFor();
        await p.locator('#version-neuve').waitFor({ state: 'attached', timeout: 15000 });
      } finally { serveur.reglages.retard = 0; serveur.reglages.remplace = {}; }
      await u.ferme();
    }
  },
};

const filtre = process.argv[2] || '';
let rates = 0;
for (const [nom, essai] of Object.entries(ESSAIS)) {
  if (!nom.includes(filtre)) continue;
  const t = Date.now();
  try { const mot = await essai(); if (mot) { console.log('– ' + nom + ' : ' + mot); continue; } console.log('✓ ' + nom + ' (' + ((Date.now() - t) / 1000).toFixed(1) + ' s)'); }
  catch (e) { rates++; console.log('✗ ' + nom + '\n    ' + String(e && e.message || e).split('\n').slice(0, 6).join('\n    ')); }
}
await navigateur.close();
serveur.ferme();
console.log(rates ? rates + ' essai(s) en échec' : 'Tous les essais passent');
process.exit(rates ? 1 : 0);
