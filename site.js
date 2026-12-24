'use strict';

const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const main = $('#home');
const nav = $('#nav');
const menu = $('#menu');
const contact = $('#contact');
const floatingContact = $('#contact-float');
const floatingContactBtn = $('#contact-float-btn');
const contactMenu = $('#contact-menu');
const copyStatus = $('#copy-status');
const headerContact = $('.bar .tiny');
const projects = all('main > section, article');
const viewer = $('#viewer');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const mobileNav = matchMedia('(max-width: 940px)');
const baseTitle = document.title;

const form = $('#request-form');
const attachment = $('#file');
const selectFile = $('#selectfile');
const removeFile = $('#removefile');
const error = $('#error');
let estimate = '';
let currentRoute;
let galleryItems = [];
let imageIndex = 0;
let touchStart;
let dialogTrigger;

function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}

menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
mobileNav.addEventListener('change', () => toggleMenu(false));
function toggleContactMenu(open) {
  contactMenu.hidden = !open;
  floatingContactBtn.setAttribute('aria-expanded', String(open));
}

floatingContactBtn.addEventListener('click', () => toggleContactMenu(contactMenu.hidden));
document.addEventListener('pointerdown', event => {
  if (!event.target.closest('.bar')) toggleMenu(false);
  if (!event.target.closest('#contact-float')) toggleContactMenu(false);
});

function onScreen(element) {
  const box = element.getBoundingClientRect();
  return box.height > 0 && box.bottom > 0 && box.top < window.innerHeight;
}

function updateFloatingContact() {
  const hidden = onScreen(headerContact) || onScreen(contact);
  if (floatingContact.hidden !== hidden) {
    floatingContact.hidden = hidden;
    if (hidden) toggleContactMenu(false);
  }
}

let copyTimer;
function copyPhone(button) {
  const phone = button.dataset.copyPhone || '+79785710162';
  const showDone = () => {
    const labelEl = button.querySelector('span');
    if (button.closest('#contact-menu') && labelEl) {
      const original = labelEl.dataset.original || labelEl.textContent;
      labelEl.dataset.original = original;
      labelEl.textContent = 'Номер скопирован для MAX';
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => { labelEl.textContent = original; }, 2200);
    } else if (copyStatus) {
      copyStatus.textContent = 'Номер для MAX скопирован: +7 (978) 571-01-62';
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => { copyStatus.textContent = ''; }, 3200);
    }
  };
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(phone).then(showDone, showDone);
  } else {
    showDone();
  }
}

for (const btn of all('[data-copy-phone]')) {
  btn.addEventListener('click', () => copyPhone(btn));
}

const visibility = new IntersectionObserver(updateFloatingContact);
visibility.observe(headerContact);
visibility.observe(contact);

function route(focus = true, smooth = false) {
  const hash = location.hash.slice(1);
  const target = projects.find(element => element.id === hash) || main;
  const isProject = target.matches('article');
  const switched = main.hidden !== isProject;
  main.hidden = isProject;
  for (const project of projects) {
    if (project.matches('article')) project.hidden = project !== target;
  }
  document.title = isProject ? target.querySelector('h1').textContent + ' · Ваш дом 2.0' : baseTitle;
  toggleMenu(false);
  toggleContactMenu(false);
  estimate = target === contact ? history.state?.estimate || '' : '';
  updateFile();

  const heading = target.querySelector('h1, h2');
  if (focus && heading) {
    heading.tabIndex = -1;
    heading.focus({preventScroll: true});
  }
  const top = isProject || target === main ? 0 : target.getBoundingClientRect().top + scrollY;
  if (focus || hash) {
    window.scrollTo({top, behavior: smooth && !switched && !reducedMotion.matches ? 'smooth' : 'instant'});
  }
  currentRoute = location.hash;
  updateFloatingContact();
}

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
all('a[href^="#"]').forEach(link => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const hash = link.hash;
  const state = {estimate: link.dataset.estimate || ''};
  if (hash !== location.hash || state.estimate !== (history.state?.estimate || '')) {
    history.pushState(state, '', hash);
  }
  route(true, true);
}));
window.addEventListener('popstate', () => {
  if (viewer.open) viewer.close();
  route();
});
window.addEventListener('hashchange', () => {
  if (location.hash !== currentRoute) route();
});

function openDialog(dialog) {
  dialogTrigger = document.activeElement;
  dialog.showModal();
  document.documentElement.classList.add('locked');
}

viewer.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('close', () => {
  document.documentElement.classList.remove('locked');
  if (dialogTrigger?.getClientRects().length) dialogTrigger.focus({preventScroll: true});
});
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});

