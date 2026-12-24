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

function handleHashLink(event) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const link = event.currentTarget;
  event.preventDefault();
  const hash = link.hash;
  const state = {estimate: link.dataset.estimate || ''};
  if (hash !== location.hash || state.estimate !== (history.state?.estimate || '')) {
    history.pushState(state, '', hash);
  }
  route(true, true);
}

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
all('a[href^="#"]').forEach(link => link.addEventListener('click', handleHashLink));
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
    video: {
      src: 'assets/primorsky-walkthrough.mp4',
      poster: 'assets/primorsky-walkthrough-poster.jpg',
      kicker: 'Видеообзор объекта · 0:40',
      title: 'Прогулка по готовой квартире',
      text: 'Снято на телефон после завершения отделки и сборки мебели — без рендеров и ретуши. Видно реальный свет, стыки, стеклянную перегородку и панорамный вид на море.',
      tags: ['Без ретуши', 'ЖК «Приморский Парк Хаус»', '80 м² · Ялта']
    },
    rooms: [
      {
        name: 'Гостиная и кухня',
        details: '#project-1',
        photos: [
          {file: 'living-room.jpg', alt: 'Гостиная с видом на море'},
          {file: 'sea-apartment-kitchen.jpg', alt: 'Кухня со встроенной техникой'}
        ]
      },
      {
        name: 'Ванная',
        details: '#project-3',
        photos: [
          {file: 'bathroom.jpg', alt: 'Ванная в серых тонах'},
          {file: 'bathroom-finish.jpg', alt: 'Ванная — керамогранит и сантехника'},
          {file: 'bathroom-progress.jpg', alt: 'Ванная на этапе отделки'}
        ]
      },
      {
        name: 'Спальня',
        details: '#project-2',
        photos: [
          {file: 'bedroom.jpg', alt: 'Спальня с фреской'},
          {file: 'bedroom-furniture.jpg', alt: 'Спальня с отделкой панелями'}
        ]
      },
      {
        name: 'Детская',
        details: '#project-4',
        photos: [
          {file: 'kids-room.jpg', alt: 'Детская со встроенной мебелью'}
        ]
      },
      {
        name: 'Прихожая',
        photos: [
          {file: 'hallway.jpg', alt: 'Прихожая с линейной подсветкой'}
        ]
      }
    ]
  },
  {
    title: 'ЖК «Море Ялта»',
    tag: 'Гурзуф · 5 мес',
    summary: 'Срок 5 месяцев · Отделка и комплектация под ключ',
    rooms: [
      {
        name: 'Кухня-гостиная',
        photos: [
          {file: 'gurzuf5-kitchen-wide.jpg', alt: 'Кухня-гостиная с островом и линейным светом'},
          {file: 'gurzuf5-kitchen-lights.jpg', alt: 'Кухня с изумрудными фасадами и плетёными светильниками'},
          {file: 'gurzuf5-kitchen-front.jpg', alt: 'Фронтальная зона кухни с фартуком под мрамор'}
        ]
      },
      {
        name: 'Спальня',
        photos: [
          {file: 'gurzuf5-bedroom-1.jpg', alt: 'Спальня с зелёной акцентной стеной и изголовьем из ротанга'},
          {file: 'gurzuf5-bedroom-2.jpg', alt: 'Зона ТВ, декоративные обои и диван в спальне'}
        ]
      },
      {
        name: 'Обеденная зона',
        photos: [
          {file: 'gurzuf5-dining.jpg', alt: 'Обеденная зона у окна с круглым столом'},
          {file: 'gurzuf5-detail-1.jpg', alt: 'Рабочая зона кухни и подсветка фартука'}
        ]
      }
    ]
  },
  {
    title: 'ЖК «Доброгород»',
    tag: 'Севастополь',
    summary: 'Срок 6 месяцев · Комплексная отделка и инженерия',
    rooms: [
      {
        name: 'Кухня',
        photos: [
          {file: 'portfolio-sample-3-kitchen.jpg', alt: 'Кухня с керамогранитом под мрамор'}
        ]
      },
      {
        name: 'Ванная и душевая',
        photos: [
          {file: 'dobrogorod-shower.jpg', alt: 'Душевая со стеклянной кабиной'},
          {file: 'dobrogorod-mirror.jpg', alt: 'Умывальник с овальным зеркалом и бра'},
          {file: 'dobrogorod-tray.jpg', alt: 'Устройство душевого поддона с СВП'}
        ]
      },
      {
        name: 'Прихожая',
        photos: [
          {file: 'portfolio-sample-3-hallway.jpg', alt: 'Прихожая с реечной перегородкой'}
        ]
      },
      {
        name: 'Отделка и двери',
        photos: [
          {file: 'dobrogorod-door.jpg', alt: 'Монтаж дверей и отделка коридора'},
          {file: 'dobrogorod-tiles.jpg', alt: 'Укладка керамогранита в санузле'}
        ]
      }
    ]
  },
  {
    title: 'Частный дом, Севастополь',
    tag: 'Дом · 120 м²',
    summary: '120 м² · Срок 12 месяцев · Полный цикл работ',
    rooms: [
      {
        name: 'Кухня-гостиная',
        photos: [
          {file: 'portfolio-sample-2-kitchen.jpg', alt: 'Кухня с деревянным потолком и балками'},
          {file: 'portfolio-sample-3-living-room.jpg', alt: 'Общий вид кухни-гостиной с барной стойкой'}
        ]
      },
      {
        name: 'Ванные комнаты',
        photos: [
          {file: 'portfolio-sample-2-bathroom.jpg', alt: 'Ванная со стеклянной душевой'},
          {file: 'house-shower.jpg', alt: 'Душевая зона с керамогранитом'},
          {file: 'house-bath-white.jpg', alt: 'Второй санузел с белой плиткой'}
        ]
      },
      {
        name: 'Лестницы',
        photos: [
          {file: 'portfolio-sample-2-stairs.jpg', alt: 'Лестница из керамогранита под дерево'},
          {file: 'house-stairs-dark.jpg', alt: 'Лестница на второй этаж в тёмном тоне'}
        ]
      },
      {
        name: 'Комнаты и отделка',
        photos: [
          {file: 'house-window.jpg', alt: 'Окно со скрытой подсветкой ниши штор'},
          {file: 'house-waterproof.jpg', alt: 'Гидроизоляция санузла перед укладкой'}
        ]
      }
    ]
  },
  {
    title: 'ЖК «Море Ялта»',
    tag: 'Гурзуф · 4 мес',
    summary: 'Срок 4 месяца · Этап отделки и подготовки',
    rooms: [
      {
        name: 'Акцентная стена из гальки',
        photos: [
          {file: 'gurzuf-pebble-wall.jpg', alt: 'Декоративная стена из гальки в комнате'}
        ]
      },
      {
        name: 'Окно и отопление',
        photos: [
          {file: 'gurzuf-sill.jpg', alt: 'Подоконник и выводы отопления'}
        ]
      },
      {
        name: 'Лоджия',
        photos: [
          {file: 'gurzuf-loggia.jpg', alt: 'Подготовка и защита остекления лоджии'}
        ]
      }
    ]
  }
];
const portfolioGrid = $('#portfolio-grid');
const portfolioControls = $('.portfolio-controls');
const portfolioTabs = $('.portfolio-tabs');
const portfolioTabButtons = all('.portfolio-tabs button');
const portfolioPrev = $('#portfolio-prev');
const portfolioNext = $('#portfolio-next');
const portfolioCount = $('#portfolio-count');
const portfolioTag = $('#portfolio-tag');
let portfolioProject = 0;
let roomSlideIndices = [];

