import { products } from '../products.mjs';

const productsById = new Map(products.map(product => [product.id, product]));
const bundleRules = [
  { bundleId: 'bundle', componentIds: ['book', 'cards'] },
  { bundleId: 'cats', componentIds: ['cat-a', 'cat-b'] },
  { bundleId: 'stand-pair', componentIds: ['stand-a', 'stand-b'] },
];
const oldIssueOffer = 50;
const referenceAlphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const referencePattern = new RegExp(`^[${referenceAlphabet}]{4}-[${referenceAlphabet}]{4}$`);

export function priceOrder(quantities, { hasOldIssue = false } = {}) {
  const lines = products.flatMap(product => {
    const quantity = quantities[product.id];
    return Number.isSafeInteger(quantity) && quantity > 0
      ? [{ product, quantity, total: product.price * quantity }]
      : [];
  });
  const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
  const remaining = new Map(lines.map(({ product, quantity }) => [product.id, quantity]));
  const bundles = bundleRules.flatMap(({ bundleId, componentIds }) => {
    const product = productsById.get(bundleId);
    const quantity = Math.min(...componentIds.map(id => remaining.get(id) ?? 0));
    const componentPrice = componentIds.reduce((sum, id) => sum + productsById.get(id).price, 0);
    const savings = quantity * (componentPrice - product.price);
    if (savings <= 0) return [];
    for (const id of componentIds) remaining.set(id, remaining.get(id) - quantity);
    return [{ product, quantity, savings }];
  });
  const bundleDiscount = bundles.reduce((sum, bundle) => sum + bundle.savings, 0);
  const oldIssueDiscount = hasOldIssue ? Math.min(oldIssueOffer, subtotal - bundleDiscount) : 0;

  return {
    lines,
    bundles,
    subtotal,
    bundleDiscount,
    oldIssueDiscount,
    total: subtotal - bundleDiscount - oldIssueDiscount,
    itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
    kindCount: lines.length,
  };
}

export function isPickReference(reference) {
  return typeof reference === 'string' && referencePattern.test(reference);
}

export function createPickReference() {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  const characters = Array.from(bytes, byte => referenceAlphabet[byte % referenceAlphabet.length]).join('');
  return `${characters.slice(0, 4)}-${characters.slice(4)}`;
}
