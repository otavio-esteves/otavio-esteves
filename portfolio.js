const themeToggle = document.querySelector('.theme-toggle');
const themeColor = document.querySelector('meta[name="theme-color"]');
const root = document.documentElement;

themeToggle.setAttribute('aria-pressed', root.dataset.theme === 'light');
themeToggle.hidden = false;
themeToggle.addEventListener('click', () => {
  const light = root.dataset.theme !== 'light';
  root.dataset.theme = light ? 'light' : 'dark';
  themeToggle.setAttribute('aria-pressed', light);
  themeColor.content = light ? '#ffffff' : '#000000';

  try {
    localStorage.setItem('portfolio-theme', root.dataset.theme);
  } catch {
    // A troca continua disponível durante a visita.
  }
});

const typedWord = document.querySelector('#typed-word');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const terms = ['software', 'automação', 'android', 'sistemas locais', 'café'];
const wait = (duration) => new Promise((resolve) => setTimeout(resolve, duration));

async function runTyping() {
  let index = 0;

  while (true) {
    await wait(1800);
    if (motion.matches) break;

    while (typedWord.textContent && !motion.matches) {
      typedWord.textContent = typedWord.textContent.slice(0, -1);
      await wait(50);
    }

    await wait(250);
    index = (index + 1) % terms.length;
    for (const character of terms[index]) {
      if (motion.matches) break;
      typedWord.textContent += character;
      await wait(90);
    }
    if (motion.matches) break;
  }

  typedWord.textContent = terms[0];
  typedWord.closest('.hero-subtitle').classList.remove('typing');
}

if (!motion.matches) {
  typedWord.closest('.hero-subtitle').classList.add('typing');
  runTyping();
}

const sections = [...document.querySelectorAll('main > section[id]')];
const navLinks = document.querySelectorAll('.nav-links a');
const navbar = document.querySelector('.navbar');

function updateActiveNav() {
  const top = navbar.offsetHeight + 32;
  const current = sections.findLast((section) => section.getBoundingClientRect().top <= top);
  const atBottom = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 8;
  const target = atBottom ? 'contato' : current?.id ?? 'inicio';

  for (const link of navLinks) {
    if (link.hash === `#${target}`) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

window.addEventListener('scroll', updateActiveNav, { passive: true });
window.addEventListener('resize', updateActiveNav);
window.addEventListener('load', updateActiveNav);
updateActiveNav();

const imageViewer = document.querySelector('.image-viewer');
const imageViewerContent = imageViewer.querySelector('.image-viewer-content');

if (typeof imageViewer.showModal === 'function') {
  let activeThumbnail;

  for (const link of document.querySelectorAll('.gallery a')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

      const image = link.querySelector('img').cloneNode();
      image.loading = 'eager';
      image.src = link.href;
      image.style.borderRadius = getComputedStyle(link).borderRadius;
      activeThumbnail = link;
      imageViewerContent.replaceChildren(image);
      imageViewer.showModal();
      event.preventDefault();
    });
  }

  imageViewerContent.addEventListener('click', (event) => {
    if (event.target === imageViewerContent) imageViewer.close();
  });

  imageViewer.addEventListener('close', () => {
    if (imageViewer.open) return;
    imageViewerContent.replaceChildren();
    activeThumbnail?.focus({ preventScroll: true });
  });
}

const copyButton = document.querySelector('#copy-email');
const email = document.querySelector('#contact-email');
const status = document.querySelector('#copy-status');

if (navigator.clipboard?.writeText) {
  let reset;
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(email.textContent.trim());
      copyButton.textContent = 'E-mail copiado';
    } catch {
      copyButton.textContent = 'Falha ao copiar';
    }
    status.textContent = copyButton.textContent;
    reset = setTimeout(() => {
      copyButton.textContent = 'Copiar e-mail';
      status.textContent = '';
    }, 2200);
  });
}
