const siteConfig = {
  whatsapp: '[WHATSAPP]', // DDI, DDD e número.
  whatsappMessage: 'Olá! Gostaria de pedir um orçamento.',
  phone: '[TELEFONE]',
  email: '[EMAIL]',
  address: '[ENDEREÇO]',
  serviceArea: '', // Bairros ou cidades atendidos.
  contactEndpoint: '', // Endpoint HTTPS que aceita POST JSON.
  googleMapsEmbed: '[GOOGLE_MAPS_EMBED]', // URL do atributo src do iframe do Google Maps.
  instagram: '[INSTAGRAM]',
  facebook: '[FACEBOOK]'
};

const isFilled = (value) => typeof value === 'string' && value.trim() !== '' && !/^\[.*\]$/.test(value.trim());
const digitsOnly = (value) => value.replace(/\D/g, '');
const whatsappNumber = digitsOnly(siteConfig.whatsapp);
const hasWhatsapp = isFilled(siteConfig.whatsapp) && /^\d{10,15}$/.test(whatsappNumber);
const serviceArea = document.querySelector('[data-service-area]');
if (isFilled(siteConfig.serviceArea)) {
  serviceArea.textContent = `Atendemos em ${siteConfig.serviceArea}.`;
  serviceArea.hidden = false;
}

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
  if (link.dataset.whatsappLabel) link.textContent = link.dataset.whatsappLabel;
  link.hidden = false;
});

const contactList = document.querySelector('.contact-details');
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
});

const quoteForm = document.querySelector('#formulario');
const quoteFields = quoteForm.querySelector('fieldset');
const quoteStatus = document.querySelector('#quote-status');
const quoteNote = document.querySelector('#quote-note');
const quoteButton = quoteForm.querySelector('button');
const endpoint = !document.body.hasAttribute('data-preview') && /^https:\/\/[^\s/]+/i.test(siteConfig.contactEndpoint)
  ? siteConfig.contactEndpoint
  : null;
const emailContact = document.querySelector('[data-contact="email"]');
document.querySelectorAll('[data-service-subject]').forEach((link) => {
  link.addEventListener('click', () => {
    const subject = link.dataset.serviceSubject;
    quoteForm.elements.service.value = subject;
    quoteStatus.textContent = '';
    if (contactLinks.email) {
      emailContact.href = `${contactLinks.email}?subject=${encodeURIComponent(subject)}`;
    }
  });
});

quoteForm.addEventListener('input', (event) => {
  if (event.target.name === 'phone') event.target.setCustomValidity('');
  quoteStatus.textContent = '';
});
quoteForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const phone = quoteForm.elements.phone;
  if (!/^\d{10,13}$/.test(digitsOnly(phone.value))) {
    phone.setCustomValidity('Informe um telefone com DDD.');
    phone.reportValidity();
    return;
  }
  if (!endpoint) {
    quoteStatus.textContent = 'Teste concluído. Nenhum dado foi enviado.';
    quoteForm.reset();
    return;
  }
  const payload = Object.fromEntries(new FormData(quoteForm));
  quoteFields.disabled = true;
  quoteStatus.textContent = 'Enviando pedido…';
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error('Falha no envio');
    quoteForm.reset();
    quoteStatus.textContent = 'Pedido enviado. A equipe responderá pelo telefone informado.';
  } catch {
    quoteStatus.textContent = 'Não foi possível enviar o pedido. Tente novamente.';
  } finally {
    quoteFields.disabled = false;
    quoteButton.focus({ preventScroll: true });
  }
});
if (endpoint) {
  quoteNote.textContent = 'Todos os campos são obrigatórios.';
  quoteButton.textContent = 'Enviar pedido';
}
quoteFields.disabled = false;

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
    }
  } catch {
    // O mapa aparece após receber uma URL de incorporação válida.
  }
}

document.querySelector('#current-year').textContent = new Date().getFullYear();

const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#menu-principal');
const mobileMenu = window.matchMedia('(max-width: 760px)');
const reduceMenuMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function setMenu(open, animate = true) {
  const wasOpen = menu.classList.contains('is-open');
  if (!open && mobileMenu.matches && menu.contains(document.activeElement)) {
    menuButton.focus({ preventScroll: true });
  }
  if (open || !animate || reduceMenuMotion.matches) {
    menu.classList.remove('is-closing');
  } else if (wasOpen && mobileMenu.matches) {
    menu.classList.add('is-closing');
  }
  menu.classList.toggle('is-open', open);
  menu.inert = !open && mobileMenu.matches;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  setMenu(false);
  const fragment = link.hash.slice(1);
  const destination = link.origin === window.location.origin && fragment ? document.getElementById(fragment) : null;
  if (mobileMenu.matches && destination) {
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
menu.addEventListener('transitionend', (event) => {
  if (event.target === menu && event.propertyName === 'visibility') menu.classList.remove('is-closing');
});
reduceMenuMotion.addEventListener('change', (event) => {
  if (event.matches) menu.classList.remove('is-closing');
});
mobileMenu.addEventListener('change', () => setMenu(false, false));
setMenu(false);
menu.closest('.site-header').classList.add('menu-ready');