const portfolioProjects = [
  {
    title: 'ЖК «Приморский Парк Хаус»',
    tag: 'Ялта · Под ключ',
    summary: '80 м² · Срок 8 месяцев · Отделка и комплектация',
    photos: [
      {file: 'living-room.jpg', label: 'Гостиная с видом на море', details: '#project-1'},
      {file: 'bathroom.jpg', label: 'Ванная в серых тонах', details: '#project-3'},
      {file: 'bedroom.jpg', label: 'Спальня с фреской', details: '#project-2'},
      {file: 'kids-room.jpg', label: 'Детская со встроенной мебелью', details: '#project-4'}
    ]
  },
  {
    title: 'ЖК «Доброгород»',
    tag: 'Севастополь',
    summary: 'Срок 6 месяцев · Комплексная отделка и инженерия',
    photos: [
      {file: 'portfolio-sample-3-kitchen.jpg', label: 'Кухня с керамогранитом под мрамор'},
      {file: 'portfolio-sample-3-hallway.jpg', label: 'Прихожая с реечной перегородкой'},
      {file: 'dobrogorod-shower.jpg', label: 'Душевая со стеклянной кабиной'},
      {file: 'dobrogorod-mirror.jpg', label: 'Умывальник с овальным зеркалом'}
    ]
  },
  {
    title: 'Частный дом, Севастополь',
    tag: 'Дом · 120 м²',
    summary: '120 м² · Срок 12 месяцев · Полный цикл работ',
    photos: [
      {file: 'portfolio-sample-2-kitchen.jpg', label: 'Кухня с деревянным потолком и балками'},
      {file: 'portfolio-sample-2-bathroom.jpg', label: 'Ванная со стеклянной душевой'},
      {file: 'portfolio-sample-2-stairs.jpg', label: 'Лестница из керамогранита под дерево'},
      {file: 'house-window.jpg', label: 'Окно со скрытой подсветкой штор'}
    ]
  }
];
const portfolioTiles = all('.portfolio-tile');
const portfolioControls = $('.portfolio-controls');
const portfolioTabs = $('.portfolio-tabs');
const portfolioTabButtons = all('.portfolio-tabs button');
const portfolioPrev = $('#portfolio-prev');
const portfolioNext = $('#portfolio-next');
const portfolioCount = $('#portfolio-count');
const portfolioTag = $('#portfolio-tag');
let portfolioProject = 0;

