const asset = key => 'assets/' + key + '.webp';
const cutouts = new Set(['book', 'bundle', 'cards', 'cat-a', 'cat-b', 'postcard', 'postcard-b', 'stand-a', 'stand-b', 'stands']);
const productAsset = key => cutouts.has(key) ? asset('cutout/' + key) : asset(key);
const photoSizes = {
  book: [1260, 1260], bundle: [1440, 960], cards: [1520, 1520],
  'cat-a': [900, 910], 'cat-b': [990, 910],
  postcard: [974, 1350], 'postcard-b': [974, 1350],
  'stand-a': [643, 1350], 'stand-b': [643, 1350], stands: [1158, 1350],
  'g77-122': [218, 399], 'g77-123': [387, 284],
  'g77-190': [525, 790], 'g77-191': [639, 500],
};
const money = amount => 'NT$ ' + amount;
const official = 'https://www.comicworld.com.tw/HotNews/1026';
const listKey = 'cwt74-list';
const listNumberKey = listKey + '-number';
const legacyPostcardId = 'postcard';
const mainPostcardId = 'postcard-main';
const duoPostcardId = 'postcard-b';
const listNumberAlphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const listNumberPattern = new RegExp('^[' + listNumberAlphabet + ']{4}-[' + listNumberAlphabet + ']{4}$');
const categories = ['全部', '組合購', '單件', '新刊', '紙品', '既刊', '角色周邊', '生活小物'];
const products = [
  ['book', 'A01', '多加糖＋', '新刊', 300, 'B5・48 頁｜彩色封面、黑白內頁、膠裝'],
  ['bundle', 'D01', 'CWT74 新品組合包', '組合購', 450, '《多加糖＋》新刊 1 本＋黑白圓角厚卡組 1 包。', 500],
  ['cards', 'B01', '黑白圓角厚卡組', '紙品', 200, '每包 6 張，固定 5 張＋隨機 1 張。隨機卡共 3 款，問號為未公開卡面示意。'],
  [mainPostcardId, 'B02', '明信片・主視覺', '紙品', 50, '全版插畫，價格為單張。', null, ['postcard']],
  [duoPostcardId, 'B03', '明信片・雙人互動', '紙品', 50, '全版插畫，價格為單張。'],
  ['cats', 'D02', '飯友組合購', '組合購', 180, '餅乾貓貓厚磚飯友，問號款與搖搖款各 1。', 200, ['cat-a', 'cat-b']],
  ['cat-a', 'C01', '餅乾貓貓厚磚飯友・問號款', '角色周邊', 100, '5 × 5 cm 壓克力厚磚。'],
  ['cat-b', 'C02', '餅乾貓貓厚磚飯友・搖搖款', '角色周邊', 100, '餅乾貓貓系列厚磚飯友。'],
  ['stand-pair', 'D03', '就要弄死你立牌組合購', '組合購', 220, '強盜與小偷角色立牌各 1。', 240, ['stands']],
  ['stand-a', 'C03', '就要弄死你・強盜立牌', '角色周邊', 120, '粉髮角色立牌。'],
  ['stand-b', 'C04', '就要弄死你・小偷立牌', '角色周邊', 120, '黑髮角色立牌。'],
  ['g77-195', 'A02', '多加糖 EXTRA SUGAR', '既刊', 100, 'A5・24 頁。'],
  ['g77-194', 'A03', '窺 PRY：誘惑我的老公', '既刊', 200, 'B5・24 頁・全彩。'],
  ['g77-116', 'A04', 'EXORCISM', '既刊', 250, '32 頁膠裝，附 3 張 A6 明信片。贈完為止。'],
  ['g77-115', 'A05', '就要弄死你 CWT72 特別篇', '既刊', 250, 'B5・24 頁・全彩膠裝，附 2 張 A6 明信片。贈完為止。'],
  ['g77-190', 'B04', '就要弄死你 CWT72 單面小卡組', '紙品', 40, '單面 4 款一套。'],
  ['g77-191', 'B05', '外送夥伴即將抵達・雙面小卡組', '紙品', 50, '雙面 4 款一套。'],
  ['g77-123', 'D04', '外送夥伴即將抵達・豪華組合包', '紙品', 200, 'A6 明信片 3 款、全斷貼紙 9 款、PVC 透卡與特別包裝。'],
  ['g77-122', 'D05', '外送夥伴即將抵達・提式杯套', '生活小物', 200, '提式杯套，烏力複合布。'],
  ['g77-121', 'B06', '就要弄死你・小偷周文 A3 海報', '紙品', 100, 'A3 角色海報。'],
].map(([id, productNumber, name, category, price, spec, regular, images]) => ({
  id, productNumber, name, category, price, spec, regular,
  images: images ?? [id],
  group: category === '組合購' || id === 'g77-123' ? 'bundle' : 'single',
}));
const items = new Map(products.map(product => [product.id, product]));
const features = ['book', 'bundle', 'cards', 'cats'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 650px), (max-height: 520px) and (hover: none) and (pointer: coarse)');
const listHash = '#shopping-list';
const pickImageHash = '#pick-list-image';
const mapHash = '#visit-map';
let selected = 0;
let filter = '全部';
let lastFocus;
let scrubbing = null;
let motionPaused = false;
function loadQuantities() {
  try {
    const stored = JSON.parse(localStorage.getItem(listKey));
    const entries = Array.isArray(stored)
      ? stored.map(id => [id, 1])
      : Object.entries(stored ?? {});
    return new Map(entries.filter(([id, count]) =>
      (items.has(id) || id === legacyPostcardId) && Number.isSafeInteger(count) && count > 0));
  } catch {
    return new Map();
  }
}
const quantities = loadQuantities();
const app = document.querySelector('#app');
const dialog = document.querySelector('#detail');
const snack = document.querySelector('#snack');

function media(product, extra = '') {
  const isCatBundle = product.id === 'cats';
  const layout = isCatBundle ? 'cat-stack' : product.images.length > 1 ? 'pair' : '';
  const classes = ['product-image', layout, extra].filter(Boolean).join(' ');
  const description = isCatBundle ? '厚磚飯友組合，問號款與搖搖款各一' : product.name;
  return '<span class="' + classes + '">' + product.images.map((image, index) => {
    const [width, height] = photoSizes[image] ?? [800, 1130];
    return '<img src="' + productAsset(image) + '" width="' + width + '" height="' + height + '" data-art="' + image +
      '" alt="' + (index ? '' : description) + '" ' + (extra ? 'loading="lazy"' : '') + ' draggable="false">';
  }).join('') + '</span>';
}

