'use strict';

const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const main = $('#home');
const nav = $('#nav');
const menu = $('#menu');
const contact = $('#contact');
const floatingContact = $('#contact-float');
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
document.addEventListener('pointerdown', event => {
  if (!event.target.closest('.bar')) toggleMenu(false);
});

function onScreen(element) {
  const box = element.getBoundingClientRect();
  return box.height > 0 && box.bottom > 0 && box.top < window.innerHeight;
}

function updateFloatingContact() {
  const hidden = onScreen(headerContact) || onScreen(contact);
  if (floatingContact.hidden !== hidden) floatingContact.hidden = hidden;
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
    summary: 'Комплексная отделка и комплектация за 7 месяцев.',
    photos: [
      {file: 'living-room.jpg', label: 'Гостиная', details: '#project-1'},
      {file: 'sea-apartment-kitchen.jpg', label: 'Кухня'},
      {file: 'bedroom.jpg', label: 'Спальня с фреской', details: '#project-2'},
      {file: 'bathroom.jpg', label: 'Ванная комната', details: '#project-3'},
      {file: 'kids-room.jpg', label: 'Детская', details: '#project-4'}
    ]
  },
  {
    summary: 'Фотографии для примера оформления портфолио.',
    photos: [
      {file: 'portfolio-sample-2-kitchen.jpg', label: 'Кухня'},
      {file: 'portfolio-sample-2-bathroom.jpg', label: 'Ванная комната'},
      {file: 'portfolio-sample-2-stairs.jpg', label: 'Лестница'}
    ]
  },
  {
    summary: 'Фотографии для примера оформления портфолио.',
    photos: [
      {file: 'portfolio-sample-3-living-room.jpg', label: 'Гостиная'},
      {file: 'portfolio-sample-3-hallway.jpg', label: 'Прихожая'},
      {file: 'portfolio-sample-3-bathroom.jpg', label: 'Ванная комната'}
    ]
  }
];
const projectPicker = $('.project-picker');
const projectButtons = Array.from(projectPicker.querySelectorAll('button'));
const portfolioFrame = $('.portfolio-frame');
const portfolioImage = $('#portfolio-image');
const portfolioCaption = $('#portfolio-caption');
const portfolioCount = $('#portfolio-count');
const portfolioDetails = $('#portfolio-details');
let portfolioProject = 0;
let portfolioPhoto = 0;
let portfolioTouch;

function showPortfolioPhoto(offset = 0) {
  const {photos} = portfolioProjects[portfolioProject];
  portfolioPhoto = (portfolioPhoto + offset + photos.length) % photos.length;
  const {file, label, details} = photos[portfolioPhoto];
  portfolioImage.src = 'assets/' + file;
  portfolioImage.alt = label;
  portfolioCaption.textContent = label;
  portfolioCount.textContent = (portfolioPhoto + 1) + ' / ' + photos.length;
  portfolioDetails.hidden = !details;
  if (details) portfolioDetails.href = details;
}

for (const [index, button] of projectButtons.entries()) {
  button.addEventListener('click', () => {
    if (index === portfolioProject) return;
    projectButtons[portfolioProject].setAttribute('aria-pressed', 'false');
    portfolioProject = index;
    portfolioPhoto = 0;
    button.setAttribute('aria-pressed', 'true');
    $('#portfolio-title').textContent = button.textContent;
    $('#portfolio-summary').textContent = portfolioProjects[index].summary;
    showPortfolioPhoto();
  });
}
const portfolioPrev = $('#portfolio-prev');
const portfolioNext = $('#portfolio-next');
portfolioPrev.addEventListener('click', () => showPortfolioPhoto(-1));
portfolioNext.addEventListener('click', () => showPortfolioPhoto(1));
portfolioFrame.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showPortfolioPhoto(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
portfolioFrame.addEventListener('touchstart', event => {
  portfolioTouch = event.target === portfolioImage ? event.touches[0] : undefined;
}, {passive: true});
portfolioFrame.addEventListener('touchend', event => {
  if (!portfolioTouch) return;
  const dx = event.changedTouches[0].clientX - portfolioTouch.clientX;
  const dy = event.changedTouches[0].clientY - portfolioTouch.clientY;
  portfolioTouch = undefined;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) showPortfolioPhoto(dx > 0 ? -1 : 1);
}, {passive: true});
portfolioFrame.addEventListener('touchcancel', () => { portfolioTouch = undefined; });
projectPicker.hidden = portfolioPrev.hidden = portfolioNext.hidden = portfolioCount.hidden = false;

function showPhoto(change = 0) {
  imageIndex = (imageIndex + change + galleryItems.length) % galleryItems.length;
  const button = galleryItems[imageIndex];
  const img = button.querySelector('img').cloneNode();
  img.removeAttribute('style');
  img.loading = 'eager';

  const [x, y, width] = (button.dataset.crop || '0,0,0').split(',').map(Number);
  const frame = $('#image');
  const ratio = width ? 250 / 148 : 3 / 4;
  frame.style.setProperty('--photo-ratio', ratio);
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
