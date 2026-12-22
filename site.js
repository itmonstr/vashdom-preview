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
    title: 'Квартира у моря',
    tag: 'Под ключ',
    summary: '86 м² площадь · 7 месяцев срок · Дистанционный контроль',
    photos: [
      {file: 'living-room.jpg', label: 'Гостиная с видом на море', details: '#project-1'},
      {
        file: 'bathroom.jpg',
        progressFile: 'bathroom-progress.jpg',
        progressLabel: 'Ванная в процессе ремонта',
        label: 'Ванная в серых тонах',
        details: '#project-3'
      },
      {file: 'bedroom.jpg', label: 'Спальня с фреской', details: '#project-2'},
      {file: 'kids-room.jpg', label: 'Детская со встроенной мебелью', details: '#project-4'}
    ]
  },
  {
    title: 'Загородный дом',
    tag: 'Пример',
    summary: 'Кухня, камин, лестница и ванная · пример оформления портфолио',
    photos: [
      {file: 'portfolio-sample-2-kitchen.jpg', label: 'Кухня'},
      {file: 'portfolio-sample-2-fireplace.jpg', label: 'Отделка камина'},
      {file: 'portfolio-sample-2-stairs.jpg', label: 'Лестница'},
      {file: 'portfolio-sample-2-bathroom.jpg', label: 'Ванная комната'}
    ]
  },
  {
    title: 'Квартира после отделки',
    tag: 'Пример',
    summary: 'Кухня-гостиная, прихожая, ванная и кухня · пример оформления портфолио',
    photos: [
      {file: 'portfolio-sample-3-living-room.jpg', label: 'Кухня-гостиная'},
      {file: 'portfolio-sample-3-hallway.jpg', label: 'Прихожая'},
      {file: 'portfolio-sample-3-bathroom.jpg', label: 'Ванная комната'},
      {file: 'portfolio-sample-3-kitchen.jpg', label: 'Кухня'}
    ]
  }
];
const portfolioTiles = all('.portfolio-tile');
const portfolioControls = $('.portfolio-controls');
const portfolioPrev = $('#portfolio-prev');
const portfolioNext = $('#portfolio-next');
const portfolioCount = $('#portfolio-count');
const portfolioTag = $('#portfolio-tag');
const portfolioStageSwitch = $('#portfolio-stage-switch');
const portfolioStageButtons = Array.from(portfolioStageSwitch.querySelectorAll('button'));
let portfolioProject = 0;

function formatCounter(index, total) {
  return String(index + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
}

function setPortfolioTileStage(stage) {
  const tile = portfolioTiles[1];
  const photo = portfolioProjects[portfolioProject].photos[1];
  const isProgress = stage === 'progress' && Boolean(photo.progressFile);
  const image = tile.querySelector('img');
  const label = isProgress ? (photo.progressLabel || photo.label) : photo.label;
  image.src = 'assets/' + (isProgress ? photo.progressFile : photo.file);
  image.alt = label;
  tile.querySelector('[data-photo]').setAttribute('aria-label', 'Увеличить фото: ' + label);
  for (const btn of portfolioStageButtons) {
    btn.setAttribute('aria-pressed', String(btn.dataset.stage === (isProgress ? 'progress' : 'done')));
  }
}

function showPortfolioProject(offset) {
  const count = portfolioProjects.length;
  portfolioProject = (portfolioProject + offset + count) % count;
  const {title, tag, summary, photos} = portfolioProjects[portfolioProject];
  $('#portfolio-title').textContent = title;
  portfolioTag.textContent = tag;
  $('#portfolio-summary').textContent = summary;
  portfolioCount.textContent = formatCounter(portfolioProject, count);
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
  const hasStages = Boolean(photos[1].progressFile);
  portfolioStageSwitch.hidden = !hasStages;
  if (hasStages) setPortfolioTileStage('done');
}

for (const btn of portfolioStageButtons) {
  btn.addEventListener('click', () => setPortfolioTileStage(btn.dataset.stage));
}
portfolioPrev.addEventListener('click', () => showPortfolioProject(-1));
portfolioNext.addEventListener('click', () => showPortfolioProject(1));
portfolioControls.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showPortfolioProject(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
portfolioControls.hidden = false;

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
const reportStages = Array.from(reportSwitch.querySelectorAll('button'), control => ({
  control,
  photo: document.getElementById(control.getAttribute('aria-controls'))
}));
for (const stage of reportStages) {
  stage.control.addEventListener('click', () => {
    for (const {control, photo} of reportStages) {
      control.setAttribute('aria-pressed', String(control === stage.control));
      photo.hidden = photo !== stage.photo;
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
