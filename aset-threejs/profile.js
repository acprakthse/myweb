(() => {
  const header = document.querySelector('.mast');
  const menuButton = header.querySelector('.menu-button');
  const menu = document.getElementById('site-menu');
  const island = document.getElementById('pulau');
  const panel = island.querySelector('.profile-panel');
  const sections = [...panel.querySelectorAll('.pane')];
  const languageLinks = document.querySelectorAll('[data-language]');
  const scrollHint = document.querySelector('.scroll-hint');
  const root = document.documentElement;
  let current;
  let scrollFrame = 0;

  function menuOpen(open) {
    header.classList.toggle('menu-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
  }

  function show(section, focus = false) {
    if (current !== section) {
      // Keyboard focus must stay in visible content when scrolling changes sections.
      const focusWasInPanel = current?.contains(document.activeElement);
      for (const pane of sections) pane.hidden = pane !== section;
      for (const link of menu.querySelectorAll('a')) {
        if (link.hash === '#' + section.id) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      }
      for (const link of languageLinks) link.hash = section === sections[0] ? '' : section.id;
      panel.scrollTop = 0;
      menuOpen(false);
      scrollHint.hidden = section !== sections[0];
      island.dispatchEvent(new CustomEvent('pulau:focus', {detail:{id:section.id, instant:!current}}));
      current = section;
      focus ||= focusWasInPanel;
    }
    if (focus) section.querySelector('h1,h2').focus({preventScroll:true});
  }

  // Divide the native document scroll range into equally spaced camera stops.
  function stopSpacing() {
    return (document.scrollingElement.scrollHeight - root.clientHeight) / (sections.length - 1);
  }

  function alignScroll(section) {
    window.scrollTo({top:Math.round(sections.indexOf(section) * stopSpacing()), behavior:'instant'});
  }

  function restore() {
    const target = sections.find(pane => '#' + pane.id === location.hash) || sections[0];
    show(target);
    alignScroll(target);
  }

  function trackScroll() {
    scrollFrame = 0;
    const spacing = stopSpacing();
    if (spacing <= 0) return;
    const index = Math.max(0, Math.min(sections.length - 1, Math.round(window.scrollY / spacing)));
    const section = sections[index];
    if (section === current) return;
    show(section);
    const address = new URL(location.href);
    address.hash = index ? section.id : '';
    history.replaceState(null, '', address);
  }

  header.classList.add('enhanced');
  panel.classList.add('enhanced');
  root.style.setProperty('--tour-distance', (sections.length - 1) * 72 + 'svh');
  root.classList.add('tour-enabled');
  history.scrollRestoration = 'manual';
  menuButton.addEventListener('click', () => menuOpen(menuButton.getAttribute('aria-expanded') !== 'true'));
  matchMedia('(max-width: 900px)').addEventListener('change', () => menuOpen(false));
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a');
    if (link?.dataset.language === root.lang) {
      event.preventDefault();
      return;
    }
    const section = link?.matches('a[href^="#"]') && sections.find(pane => link.hash === '#' + pane.id);
    if (section) {
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      show(section, true);
      alignScroll(section);
    } else if (!header.contains(event.target)) menuOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
      menuOpen(false);
      menuButton.focus();
    }
  });
  window.addEventListener('scroll', () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(trackScroll);
  }, {passive:true});
  window.addEventListener('popstate', restore);
  window.addEventListener('hashchange', restore);
  window.addEventListener('pageshow', restore);
  // Anchor alignment also works after rotating a phone or resizing the window.
  let viewportWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    const widthChanged = viewportWidth !== window.innerWidth;
    viewportWidth = window.innerWidth;
    if (widthChanged || !matchMedia('(pointer: coarse)').matches) alignScroll(current);
  });
  restore();

  const copy = document.getElementById('copyEmailBtn');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.email);
      copy.textContent = copy.dataset.copied;
    } catch {
      copy.textContent = copy.dataset.email;
    }
  });
})();
