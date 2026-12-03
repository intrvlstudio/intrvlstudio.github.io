async function createPickListJpeg(entries, listNumber) {
  if (!listNumber || !entries.length || entries.some(({ productNumber, name, quantity, unitPrice }) =>
    typeof productNumber !== 'string' || !productNumber.trim() ||
    typeof name !== 'string' || !name.trim() ||
    !Number.isSafeInteger(quantity) || quantity <= 0 ||
    !Number.isSafeInteger(unitPrice) || unitPrice < 0
  )) {
    throw new Error('無法讀取點貨清單');
  }

  const width = 960;
  const margin = 52;
  const textWidth = width - margin * 2;
  const tableTop = 380;
  const numberLeft = margin + 22;
  const nameLeft = 212;
  const nameFont = 38;
  const lineHeight = 49;
  const ink = '#251a18';
  const blue = '#34475e';
  const muted = '#4d5e71';
  const fontFamily = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif';
  const font = (size, weight) => weight + ' ' + size + 'px ' + fontFamily;
  const number = new Intl.NumberFormat('zh-TW');

  if (document.fonts) {
    await document.fonts.load(font(nameFont, 700)).catch(() => []);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('瀏覽器無法繪製點貨清單');

  function wrapName(name, maxWidth) {
    name = name.trim();
    if (context.measureText(name).width <= maxWidth) return [name];

    const [mainName, suffix, extra] = name.split('・');
    if (mainName && suffix && extra === undefined) {
      const preferredLines = [mainName + '・', suffix];
      if (preferredLines.every(line => context.measureText(line).width <= maxWidth)) return preferredLines;
    }

    const lines = [];
    let line = '';
    for (const token of name.match(/[A-Za-z0-9]+|\s+|[^\s]/gu)) {
      if (line && context.measureText(line + token).width > maxWidth) {
        lines.push(line.trimEnd());
        line = '';
      }
      line += line ? token : token.trimStart();
    }
    if (line) lines.push(line.trimEnd());
    return lines;
  }

  const largestQuantity = Math.max(...entries.map(({ quantity }) => number.format(quantity).length));
  const quantityColumn = largestQuantity > 8 ? 275 : 170;
  const nameWidth = width - margin - quantityColumn - 24 - nameLeft;
  context.font = font(nameFont, 700);
  const rows = entries.map(({ productNumber, name, quantity }) => {
    const lines = wrapName(name, nameWidth);
    return { productNumber, lines, quantity: number.format(quantity), height: Math.max(100, 34 + lines.length * lineHeight) };
  });
  const rowsEnd = tableTop + rows.reduce((height, row) => height + row.height, 0);
  canvas.height = rowsEnd + 236;

  function text(value, x, y, { size, weight = 700, color = ink, align = 'left', maxWidth } = {}) {
    context.font = font(size, weight);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = 'middle';
    if (maxWidth) context.fillText(value, x, y, maxWidth);
    else context.fillText(value, x, y);
  }

  function rectangle(x, y, w, h, color) {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  }

  rectangle(0, 0, width, canvas.height, '#fff');
  rectangle(0, 0, width, 304, blue);
  rectangle(0, 0, width, 10, '#ff8c42');
  text('CWT74  ／  之間工作室', margin, 59, { size: 31, color: '#fff' });
  text('點貨清單', margin, 129, { size: 72, weight: 900, color: '#fff' });
  text('攤位', width - margin, 59, { size: 26, color: '#fff', align: 'right' });
  text('J21–J22', width - margin, 127, { size: 62, weight: 900, color: '#fff', align: 'right' });
  rectangle(margin, 179, textWidth, 1, '#91a0b0');
  text('12/12（六）  臺大綜合體育館 1F・J 區', margin, 211, { size: 31, color: '#fff' });
  rectangle(margin, 235, textWidth, 1, '#91a0b0');
  text('清單編號', margin, 267, { size: 28, color: '#fff' });
  text(listNumber, 188, 267, { size: 37, weight: 900, color: '#fff' });

  const quantityCenter = width - margin - quantityColumn / 2;
  text('商品編號', numberLeft, 345, { size: 28, color: muted });
  text('商品', nameLeft, 345, { size: 28, color: muted });
  text('數量', quantityCenter, 345, { size: 28, color: muted, align: 'center' });

  let rowTop = tableTop;
  for (const [index, row] of rows.entries()) {
    rectangle(margin, rowTop, textWidth, row.height, index % 2 === 0 ? '#f0f3f6' : '#fff');
    rectangle(margin, rowTop, textWidth, 1, '#d4dce4');
    const rowCenter = rowTop + row.height / 2;
    const firstLineY = rowTop + (row.height - (row.lines.length - 1) * lineHeight) / 2;
    text(row.productNumber, numberLeft, rowCenter, { size: 38, weight: 800, color: blue });
    row.lines.forEach((line, position) => {
      text(line, nameLeft, firstLineY + position * lineHeight, { size: nameFont, maxWidth: nameWidth });
    });
    text(row.quantity, quantityCenter, rowCenter, {
      size: 58, weight: 900, align: 'center', maxWidth: quantityColumn - 28,
    });
    rowTop += row.height;
  }

  const totalQuantity = entries.reduce((sum, item) => sum + BigInt(item.quantity), 0n);
  const totalPrice = entries.reduce((sum, item) => sum + BigInt(item.quantity) * BigInt(item.unitPrice), 0n);
  rectangle(margin, rowsEnd + 14, textWidth, 92, '#e1e8ee');
  text('共 ' + number.format(totalQuantity) + ' 件', numberLeft, rowsEnd + 60, { size: 35, maxWidth: 340 });
  text('預估合計  NT$ ' + number.format(totalPrice), width - numberLeft, rowsEnd + 60, {
    size: 35, maxWidth: 465, align: 'right',
  });
  text('請出示本圖給攤位外場人員點貨，現場結帳。', margin, rowsEnd + 151, { size: 30 });
  text('清單供現場對照，庫存以攤位為準。', margin, rowsEnd + 195, { size: 27, color: muted });

  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob?.type === 'image/jpeg') resolve(blob);
      else reject(new Error('無法輸出 JPG'));
    }, 'image/jpeg', 0.94);
  });
}
