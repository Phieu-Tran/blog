// Browser-side behaviour for `.shelf` rows (homepage shelves, "Mới thêm" on list pages):
// arrow buttons, edge fades (at-start / at-end) and the optional "Mới thêm / Điểm cao" tabs.
// Safe to call on every `astro:page-load`; each shelf is bound once.
export function initShelves() {
  document.querySelectorAll<HTMLElement>('.shelf').forEach(shelf => {
    if (shelf.dataset.shelfBound === 'true') return;
    shelf.dataset.shelfBound = 'true';

    const tracks = [...shelf.querySelectorAll<HTMLElement>('.shelf-track')];
    const prev = shelf.querySelector<HTMLButtonElement>('.shelf-arrow.prev');
    const next = shelf.querySelector<HTMLButtonElement>('.shelf-arrow.next');
    const activeTrack = () => shelf.querySelector<HTMLElement>(`.shelf-track[data-track="${shelf.dataset.view}"]`);

    const syncArrows = () => {
      const track = activeTrack();
      if (!track || !prev || !next) return;
      const max = track.scrollWidth - track.clientWidth - 2;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max;
      shelf.classList.toggle('at-start', track.scrollLeft <= 2);
      shelf.classList.toggle('at-end', track.scrollLeft >= max);
    };

    [prev, next].forEach(button => button?.addEventListener('click', () => {
      const track = activeTrack();
      if (!track) return;
      const step = Math.max(track.clientWidth * 0.85, 200) * Number(button.dataset.dir || 1);
      track.scrollBy({ left: step, behavior: 'smooth' });
    }));

    tracks.forEach(track => track.addEventListener('scroll', syncArrows, { passive: true }));

    shelf.querySelectorAll<HTMLButtonElement>('.shelf-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const view = tab.dataset.view || 'recent';
        shelf.dataset.view = view;
        shelf.querySelectorAll<HTMLButtonElement>('.shelf-tab').forEach(t => {
          const on = t === tab;
          t.classList.toggle('active', on);
          t.setAttribute('aria-selected', String(on));
        });
        const track = activeTrack();
        if (track) track.scrollLeft = 0;
        syncArrows();
      });
    });

    syncArrows();
    window.addEventListener('resize', syncArrows, { passive: true });
  });
}
