import { products, productAsset, photoSizes } from '../products.mjs';
import { createPickReference, isPickReference, priceOrder } from './pricing.mjs';

const pickCutouts = new Set(['g77-115', 'g77-116', 'g77-121', 'g77-194', 'g77-195']);
const draftKey = 'cwt74-nfc-pick-v1';
const quantityLimit = Math.floor(Number.MAX_SAFE_INTEGER / 100000);
const pageSettleMs = 300;
const number = new Intl.NumberFormat('zh-TW');
const money = (amount) => `NT$ ${number.format(amount)}`;
const countLabel = (amount) => `共 ${number.format(amount)} 件`;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const byId = (id) => document.getElementById(id);
const screens = { products: byId('products-screen'), review: byId('review-screen'), pickup: byId('pickup-screen') };
const steps = ['products', 'review', 'pickup'];
const cards = new Map();
const reviewRows = new Map();
const productGrid = byId('product-grid');
const reviewList = byId('review-lines');
const issueBox = byId('old-issue');
const footer = byId('pick-footer');
const next = byId('pick-next');
const state = getDraft();
let step;
let lastProduct;
let listScroll;
let press;
let reviewContinueAfter = 0;
let settleTransition = () => {};

function getDraft() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(draftKey)); } catch { /* The current page can still be used. */ }
  const quantities = Object.create(null);
  for (const { id } of products) {
    const count = saved?.quantities?.[id];
    if (Number.isSafeInteger(count) && count > 0 && count <= quantityLimit) quantities[id] = count;
  }
  const issue = typeof saved?.hasOldIssue === 'boolean' ? saved.hasOldIssue : null;
  return {
    quantities,
    hasOldIssue: issue,
    reference: issue !== null && Object.keys(quantities).length && isPickReference(saved?.reference) ? saved.reference : null,
  };
}

