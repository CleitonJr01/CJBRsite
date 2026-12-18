const siteConfig = {
  whatsapp: '[WHATSAPP]', // DDI, DDD e número.
  whatsappMessage: 'Olá! Vim pelo site e gostaria de mais informações.',
  phone: '[TELEFONE]',
  email: '[EMAIL]',
  address: '[ENDEREÇO]',
  googleMapsEmbed: '[GOOGLE_MAPS_EMBED]', // URL do atributo src do iframe do Google Maps.
  instagram: '[INSTAGRAM]',
  facebook: '[FACEBOOK]'
};

const isFilled = (value) => typeof value === 'string' && value.trim() !== '' && !/^\[.*\]$/.test(value.trim());
const digitsOnly = (value) => value.replace(/\D/g, '');
const whatsappNumber = digitsOnly(siteConfig.whatsapp);
const hasWhatsapp = isFilled(siteConfig.whatsapp) && /^\d{10,15}$/.test(whatsappNumber);

function whatsappUrl(subject) {
  if (!hasWhatsapp) return null;
  const message = subject
    ? `${siteConfig.whatsappMessage}\nServiço de interesse: ${subject}.`
    : siteConfig.whatsappMessage;
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

document.querySelectorAll('[data-whatsapp]').forEach((link) => {
  const url = whatsappUrl(link.dataset.serviceSubject);
  if (!url) return;
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.hidden = false;
});

const contactList = document.querySelector('.contact-details');
const fallback = document.querySelector('#contact-placeholder');
const contactLinks = {
  whatsapp: whatsappUrl(),
  phone: isFilled(siteConfig.phone) && digitsOnly(siteConfig.phone).length >= 8 ? `tel:${siteConfig.phone.replace(/[^\d+]/g, '')}` : null,
  email: isFilled(siteConfig.email) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(siteConfig.email) ? `mailto:${siteConfig.email}` : null
};

document.querySelectorAll('[data-contact]').forEach((link) => {
  const type = link.dataset.contact;
  if (!contactLinks[type]) return;
  link.textContent = siteConfig[type];
  link.href = contactLinks[type];
  if (type === 'whatsapp') {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  link.closest('div').hidden = false;
  contactList.hidden = false;
  fallback.hidden = true;
});

const contactSubject = document.querySelector('#contact-subject');
const emailContact = document.querySelector('[data-contact="email"]');
document.querySelectorAll('[data-whatsapp]').forEach((link) => {
  if (link.hash !== '#contato' || link.hidden) return;
  link.addEventListener('click', () => {
    const subject = link.dataset.serviceSubject;
    contactSubject.querySelector('strong').textContent = subject ?? '';
    contactSubject.hidden = !subject;
    if (contactLinks.email) {
      emailContact.href = subject
        ? `${contactLinks.email}?subject=${encodeURIComponent(subject)}`
        : contactLinks.email;
    }
  });
});

function expandService(fragment) {
  const details = document.getElementById(fragment.slice(1));
  if (details instanceof HTMLDetailsElement && details.closest('.services-list')) {
    details.open = true;
    return details;
  }
  return null;
}

expandService(window.location.hash);
window.addEventListener('hashchange', () => expandService(window.location.hash));
document.querySelectorAll('[data-service-jump]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const summary = expandService(link.hash)?.querySelector('summary');
    if (summary) requestAnimationFrame(() => summary.focus({ preventScroll: true }));
  });
});

if (isFilled(siteConfig.address)) {
  const address = document.querySelector('[data-address]');
  address.textContent = siteConfig.address;
  address.closest('div').hidden = false;
  contactList.hidden = false;
  fallback.hidden = true;
}

document.querySelectorAll('[data-social]').forEach((link) => {
  const value = siteConfig[link.dataset.social];
  if (!isFilled(value)) return;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return;
    link.href = url.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.hidden = false;
    link.closest('.social-section').hidden = false;
    fallback.hidden = true;
  } catch {
    // O canal aparece após receber uma URL válida.
  }
});

if (isFilled(siteConfig.googleMapsEmbed)) {
  try {
    const mapUrl = new URL(siteConfig.googleMapsEmbed);
    const googleHost = ['google.com', 'google.com.br'].some((host) => mapUrl.hostname === host || mapUrl.hostname.endsWith(`.${host}`));
    if (mapUrl.protocol === 'https:' && googleHost && mapUrl.pathname.startsWith('/maps/embed')) {
      const iframe = document.createElement('iframe');
      iframe.src = mapUrl.href;
      iframe.title = isFilled(siteConfig.address) ? `Mapa de localização: ${siteConfig.address}` : 'Mapa de localização';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      iframe.allowFullscreen = true;
      document.querySelector('#map-container').replaceChildren(iframe);
      document.querySelector('#localizacao').hidden = false;
      fallback.hidden = true;
    }
  } catch {
    // O mapa aparece após receber uma URL de incorporação válida.
  }
}

document.querySelector('#current-year').textContent = new Date().getFullYear();

const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#menu-principal');
const desktop = window.matchMedia('(min-width: 761px)');

function setMenu(open) {
  menu.classList.toggle('is-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  setMenu(false);
  const fragment = link.hash.slice(1);
  const destination = link.origin === window.location.origin && fragment ? document.getElementById(fragment) : null;
  if (!desktop.matches && destination) {
    destination.tabIndex = -1;
    destination.focus({ preventScroll: true });
  }
}));
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || menuButton.getAttribute('aria-expanded') !== 'true') return;
  setMenu(false);
  menuButton.focus();
});
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target) && !menuButton.contains(event.target)) setMenu(false);
});
desktop.addEventListener('change', () => setMenu(false));
menu.closest('.site-header').classList.add('menu-ready');

const stillMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const workSteps = document.querySelector('[data-steps]');
if (workSteps && !stillMotion.matches && 'IntersectionObserver' in window) {
  const entrance = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    workSteps.classList.add('is-in-view');
    entrance.disconnect();
  }, { threshold: .24 });
  entrance.observe(workSteps);
}

const heroMotif = document.querySelector('.hero-motif');
const useMotifLight = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

if (heroMotif) {
  let lightFrame = 0;

  function dimMotif() {
    cancelAnimationFrame(lightFrame);
    heroMotif.classList.remove('is-lit');
  }

  heroMotif.addEventListener('pointermove', (event) => {
    if (!useMotifLight.matches || event.pointerType !== 'mouse') return;
    cancelAnimationFrame(lightFrame);
    lightFrame = requestAnimationFrame(() => {
      const bounds = heroMotif.getBoundingClientRect();
      heroMotif.style.setProperty('--light-x', `${event.clientX - bounds.left}px`);
      heroMotif.style.setProperty('--light-y', `${event.clientY - bounds.top}px`);
      heroMotif.classList.add('is-lit');
    });
  }, { passive: true });
  heroMotif.addEventListener('pointerleave', dimMotif);
  useMotifLight.addEventListener('change', dimMotif);
}