function pager() {
  return '<div class="pager" aria-label="精選商品切換"><button type="button" class="round" data-move="-1" aria-label="上一件">←</button>' +
  '<div class="pager-text"><p id="slide-label" aria-live="polite"></p><span class="ticket-swipe-hint">左右滑動翻票</span></div>' +
  '<button type="button" class="round" data-move="1" aria-label="下一件">→</button></div>';
}
const hero = buildTicket({asset, media, items, features, pager});
const listIcon = '<span class="list-icon" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l1.2 12H3.8L5 8Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></svg></span>';
function listTrigger(id, classes, countId, label = '') {
  return '<button id="' + id + '" class="' + classes + ' list-trigger" type="button" aria-label="開啟代購清單" aria-describedby="saved-description" aria-haspopup="dialog">' +
    listIcon + label + '<span id="' + countId + '" class="list-count" aria-hidden="true">0</span></button>';
}
app.innerHTML = '<header class="masthead wrap"><a class="brand" href="../index.html"><img src="assets/logo.png" alt=""><span>之間工作室<small>INTRVL STUDIO</small></span></a><nav aria-label="頁面導覽"><a href="#catalog">商品型錄</a><a href="#visit">找攤資訊</a></nav>' +
  listTrigger('saves', 'pill', 'save-count', '<span class="list-label">清單</span>') + '</header>' +
  '<main id="top">' + hero +
  '<div class="event-bar"><div class="wrap"><span><strong>12.12</strong>（六）</span><span>臺大綜合體育館 1F</span><a href="#visit"><strong>J21–J22</strong>　找攤 ↗</a></div></div>' +
  '<section class="catalog wrap" id="catalog"><div class="section-head"><div><p class="kicker">CWT74 / MERCH</p><h2>商品型錄</h2></div><p id="product-count" aria-live="polite"></p></div><label class="catalog-filter"><span>商品分類</span><select id="catalog-category">' +
  categories.map(category => '<option>' + category + '</option>').join('') +
  '</select></label><div id="product-grid" class="product-grid"></div><p class="supply">價格以新臺幣計。商品圖為示意，實際供應依現場公告。</p></section>' +
  buildCatalogDownload() +
  '<section class="visit wrap" id="visit" tabindex="-1"><div class="visit-info"><p class="kicker">12.12 / CWT74</p><h2>現場見。</h2><p class="booth">J21–J22</p><p>之間工作室（含安喬拉）<br>臺大綜合體育館 1F J 區</p><p class="booth-extra">旁邊 J19–J20 為 PIANN 餅乾。</p><div class="visit-links"><button class="pill primary" type="button" data-map>放大找攤圖 ↗</button><a class="text-action" href="' + official + '" target="_blank" rel="noopener">主辦攤位名單 ↗</a></div></div><button class="map" data-map aria-label="放大 1 樓找攤圖"><img src="' + asset('map') + '" width="1080" height="1350" loading="lazy" alt="CWT74 一樓找攤圖，J21–J22 位於 J 區中央走道旁。"></button></section></main>' +
  '<footer class="wrap footer"><a class="brand" href="../index.html"><img src="assets/logo.png" alt=""><span>之間工作室<small>INTRVL STUDIO</small></span></a><button type="button" class="pill" id="motion" aria-pressed="false">暫停動態</button><a class="text-action" href="#top">回頁首 ↑</a></footer>' +
  listTrigger('mobile-saves', 'mobile-saves', 'mobile-save-count') + '<span id="saved-description" class="visually-hidden"></span>';

const backIcon = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>';

function buildMobileScreen(id, view, title, contentClass = '', action = '') {
  return `<main id="${id}-page" class="mobile-flow-page ${id}-page" data-screen="${view}" aria-labelledby="${id}-title" hidden>
    <header class="mobile-flow-header ${id}-header">
      <button id="${id}-back" class="mobile-flow-back ${id}-back" type="button" aria-label="返回" data-flow-back>${backIcon}</button>
      <h1 id="${id}-title" class="mobile-flow-title" tabindex="-1">${title}</h1>
      ${action}
    </header>
    <div class="mobile-flow-content ${contentClass}"></div>
  </main>`;
}

app.insertAdjacentHTML('afterend', [
  buildMobileScreen('shopping-list', 'shopping-list', '代購清單', 'shopping-list-content list-copy'),
  buildMobileScreen('product-detail', 'product-detail', '商品詳情', 'mobile-product-content',
    listTrigger('product-saves', 'mobile-product-saves', 'product-save-count').replace('type="button"', 'type="button" data-phone-list')),
  buildMobileScreen('pick-image', 'pick-image', '點貨 JPG', 'mobile-pick-content'),
  buildMobileScreen('visit-map', 'visit-map', '找攤資訊', 'mobile-map-content'),
].join(''));
const screenPages = new Map([...document.querySelectorAll('.mobile-flow-page')].map(page => [page.dataset.screen, page]));
const listPage = screenPages.get('shopping-list');
const listPageTitle = document.querySelector('#shopping-list-title');
const listPageContent = listPage.querySelector('.shopping-list-content');
const productPage = screenPages.get('product-detail');
const pickImagePage = screenPages.get('pick-image');
const skipLink = document.querySelector('.skip');
const pickImageDialog = document.querySelector('#pick-image-dialog');
const pickImageClose = pickImageDialog.querySelector('.pick-image-close');
const pickImageStatus = pickImageDialog.querySelector('.pick-image-status');
const pickImagePreview = pickImageDialog.querySelector('.pick-image-preview');
const pickImage = pickImagePreview.querySelector('img');
const pickImageRetry = pickImageDialog.querySelector('.pick-image-retry');
const pickImageContent = pickImageDialog.querySelector('.pick-image-content');
const pickImageActions = pickImageDialog.querySelector('.pick-image-actions');
const pickImageDownload = pickImageDialog.querySelector('.pick-image-download');
const pickImageShare = pickImageDialog.querySelector('.pick-image-share');
const pickImageShareStatus = pickImageDialog.querySelector('.pick-image-share-status');
let pickImageOpener;
let pickImageURL;
let pickImageShareData;
let pickImageRun = 0;
let unsavedListNumber;

function priceLabel(product) {
  return (product.regular ? '<s>' + money(product.regular) + '</s> ' : '') + money(product.price);
}
function productQuantityLabel(name, count) {
  return name + '，清單 ' + count + ' 件';
}
function productCode(product) {
  return '<span class="product-code">' + product.productNumber + '</span>';
}

