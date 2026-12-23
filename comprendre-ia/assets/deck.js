/* Moteur commun des visuels.
   Révélation pas à pas : tout élément portant data-step="n" apparaît à l'étape n
   (et disparaît après data-until="m" si précisé). Chaque changement émet
   l'événement window 'step' avec detail.step. */

const VISUELS = [
  { f: '01_Familles.html',       t: "L'IA est une famille, les assistants une branche", d: "Des systèmes experts aux grands modèles de langage" },
  { f: '02_Fabrication.html',    t: "Comment on fabrique un modèle", d: "Corpus, pré-entraînement, ajustement, modèle figé" },
  { f: '03_Predire.html',        t: "Lire tout d'un coup, écrire un token après l'autre", d: "Tokens, probabilités, température" },
  { f: '04_Espace.html',         t: "Un mot est un vecteur", d: "L'espace de sens, et comment le contexte déplace les mots (3D)" },
  { f: '05_Attention.html',      t: "L'attention, couche après couche", d: "Le transformer : chaque mot regarde les autres (3D)" },
  { f: '06_Contexte.html',       t: "La fenêtre de contexte", d: "Tout ce que le modèle voit à un instant" },
  { f: '07_Amnesie.html',        t: "Aucune mémoire entre deux messages", d: "La conversation est renvoyée en entier à chaque tour" },
  { f: '08_Memoires.html',       t: "Les trois mémoires", d: "Poids, contexte, mémoire réinjectée" },
  { f: '09_Outils.html',         t: "Outils, harnais et agents", d: "Le modèle écrit, l'environnement agit" },
  { f: '10_Produits.html',       t: "Un modèle n'est pas un produit", d: "ChatGPT, Claude, Copilot, Gemini, Vibe" },
  { f: '11_Biais.html',          t: "Les biais sémantiques", d: "Quand les associations du corpus deviennent des distances" },
  { f: '12_Hallucinations.html', t: "Pourquoi le modèle hallucine", d: "Le plausible à la place de l'information absente" },
  { f: '13_Ouverture.html',      t: "Fermé, open weight, open source", d: "Ce que l'on ouvre, et ce que cela change" },
  { f: '14_Cadre_juridique.html', t: "Le cadre juridique", d: "Europe, France, pays de l'éditeur : trois étages de règles" },
  { f: '15_Empreinte_environnementale.html', t: "L'empreinte environnementale", d: "Électricité, mix, eau : le niveau et la trajectoire" },
  { f: '16_Effet_ciseau.html', t: "L'effet ciseau", d: "Chaque requête consomme moins, l'ensemble consomme plus" },
  { f: '17_Activite_Choix_IA.html', t: "Activité : choisir une IA", d: "Quatre organisations, cinq critères, dix minutes" },
  { f: '18_Quiz.html', t: "Quiz : vrai ou faux", d: "Vingt-deux affirmations au choix, la correction en une phrase" }
];

const ROMAINS = ['i','ii','iii','iv','v','vi','vii','viii','ix','x','xi','xii','xiii','xiv','xv','xvi','xvii','xviii'];

/* Typographie française : espaces fines insécables avant : ; ? ! et dans les guillemets */
function typoFr(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: n => (n.parentElement && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentElement.tagName)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
  });
  const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(n => {
    n.nodeValue = n.nodeValue
      .replace(/ ([:;?!»])/g, ' $1')
      .replace(/« /g, '« ');
  });
}

