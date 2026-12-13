// Neural Override – News: Suche + Slideshows
(() => {
  // ── Suche: durchsucht den kompletten Post-Text ──────────────
  const input     = document.getElementById('search');
  const posts     = [...document.querySelectorAll('.post')];
  const count     = document.getElementById('result-count');
  const noResults = document.getElementById('no-results');
  const archive   = document.getElementById('archive');
  // Zustand des Archivs vor Beginn einer Suche – wird beim Leeren der Suche wiederhergestellt
  let archiveOpenBefore = archive ? archive.open : false;
  let searching = false;

  function runSearch() {
    const q = input.value.trim().toLowerCase();
    let visible = 0;
    let archiveHits = 0;
    posts.forEach(post => {
      const match = post.textContent.toLowerCase().includes(q);
      post.hidden = !match;
      if (match) {
        visible += 1;
        if (archive && archive.contains(post)) archiveHits += 1;
      }
    });
    if (archive) {
      if (q && !searching) { archiveOpenBefore = archive.open; searching = true; }
      if (q) {
        archive.open = archiveHits > 0;
        archive.hidden = archiveHits === 0;
      } else {
        archive.hidden = false;
        if (searching) archive.open = archiveOpenBefore;
        searching = false;
      }
    }
    if (noResults) noResults.hidden = visible > 0;
    if (count) {
      count.textContent = !q
        ? `Showing all ${posts.length} posts.`
        : visible === 1 ? 'Showing 1 matching post.' : `Showing ${visible} matching posts.`;
    }
  }

  function updateURL() {
    const url = new URL(location.href);
    const q = input.value.trim();
    if (q) url.searchParams.set('q', q);
    else url.searchParams.delete('q');
    url.hash = '';
    history.replaceState(history.state, '', url);
  }

  if (input) {
    input.addEventListener('input', () => {
      runSearch();
      updateURL();
    });
    input.value = new URLSearchParams(location.search).get('q') || '';
    runSearch();
  }

  // Ein expliziter Sprung zum Archiv oder einem ausgeblendeten Post hat Vorrang.
  function followHash() {
    if (!location.hash) return;
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (!target || (target !== archive && !target.matches('.post'))) return;
    if (input && searching && (target === archive || target.hidden)) {
      input.value = '';
      runSearch();
      const url = new URL(location.href);
      url.searchParams.delete('q');
      history.replaceState(history.state, '', url);
    }
    if (archive?.contains(target)) archive.open = true;
    target.scrollIntoView();
  }
  followHash();
  window.addEventListener('hashchange', followHash);
  window.addEventListener('popstate', () => {
    if (!input) return;
    input.value = new URLSearchParams(location.search).get('q') || '';
    runSearch();
  });

  // ── Slideshows ──────────────────────────────────────────────
  // data-slides = [{src, alt}, …]; srcset wird über ImageKit-Breiten gebaut
  const withWidth = (src, w) => src + (src.includes('?') ? '&' : '?') + 'tr=w-' + w + ',q-90';

  document.querySelectorAll('.slideshow[data-slides]').forEach(box => {
    const slides  = JSON.parse(box.dataset.slides);
    const widths  = (box.dataset.widths || '480,800').split(',');
    const img     = box.querySelector('img');
    const current = box.querySelector('.current');
    let index = 0;
    let displayed = 0;
    let request = 0;

    function show(i) {
      index = (i + slides.length) % slides.length;
      const slide = slides[index];
      const token = ++request;
      img.classList.add('swapping');
      const next = new Image();
      next.onload = () => {
        if (token !== request) return;
        displayed = index;
        img.srcset = widths.map(w => `${withWidth(slide.src, w)} ${w}w`).join(', ');
        img.src = withWidth(slide.src, widths[widths.length - 1]);
        img.alt = slide.alt;
        if (current) current.textContent = index + 1;
        img.classList.remove('swapping');
      };
      next.onerror = () => {
        if (token !== request) return;
        index = displayed;
        img.classList.remove('swapping');
      };
      next.sizes = img.sizes;
      next.srcset = widths.map(w => `${withWidth(slide.src, w)} ${w}w`).join(', ');
      next.src = withWidth(slide.src, widths[widths.length - 1]);
    }

    box.querySelector('.prev')?.addEventListener('click', () => show(index - 1));
    box.querySelector('.next')?.addEventListener('click', () => show(index + 1));

    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft')  show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });

    // Swipe: horizontal wechselt das Bild, vertikales Scrollen bleibt unberührt
    let startX = 0, startY = 0;
    box.addEventListener('touchstart', (e) => {
      startX = e.changedTouches[0].screenX;
      startY = e.changedTouches[0].screenY;
    }, { passive: true });
    box.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].screenX - startX;
      const dy = Math.abs(e.changedTouches[0].screenY - startY);
      if (Math.abs(dx) > 40 && dy < Math.abs(dx)) show(index + (dx < 0 ? 1 : -1));
    }, { passive: true });
  });
})();