function productCard(product) {
  const {id, name, category, productNumber} = product;
  const count = quantityOf(id);
  return '<article class="product" data-product="' + id + '"><button class="product-open" type="button" data-product="' + id + '" aria-label="查看 ' + productNumber + ' ' + name + '，' + money(product.price) + '">' +
    media(product, 'grid-image') + '<span class="product-info"><small>' + productCode(product) + ' · ' + category + '</small><strong>' + name + '</strong><span class="price">' +
    priceLabel(product) + '</span></span></button>' +
    '<div class="product-controls" role="group" aria-label="' + productQuantityLabel(name, count) + '">' +
    '<button class="product-add" type="button" data-add="' + id + '" aria-label="將 ' + name + ' 加入代購清單 1 件">' +
    '<span class="product-count" aria-hidden="true"' + (count ? '' : ' hidden') + '>' + count + '</span></button>' +
    '<button class="product-decrease" type="button" data-adjust="-1" data-sku="' + id + '" aria-label="將 ' + name + ' 從代購清單減少 1 件"' +
    (count ? '' : ' disabled') + '></button></div></article>';
}
function renderProducts() {
  const visible = products.filter(product => {
    if (filter === '全部') return true;
    if (filter === '組合購') return product.group === 'bundle';
    if (filter === '單件') return product.group === 'single';
    return product.category === filter;
  });
  document.querySelector('#product-count').textContent = visible.length + ' 件商品';
  document.querySelector('#product-grid').innerHTML = [['bundle', '組合購'], ['single', '單件']].map(([group, label]) => {
    const groupProducts = visible.filter(product => product.group === group);
    if (!groupProducts.length) return '';
    const title = 'catalog-' + group;
    return '<section class="catalog-group" data-group="' + group + '" aria-labelledby="' + title + '"><h3 id="' + title +
      '" class="catalog-group-title">' + label + '</h3><div class="catalog-group-products">' +
      groupProducts.map(productCard).join('') + '</div></section>';
  }).join('');
}
document.querySelector('#catalog-category').addEventListener('change', event => {
  filter = event.target.value;
  renderProducts();
});
const stage = document.querySelector('#stage');
const layers = [...stage.querySelectorAll('.layer')];
const slideLabel = stage.querySelector('#slide-label');
let stackOrder = [...layers.keys()];
let slideFlight;
let queuedSlide;

function nextStack(index, order = stackOrder) {
  const [front, ...behind] = order;
  if (index === front) return order;
  return [index, ...behind.filter(position => position !== index), front];
}

function setSlots(order) {
  for (const [slot, position] of order.entries()) layers[position].dataset.slot = slot;
}

function commitSlide(index, order = nextStack(index)) {
  const transferFocus = index !== selected && document.activeElement === layers[selected];
  selected = index;
  stackOrder = order;
  setSlots(order);
  for (const [position, layer] of layers.entries()) layer.tabIndex = position === index ? 0 : -1;
  stage.dataset.selected = index;
  slideLabel.textContent = items.get(features[index]).name + ' · ' + (index + 1) + ' / ' + features.length;
  if (transferFocus) layers[index].focus({preventScroll: true});
}

function layerPositions() {
  return layers.map(layer => {
    const style = getComputedStyle(layer);
    return { transform: style.transform, zIndex: style.zIndex };
  });
}

function ticketCenterY(ticket, matrix) {
  const [x, y] = getComputedStyle(ticket).transformOrigin.split(' ').map(parseFloat);
  const center = matrix.transformPoint({x: ticket.offsetWidth / 2 - x, y: ticket.offsetHeight / 2 - y});
  return y + center.y;
}

function clearDrag() {
  stage.classList.remove('dragging');
  stage.style.removeProperty('--pull');
}

function restoreCssPositions() {
  for (const layer of layers) {
    layer.style.removeProperty('transform');
    layer.style.removeProperty('z-index');
  }
  // Resolve the settled transforms while the normal CSS transition is still paused.
  stage.getBoundingClientRect();
}

async function animateLayer(flight, layer, keyframes, timing) {
  const animation = layer.animate(keyframes, timing);
  flight.animations.add(animation);
  try {
    await animation.finished;
  } catch {
    // The animation can be cancelled when motion is paused.
  } finally {
    flight.animations.delete(animation);
  }
}

async function runSlideFlight(destination) {
  const order = nextStack(destination);
  const flight = {destination, order, animations: new Set()};
  slideFlight = flight;
  const from = layerPositions();
  stage.classList.add('is-switching');
  scrubbing = null;
  clearDrag();
  setSlots(order);
  const to = layerPositions();
  setSlots(stackOrder);
  for (const [position, layer] of layers.entries()) {
    layer.style.transform = to[position].transform;
    layer.style.zIndex = to[position].zIndex;
  }

  const previous = selected;
  const front = layers[previous];
  const lift = Math.min(70, Math.max(32, front.offsetHeight * .24));
  const start = new DOMMatrix(from[previous].transform);
  const end = new DOMMatrix(to[previous].transform);
  const heightChange = ticketCenterY(front, end) - ticketCenterY(front, start);
  const raised = new DOMMatrix().translate(0, -lift).multiply(start).toString();
  const behind = new DOMMatrix().translate(0, -lift - heightChange).multiply(end).toString();
  const liftEnd = 220;
  const sweepEnd = 400;
  const lowerEnd = 595;
  const switchEnd = 865;
  // Leave the other tickets still while the old front moves behind and drops.
  const animations = [
    animateLayer(flight, front, [
      {transform: from[previous].transform, easing: 'cubic-bezier(.22,.62,.34,1)'},
      {transform: raised, offset: liftEnd / lowerEnd, easing: 'cubic-bezier(.42,0,.2,1)'},
      {transform: behind, offset: sweepEnd / lowerEnd, easing: 'cubic-bezier(.38,.05,.22,1)'},
      {transform: to[previous].transform},
    ], {duration: lowerEnd}),
    animateLayer(flight, front, [
      {zIndex: from[previous].zIndex, easing: 'steps(1, end)'},
      {zIndex: 0, offset: sweepEnd / lowerEnd, easing: 'steps(1, end)'},
      {zIndex: to[previous].zIndex},
    ], {duration: lowerEnd}),
  ];
  for (const [position, layer] of layers.entries()) {
    if (position === previous) continue;
    animations.push(animateLayer(flight, layer, [
      {...from[position], easing: 'steps(1, end)'},
      {
        transform: from[position].transform,
        zIndex: to[position].zIndex,
        offset: lowerEnd / switchEnd,
        easing: 'cubic-bezier(.19,.72,.24,1)',
      },
      to[position],
    ], {duration: switchEnd}));
  }
  await Promise.all(animations);
  if (slideFlight !== flight) return;

  const next = queuedSlide;
  slideFlight = undefined;
  queuedSlide = undefined;
  commitSlide(destination, order);
  restoreCssPositions();
  if (next !== undefined && next !== selected) setSlide(next);
  else stage.classList.remove('is-switching');
}

