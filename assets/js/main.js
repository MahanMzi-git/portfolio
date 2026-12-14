const scrollTopButton = document.getElementById('scrollTopBtn');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const languageButtons = document.querySelectorAll?.('[data-language]') ?? [];
const translatedNodes = document.querySelectorAll?.('[data-en][data-fa]') ?? [];
const languageStatus = document.getElementById?.('language-status');
const heroCopy = document.querySelector?.('.hero-copy');
const languageStoreKey = 'portfolio-language';

function setLanguage(language) {
  const isPersian = language === 'fa';
  heroCopy?.setAttribute('data-copy-language', isPersian ? 'fa' : 'en');
  document.documentElement.lang = isPersian ? 'fa' : 'en';
  document.documentElement.dir = 'ltr';
  translatedNodes.forEach((node) => {
    node.textContent = isPersian ? node.dataset.fa : node.dataset.en;
  });
  languageButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  });
  if (languageStatus) languageStatus.textContent = isPersian ? 'زبان فارسی فعال شد' : 'English language selected';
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