(function () {
  const stage = document.querySelector('.stage');
  const isIndex = document.body.classList.contains('index');

  /* Mise à l'échelle de la scène 1600 x 900 */
  function fit() {
    if (!stage) return;
    /* Taille de l'écran réel : sur téléphone, innerWidth grandit avec le contenu qui déborde */
    const W = document.documentElement.clientWidth;
    /* Écran tactile : la barre de boutons a sa propre bande sous le visuel */
    const barre = !isIndex && matchMedia('(pointer: coarse)').matches ? 52 : 0;
    const H = document.documentElement.clientHeight - barre;
    /* Sommaire sur petit écran : page défilante ordinaire, voir style.css */
    if (isIndex && W < 900) { stage.removeAttribute('style'); return; }
    /* La scène garde au moins 1600 x 900 et s'étend au format de l'écran : aucune bande vide */
    const s = Math.min(W / 1600, H / 900);
    stage.style.width = (W / s) + 'px';
    /* Téléphone tenu droit : format d'origine, sans étirer le visuel */
    stage.style.height = (barre && H > W ? 960 : H / s) + 'px';
    stage.style.top = (H / 2) + 'px';
    stage.style.transform = `translate(-50%, -50%) scale(${s})`;
    window.STAGE_SCALE = s;
  }
  window.addEventListener('resize', fit); fit();

  typoFr(document.body);

  const here = decodeURIComponent(location.pathname.split('/').pop());
  const idx = VISUELS.findIndex(v => v.f === here);

  if (isIndex) return;

  /* Numérotation automatique */
  if (idx >= 0) {
    const ctx = document.querySelector('.v-ctx');
    if (ctx && !ctx.querySelector('.num')) ctx.insertAdjacentHTML('afterbegin', `<span class="num">${ROMAINS[idx]}</span>`);
    const pg = document.querySelector('.pagin');
    if (pg) pg.textContent = `${idx + 1} / ${VISUELS.length}`;
  }

  /* Étapes */
  const els = [...document.querySelectorAll('[data-step]')];
  const max = els.reduce((m, e) => Math.max(m, +e.dataset.step, e.dataset.until ? +e.dataset.until : 0), 0);
  /* En ligne, le premier élément est déjà visible, sauf si le visuel a son propre écran d'accueil (étape 0) */
  let step = els.some(e => e.dataset.step === '0') ? 0 : Math.min(1, max);
  if (location.hash === '#fin') step = max;

  function render() {
    els.forEach(e => {
      const a = +e.dataset.step, u = e.dataset.until !== undefined ? +e.dataset.until : Infinity;
      e.classList.toggle('step-hidden', !(step >= a && step <= u));
    });
    const c = document.querySelector('.nav .stepc');
    if (c) c.textContent = `étape ${step} / ${max}`;
    window.CURRENT_STEP = step;
    window.dispatchEvent(new CustomEvent('step', { detail: { step, max } }));
  }

  function go(i) { if (i >= 0 && i < VISUELS.length) location.href = VISUELS[i].f; }
  function next() { if (step < max) { step++; render(); } else go(idx + 1); }
  function prev() { if (step > 0) { step--; render(); } else if (idx > 0) location.href = VISUELS[idx - 1].f + '#fin'; }
  function first() { step = 0; render(); }
  function last() { step = max; render(); }

  /* Barre de navigation, aide */
  document.body.insertAdjacentHTML('beforeend', `
    <div class="nav">
      <a href="../index.html" title="Sommaire (Échap)">Sommaire</a>
      <button data-a="prev" title="Étape précédente (flèche gauche)">Précédent</button>
      <span class="stepc"></span>
      <button class="suiv" data-a="next" title="Étape suivante (espace, flèche droite)">Suivant</button>
      <button data-a="help" title="Raccourcis (H)">Aide</button>
    </div>
    <div class="help"><table>
      <tr><td>Espace, flèche droite, Page suivante</td><td>Étape suivante, puis visuel suivant</td></tr>
      <tr><td>Flèche gauche, Page précédente</td><td>Étape précédente</td></tr>
      <tr><td>Début, Fin</td><td>Tout masquer, tout afficher</td></tr>
      <tr><td>F</td><td>Plein écran</td></tr>
      <tr><td>Échap</td><td>Retour au sommaire</td></tr>
      <tr><td>H</td><td>Afficher ou fermer cette aide</td></tr>
    </table></div>`);
  document.querySelector('.nav').addEventListener('click', e => {
    const a = e.target.dataset.a;
    if (a === 'next') next(); else if (a === 'prev') prev();
    else if (a === 'help') document.querySelector('.help').classList.toggle('show');
    e.target.blur();
  });

  window.addEventListener('keydown', e => {
    if (e.target.matches('input, textarea, select')) return;
    const k = e.key;
    if (k === ' ' || k === 'ArrowRight' || k === 'PageDown' || k === 'ArrowDown') { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'ArrowUp' || k === 'Backspace') { e.preventDefault(); prev(); }
    else if (k === 'Home') first();
    else if (k === 'End') last();
    else if (k === 'h' || k === 'H') document.querySelector('.help').classList.toggle('show');
    else if (k === 'f' || k === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); }
    else if (k === 'Escape') { if (!document.fullscreenElement) location.href = '../index.html'; }
  });

  window.DECK = { next, prev, first, last, get step() { return step; }, max };
  /* Laisse le script propre au visuel s'abonner avant le premier rendu */
  window.addEventListener('load', render);
})();

/* Utilitaire : coordonnées souris dans le repère d'un élément, scène mise à l'échelle comprise */
function localXY(ev, el) {
  const r = el.getBoundingClientRect();
  const sx = el.width ? el.width / r.width : 1, sy = el.height ? el.height / r.height : 1;
  return { x: (ev.clientX - r.left) * sx, y: (ev.clientY - r.top) * sy };
}