function saveDraft() {
  try { localStorage.setItem(draftKey, JSON.stringify(state)); } catch { /* The draft remains available in memory. */ }
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function photo(key, lazy) {
  const img = document.createElement('img');
  [img.width, img.height] = photoSizes[key] ?? [800, 1130];
  img.alt = '';
  img.decoding = 'async';
  if (lazy) img.loading = 'lazy';
  img.draggable = false;
  img.src = pickCutouts.has(key) ? `../assets/pick-cutout/${key}.webp` : `../${productAsset(key)}`;
  return img;
}

function buildCards() {
  const fragment = document.createDocumentFragment();
  for (const [index, product] of products.entries()) {
    const button = element('button', 'pick-product');
    button.type = 'button';
    button.dataset.product = product.id;
    const surface = element('span', 'product-surface');
    const art = element('span', 'product-art');
    const artImages = element('span', 'product-images');
    artImages.append(...product.images.map((key) => photo(key, index >= 4)));
    art.append(artImages);
    const badge = element('span', 'product-badge');
    badge.setAttribute('aria-hidden', 'true');
    const caption = element('span', 'product-caption');
    caption.append(element('strong', 'product-name', product.name), element('span', 'product-price', money(product.price)));
    surface.append(art, caption, badge);
    button.append(surface);
    cards.set(product.id, { button, surface, badge, product });
    fragment.append(button);
  }
  productGrid.append(fragment);
  cards.forEach(updateCard);
}

function updateCard({ button, badge, product }) {
  const quantity = state.quantities[product.id] ?? 0;
  badge.textContent = number.format(quantity);
  badge.hidden = quantity === 0;
  button.setAttribute('aria-label', `${product.name}，${money(product.price)}，已選 ${number.format(quantity)} 件。加入一件`);
}

function makeReviewRow(product) {
  const row = element('li', 'review-row');
  row.dataset.reviewProduct = product.id;
  const thumb = element('span', 'review-thumb');
  thumb.append(photo(product.images[0], true));
  const productText = element('div', 'review-product');
  const name = element('strong', 'review-name', product.name);
  const unit = element('small', 'review-unit', `${product.productNumber}・${money(product.price)}`);
  productText.append(name, unit);
  const tools = element('div', 'review-tools');
  const stepper = element('div', 'quantity-stepper');
  stepper.setAttribute('aria-label', `${product.name}數量`);
  stepper.setAttribute('role', 'group');
  const quantity = element('span', 'review-quantity');
  const minus = element('button', 'quantity-button', '−');
  const plus = element('button', 'quantity-button', '+');
  for (const [button, change, label] of [[minus, -1, '減少'], [plus, 1, '增加']]) {
    button.type = 'button';
    button.setAttribute('aria-label', `${label}${product.name}一件`);
    button.dataset.adjust = change;
  }
  const total = element('strong', 'review-total');
  stepper.append(minus, quantity, plus);
  tools.append(stepper, total);
  row.append(thumb, productText, tools);
  return { row, quantity, total, plus };
}

function applyReviewLines(order) {
  for (const [id, entry] of reviewRows) {
    if (!state.quantities[id]) {
      reviewRows.delete(id);
      removeReviewRow(entry.row);
    }
  }
  for (const [index, { product, quantity, total }] of order.lines.entries()) {
    let entry = reviewRows.get(product.id);
    if (!entry) {
      entry = makeReviewRow(product);
      reviewRows.set(product.id, entry);
      const liveRows = [...reviewList.children].filter((row) => !row.inert);
      reviewList.insertBefore(entry.row, liveRows[index] ?? null);
    }
    const previous = entry.quantity.textContent;
    const count = number.format(quantity);
    if (count !== previous) {
      entry.quantity.textContent = count;
      if (previous && !reducedMotion.matches) {
        entry.quantityAnimation?.cancel();
        entry.quantityAnimation = entry.quantity.animate?.(
          [{ transform: 'scale(.87)' }, { transform: 'scale(1.08)', offset: .55 }, { transform: 'none' }],
          { duration: 180, easing: 'ease-out' },
        );
      }
    }
    entry.total.textContent = money(total);
    entry.plus.disabled = quantity >= quantityLimit;
  }
  issueBox.hidden = byId('review-summary').hidden = !order.itemCount;
  syncReviewEmpty();
}

function syncReviewEmpty() {
  reviewList.hidden = reviewList.childElementCount === 0;
  byId('empty-review').hidden = !reviewList.hidden;
}

function removeReviewRow(row) {
  const children = [...reviewList.children];
  const index = children.indexOf(row);
  const replacement = children.slice(index + 1).find((node) => !node.inert)
    ?? children.slice(0, index).reverse().find((node) => !node.inert);
  if (row.contains(document.activeElement)) {
    (replacement?.querySelector('[data-adjust="1"]') ?? byId('review-title')).focus({ preventScroll: true });
  }
  const remove = () => { row.remove(); syncReviewEmpty(); };
  row.inert = true;
  if (reducedMotion.matches || !row.animate) { remove(); return; }

  const height = row.getBoundingClientRect().height;
  row.classList.add('is-removing');
  const motion = row.animate([
    { height: `${height}px`, minHeight: '0px', opacity: 1 },
    { height: '0px', minHeight: '0px', paddingBlock: 0, borderTopWidth: 0, opacity: 0 },
  ], { duration: 180, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'both' });
  motion.onfinish = motion.oncancel = remove;
}

function addSummaryRow(list, label, value, className) {
  const row = element('div', className);
  row.append(element('dt', '', label), element('dd', '', value));
  list.append(row);
}

function fillSummary(list, order, includeTotal) {
  const content = document.createDocumentFragment();
  if (includeTotal || order.bundleDiscount || order.oldIssueDiscount) {
    addSummaryRow(content, '商品小計', money(order.subtotal));
    if (order.bundleDiscount) {
      const detail = order.bundles.map(({product, quantity}) => `${product.name} ×${number.format(quantity)}`).join('、');
      addSummaryRow(content, `組合優惠・${detail}`, `−${money(order.bundleDiscount)}`, 'price-discount');
    }
    if (order.oldIssueDiscount) addSummaryRow(content, '攜帶舊刊折抵', `−${money(order.oldIssueDiscount)}`, 'price-discount');
    if (includeTotal) addSummaryRow(content, '預估合計', money(order.total), 'summary-total');
  }
  list.replaceChildren(content);
  list.hidden = list.children.length === 0;
}

function renderPickup(order) {
  byId('pick-reference').textContent = state.reference;
  byId('pick-count').textContent = countLabel(order.itemCount);
  byId('pick-total').textContent = money(order.total);
  byId('pickup-lines').replaceChildren(...order.lines.map(({ product, quantity }) => {
    const row = element('li', 'pickup-row');
    row.append(
      element('b', 'pickup-code', product.productNumber),
      element('span', 'pickup-name', product.name),
      element('strong', 'pickup-quantity', `×${number.format(quantity)}`),
    );
    return row;
  }));
  fillSummary(byId('pickup-summary'), order, false);
}

function syncFooter(order) {
  const visible = step !== 'pickup' && order.itemCount > 0;
  footer.dataset.visible = String(visible);
  footer.inert = !visible;
  footer.setAttribute('aria-hidden', String(!visible));
  next.disabled = !visible || (step === 'review' && state.hasOldIssue === null);
  byId('footer-count').textContent = `已選 ${number.format(order.itemCount)} 件`;
  byId('footer-total').textContent = money(order.total);
  byId('next-label').textContent = step === 'review' ? '顯示撿貨清單' : '下一步';
}

function currentOrder() {
  return priceOrder(state.quantities, { hasOldIssue: state.hasOldIssue === true });
}

function refreshOrder() {
  const order = currentOrder();
  if (step === 'review') {
    applyReviewLines(order);
    fillSummary(byId('review-summary'), order, Boolean(order.itemCount));
    for (const option of issueBox.querySelectorAll('input')) {
      option.checked = state.hasOldIssue === (option.value === 'yes');
    }
  } else if (step === 'pickup') renderPickup(order);
  syncFooter(order);
}

function updateQuantity(id, change) {
  const card = cards.get(id);
  if (!card) return;
  const before = state.quantities[id] ?? 0;
  const quantity = Math.max(0, Math.min(quantityLimit, before + change));
  if (quantity === before) return;
  if (quantity) state.quantities[id] = quantity;
  else delete state.quantities[id];
  state.reference = null;
  if (!Object.keys(state.quantities).length) state.hasOldIssue = null;
  saveDraft();
  updateCard(card);
  refreshOrder();
  byId('pick-status').textContent = `${card.product.name}，${number.format(quantity)} 件。`;
  return card;
}

function readStep() {
  if (location.hash === '#review') return 'review';
  if (location.hash === '#pickup') return 'pickup';
  return 'products';
}

function validStep(requested) {
  if (!Object.keys(state.quantities).length) return 'products';
  if (requested === 'pickup' && (state.hasOldIssue === null || !state.reference)) return 'review';
  return requested;
}

function stepUrl(to) {
  return `${location.pathname}${location.search}${to === 'products' ? '' : '#' + to}`;
}

function showStep(requested, animate) {
  const to = validStep(requested);
  if (to !== requested) history.replaceState({ pickStep: to }, '', stepUrl(to));
  if (to === step) return;
  releasePress();
  settleTransition();
  const previous = step;
  const leaving = screens[previous];
  const entering = screens[to];
  const useMotion = animate && Boolean(leaving) && !reducedMotion.matches;
  const direction = steps.indexOf(to) > steps.indexOf(previous) ? 'forward' : 'back';
  if (previous === 'products') listScroll = scrollY;
  if (leaving) {
    leaving.inert = true;
    if (useMotion) {
      leaving.style.setProperty('--exit-top', `${leaving.getBoundingClientRect().top}px`);
      leaving.dataset.leave = direction;
    } else leaving.hidden = true;
  }
  entering.hidden = entering.inert = false;
  if (useMotion) entering.dataset.enter = direction;
  step = to;
  refreshOrder();

  if (previous) {
    scrollTo(0, to === 'products' ? listScroll ?? 0 : 0);
    const productFocus = to === 'products' && cards.get(lastProduct)?.button;
    (productFocus || entering.querySelector('h1')).focus({ preventScroll: true });
  }
  if (useMotion) {
    const timer = setTimeout(() => settleTransition(), pageSettleMs);
    settleTransition = () => {
      clearTimeout(timer);
      leaving.hidden = true;
      delete leaving.dataset.leave;
      leaving.style.removeProperty('--exit-top');
      delete entering.dataset.enter;
      settleTransition = () => {};
    };
  }
}

function navigate(to, replace = false) {
  if (to === step) return;
  const nextState = { pickStep: to, previous: step };
  if (replace) history.replaceState(nextState, '', stepUrl(to));
  else history.pushState(nextState, '', stepUrl(to));
  showStep(to, true);
}

function releasePress(event) {
  if (!press || (event && event.pointerId !== press.pointerId)) return;
  press.card.button.classList.remove('is-pressed');
  press = null;
}

productGrid.addEventListener('focusin', (event) => { lastProduct = event.target.closest('[data-product]')?.dataset.product ?? lastProduct; });
productGrid.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || !event.isPrimary) return;
  const card = cards.get(event.target.closest('[data-product]')?.dataset.product);
  if (!card) return;
  releasePress();
  card.spring?.cancel();
  card.button.classList.add('is-pressed');
  press = { card, pointerId: event.pointerId };
});
productGrid.addEventListener('pointerout', (event) => {
  if (press && !press.card.button.contains(event.relatedTarget)) releasePress(event);
});
addEventListener('pointerup', releasePress, true);
addEventListener('pointercancel', releasePress, true);
addEventListener('blur', () => releasePress());
productGrid.addEventListener('click', (event) => {
  const id = event.target.closest('[data-product]')?.dataset.product;
  if (!id) return;
  lastProduct = id;
  const card = updateQuantity(id, 1);
  if (!card || reducedMotion.matches) return;
  card.spring?.cancel();
  card.spring = card.surface.animate?.([
    { transform: 'scale(.955)' },
    { transform: 'scale(1.018)', offset: .55 },
    { transform: 'scale(.995)', offset: .78 },
    { transform: 'none' },
  ], { duration: 245, easing: 'ease-out' });
});
reviewList.addEventListener('click', (event) => {
  const button = event.target.closest('[data-adjust]');
  if (button) updateQuantity(button.closest('[data-review-product]').dataset.reviewProduct, Number(button.dataset.adjust));
});
issueBox.addEventListener('change', (event) => {
  if (!event.target.matches('input[name="has-old-issue"]')) return;
  state.hasOldIssue = event.target.value === 'yes';
  state.reference = null;
  saveDraft();
  refreshOrder();
});
next.addEventListener('click', () => {
  if (next.disabled || screens[step].hasAttribute('data-enter')) return;
  if (step === 'products') {
    reviewContinueAfter = performance.now() + pageSettleMs;
    navigate('review');
  } else if (step === 'review' && performance.now() >= reviewContinueAfter && state.hasOldIssue !== null && Object.keys(state.quantities).length) {
    state.reference ??= createPickReference();
    saveDraft();
    navigate('pickup');
  }
});
for (const button of document.querySelectorAll('[data-back]')) {
  button.addEventListener('click', () => {
    const to = button.dataset.back;
    if (history.state?.previous === to) history.back();
    else navigate(to, true);
  });
}
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
addEventListener('popstate', () => showStep(readStep(), true));
addEventListener('hashchange', () => showStep(readStep(), true));
reducedMotion.addEventListener('change', () => {
  if (!reducedMotion.matches) return;
  settleTransition();
  for (const card of cards.values()) card.spring?.cancel();
  for (const entry of reviewRows.values()) entry.quantityAnimation?.cancel();
  for (const row of reviewList.querySelectorAll('.is-removing')) row.getAnimations().forEach((animation) => animation.cancel());
});

buildCards();
showStep(readStep(), false);