function setSlide(index) {
  const destination = ((index % layers.length) + layers.length) % layers.length;
  if (slideFlight) queuedSlide = destination;
  else if (reduce.matches || motionPaused) commitSlide(destination);
  else if (destination !== selected) void runSlideFlight(destination);
}

function moveSlide(step) {
  setSlide((queuedSlide ?? slideFlight?.destination ?? selected) + step);
}

function settleSlideMotion() {
  if (!slideFlight) return;
  const {destination, order, animations} = slideFlight;
  slideFlight = undefined;
  for (const animation of animations) animation.cancel();
  const final = queuedSlide ?? destination;
  commitSlide(final, nextStack(final, order));
  queuedSlide = undefined;
  restoreCssPositions();
  stage.classList.remove('is-switching');
}

reduce.addEventListener('change', event => {
  if (event.matches) settleSlideMotion();
});
function beginGesture(event) {
  if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0) || dialog.open || slideFlight || event.target.closest('[data-no-gesture]')) return;
  scrubbing = { x: event.clientX, id: event.pointerId, moved: false };
}
function moveGesture(event) {
  if (scrubbing?.id !== event.pointerId) return;
  const distance = event.clientX - scrubbing.x;
  if (!scrubbing.moved && Math.abs(distance) > 8) {
    scrubbing.moved = true;
    stage.setPointerCapture(event.pointerId);
  }
  if (!scrubbing.moved) return;
  stage.classList.add('dragging');
  stage.style.setProperty('--pull', Math.max(-90, Math.min(90, distance * .5)) + 'px');
}
let ignoreClick = false;
function endGesture(event) {
  if (scrubbing?.id !== event.pointerId) return;
  if (scrubbing.moved) {
    ignoreClick = true;
    setTimeout(() => { ignoreClick = false; }, 250);
    if (event.type !== 'pointercancel') {
      const distance = event.clientX - scrubbing.x;
      if (Math.abs(distance) > 37) moveSlide(distance < 0 ? 1 : -1);
    }
  }
  scrubbing = null;
  clearDrag();
}
stage.addEventListener('pointerdown', beginGesture);
stage.addEventListener('pointermove', moveGesture);
stage.addEventListener('pointerup', endGesture);
stage.addEventListener('pointercancel', endGesture);
stage.addEventListener('pointerleave', event => {
  if (!scrubbing?.moved) endGesture(event);
});

const quantityOf = id => quantities.get(id) ?? 0;
const listCount = () => [...quantities.values()].reduce((sum, count) => sum + count, 0);
const listEntries = [...document.querySelectorAll('.list-trigger')];
let snackTimer;

function updateProductCardQuantity(id, count) {
  const controls = document.querySelector('#product-grid .product[data-product="' + id + '"] .product-controls');
  if (!controls) return;
  const badge = controls.querySelector('.product-count');
  const decrease = controls.querySelector('.product-decrease');
  controls.setAttribute('aria-label', productQuantityLabel(items.get(id).name, count));
  badge.textContent = count;
  badge.hidden = count === 0;
  if (count === 0 && document.activeElement === decrease) {
    controls.querySelector('.product-add').focus({preventScroll: true});
  }
  decrease.disabled = count === 0;
}

function saveQuantities() {
  try { localStorage.setItem(listKey, JSON.stringify(Object.fromEntries(quantities))); } catch {}
  updateCount();
}

function setQuantity(id, count) {
  if (!(items.has(id) || id === legacyPostcardId) || !Number.isSafeInteger(count) || count < 0 || count === quantityOf(id)) return false;
  if (count === 0) quantities.delete(id);
  else quantities.set(id, count);
  saveQuantities();
  updateProductCardQuantity(id, count);
  return true;
}

function updateCount() {
  const count = listCount();
  for (const trigger of listEntries) trigger.querySelector('.list-count').textContent = count;
  document.querySelector('#saved-description').textContent = '共 ' + count + ' 件';
}

function clearNotice() {
  clearTimeout(snackTimer);
  snack.classList.remove('active');
  snack.textContent = '';
}

function showNotice(message) {
  clearTimeout(snackTimer);
  snack.classList.add('active');
  snack.textContent = message;
  snackTimer = setTimeout(clearNotice, 3500);
}

function adjustQuantity(id, amount) {
  if (!setQuantity(id, quantityOf(id) + amount)) return;
  const count = quantityOf(id);
  const surface = productPage.hidden ? dialog : productPage;
  const quantity = surface.querySelector('[data-quantity-for="' + id + '"]');
  if (quantity) {
    const decrease = surface.querySelector('[data-adjust="-1"]');
    if (count === 0 && document.activeElement === decrease) {
      surface.querySelector('[data-adjust="1"]').focus({preventScroll: true});
    }
    decrease.disabled = count === 0;
    quantity.value = count;
    if (!productPage.hidden) updateMobileProductPrimary(count);
  }
  const inProduct = !productPage.hidden;
  let message = '已移出 1 件。此商品的清單數量為 ' + count + '。';
  if (amount > 0) {
    message = inProduct
      ? '已加入 1 件。代購清單共 ' + listCount() + ' 件。'
      : '已加入 1 件。可從' + (phone.matches ? '右下角' : '上方「清單」') + '查看代購清單（' + listCount() + ' 件）。';
  }
  const inline = quantity && surface.querySelector('.detail-notice');
  if (inline) inline.textContent = message;
  else showNotice(message);
}

