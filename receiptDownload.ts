import { BRAND_INFO, PRODUCTS } from './catalog';
import { assetUrl } from './assetUrl';
import type { PlacedOrder } from './types';
import { formatPKR } from './bundles';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.clip();
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  let dx = x;
  let dy = y;
  if (imgRatio > boxRatio) {
    drawW = h * imgRatio;
    dx = x - (drawW - w) / 2;
  } else {
    drawH = w / imgRatio;
    dy = y - (drawH - h) / 2;
  }
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();
}

/**
 * Generates a crisp 2x resolution PNG receipt containing brand mark, customer &
 * address details, every product's photo, wire choice, unit price, quantity,
 * discount breakdown, total, and policies. Never displays an order ID.
 */
export async function downloadReceiptPng(order: PlacedOrder): Promise<void> {
  const productMap = new Map(PRODUCTS.map((p) => [p.id, p]));
  const width = 820;
  const pad = 44;
  const innerW = width - pad * 2;
  const scale = 2;

  // Preload brand logo and all product photos
  const logoImg = await loadImage(assetUrl(BRAND_INFO.logoImage));
  const itemImages = await Promise.all(
    order.items.map((item) => {
      const src = item.image || productMap.get(item.productId)?.image || '';
      return src ? loadImage(src) : Promise.resolve(null);
    })
  );

  // Measure pass using a scratch canvas
  const scratch = document.createElement('canvas');
  const mctx = scratch.getContext('2d')!;

  mctx.font = '400 14px "Plus Jakarta Sans", sans-serif';
  const billingStr = order.billingAddress || order.address;
  const shippingStr = order.shippingAddress || order.address;
  const billingLines = wrapText(mctx, billingStr, innerW / 2 - 28);
  const shippingLines = wrapText(mctx, shippingStr, innerW / 2 - 28);
  const addressBlockH = Math.max(
    118,
    56 + Math.max(billingLines.length, shippingLines.length) * 20
  );

  const itemRowHeights = order.items.map((item) => {
    mctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    const nameLines = wrapText(mctx, item.name, innerW - 220);
    return Math.max(96, 48 + nameLines.length * 20);
  });
  const itemsTotalH = itemRowHeights.reduce((a, b) => a + b, 0);

  let noteLines: string[] = [];
  if (order.note?.trim()) {
    mctx.font = '400 13.5px "Plus Jakarta Sans", sans-serif';
    noteLines = wrapText(mctx, order.note.trim(), innerW - 40);
  }
  const noteBlockH = noteLines.length > 0 ? 52 + noteLines.length * 20 + 22 : 0;

  let breakdownRows = 3; // subtotal, delivery, total
  if (order.bundleDiscount > 0) breakdownRows += 1;
  if (order.promoCode && (order.promoDiscount ?? 0) > 0) breakdownRows += 2;
  const breakdownH = 44 + breakdownRows * 30 + 24;

  const headerH = 190;
  const customerH = 114;
  const sectionGap = 24;
  const itemsHeaderH = 44;
  const footerH = 104;

  const totalH =
    headerH +
    28 +
    customerH +
    sectionGap +
    addressBlockH +
    sectionGap +
    itemsHeaderH +
    itemsTotalH +
    sectionGap +
    breakdownH +
    (noteBlockH > 0 ? sectionGap + noteBlockH : 0) +
    30 +
    footerH;

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = totalH * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);

  // Outer canvas background
  ctx.fillStyle = '#F7F9F8';
  ctx.fillRect(0, 0, width, totalH);

  // Header band (deep emerald)
  ctx.fillStyle = '#0E3A34';
  ctx.fillRect(0, 0, width, headerH);

  // Brand logo with lighten blend so black disappears seamlessly
  if (logoImg) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighten';
    ctx.drawImage(logoImg, pad, 34, 92, 92);
    ctx.restore();
  }

  // Brand title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 30px "Playfair Display", Georgia, serif';
  ctx.fillText('Joaillerie', logoImg ? pad + 108 : pad, 76);
  ctx.fillStyle = '#E8CFA0';
  ctx.font = '500 16px "Playfair Display", Georgia, serif';
  ctx.fillText('by Inayah Yousuf', logoImg ? pad + 108 : pad, 102);

  // Receipt label right-aligned (never show an order ID)
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('OFFICIAL ORDER RECEIPT', width - pad, 56);
  ctx.fillStyle = '#E8CFA0';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Order Confirmed', width - pad, 88);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '400 13px "Plus Jakarta Sans", sans-serif';
  const dateLabel = order.placedAtTime
    ? `${order.createdAt} · ${order.placedAtTime}`
    : order.createdAt;
  ctx.fillText(dateLabel, width - pad, 114);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '400 11.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Your unique order ID will be emailed to you', width - pad, 134);
  ctx.textAlign = 'left';

  // White rounded sheet overlap matching app theme
  drawRoundedRect(ctx, 0, headerH - 28, width, totalH - headerH + 28, 28);
  ctx.fillStyle = '#F7F9F8';
  ctx.fill();

  let y = headerH + 4;

  // Customer info card
  drawRoundedRect(ctx, pad, y, innerW, customerH, 20);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E3EAE7';
  ctx.lineWidth = 1;
  ctx.stroke();

  const colW = innerW / 3;
  const cols = [
    { label: 'CUSTOMER', value: order.customerName, sub: order.email },
    { label: 'CONTACT NUMBER', value: order.phone, sub: order.city },
    {
      label: 'PAYMENT METHOD',
      value:
        order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Transfer',
      sub:
        order.paymentMethod === 'cod'
          ? 'Pay directly to rider'
          : 'Confirm via email (1 day)',
    },
  ];
  cols.forEach((col, idx) => {
    const cx = pad + 24 + idx * colW;
    ctx.fillStyle = '#667875';
    ctx.font = '600 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(col.label, cx, y + 32);
    ctx.fillStyle = '#172422';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      wrapText(ctx, col.value, colW - 28)[0] || '',
      cx,
      y + 58
    );
    ctx.fillStyle = '#4F615E';
    ctx.font = '400 12.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      wrapText(ctx, col.sub, colW - 28)[0] || '',
      cx,
      y + 82
    );
  });

  y += customerH + sectionGap;

  // Billing & Shipping Addresses
  const halfW = (innerW - 18) / 2;
  drawRoundedRect(ctx, pad, y, halfW, addressBlockH, 20);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E3EAE7';
  ctx.stroke();

  ctx.fillStyle = '#667875';
  ctx.font = '600 10.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('BILLING ADDRESS', pad + 22, y + 30);
  ctx.fillStyle = '#172422';
  ctx.font = '400 13.5px "Plus Jakarta Sans", sans-serif';
  billingLines.forEach((line, i) => {
    ctx.fillText(line, pad + 22, y + 54 + i * 20);
  });

  const shipX = pad + halfW + 18;
  drawRoundedRect(ctx, shipX, y, halfW, addressBlockH, 20);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E3EAE7';
  ctx.stroke();

  ctx.fillStyle = '#667875';
  ctx.font = '600 10.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    order.shippingSameAsBilling === false
      ? 'SHIPPING ADDRESS'
      : 'SHIPPING ADDRESS (SAME)',
    shipX + 22,
    y + 30
  );
  ctx.fillStyle = '#172422';
  ctx.font = '400 13.5px "Plus Jakarta Sans", sans-serif';
  shippingLines.forEach((line, i) => {
    ctx.fillText(line, shipX + 22, y + 54 + i * 20);
  });

  y += addressBlockH + sectionGap;

  // Products card
  drawRoundedRect(ctx, pad, y, innerW, itemsHeaderH + itemsTotalH, 20);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E3EAE7';
  ctx.stroke();

  ctx.fillStyle = '#667875';
  ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `ORDER ITEMS (${order.items.reduce((s, i) => s + i.quantity, 0)})`,
    pad + 22,
    y + 27
  );
  ctx.textAlign = 'right';
  ctx.fillText('LINE TOTAL', width - pad - 22, y + 27);
  ctx.textAlign = 'left';

  let rowY = y + itemsHeaderH;
  order.items.forEach((item, idx) => {
    const rh = itemRowHeights[idx];
    // Hairline divider
    ctx.strokeStyle = '#EEF2F0';
    ctx.beginPath();
    ctx.moveTo(pad + 22, rowY);
    ctx.lineTo(width - pad - 22, rowY);
    ctx.stroke();

    // Product image thumbnail
    const imgSize = 68;
    const imgX = pad + 22;
    const imgY = rowY + (rh - imgSize) / 2;
    const loaded = itemImages[idx];
    if (loaded) {
      drawImageCover(ctx, loaded, imgX, imgY, imgSize, imgSize, 12);
    } else {
      drawRoundedRect(ctx, imgX, imgY, imgSize, imgSize, 12);
      ctx.fillStyle = '#EDF2F0';
      ctx.fill();
      ctx.fillStyle = '#526562';
      ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('JEWEL', imgX + imgSize / 2, imgY + imgSize / 2 + 4);
      ctx.textAlign = 'left';
    }

    // Text details
    const tx = imgX + imgSize + 18;
    ctx.fillStyle = '#172422';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    const nameLines = wrapText(ctx, item.name, innerW - 220);
    nameLines.forEach((ln, li) => {
      ctx.fillText(ln, tx, rowY + 32 + li * 20);
    });

    const metaY = rowY + 32 + nameLines.length * 20 + 2;
    ctx.fillStyle = '#667875';
    ctx.font = '400 12.5px "Plus Jakarta Sans", sans-serif';
    const wireText =
      item.wire === 'copper' ? 'Copper wire (inquiry)' : 'Brass golden wire';
    const cat = item.category || productMap.get(item.productId)?.category || '';
    ctx.fillText(
      [cat, wireText].filter(Boolean).join(' · '),
      tx,
      metaY
    );
    ctx.fillStyle = '#0E3A34';
    ctx.font = '500 12.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      `${formatPKR(item.price)} × ${item.quantity}`,
      tx,
      metaY + 19
    );

    // Right-aligned line total
    ctx.textAlign = 'right';
    ctx.fillStyle = '#0E3A34';
    ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      formatPKR(item.price * item.quantity),
      width - pad - 22,
      rowY + rh / 2 + 5
    );
    ctx.textAlign = 'left';

    rowY += rh;
  });

  y += itemsHeaderH + itemsTotalH + sectionGap;

  // Price Breakdown card
  drawRoundedRect(ctx, pad, y, innerW, breakdownH, 20);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#E3EAE7';
  ctx.stroke();

  let by = y + 34;
  const drawRow = (
    label: string,
    value: string,
    color = '#4F615E',
    bold = false,
    size = 14
  ) => {
    ctx.font = `${bold ? 700 : 500} ${size}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = color;
    ctx.fillText(label, pad + 24, by);
    ctx.textAlign = 'right';
    ctx.fillText(value, width - pad - 24, by);
    ctx.textAlign = 'left';
    by += 30;
  };

  drawRow(
    `Subtotal (${order.items.reduce((s, i) => s + i.quantity, 0)} items)`,
    formatPKR(order.subtotal)
  );
  if (order.bundleDiscount > 0) {
    drawRow(
      'Bundle discount',
      `-${formatPKR(order.bundleDiscount)}`,
      '#146C43'
    );
  }
  if (order.promoCode && (order.promoDiscount ?? 0) > 0) {
    drawRow(
      `Promo discount (${order.promoCode} · ${order.promoPercent ?? 0}% off)`,
      `-${formatPKR(order.promoDiscount ?? 0)}`,
      '#146C43'
    );
    drawRow(
      'Price after discount',
      formatPKR(
        order.afterPromoSubtotal ??
          order.subtotal - order.bundleDiscount - (order.promoDiscount ?? 0)
      ),
      '#172422',
      true
    );
  }
  drawRow(
    'Delivery (standard)',
    order.deliveryFee === 0 ? 'FREE' : formatPKR(order.deliveryFee)
  );

  ctx.strokeStyle = '#DCE4E1';
  ctx.beginPath();
  ctx.moveTo(pad + 24, by - 14);
  ctx.lineTo(width - pad - 24, by - 14);
  ctx.stroke();

  by += 10;
  drawRow('Total Payable', formatPKR(order.total), '#0E3A34', true, 18);

  y += breakdownH;

  // Special instructions note
  if (noteBlockH > 0) {
    y += sectionGap;
    drawRoundedRect(ctx, pad, y, innerW, noteBlockH, 20);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#E3EAE7';
    ctx.stroke();
    ctx.fillStyle = '#667875';
    ctx.font = '600 10.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('SPECIAL INSTRUCTIONS', pad + 22, y + 30);
    ctx.fillStyle = '#2A3937';
    ctx.font = '400 13.5px "Plus Jakarta Sans", sans-serif';
    noteLines.forEach((ln, i) => {
      ctx.fillText(ln, pad + 22, y + 54 + i * 20);
    });
    y += noteBlockH;
  }

  // Footer
  y += 30;
  ctx.fillStyle = '#0E3A34';
  ctx.fillRect(0, totalH - footerH, width, footerH);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8CFA0';
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'Dispatched within 5 working days · Thank you for supporting handmade craft!',
    width / 2,
    totalH - footerH + 38
  );
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = '400 12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `${BRAND_INFO.email}  ·  WhatsApp +92 333 2470203  ·  ${BRAND_INFO.instagramHandle}`,
    width / 2,
    totalH - footerH + 66
  );

  // Trigger instant PNG download
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = 'joaillerie-receipt.png';
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
