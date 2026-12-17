/* Personalização por cliente: troque os valores abaixo. Use URLs completas para redes e mapa. */
const siteConfig = {
  whatsapp: '[WHATSAPP]', // Ex.: 5571999999999 (código do país + DDD + número)
  whatsappMessage: 'Olá! Vim pelo site e gostaria de mais informações.',
  phone: '[TELEFONE]',
  email: '[EMAIL]',
  address: '[ENDEREÇO]',
  googleMapsEmbed: '[GOOGLE_MAPS_EMBED]', // Cole somente a URL do atributo src do iframe do Google Maps.
  instagram: '[INSTAGRAM]', // Ex.: https://www.instagram.com/seu-perfil/
  facebook: '[FACEBOOK]' // Ex.: https://www.facebook.com/sua-pagina/
};

const isFilled = (value) => typeof value === 'string' && value.trim() !== '' && !/^\[.*\]$/.test(value.trim());
const digitsOnly = (value) => value.replace(/\D/g, '');
const whatsappNumber = digitsOnly(siteConfig.whatsapp);
const whatsappUrl = isFilled(siteConfig.whatsapp) && /^\d{10,15}$/.test(whatsappNumber)
  ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(siteConfig.whatsappMessage)}`
  : null;

document.querySelectorAll('[data-whatsapp]').forEach((link) => {
  if (whatsappUrl) {
    link.href = whatsappUrl;
  } else {
    link.href = '/esqueletos/basico#contato';
    link.removeAttribute('target');
    link.removeAttribute('rel');
    if (link.classList.contains('whatsapp-float')) link.hidden = true;
  }
});

document.querySelectorAll('[data-contact]').forEach((link) => {
  const type = link.dataset.contact;
  const value = siteConfig[type];
  if (isFilled(value)) link.textContent = value;

  if (type === 'whatsapp' && whatsappUrl) link.href = whatsappUrl;
  if (type === 'phone' && isFilled(value) && digitsOnly(value).length >= 8) link.href = `tel:${value.replace(/[^\d+]/g, '')}`;
  if (type === 'email' && isFilled(value) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) link.href = `mailto:${value}`;
});

document.querySelectorAll('[data-address]').forEach((element) => {
  if (isFilled(siteConfig.address)) element.textContent = siteConfig.address;
});

document.querySelectorAll('[data-social]').forEach((link) => {
  const value = siteConfig[link.dataset.social];
  try {
    const url = new URL(value);
    if (!isFilled(value) || url.protocol !== 'https:') return;
    link.href = url.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', `${link.dataset.social === 'instagram' ? 'Instagram' : 'Facebook'} — abre em nova aba`);
  } catch (_) {
    // Sem URL válida, o nome da rede continua visível sem criar link quebrado.
  }
});

if (isFilled(siteConfig.googleMapsEmbed)) {
  try {
    const mapUrl = new URL(siteConfig.googleMapsEmbed);
    const googleHost = ['google.com', 'google.com.br'].some((host) => mapUrl.hostname === host || mapUrl.hostname.endsWith(`.${host}`));
    if (mapUrl.protocol === 'https:' && googleHost && mapUrl.pathname.startsWith('/maps/embed')) {
      const iframe = document.createElement('iframe');
      iframe.src = mapUrl.href;
      iframe.title = `Mapa de localização: ${siteConfig.address}`;
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      iframe.allowFullscreen = true;
      document.querySelector('#map-container').replaceChildren(iframe);
    }
  } catch (_) {
    // O placeholder permanece até ser inserida uma URL de incorporação válida.
  }
}

document.querySelector('#current-year').textContent = new Date().getFullYear();

const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#menu-principal');
const closeMenu = () => {
  menu.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Abrir menu');
  document.body.classList.remove('menu-open');
};

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  if (isOpen) {
    closeMenu();
  } else {
    menu.classList.add('is-open');
    menuButton.setAttribute('aria-expanded', 'true');
    menuButton.setAttribute('aria-label', 'Fechar menu');
    document.body.classList.add('menu-open');
  }
});

menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') { closeMenu(); menuButton.focus(); } });
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
});
window.addEventListener('resize', () => { if (window.innerWidth > 760) closeMenu(); });