function openModal(html, kind, from) {
  if (!dialog.open) {
    lastFocus = from || document.activeElement;
    clearNotice();
  }
  dialog.dataset.kind = kind;
  dialog.innerHTML = '<button type="button" class="round close" aria-label="關閉" data-close>×</button>' + html;
  if (!dialog.open) dialog.showModal();
  dialog.querySelector('.close').focus({ preventScroll:true });
}
function productContents(id, mobile = false) {
  const product = items.get(id);
  const count = quantityOf(id);
  const headingId = mobile ? 'product-detail-name' : 'modal-title';
  const notice = '<p class="detail-notice" id="detail-snack" role="status"></p>';
  const images = '<div class="detail-art">' + media(product) + '</div>';
  const description = '<p class="kicker">' + productCode(product) + ' · ' + product.category + '</p><h2 id="' + headingId + '">' + product.name +
    '</h2><p class="price">' + priceLabel(product) + '</p><p>' + product.spec + '</p>';
  const quantity = '<div class="detail-quantity"><p id="detail-quantity-label">清單數量</p><div class="quantity-stepper" role="group" aria-labelledby="detail-quantity-label">' +
    '<button type="button" data-adjust="-1" data-sku="' + id + '" aria-label="減少 1 件"' + (count === 0 ? ' disabled' : '') + '>−</button>' +
    '<output class="quantity-value" data-quantity-for="' + id + '" aria-labelledby="detail-quantity-label" aria-live="off">' + count + '</output>' +
    '<button type="button" data-adjust="1" data-sku="' + id + '" aria-label="增加 1 件">+</button></div></div>';
  const addControl = mobile ? ' data-product-primary="' + id + '"' : ' data-add="' + id + '"';
  const add = '<button class="pill primary detail-add" type="button"' + addControl + '>' +
    (mobile && count ? '查看清單' : '加入代購清單') + '</button>';
  if (mobile) {
    return '<div class="mobile-product-layout">' + images + '<div class="detail-copy">' + description + '</div></div>' +
      '<div class="mobile-flow-actions mobile-product-actions"><div class="mobile-product-controls">' + quantity + add + '</div>' + notice + '</div>';
  }
  return '<div class="detail-body"><div class="detail-main">' + images + '<div class="detail-copy">' +
    description + add + notice + '</div></div>' + quantity + '</div>';
}

function updateMobileProductPrimary(count) {
  productPage.querySelector('[data-product-primary]').textContent = count ? '查看清單' : '加入代購清單';
}

function showProduct(id, from) {
  openModal(productContents(id), 'product', from);
}

function legacyPostcardForm(count, mobile) {
  const main = items.get(mainPostcardId);
  const duo = items.get(duoPostcardId);
  const inputId = mobile ? 'legacy-postcard-main-mobile' : 'legacy-postcard-main';
  return `<form class="legacy-postcards" data-legacy-postcards>
    <h3>確認明信片款式</h3>
    <p>舊清單有 ${count} 張明信片。請填 B02 的張數，剩下會分給 B03。總張數會保留。</p>
    <div class="legacy-postcard-options">
      <label><img src="${productAsset(main.images[0])}" alt=""><span>${productCode(main)} 主視覺</span>
        <input id="${inputId}" name="mainCopies" type="number" inputmode="numeric" min="0" max="${count}" step="1" required></label>
      <div><img src="${productAsset(duo.images[0])}" alt=""><span>${productCode(duo)} 雙人互動</span>
        <output for="${inputId}" aria-label="B03 張數">–</output></div>
    </div>
    <div class="legacy-postcard-actions"><button class="pill primary" type="submit">套用款式</button>
      <button class="pill" type="button" data-remove="${legacyPostcardId}">移除舊明信片</button></div>
  </form>`;
}

function listContents(visitAttributes, mobile = false) {
  const pending = quantityOf(legacyPostcardId);
  const saved = [...quantities].filter(([id]) => id !== legacyPostcardId);
  const body = saved.map(([id, count]) => {
    const product = items.get(id);
    return '<li class="list-row" data-list-item="' + id + '"><button class="list-product" type="button" data-product="' + id + '">' +
      productCode(product) + ' ' + product.name + '</button><span class="list-qty">' + count + ' 件</span><strong class="list-price">' +
      money(product.price * count) + '</strong><button class="round list-remove" type="button" data-remove="' +
      id + '" aria-label="從代購清單移除 ' + product.name + '">×</button></li>';
  }).join('');
  const total = saved.reduce((sum, [id, count]) => sum + items.get(id).price * count,
    pending * items.get(mainPostcardId).price);
  const exportButton = body && !pending
    ? '<button class="pill primary list-export" type="button" data-pick-image' + (mobile ? '' : ' aria-haspopup="dialog"') + '>生成點貨 JPG</button>'
    : '';
  const actions = '<div class="list-total"><span class="list-count-value">共 ' + listCount() + ' 件</span><span>合計 <strong>' + money(total) + '</strong></span></div>' +
    '<div class="list-export-actions">' + exportButton +
    '<a class="pill list-visit" href="#visit" ' + visitAttributes + '>看找攤資訊 ↗</a></div>';
  return '<p>確認品項與數量後，可生成點貨 JPG，存圖到 J21–J22 出示。商品編號已更新，若已存過舊圖，請重新下載。清單不保留庫存。</p>' +
    (pending ? legacyPostcardForm(pending, mobile) : '') +
    (body ? '<ul>' + body + '</ul>' : pending ? '' : '<p class="empty">你的清單還沒有商品。</p>') +
    (mobile ? '<div class="mobile-flow-actions mobile-list-actions">' + actions + '</div>' : actions);
}
function showList(from) {
  openModal('<div class="list-copy"><h2 id="modal-title">代購清單</h2>' + listContents('data-close') + '</div>', 'list', from);
}
function renderListPage() {
  listPageContent.innerHTML = listContents('data-list-visit', true);
}

function resetPickImage() {
  pickImagePreview.hidden = true;
  pickImagePreview.scrollTop = 0;
  pickImageActions.hidden = true;
  pickImageRetry.hidden = true;
  pickImageShare.hidden = true;
  pickImageShare.disabled = false;
  pickImageShareStatus.textContent = '';
  pickImageShareData = undefined;
  pickImage.removeAttribute('src');
  pickImageDownload.removeAttribute('href');
  if (pickImageURL) {
    URL.revokeObjectURL(pickImageURL);
    pickImageURL = undefined;
  }
}

function getPickImageShareData(blob) {
  if (!navigator.share || !navigator.canShare) return;
  try {
    const file = new File([blob], pickImageDownload.download, {type: blob.type});
    const data = {files: [file]};
    if (navigator.canShare(data)) return data;
  } catch {
    // The download is still available when native sharing is unsupported.
  }
}

function pickImageIsOpen() {
  return pickImageDialog.open || !pickImagePage.hidden;
}