function formatCounter(index, total) {
  return String(index + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
}

function showPortfolioProject(targetIndex, absolute = false) {
  const count = portfolioProjects.length;
  portfolioProject = absolute
    ? ((targetIndex % count) + count) % count
    : (portfolioProject + targetIndex + count) % count;
  const {title, tag, summary, photos} = portfolioProjects[portfolioProject];
  $('#portfolio-title').textContent = title;
  portfolioTag.textContent = tag;
  $('#portfolio-summary').textContent = summary;
  portfolioCount.textContent = formatCounter(portfolioProject, count);
  for (const tab of portfolioTabButtons) {
    tab.setAttribute('aria-selected', String(Number(tab.dataset.project) === portfolioProject));
  }
  for (const [index, tile] of portfolioTiles.entries()) {
    const {file, label, details} = photos[index];
    const image = tile.querySelector('img');
    image.src = 'assets/' + file;
    image.alt = label;
    tile.querySelector('[data-photo]').setAttribute('aria-label', 'Увеличить фото: ' + label);
    tile.querySelector('h4').textContent = label;
    const link = tile.querySelector('a');
    link.hidden = !details;
    if (details) link.href = details;
  }
}

for (const tab of portfolioTabButtons) {
  tab.addEventListener('click', () => showPortfolioProject(Number(tab.dataset.project), true));
}
portfolioPrev.addEventListener('click', () => showPortfolioProject(-1));
portfolioNext.addEventListener('click', () => showPortfolioProject(1));
portfolioControls.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showPortfolioProject(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
portfolioControls.hidden = portfolioTabs.hidden = false;

function showPhoto(change = 0) {
  imageIndex = (imageIndex + change + galleryItems.length) % galleryItems.length;
  const button = galleryItems[imageIndex];
  const img = button.querySelector('img').cloneNode();
  img.removeAttribute('style');
  img.loading = 'eager';

  const [x, y, width] = (button.dataset.crop || '0,0,0').split(',').map(Number);
  const frame = $('#image');
  const ratio = width ? 250 / 148 : (img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 3 / 4);
  frame.style.setProperty('--photo-ratio', ratio);
  if (!width) {
    img.addEventListener('load', () => {
      if (img.naturalWidth && img.naturalHeight) frame.style.setProperty('--photo-ratio', img.naturalWidth / img.naturalHeight);
    }, {once: true});
  }
  if (width) {
    img.style.position = 'absolute';
    img.style.height = 'auto';
    img.style.width = (96000 / width) + '%';
    img.style.left = (-100 * x / width) + '%';
    img.style.top = (-100 * y * ratio / width) + '%';
  }
  frame.replaceChildren(img);

  const caption = $('.viewerbar div');
  const count = document.createElement('span');
  count.textContent = (imageIndex + 1) + ' / ' + galleryItems.length;
  caption.replaceChildren(img.alt, count);
  $('#next').hidden = $('#prev').hidden = galleryItems.length === 1;
}

const reportSwitch = $('.report-switch');
const reportContent = {
  progress: {
    rows: [
      ['Сделали', 'Уложили керамогранит и облицевали стены'],
      ['Дальше', 'Затрём швы и установим сантехнику'],
      ['Нужно ваше решение', 'Выберите оттенок затирки по двум образцам']
    ],
    done: false
  },
  done: {
    rows: [
      ['Сделали', 'Затёрли швы и установили чистовую сантехнику'],
      ['Проверили', 'Свет, примыкания, герметизацию и работу сантехники'],
      ['Итог этапа', 'Ванная готова по проекту и принята дистанционно']
    ],
    done: true
  }
};
const reportStages = Array.from(reportSwitch.querySelectorAll('button'), control => ({
  control,
  stage: control.dataset.stage,
  photo: document.getElementById(control.getAttribute('aria-controls'))
}));
const reportHighlight = $('#report-highlight');
for (const item of reportStages) {
  item.control.addEventListener('click', () => {
    for (const {control, photo} of reportStages) {
      control.setAttribute('aria-pressed', String(control === item.control));
      photo.hidden = photo !== item.photo;
    }
    const data = reportContent[item.stage];
    if (data) {
      data.rows.forEach(([label, value], i) => {
        $('#report-label-' + (i + 1)).textContent = label;
        $('#report-value-' + (i + 1)).textContent = value;
      });
      reportHighlight.classList.toggle('is-done', data.done);
    }
  });
}
reportSwitch.hidden = false;

for (const button of all('[data-photo]')) {
  button.addEventListener('click', () => {
    galleryItems = Array.from(button.closest('article, section').querySelectorAll('[data-photo]'));
    imageIndex = galleryItems.indexOf(button);
    touchStart = undefined;
    showPhoto();
    openDialog(viewer);
  });
}
$('#prev').addEventListener('click', () => showPhoto(-1));
$('#next').addEventListener('click', () => showPhoto(1));
$('#image').addEventListener('touchstart', event => { touchStart = event.touches[0]; }, {passive: true});
$('#image').addEventListener('touchend', event => {
  if (!touchStart || galleryItems.length < 2) return;
  const dx = event.changedTouches[0].clientX - touchStart.clientX;
  const dy = event.changedTouches[0].clientY - touchStart.clientY;
  touchStart = undefined;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) showPhoto(dx > 0 ? -1 : 1);
}, {passive: true});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && viewer.open) {
    event.preventDefault();
    viewer.close();
  } else if (event.key === 'Escape' && !contactMenu.hidden) {
    toggleContactMenu(false);
    floatingContactBtn.focus();
  } else if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
  if (viewer.open && galleryItems.length > 1 && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault();
    showPhoto(event.key === 'ArrowRight' ? 1 : -1);
  }
});

function updateFile() {
  const selected = attachment.files[0];
  selectFile.querySelector('span').textContent = selected?.name ||
    (estimate === 'no' ? 'Прикрепить планировку' : 'Прикрепить проект');
  removeFile.hidden = !selected;
}

function clearError() {
  error.textContent = '';
  for (const field of form.querySelectorAll('[aria-invalid]')) field.removeAttribute('aria-invalid');
}

function showError(field, text) {
  clearError();
  field.setAttribute('aria-invalid', 'true');
  error.textContent = text;
  field.focus();
}

selectFile.addEventListener('click', () => attachment.click());
attachment.addEventListener('change', () => {
  clearError();
  const selected = attachment.files[0];
  if (selected) {
    let issue = '';
    if (!/\.(pdf|jpe?g|png|webp|docx?|dwg|zip)$/i.test(selected.name)) {
      issue = 'Выберите PDF, фото, DOC, DWG или ZIP.';
    } else if (selected.size > 10 * 1024 * 1024 || selected.size === 0) {
      issue = selected.size === 0 ? 'Файл пуст. Выберите другой файл.' : 'Размер файла превышает 10 МБ.';
    }
    if (issue) {
      attachment.value = '';
      showError(selectFile, issue);
    }
  }
  updateFile();
});
removeFile.addEventListener('click', () => {
  attachment.value = '';
  clearError();
  updateFile();
  selectFile.focus();
});
form.addEventListener('input', clearError);
// Keep the form local until the submission endpoint is configured.
form.addEventListener('submit', event => event.preventDefault());
route(Boolean(location.hash));