function formatCounter(index, total) {
  return String(index + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
}

function openPortfolioLightbox(roomIndex) {
  const rooms = portfolioProjects[portfolioProject].rooms;
  galleryItems = [];
  let startIdx = 0;
  rooms.forEach((room, rIdx) => {
    room.photos.slice(0, 3).forEach((photo, pIdx) => {
      if (rIdx === roomIndex && pIdx === (roomSlideIndices[roomIndex] || 0)) startIdx = galleryItems.length;
      galleryItems.push(photo);
    });
  });
  imageIndex = startIdx;
  touchStart = undefined;
  showPhoto();
  openDialog(viewer);
}

function renderRoomSlide(tile, roomIndex, slideIndex) {
  const room = portfolioProjects[portfolioProject].rooms[roomIndex];
  if (!room) return;
  const total = Math.min(room.photos.length, 3);
  const idx = ((slideIndex % total) + total) % total;
  roomSlideIndices[roomIndex] = idx;
  const {file, alt} = room.photos[idx];
  const image = tile.querySelector('img');
  image.src = 'assets/' + file;
  image.alt = alt;
  tile.querySelector('[data-photo]').setAttribute('aria-label', 'Увеличить фото: ' + alt);
  const carousel = tile.querySelector('.tile-carousel');
  if (carousel) {
    carousel.hidden = total < 2;
    carousel.querySelector('.tile-counter').textContent = (idx + 1) + ' / ' + total;
  }
}

function createRoomTile(room, roomIndex, variant) {
  const photos = room.photos.slice(0, 3);
  const figure = document.createElement('figure');
  figure.className = 'portfolio-tile ' + variant;

  const photoBtn = document.createElement('button');
  photoBtn.type = 'button';
  photoBtn.className = 'photo';
  photoBtn.dataset.photo = '';
  const img = document.createElement('img');
  img.loading = 'lazy';
  img.decoding = 'async';
  img.draggable = false;
  photoBtn.append(img);
  photoBtn.addEventListener('click', () => openPortfolioLightbox(roomIndex));

  let carousel = null;
  if (photos.length > 1) {
    carousel = document.createElement('div');
    carousel.className = 'tile-carousel';
    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'tile-nav tile-prev';
    prev.setAttribute('aria-label', 'Предыдущее фото комнаты');
    prev.textContent = '‹';
    const counter = document.createElement('span');
    counter.className = 'tile-counter';
    counter.setAttribute('aria-live', 'polite');
    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'tile-nav tile-next';
    next.setAttribute('aria-label', 'Следующее фото комнаты');
    next.textContent = '›';
    prev.addEventListener('click', event => {
      event.stopPropagation();
      renderRoomSlide(figure, roomIndex, roomSlideIndices[roomIndex] - 1);
    });
    next.addEventListener('click', event => {
      event.stopPropagation();
      renderRoomSlide(figure, roomIndex, roomSlideIndices[roomIndex] + 1);
    });
    carousel.append(prev, counter, next);

    let sx;
    let sy;
    photoBtn.addEventListener('touchstart', event => {
      sx = event.touches[0].clientX;
      sy = event.touches[0].clientY;
    }, {passive: true});
    photoBtn.addEventListener('touchend', event => {
      if (sx === undefined) return;
      const dx = event.changedTouches[0].clientX - sx;
      const dy = event.changedTouches[0].clientY - sy;
      sx = sy = undefined;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        renderRoomSlide(figure, roomIndex, roomSlideIndices[roomIndex] + (dx > 0 ? -1 : 1));
      }
    }, {passive: true});
  }

  const isOverlay = variant !== 'portfolio-tile-card';
  if (isOverlay) {
    if (carousel) figure.append(carousel);
    figure.append(photoBtn);
    const caption = document.createElement('figcaption');
    caption.className = 'portfolio-overlay';
    const title = document.createElement('h4');
    title.className = 'portfolio-pill';
    title.textContent = room.name;
    caption.append(title);
    if (room.details) {
      const link = document.createElement('a');
      link.href = room.details;
      link.className = 'portfolio-pill portfolio-pill-link';
      link.innerHTML = 'Детали <span aria-hidden="true">→</span>';
      link.addEventListener('click', handleHashLink);
      caption.append(link);
    }
    figure.append(caption);
  } else {
    const media = document.createElement('div');
    media.className = 'tile-media';
    if (carousel) media.append(carousel);
    media.append(photoBtn);
    const caption = document.createElement('figcaption');
    caption.className = 'portfolio-caption';
    const title = document.createElement('h4');
    title.textContent = room.name;
    caption.append(title);
    if (room.details) {
      const link = document.createElement('a');
      link.href = room.details;
      link.className = 'link';
      link.innerHTML = 'Детали <span aria-hidden="true">→</span>';
      link.addEventListener('click', handleHashLink);
      caption.append(link);
    }
    figure.append(media, caption);
  }

  renderRoomSlide(figure, roomIndex, 0);
  return figure;
}