function getPickListNumber(entries) {
  const signature = JSON.stringify(['pos', entries
    .map(({ productNumber, quantity, unitPrice }) => [productNumber, quantity, unitPrice])
    .sort(([first], [second]) => first.localeCompare(second))]);
  let record = unsavedListNumber;
  try { record ??= JSON.parse(localStorage.getItem(listNumberKey)); } catch {}
  if (record?.signature === signature && listNumberPattern.test(record.code)) return record.code;

  const randomBytes = new Uint8Array(8);
  let code;
  do {
    const characters = Array.from(crypto.getRandomValues(randomBytes),
      byte => listNumberAlphabet[byte % listNumberAlphabet.length]).join('');
    code = characters.slice(0, 4) + '-' + characters.slice(4);
  } while (code === record?.code);

  record = {signature, code};
  try {
    localStorage.setItem(listNumberKey, JSON.stringify(record));
    unsavedListNumber = undefined;
  } catch {
    unsavedListNumber = record;
  }
  return code;
}

async function generatePickImage() {
  const run = ++pickImageRun;
  resetPickImage();
  if (quantityOf(legacyPostcardId)) {
    pickImageStatus.textContent = '請返回代購清單，確認明信片款式後再生成。';
    return;
  }
  if (!quantities.size) {
    pickImageStatus.textContent = '代購清單還沒有商品，請回清單查看。';
    return;
  }
  pickImageStatus.textContent = '正在生成點貨圖…';
  const entries = [...quantities].map(([id, quantity]) => {
    const {productNumber, name, price: unitPrice} = items.get(id);
    return {productNumber, name, quantity, unitPrice};
  });
  try {
    const listNumber = getPickListNumber(entries);
    const blob = await createPickListJpeg(entries, listNumber);
    if (run !== pickImageRun || !pickImageIsOpen()) return;
    if (!blob?.size || blob.type !== 'image/jpeg') throw new Error('Empty or invalid JPG');
    pickImageURL = URL.createObjectURL(blob);
    pickImage.src = pickImageURL;
    await pickImage.decode();
    if (run !== pickImageRun || !pickImageIsOpen()) return;
    pickImage.alt = 'CWT74 點貨清單 JPG，清單編號 ' + listNumber;
    pickImageDownload.href = pickImageURL;
    pickImageShareData = getPickImageShareData(blob);
    pickImageShare.hidden = !pickImageShareData;
    pickImagePreview.hidden = false;
    pickImageActions.hidden = false;
    pickImageStatus.textContent = phone.matches
      ? '點貨圖已生成。手機也可長按圖片存圖。'
      : '點貨圖已生成。';
  } catch {
    if (run !== pickImageRun || !pickImageIsOpen()) return;
    resetPickImage();
    pickImageStatus.textContent = '暫時無法生成點貨圖，請再試一次。';
    pickImageRetry.hidden = false;
  }
}

function openPickImage(opener) {
  if (!quantities.size || pickImageIsOpen()) return;
  pickImageOpener = opener;
  pickImageDialog.showModal();
  void generatePickImage();
}

async function sharePickImage() {
  if (!pickImageShareData || pickImageShare.disabled) return;
  const run = pickImageRun;
  pickImageShare.disabled = true;
  pickImageShareStatus.textContent = '';
  try {
    await navigator.share(pickImageShareData);
  } catch (error) {
    if (run === pickImageRun && error?.name !== 'AbortError') {
      pickImageShareStatus.textContent = '分享暫時無法使用，你還是可以下載 JPG。';
    }
  } finally {
    if (run === pickImageRun) pickImageShare.disabled = false;
  }
}

function closePickImage() {
  if (!phone.matches && renderedScreen?.view === 'pick-image') goBackScreen();
  else pickImageDialog.close();
}

pickImageClose.addEventListener('click', closePickImage);
pickImageDialog.addEventListener('click', event => { if (event.target === pickImageDialog) closePickImage(); });
pickImageDialog.addEventListener('cancel', event => {
  if (renderedScreen?.view !== 'pick-image') return;
  event.preventDefault();
  goBackScreen();
});
pickImageRetry.addEventListener('click', () => {
  (pickImagePage.hidden ? pickImageClose : pickImagePage.querySelector('[data-flow-back]')).focus({preventScroll: true});
  void generatePickImage();
});
pickImageShare.addEventListener('click', () => void sharePickImage());
pickImageDialog.addEventListener('close', () => {
  if (pickImageIsOpen()) return;
  pickImageRun++;
  resetPickImage();
  if (pickImageOpener?.isConnected) pickImageOpener.focus({preventScroll: true});
  pickImageOpener = undefined;
});

const viewSnapshots = new Map();
let flowSequence = 0;
let renderedScreen;
let renderedPhone;
let renderedHash;
let renderedEntry;
let layoutVersion = 0;

function screenForHash(hash) {
  if (hash === listHash) return {view: 'shopping-list'};
  if (hash === pickImageHash) return {view: 'pick-image'};
  if (hash === mapHash) return {view: 'visit-map'};
  const product = hash.startsWith('#product/') ? hash.slice(9) : '';
  const id = product === legacyPostcardId ? mainPostcardId : product;
  if (items.has(id)) return {view: 'product-detail', id};
}

function mapContent(mobile = false) {
  return `<div class="map-copy${mobile ? ' mobile-map-copy' : ''}">
    <h2 id="${mobile ? 'mobile-map-name' : 'modal-title'}">臺大綜合體育館 1F</h2>
    ${mobile ? '<p>之間工作室在 J 區 J21–J22。</p>' : ''}
    <img src="${asset('map')}"${mobile ? ' width="1080" height="1350"' : ''} alt="CWT74 一樓找攤圖，之間工作室 J21–J22、PIANN 餅乾 J19–J20">
  </div>`;
}

function newEntry(source) {
  return {key: performance.timeOrigin + ':' + ++flowSequence, source};
}

function focusSelector(element) {
  if (!element) return;
  if (element.id) return '#' + CSS.escape(element.id);
  if (element.dataset.product) {
    const source = stage.contains(element) ? '.ticket-pass' : element.classList.contains('list-product') ? '.list-product' : '.product-open';
    return source + '[data-product="' + CSS.escape(element.dataset.product) + '"]';
  }
  if (element.hasAttribute('data-pick-image')) return '[data-pick-image]';
  if (element.hasAttribute('data-map')) return element.classList.contains('map') ? 'button.map' : '.visit-links [data-map]';
  if (element.hasAttribute('data-list-visit')) return '[data-list-visit]';
  if (element.dataset.productPrimary) return '[data-product-primary]';
}

