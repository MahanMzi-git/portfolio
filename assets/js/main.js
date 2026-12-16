const scrollTopButton = document.getElementById('scrollTopBtn');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const languageButtons = document.querySelectorAll?.('[data-language]') ?? [];
const translatedNodes = document.querySelectorAll?.('[data-en][data-fa]') ?? [];
const localizedContainers = document.querySelectorAll?.('[data-localize-container]') ?? [];
const languageStatus = document.getElementById?.('language-status');
const heroCopy = document.querySelector?.('.hero-copy');
const languageStoreKey = 'portfolio-language';

function setLanguage(language) {
  const isPersian = language === 'fa';
  heroCopy?.setAttribute('data-copy-language', isPersian ? 'fa' : 'en');
  document.documentElement.lang = isPersian ? 'fa' : 'en';
  document.documentElement.dir = 'ltr';
  localizedContainers.forEach((node) => {
    node.lang = isPersian ? 'fa' : 'en';
    node.dir = isPersian ? 'rtl' : 'ltr';
  });
  translatedNodes.forEach((node) => {
    const value = isPersian ? node.dataset.fa : node.dataset.en;
    const attribute = node.dataset.localizeAttribute;
    if (attribute) {
      const localizedValue = value.replace(/\[\[([^\]]+)\]\]/g, '$1');
      attribute.split(/\s+/).forEach((name) => node.setAttribute(name, localizedValue));
      return;
    }
    if (!node.hasAttribute?.('data-localize-container')) {
      const tokens = isPersian ? [...value.matchAll(/\[\[([^\]]+)\]\]/g)] : [];
      if (!tokens.length) {
        node.textContent = value;
      } else {
        const parts = value.split(/(\[\[[^\]]+\]\])/g);
        const children = parts.map((part) => {
          const token = part.match(/^\[\[([^\]]+)\]\]$/);
          if (!token) return document.createTextNode(part);
          const isolated = document.createElement('bdi');
          isolated.lang = 'en';
          isolated.dir = 'ltr';
          isolated.textContent = token[1];
          return isolated;
        });
        node.replaceChildren(...children);
      }
    }
    node.lang = isPersian ? 'fa' : 'en';
    node.dir = isPersian ? 'rtl' : 'ltr';
  });
  languageButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  });
  if (languageStatus) {
    languageStatus.textContent = isPersian ? 'زبان فارسی فعال شد' : 'English language selected';
    languageStatus.lang = isPersian ? 'fa' : 'en';
    languageStatus.dir = isPersian ? 'rtl' : 'ltr';
  }
  try { window.localStorage.setItem(languageStoreKey, language); } catch { /* Storage can be unavailable in private contexts. */ }
}

if (languageButtons.length) {
  let initialLanguage = 'en';
  try { initialLanguage = window.localStorage.getItem(languageStoreKey) === 'fa' ? 'fa' : 'en'; } catch { /* Keep English as the default. */ }
  languageButtons.forEach((button) => button.addEventListener('click', () => setLanguage(button.dataset.language)));
  setLanguage(initialLanguage);
}

if (scrollTopButton) {
  const updateScrollButton = () => {
    const visible = window.scrollY > 400;
    // Keep a focused control available until focus leaves it.
    scrollTopButton.hidden = !visible && document.activeElement !== scrollTopButton;
    scrollTopButton.classList.toggle('show', !scrollTopButton.hidden);
  };

  window.addEventListener('scroll', updateScrollButton, { passive: true });
  scrollTopButton.addEventListener('blur', updateScrollButton);
  scrollTopButton.addEventListener('click', () => {
    document.getElementById('home').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    updateScrollButton();
  });
  updateScrollButton();
}
