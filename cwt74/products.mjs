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

const mainPostcardId = 'postcard-main';
const duoPostcardId = 'postcard-b';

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

export { asset, productAsset, photoSizes, mainPostcardId, duoPostcardId, products };
