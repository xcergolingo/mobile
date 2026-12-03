(() => {
  const tools = document.querySelector('.library-tools');
  const cards = [...document.querySelectorAll('.demo-card')];
  const buttons = [...tools.querySelectorAll('[data-filter]')];
  const search = tools.querySelector('#demo-search');
  const count = tools.querySelector('#demo-count');
  const empty = document.querySelector('.empty-state');
  const clear = empty.querySelector('.clear-filters');
  const normalize = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const entries = cards.map(card => ({ card, text: normalize(card.textContent) }));
  let topic = 'all';

  function updateResults() {
    const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const { card, text } of entries) {
      const matchesTopic = topic === 'all' || topic === card.dataset.topic;
      card.hidden = !matchesTopic || !terms.every(term => text.includes(term));
      visible += Number(!card.hidden);
    }
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === topic));
    }
    count.textContent = visible === 1 ? '1 demo' : `${visible} demos`;
    empty.hidden = visible > 0;
    clear.hidden = entries.length === 0 || visible > 0;
  }

  if (entries.length) {
    for (const button of buttons) {
      button.addEventListener('click', () => {
        topic = button.dataset.filter;
        updateResults();
      });
    }
    search.addEventListener('input', updateResults);
    clear.addEventListener('click', () => {
      search.value = '';
      topic = 'all';
      updateResults();
      search.focus();
    });
    tools.hidden = false;
  }

  const dialog = document.querySelector('#demo-dialog');
  if (typeof dialog.showModal !== 'function') return;
  const player = dialog.querySelector('video');
  const title = dialog.querySelector('#demo-title');
  const description = dialog.querySelector('#demo-description');
  const close = dialog.querySelector('.dialog-close');
  const error = dialog.querySelector('.player-error');
  const directLink = error.querySelector('a');
  let lastLink;

  document.querySelector('.demo-grid').addEventListener('click', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const link = event.target.closest('a[data-demo]');
    if (!link) return;
    event.preventDefault();
    lastLink = link;
    title.textContent = link.querySelector('h2').textContent;
    description.textContent = link.querySelector('p').textContent;
    error.hidden = true;
    directLink.href = link.href;
    if (link.dataset.captions) {
      const track = document.createElement('track');
      track.kind = 'captions';
      track.srclang = 'en';
      track.label = 'English';
      track.src = link.dataset.captions;
      player.append(track);
    }
    player.poster = link.querySelector('img').src;
    player.src = link.href;
    dialog.showModal();
    player.play().catch(() => {});
  });
  close.addEventListener('click', () => dialog.close());
  player.addEventListener('error', () => {
    error.hidden = !dialog.open;
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const { left, top, right, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      dialog.close();
    }
  });
  dialog.addEventListener('close', () => {
    player.pause();
    player.removeAttribute('src');
    player.removeAttribute('poster');
    player.querySelector('track')?.remove();
    player.load();
    lastLink?.focus();
  });
})();