function createProjectVideo(videoData) {
  const card = document.createElement('div');
  card.className = 'portfolio-video-card';

  const frame = document.createElement('div');
  frame.className = 'portfolio-video-frame';
  const video = document.createElement('video');
  video.controls = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.poster = videoData.poster;
  video.setAttribute('aria-label', videoData.title);
  const source = document.createElement('source');
  source.src = videoData.src;
  source.type = 'video/mp4';
  video.append(source);
  frame.append(video);

  const info = document.createElement('div');
  info.className = 'portfolio-video-info';
  const kicker = document.createElement('small');
  kicker.textContent = videoData.kicker;
  const heading = document.createElement('h3');
  heading.textContent = videoData.title;
  const text = document.createElement('p');
  text.textContent = videoData.text;
  const tags = document.createElement('div');
  tags.className = 'portfolio-video-tags';
  for (const label of videoData.tags) {
    const span = document.createElement('span');
    span.textContent = label;
    tags.append(span);
  }
  const cta = document.createElement('a');
  cta.href = '#contact';
  cta.className = 'btn';
  cta.innerHTML = 'Обсудить похожий проект <i aria-hidden="true">→</i>';
  cta.addEventListener('click', handleHashLink);

  info.append(kicker, heading, text, tags, cta);
  card.append(frame, info);
  return card;
}

