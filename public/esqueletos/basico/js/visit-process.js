(() => {
  const layout = document.querySelector('[data-visit-process]');
  if (!layout) return;

  const pages = layout.querySelector('[data-visit-pages]');
  const relay = layout.querySelector('.visit-relay');
  const tabs = [...relay.querySelectorAll('[data-tab]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const routes = tabs.map(tab => relay.querySelector(`[data-route="${tab.dataset.tab}"]`));
  const hub = relay.querySelector('.visit-relay__hub svg');
  const pulse = relay.querySelector('.visit-relay__pulse');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = -1;
  let relayAnimations = [];

  function stopRelay() {
    relayAnimations.forEach(animation => animation.cancel());
    relayAnimations = [];
  }

  function playRelay(index) {
    stopRelay();
    if (reduceMotion.matches || typeof pulse.animate !== 'function') return;

    pulse.setAttribute('d', routes[index].getAttribute('d'));
    relayAnimations = [
      hub.animate([{ rotate: '0deg' }, { rotate: '90deg' }], {
        duration: 250,
        easing: 'cubic-bezier(.22, 1, .36, 1)'
      }),
      pulse.animate([
        { strokeDashoffset: .22, opacity: 0 },
        { opacity: 1, offset: .16 },
        { opacity: 1, offset: .76 },
        { strokeDashoffset: -1, opacity: 0 }
      ], { duration: 420, easing: 'cubic-bezier(.36, 0, .26, 1)' }),
      tabs[index].querySelector('span').animate(
        [{ scale: '1' }, { scale: '1.13' }, { scale: '1' }],
        { delay: 245, duration: 175, easing: 'ease-out' }
      )
    ];
  }

  function selectStep(index) {
    if (index === current) return;
    if (panels[current]?.contains(document.activeElement)) tabs[index].focus({ preventScroll: true });

    tabs.forEach((tab, position) => {
      const active = position === index;
      const panel = panels[position];
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panel.inert = !active;
      panel.setAttribute('aria-hidden', String(!active));
      panel.tabIndex = active ? 0 : -1;
      panel.dataset.side = position < index ? 'before' : 'after';
      panel.toggleAttribute('data-visible', active || position === current);
      routes[position].toggleAttribute('data-active', active);
    });

    pages.dataset.page = tabs[index].dataset.tab;
    if (current !== -1) playRelay(index);
    current = index;
  }

  tabs.forEach((tab, index) => {
    const panel = panels[index];
    panel.classList.add('t-page');
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('click', () => selectStep(index));
    tab.addEventListener('keydown', event => {
      let next;
      switch (event.key) {
        case 'ArrowUp': next = (index + tabs.length - 1) % tabs.length; break;
        case 'ArrowDown': next = (index + 1) % tabs.length; break;
        case 'Home': next = 0; break;
        case 'End': next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      selectStep(next);
      tabs[next].focus();
    });
  });

  reduceMotion.addEventListener('change', stopRelay);
  pages.setAttribute('role', 'presentation');
  selectStep(0);
  pages.classList.add('t-page-slide');
  layout.setAttribute('data-ready', '');
  relay.hidden = false;
})();