function preserveEntry(opener) {
  const entry = history.state?.cwt74Entry ?? newEntry();
  const focus = focusSelector(opener);
  settleSlideMotion();
  const snapshot = {top: scrollY, focus, filter, selected, stackOrder: [...stackOrder]};
  history.replaceState({...history.state, cwt74Entry: {...entry, snapshot}}, '');
  viewSnapshots.set(entry.key, snapshot);
  renderedEntry = entry.key;
}

function navigateScreen(hash, opener) {
  if (hash === location.hash) return;
  preserveEntry(opener);
  history.pushState({cwt74Entry: newEntry(location.hash)}, '', hash);
  syncScreen();
}

function goBackScreen() {
  if (history.state?.cwt74Entry?.source !== undefined) {
    history.back();
    return;
  }
  const fallback = renderedScreen?.view === 'pick-image' ? listHash : renderedScreen?.view === 'visit-map' ? '#visit' : '';
  history.replaceState(null, '', location.pathname + location.search + fallback);
  syncScreen();
}

function openFromProduct(from) {
  if (renderedScreen?.view === 'product-detail' && history.state?.cwt74Entry?.source === listHash) {
    goBackScreen();
  } else {
    navigateScreen(listHash, from);
  }
}

function dismissFlowDialogs() {
  if (dialog.open) {
    lastFocus = undefined;
    dialog.close();
  }
  if (pickImageIsOpen()) {
    pickImageOpener = undefined;
    pickImageRun++;
    resetPickImage();
    if (pickImageDialog.open) pickImageDialog.close();
  }
}

function mountPickImage(mobile) {
  pickImageActions.classList.toggle('mobile-flow-actions', mobile);
  const host = mobile ? pickImagePage.querySelector('.mobile-flow-content') : pickImageDialog;
  if (pickImageContent.parentElement !== host) host.append(pickImageContent, pickImageActions);
}

function showMobileScreen(screen, entry) {
  const page = screenPages.get(screen.view);
  const content = page.querySelector('.mobile-flow-content');
  const back = page.querySelector('[data-flow-back]');
  const source = screenForHash(entry?.source ?? '');
  const labels = {'shopping-list': '代購清單', 'product-detail': '商品詳情', 'visit-map': '找攤資訊'};
  const defaultLabel = screen.view === 'pick-image' ? '代購清單' : screen.view === 'visit-map' ? '找攤資訊' : '商品型錄';
  back.setAttribute('aria-label', '返回' + (labels[source?.view] ?? defaultLabel));
  if (screen.view === 'shopping-list') renderListPage();
  if (screen.view === 'product-detail') content.innerHTML = productContents(screen.id, true);
  if (screen.view === 'visit-map') content.innerHTML = mapContent(true);
  if (screen.view === 'pick-image') void generatePickImage();
}

function showDesktopScreen(screen) {
  const opener = document.querySelector('#saves');
  if (screen.view === 'shopping-list') showList(opener);
  if (screen.view === 'product-detail') showProduct(screen.id, opener);
  if (screen.view === 'visit-map') openModal(mapContent(), 'map', opener);
  if (screen.view === 'pick-image') openPickImage(opener);
}

function restoreView(page, snapshot, version) {
  const restore = () => {
    if (version !== layoutVersion) return;
    if (snapshot) {
      window.scrollTo({top: snapshot.top, behavior: 'instant'});
    } else if (page) {
      window.scrollTo({top: 0, behavior: 'instant'});
    } else {
      const anchor = ['#top', '#catalog', '#visit'].includes(location.hash) ? document.querySelector(location.hash) : null;
      if (anchor) anchor.scrollIntoView({behavior: 'instant', block: 'start'});
      else window.scrollTo({top: 0, behavior: 'instant'});
    }
  };
  const root = page ?? app;
  const target = snapshot?.focus && root.querySelector(snapshot.focus);
  const fallback = location.hash === '#visit' ? app.querySelector('#visit') : app.querySelector('#saves');
  (target?.getClientRects().length ? target : page?.querySelector('.mobile-flow-title') ?? fallback)?.focus({preventScroll: true});
  restore();
  requestAnimationFrame(restore);
}

function syncScreen(force = false) {
  const {hash} = location;
  const entry = history.state?.cwt74Entry;
  if (!force && renderedHash === hash && renderedEntry === entry?.key && renderedPhone === phone.matches) return;
  if (renderedEntry && renderedHash !== hash) {
    const previous = viewSnapshots.get(renderedEntry) ?? {};
    viewSnapshots.set(renderedEntry, {...previous, top: scrollY});
  }
  const shouldRestore = Boolean(renderedScreen || entry?.snapshot || (entry && hash === '#visit'));
  const screen = screenForHash(hash);
  const page = phone.matches && screen ? screenPages.get(screen.view) : null;
  const snapshot = viewSnapshots.get(entry?.key) ?? entry?.snapshot;
  renderedScreen = screen;
  renderedPhone = phone.matches;
  renderedHash = hash;
  renderedEntry = entry?.key;
  const version = ++layoutVersion;
  if (!screen && !shouldRestore) return;

  dismissFlowDialogs();
  clearNotice();
  for (const screenPage of screenPages.values()) screenPage.hidden = screenPage !== page;
  // Remove obsolete detail markup before showing a second set of product controls.
  dialog.innerHTML = '';
  productPage.querySelector('.mobile-flow-content').replaceChildren();
  mountPickImage(page === pickImagePage);
  app.hidden = Boolean(page);
  skipLink.hidden = Boolean(page);
  if (page) document.body.dataset.view = screen.view;
  else delete document.body.dataset.view;

  if (snapshot && !page) {
    if (snapshot.filter && filter !== snapshot.filter) {
      filter = snapshot.filter;
      document.querySelector('#catalog-category').value = filter;
      renderProducts();
    }
    if (Number.isInteger(snapshot.selected) && layers[snapshot.selected]) {
      settleSlideMotion();
      const saved = snapshot.stackOrder;
      const valid = Array.isArray(saved) && saved[0] === snapshot.selected &&
        saved.length === layers.length && new Set(saved).size === layers.length &&
        saved.every(position => Number.isInteger(position) && layers[position]);
      const order = valid ? saved : layers.map((_, slot) => (snapshot.selected + slot) % layers.length);
      if (order.some((position, slot) => position !== stackOrder[slot])) {
        stage.classList.add('is-switching');
        commitSlide(snapshot.selected, order);
        restoreCssPositions();
        stage.classList.remove('is-switching');
      }
    }
  }
  if (page) showMobileScreen(screen, entry);
  if (!page && screen) {
    showDesktopScreen(screen);
    return;
  }
  restoreView(page, snapshot, version);
}