function showPortfolioProject(targetIndex, absolute = false) {
  const count = portfolioProjects.length;
  portfolioProject = absolute
    ? ((targetIndex % count) + count) % count
    : (portfolioProject + targetIndex + count) % count;
  const {title, tag, summary, rooms, video} = portfolioProjects[portfolioProject];
  $('#portfolio-title').textContent = title;
  portfolioTag.textContent = tag;
  $('#portfolio-summary').textContent = summary;
  portfolioCount.textContent = formatCounter(portfolioProject, count);
  for (const tab of portfolioTabButtons) {
    tab.setAttribute('aria-selected', String(Number(tab.dataset.project) === portfolioProject));
  }
  roomSlideIndices = rooms.map(() => 0);
  const rows = [];
  if (rooms.length <= 3) {
    const row = document.createElement('div');
    row.className = 'portfolio-row-even' + (rooms.length === 3 ? ' is-three' : rooms.length === 1 ? ' is-one' : '');
    rooms.forEach((room, i) => row.append(createRoomTile(room, i, 'portfolio-tile-card')));
    rows.push(row);
  } else {
    const topRow = document.createElement('div');
    topRow.className = 'portfolio-row-top';
    topRow.append(createRoomTile(rooms[0], 0, 'portfolio-tile-hero'));
    topRow.append(createRoomTile(rooms[1], 1, 'portfolio-tile-tall'));
    rows.push(topRow);
    const rest = rooms.slice(2);
    const bottomRow = document.createElement('div');
    bottomRow.className = 'portfolio-row-bottom' + (rest.length >= 3 ? ' is-three' : rest.length === 1 ? ' is-single' : '');
    rest.forEach((room, i) => bottomRow.append(createRoomTile(room, i + 2, 'portfolio-tile-card')));
    rows.push(bottomRow);
  }
  if (video) rows.push(createProjectVideo(video));
  portfolioGrid.replaceChildren(...rows);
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
showPortfolioProject(0, true);

function showPhoto(change = 0) {
  imageIndex = (imageIndex + change + galleryItems.length) % galleryItems.length;
  const item = galleryItems[imageIndex];
  const frame = $('#image');
  let img;
  let crop = [0, 0, 0];
  if (item instanceof Element) {
    img = item.querySelector('img').cloneNode();
    img.removeAttribute('style');
    crop = (item.dataset.crop || '0,0,0').split(',').map(Number);
  } else {
    img = document.createElement('img');
    img.src = 'assets/' + item.file;
    img.alt = item.alt;
    img.draggable = false;
  }
  img.loading = 'eager';

  const [x, y, width] = crop;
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
  if (button.closest('#portfolio-grid')) continue;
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
