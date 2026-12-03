const ticketSpecs = {
  book: ['B5', '紙本・膠裝'],
  bundle: ['B5 膠裝紙本', '50 × 80 mm', '圓角黑卡'],
  cards: ['50 × 80 mm', '圓角黑卡'],
  cats: ['問號款', '5 × 5 cm', '壓克力厚磚'],
};

function ticketDeck({features, items, media}) {
  return features.map((id, index) => {
    const product = items.get(id);
    const serial = String(index + 1).padStart(2, '0');
    const specId = 'ticket-spec-' + id;
    const specs = ticketSpecs[id] || [product.spec];
    return [
      '<button type="button" class="layer ticket-pass" data-layer="' + index + '" data-product="' + id + '" aria-label="' + product.name + '，NT$ ' + product.price + '" aria-describedby="' + specId + '">',
      '<span class="ticket-paper" aria-hidden="true"></span>',
      '<span class="ticket-main">',
      media(product),
      '<span class="ticket-product-meta"><span>' + product.category + '</span><b>NT$ ' + product.price + '</b></span>',
      '<span class="ticket-product-name"><span>' + product.name + '</span></span>',
      '</span>',
      '<span class="ticket-counterfoil">',
      '<span class="ticket-stock" aria-hidden="true">CWT74 <span>／</span> ' + serial + '</span>',
      '<span class="ticket-barcode" aria-hidden="true"></span>',
      '<span class="ticket-spec" id="' + specId + '">' + specs.map(line => '<span>' + line + '</span>').join('') + '</span>',
      '</span>',
      '</button>',
    ].join('');
  }).join('');
}
function buildTicket({asset, features, items, media, pager}) {
  return `<section class="hero print-hero">
    <div class="print-head wrap">
      <div class="print-label"><span>之間工作室 / 商品型錄</span><span>12.12 SAT　臺北</span></div>
      <h1 class="print-title">CWT<span>74</span><span class="visually-hidden"> 商品型錄</span></h1>
      <div class="print-head-side"><a href="#catalog" class="pill primary">看全部商品 <span aria-hidden="true">↘</span></a><a href="#visit" class="print-booth">J21–J22 <span aria-hidden="true">↗</span></a></div>
    </div>
    <div class="print-rail">
      <aside class="print-aside">
        <p>新刊／厚卡／周邊</p>
        <p>一張一張，<br>抽出來看。</p>
        <span class="rail-hint">拖曳票卡，也可用箭頭切換</span>
      </aside>
      <div class="stage ticket-stage print-stage" id="stage">
        <div class="ticket-grid" aria-hidden="true"></div>
        <div class="deck">${ticketDeck({features, items, media})}</div>
        <div class="ticket-controls" data-no-gesture>${pager()}</div>
      </div>
      <aside class="print-stub" aria-label="展會主視覺">
        <img src="${asset('ticket')}" alt="CWT74 展會票券主視覺" fetchpriority="high">
      </aside>
    </div>
  </section>`;
}

function buildCatalogDownload() {
  return `<section class="catalog-download wrap" aria-labelledby="catalog-download-title">
    <div class="catalog-download-copy">
      <h2 id="catalog-download-title">完整版型錄</h2>
      <p id="catalog-download-meta">6 頁・26.4 MB</p>
    </div>
    <a class="pill primary catalog-download-link" href="assets/cwt74-full-catalog.pdf?v=39cafac8" download="CWT74_完整商品型錄.pdf" aria-describedby="catalog-download-meta">
      <span aria-hidden="true">↓</span>下載完整型錄 PDF
    </a>
  </section>`;
}
