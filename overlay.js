// Neural Override – shared UI: Mobile-Navigation, Back-to-top und Spotify-Player (2-Klick-Lösung).
// Lesefortschritt, Seitenübergänge und Bild-Reveals laufen komplett in CSS.
(() => {
  const nav    = document.getElementById('site-nav');
  const burger = document.querySelector('.burger');
  const toTop  = document.querySelector('.to-top');

  function setMenu(open) {
    if (!nav || !burger) return;
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  }

  if (nav && burger) {
    const isOpen = () => burger.getAttribute('aria-expanded') === 'true';

    burger.addEventListener('click', () => setMenu(!isOpen()));

    nav.addEventListener('click', (e) => {
      if (e.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) {
        setMenu(false);
        burger.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (isOpen() && !nav.contains(e.target) && !burger.contains(e.target)) setMenu(false);
    });

    // Wechsel auf Desktop-Breite: Menü-Zustand zurücksetzen
    window.matchMedia('(min-width: 761px)').addEventListener('change', () => setMenu(false));
  }

  if (toTop) {
    let ticking = false;
    const update = () => {
      toTop.classList.toggle('show', window.scrollY > 600);
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  // ─── Spotify-Player ──────────────────────────────────────
  // Erst nach Klick auf "Load Spotify player" wird Spotify kontaktiert.
  // Die Zustimmung liegt nur im localStorage dieses Browsers (siehe /privacy#spotify).
  const CONSENT_KEY = 'spotify-consent';
  const SPOTIFY_ID = /^[A-Za-z0-9]{22}$/;

  // localStorage kann blockiert sein (z. B. strenge Privatsphäre-Einstellungen) – dann einfach nichts merken
  function readConsent() {
    try { return localStorage.getItem(CONSENT_KEY) === 'yes'; } catch { return false; }
  }
  function writeConsent(allowed) {
    try {
      if (allowed) localStorage.setItem(CONSENT_KEY, 'yes');
      else localStorage.removeItem(CONSENT_KEY);
      return true;
    } catch { return false; }
  }

  function embedPlayer(player) {
    const isAlbum = Boolean(player.dataset.album);
    const id = player.dataset.album || player.dataset.track;
    if (!SPOTIFY_ID.test(id || '')) return;
    const frame = document.createElement('iframe');
    frame.src = `https://open.spotify.com/embed/${isAlbum ? 'album' : 'track'}/${id}?utm_source=generator&theme=0`;
    frame.title = `Spotify player: ${player.dataset.title || 'Neural Override'}`;
    frame.loading = 'lazy';
    frame.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    if (isAlbum) frame.className = 'is-album';
    player.replaceChildren(frame);
    player.classList.add('loaded');
  }

  const players = document.querySelectorAll('.player[data-track], .player[data-album]');
  const loadAll = () => players.forEach(embedPlayer);

  if (players.length) {
    if (readConsent()) loadAll();
    players.forEach((player) => {
      player.querySelector('button')?.addEventListener('click', () => {
        writeConsent(true);
        loadAll();
      });
    });
  }

  // Widerruf auf der Datenschutzseite
  const revoke = document.querySelector('[data-spotify-revoke]');
  const status = document.querySelector('[data-spotify-status]');
  if (revoke) {
    const showStatus = () => {
      if (status) status.textContent = readConsent() ? 'Currently: Spotify players are allowed.' : 'Currently: Spotify players are blocked.';
    };
    revoke.addEventListener('click', () => {
      const ok = writeConsent(false);
      if (status) status.textContent = ok ? 'Done — Spotify players are blocked again.' : 'Could not change the setting in this browser.';
    });
    showStatus();
  }
})();