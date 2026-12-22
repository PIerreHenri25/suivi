// La porte : lit la clé du lien (jamais envoyée au serveur, elle est après le #), la garde sur le téléphone, déchiffre et ouvre.
(() => {
  const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const installee = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const lire = () => { try { return localStorage.getItem('cle'); } catch { return null; } };
  const garder = c => { try { localStorage.setItem('cle', c); } catch {} };
  const extraire = t => (String(t).match(/(?:^|[#&?])k=([\w-]{43})/) || String(t).trim().match(/^([\w-]{43})$/) || [])[1];
  // iPhone : sans manifeste, l'icône reprend l'adresse affichée, donc la clé (l'application n'y partage pas la mémoire de Safari).
  if (!IOS) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.append(l); }
  const A = window.APPLI = { ios: IOS, android: /Android/i.test(navigator.userAgent), installee, invite: null, cle: null, base: location.origin + location.pathname };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); A.invite = e; dispatchEvent(new Event('installable')); });
  addEventListener('appinstalled', () => { A.invite = null; A.posee = true; dispatchEvent(new Event('installable')); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const porte = document.getElementById('porte');
  function demander(message) {
    porte.innerHTML = '<img src="icone-192.png" alt=""><p></p><input aria-label="Lien reçu" placeholder="Colle ici le lien reçu" autocomplete="off"><button>Ouvrir</button>';
    porte.querySelector('p').textContent = message;
    porte.querySelector('button').onclick = () => { const c = extraire(porte.querySelector('input').value); c ? ouvrir(c) : demander("Ce n'est pas le bon lien. Copie-le en entier."); };
  }
  async function ouvrir(cle) {
    let brut;
    try { const r = await fetch('contenu.bin'); if (!r.ok) throw 0; brut = new Uint8Array(await r.arrayBuffer()); }
    catch { porte.innerHTML = '<img src="icone-192.png" alt=""><p>Pas de réseau. Réessaie dans un instant.</p><button>Réessayer</button>'; porte.querySelector('button').onclick = () => ouvrir(cle); return; }
    let c;
    try {
      const k = await crypto.subtle.importKey('raw', b64(cle), 'AES-GCM', false, ['decrypt']);
      c = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: brut.slice(0, 12) }, k, brut.slice(12))));
    } catch { demander("Ce lien n'ouvre plus le suivi. Demande le nouveau à Pierre-Henri."); return; }
    garder(cle); A.cle = cle;
    history.replaceState(null, '', location.pathname);
    const s = document.createElement('style'); s.textContent = c.css; document.head.append(s);
    porte.remove(); document.body.className = 'appli';
    document.body.insertAdjacentHTML('afterbegin', '<div id="cadre"><div id="app"></div></div>');
    const j = document.createElement('script'); j.textContent = c.js; document.body.append(j);
  }
  const cle = extraire(location.hash) || lire();
  cle ? ouvrir(cle) : demander("Pour ouvrir le suivi, colle le lien que Pierre-Henri t'a envoyé.");
})();