function updateListTriggerSemantics() {
  for (const trigger of listEntries) {
    if (phone.matches) trigger.removeAttribute('aria-haspopup');
    else trigger.setAttribute('aria-haspopup', 'dialog');
  }
}
function refreshListAfterLegacyChange() {
  const container = listPage.hidden ? dialog : listPage;
  if (listPage.hidden) showList();
  else renderListPage();
  (container.querySelector('[data-pick-image]') ?? container.querySelector('a[href="#visit"]'))?.focus();
}

document.addEventListener('input', event => {
  const input = event.target;
  const form = input.closest('[data-legacy-postcards]');
  if (!form) return;
  input.setCustomValidity('');
  form.querySelector('output').value = input.value && input.validity.valid
    ? quantityOf(legacyPostcardId) - input.valueAsNumber : '–';
});

document.addEventListener('submit', event => {
  if (!event.target.matches('[data-legacy-postcards]')) return;
  event.preventDefault();
  const input = event.target.elements.mainCopies;
  const main = input.valueAsNumber;
  const remaining = quantityOf(legacyPostcardId) - main;
  if (!Number.isSafeInteger(main) || main < 0 || remaining < 0) return;
  const mainTotal = quantityOf(mainPostcardId) + main;
  const duoTotal = quantityOf(duoPostcardId) + remaining;
  if (!Number.isSafeInteger(mainTotal) || !Number.isSafeInteger(duoTotal)) {
    input.setCustomValidity('此款張數過大，請先移除多餘品項。');
    input.reportValidity();
    return;
  }
  quantities.delete(legacyPostcardId);
  if (mainTotal) quantities.set(mainPostcardId, mainTotal);
  if (duoTotal) quantities.set(duoPostcardId, duoTotal);
  saveQuantities();
  updateProductCardQuantity(mainPostcardId, mainTotal);
  updateProductCardQuantity(duoPostcardId, duoTotal);
  refreshListAfterLegacyChange();
});

document.addEventListener('click', event => {
  const target = event.target.closest('button, a[data-close], a[data-list-visit]');
  if (!target) return;
  const plainClick = !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey;
  if (target.hasAttribute('data-flow-back')) return goBackScreen();
  if (target.hasAttribute('data-phone-list')) return openFromProduct(target);
  if (target.dataset.productPrimary) {
    const id = target.dataset.productPrimary;
    return quantityOf(id) ? openFromProduct(target) : adjustQuantity(id, 1);
  }
  if (renderedScreen && target.hash === '#visit' && plainClick) {
    event.preventDefault();
    return navigateScreen('#visit', target);
  }
  if (target.hasAttribute('data-close')) {
    if (target.hash === '#visit' && plainClick) {
      lastFocus = document.getElementById('visit');
    }
    return dialog.close();
  }
  if (target.dataset.move) return moveSlide(Number(target.dataset.move));
  if (target.dataset.product && (!ignoreClick || !stage.contains(target))) {
    if (target.hasAttribute('data-layer')) {
      const position = Number(target.dataset.layer);
      if (slideFlight || position !== selected) return setSlide(position);
    }
    if (phone.matches || renderedScreen) return navigateScreen('#product/' + target.dataset.product, target);
    return showProduct(target.dataset.product, target);
  }
  if (target.classList.contains('list-trigger')) {
    return phone.matches || renderedScreen ? navigateScreen(listHash, target) : showList(target);
  }
  if (target.hasAttribute('data-pick-image')) {
    return phone.matches || renderedScreen ? navigateScreen(pickImageHash, target) : openPickImage(target);
  }
  if (target.dataset.add) return adjustQuantity(target.dataset.add, 1);
  if (target.dataset.adjust) return adjustQuantity(target.dataset.sku, Number(target.dataset.adjust));
  if (target.dataset.remove === legacyPostcardId) {
    setQuantity(legacyPostcardId, 0);
    refreshListAfterLegacyChange();
    return;
  }
  if (target.dataset.remove) {
    const row = target.closest('.list-row');
    const nearby = row.nextElementSibling || row.previousElementSibling;
    const nearbyId = nearby?.dataset.listItem;
    setQuantity(target.dataset.remove, 0);
    const container = listPage.hidden ? dialog : listPage;
    if (listPage.hidden) showList();
    else renderListPage();
    const focus = nearbyId ? container.querySelector('[data-remove="' + nearbyId + '"]') : container.querySelector('a[href="#visit"]');
    focus?.focus();
    return;
  }
  if (target.hasAttribute('data-map')) {
    if (phone.matches || renderedScreen) return navigateScreen(mapHash, target);
    return openModal(mapContent(), 'map', target);
  }
  if (target.id === 'motion') {
    motionPaused = !motionPaused;
    document.body.classList.toggle('pause', motionPaused);
    if (motionPaused) settleSlideMotion();
    target.textContent = motionPaused ? '恢復動態' : '暫停動態';
    target.setAttribute('aria-pressed', String(motionPaused));
  }
});
stage.addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  moveSlide(event.key === 'ArrowRight' ? 1 : -1);
});
dialog.addEventListener('close', () => {
  if (dialog.open || !lastFocus) return;
  if (renderedScreen && !phone.matches) {
    goBackScreen();
    return;
  }
  if (lastFocus.isConnected) lastFocus.focus({preventScroll: true});
});
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
window.addEventListener('popstate', () => syncScreen());
window.addEventListener('hashchange', () => syncScreen());
phone.addEventListener('change', () => {
  updateListTriggerSemantics();
  if ('scrollRestoration' in history) history.scrollRestoration = phone.matches ? 'manual' : 'auto';
  if (phone.matches && !renderedScreen && (dialog.open || pickImageDialog.open)) {
    const id = dialog.querySelector('[data-quantity-for]')?.dataset.quantityFor;
    const hash = {'list': listHash, 'product': id && '#product/' + id, 'map': mapHash}[dialog.dataset.kind];
    const picking = pickImageDialog.open;
    if (hash) navigateScreen(hash, lastFocus);
    if (picking) navigateScreen(pickImageHash, listPage.querySelector('[data-pick-image]'));
    return;
  }
  syncScreen(true);
});
commitSlide(0);
renderProducts();
updateCount();
updateListTriggerSemantics();
if ('scrollRestoration' in history) history.scrollRestoration = phone.matches ? 'manual' : 'auto';
syncScreen();
