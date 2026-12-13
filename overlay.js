// Neural Override – shared UI: Mobile-Navigation, Back-to-top und Spotify-Player auf Abruf.
// Seitenübergänge und Bild-Reveals laufen komplett in CSS.
(() => {
  const nav    = document.getElementById('site-nav');
  const burger = document.querySelector('.burger');
  const toTop  = document.querySelector('.to-top');

  function setMenu(open) {
    if (!nav || !burger) return;
    nav.classList.toggle('open', open);
    if (open) nav.scrollTop = 0;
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
  // Jeder Klick lädt nur den ausgewählten Titel, auch nach einem Seitenwechsel.
  const SPOTIFY_ID = /^[A-Za-z0-9]{22}$/;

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

  document.querySelectorAll('.player[data-track], .player[data-album]').forEach(player => {
    player.querySelector('button')?.addEventListener('click', () => embedPlayer(player));
  });

  // Alte Freigabe aufräumen. Neue Player speichern keine Entscheidung.
  try { localStorage.removeItem('spotify-consent'); } catch {}
})();
