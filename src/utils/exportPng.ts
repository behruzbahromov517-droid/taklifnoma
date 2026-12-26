import QRCode from 'qrcode';
import {
  getEffectiveCardColors,
  getFoilById,
  getFontById,
  getFormatById,
  getSealById,
} from '../data/catalog';
import { CardSide, InvitationCard, StickerType } from '../types/invitation';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgRatio = img.width / img.height;
  const targetRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > targetRatio) {
    sw = img.height * targetRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / targetRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  if (!words.length || !words[0]) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawCanvasSticker(
  ctx: CanvasRenderingContext2D,
  type: StickerType,
  x: number,
  y: number,
  scale: number,
  rotation: number,
  color: string,
  accent: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.scale(scale, scale);

  ctx.strokeStyle = color;
  ctx.fillStyle = accent;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (type) {
    case 'ring':
      ctx.beginPath();
      ctx.arc(-11, 4, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.beginPath();
      ctx.arc(11, 4, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-11, -16);
      ctx.lineTo(-5, -26);
      ctx.lineTo(-11, -33);
      ctx.lineTo(-17, -26);
      ctx.closePath();
      ctx.fill();
      break;
    case 'star':
      ctx.beginPath();
      ctx.moveTo(0, -30);
      ctx.lineTo(8, -8);
      ctx.lineTo(30, 0);
      ctx.lineTo(8, 8);
      ctx.lineTo(0, 30);
      ctx.lineTo(-8, 8);
      ctx.lineTo(-30, 0);
      ctx.lineTo(-8, -8);
      ctx.closePath();
      ctx.globalAlpha = 0.9;
      ctx.fill();
      ctx.stroke();
      break;
    case 'heart':
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.bezierCurveTo(-30, 4, -32, -26, -12, -26);
      ctx.bezierCurveTo(-4, -26, 0, -20, 0, -16);
      ctx.bezierCurveTo(0, -20, 4, -26, 12, -26);
      ctx.bezierCurveTo(32, -26, 30, 4, 0, 26);
      ctx.closePath();
      ctx.globalAlpha = 0.78;
      ctx.fill();
      ctx.stroke();
      break;
    case 'crescent':
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0.25 * Math.PI, 1.75 * Math.PI);
      ctx.arc(9, -3, 19, 1.68 * Math.PI, 0.35 * Math.PI, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(16, -2, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'flower':
      for (let i = 0; i < 5; i++) {
        const ang = (i * Math.PI * 2) / 5 - Math.PI / 2;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * 16, Math.sin(ang) * 16, 11, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.22;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.stroke();
      }
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'tulip':
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(0, 32);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-16, -12);
      ctx.quadraticCurveTo(-16, 12, 0, 12);
      ctx.quadraticCurveTo(16, 12, 16, -12);
      ctx.lineTo(8, -6);
      ctx.lineTo(0, -24);
      ctx.lineTo(-8, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'rosette':
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.14;
      ctx.fillRect(-20, -20, 40, 40);
      ctx.globalAlpha = 1;
      ctx.strokeRect(-20, -20, 40, 40);
      ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = accent;
      ctx.strokeRect(-20, -20, 40, 40);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'cake':
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.18;
      ctx.fillRect(-24, 2, 48, 22);
      ctx.globalAlpha = 1;
      ctx.strokeRect(-24, 2, 48, 22);
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.28;
      ctx.fillRect(-16, -12, 32, 14);
      ctx.globalAlpha = 1;
      ctx.strokeRect(-16, -12, 32, 14);
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(0, -24);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, -29, 4.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'cap':
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(30, -6);
      ctx.lineTo(0, 10);
      ctx.lineTo(-30, -6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-16, 4);
      ctx.lineTo(-16, 20);
      ctx.quadraticCurveTo(0, 28, 16, 20);
      ctx.lineTo(16, 4);
      ctx.strokeStyle = color;
      ctx.stroke();
      break;
    case 'crown':
      ctx.beginPath();
      ctx.moveTo(-26, 18);
      ctx.lineTo(-22, -16);
      ctx.lineTo(-8, 0);
      ctx.lineTo(0, -22);
      ctx.lineTo(8, 0);
      ctx.lineTo(22, -16);
      ctx.lineTo(26, 18);
      ctx.closePath();
      ctx.globalAlpha = 0.78;
      ctx.fill();
      ctx.stroke();
      break;
    case 'teapot':
      ctx.beginPath();
      ctx.ellipse(0, 4, 20, 18, 0, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.18;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(20, 0, 10, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-20, 4);
      ctx.lineTo(-32, -10);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, -18, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'lantern':
      ctx.beginPath();
      ctx.moveTo(-14, -18);
      ctx.lineTo(14, -18);
      ctx.lineTo(18, 4);
      ctx.lineTo(12, 22);
      ctx.lineTo(-12, 22);
      ctx.lineTo(-18, 4);
      ctx.closePath();
      ctx.globalAlpha = 0.3;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, 2, 6, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'butterfly':
      ctx.beginPath();
      ctx.ellipse(-15, -8, 13, 10, -0.4, 0, Math.PI * 2);
      ctx.ellipse(15, -8, 13, 10, 0.4, 0, Math.PI * 2);
      ctx.ellipse(-11, 12, 9, 8, 0.3, 0, Math.PI * 2);
      ctx.ellipse(11, 12, 9, 8, -0.3, 0, Math.PI * 2);
      ctx.globalAlpha = 0.45;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(0, 18);
      ctx.stroke();
      break;
    case 'ribbon':
      ctx.beginPath();
      ctx.ellipse(-13, -4, 13, 8, -0.2, 0, Math.PI * 2);
      ctx.ellipse(13, -4, 13, 8, 0.2, 0, Math.PI * 2);
      ctx.globalAlpha = 0.4;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-4, 0); ctx.lineTo(-14, 28);
      ctx.moveTo(4, 0); ctx.lineTo(14, 28);
      ctx.stroke();
      break;
    case 'laurel':
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0.72 * Math.PI, 1.28 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 24, -0.28 * Math.PI, 0.28 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(0, 24, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    default:
      ctx.beginPath();
      ctx.moveTo(-18, 22);
      ctx.quadraticCurveTo(0, -10, 20, -24);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-4, 4, 10, 5, -0.7, 0, Math.PI * 2);
      ctx.ellipse(10, -10, 9, 4.5, -0.3, 0, Math.PI * 2);
      ctx.globalAlpha = 0.45;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.stroke();
      break;
  }

  ctx.restore();
}

export async function downloadCardAsPng(
  card: InvitationCard,
  side: CardSide = 'front'
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const format = getFormatById(card.format);
  const width = format.w;
  const height = format.h;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const colors = getEffectiveCardColors(card);
  const font = getFontById(card.fontStyle);
  const seal = getSealById(card.sealColor);
  const foil = getFoilById(card.foilAccent);

  // Paper base
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, width, height);

  if (side === 'front' && colors.useRealTexture && colors.textureUrl) {
    const bgImg = await loadImage(colors.textureUrl);
    if (bgImg) {
      drawCoverImage(ctx, bgImg, 0, 0, width, height);
      const rad = ctx.createRadialGradient(
        width / 2,
        height / 2,
        width * 0.08,
        width / 2,
        height / 2,
        width * 0.55
      );
      if (colors.isDark) {
        rad.addColorStop(0, 'rgba(16,24,24,0.34)');
        rad.addColorStop(1, 'rgba(16,24,24,0.06)');
      } else {
        rad.addColorStop(0, 'rgba(255,254,250,0.48)');
        rad.addColorStop(1, 'rgba(255,254,250,0.05)');
      }
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, width, height);
    }
  } else {
    ctx.save();
    ctx.strokeStyle = foil.solid;
    ctx.lineWidth = 4;
    if (side === 'back' || card.frameStyle === 'double') {
      ctx.strokeRect(52, 52, width - 104, height - 104);
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = 2;
      ctx.strokeRect(72, 72, width - 144, height - 144);
    } else if (card.frameStyle === 'arch' || card.templateId === 'arch') {
      ctx.beginPath();
      ctx.moveTo(84, height - 92);
      ctx.lineTo(84, height * 0.34);
      ctx.bezierCurveTo(84, height * 0.14, width * 0.28, 80, width / 2, 80);
      ctx.bezierCurveTo(width * 0.72, 80, width - 84, height * 0.14, width - 84, height * 0.34);
      ctx.lineTo(width - 84, height - 92);
      ctx.closePath();
      ctx.stroke();
    } else if (card.frameStyle === 'ornate') {
      ctx.strokeStyle = colors.accent;
      ctx.lineWidth = 6;
      ctx.strokeRect(46, 46, width - 92, height - 92);
      ctx.strokeStyle = foil.solid;
      ctx.lineWidth = 3;
      ctx.strokeRect(72, 72, width - 144, height - 144);
    } else if (card.frameStyle === 'corners') {
      const len = 110;
      const pad = 64;
      ctx.beginPath();
      ctx.moveTo(pad, pad + len); ctx.lineTo(pad, pad); ctx.lineTo(pad + len, pad);
      ctx.moveTo(width - pad - len, pad); ctx.lineTo(width - pad, pad); ctx.lineTo(width - pad, pad + len);
      ctx.moveTo(pad, height - pad - len); ctx.lineTo(pad, height - pad); ctx.lineTo(pad + len, height - pad);
      ctx.moveTo(width - pad - len, height - pad); ctx.lineTo(width - pad, height - pad); ctx.lineTo(width - pad, height - pad - len);
      ctx.stroke();
    } else if (card.frameStyle === 'scallop') {
      ctx.setLineDash([18, 10]);
      ctx.strokeRect(64, 64, width - 128, height - 128);
      ctx.setLineDash([]);
    } else {
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 2;
      ctx.strokeRect(66, 66, width - 132, height - 132);
    }
    ctx.restore();
  }

  const foilGrad = ctx.createLinearGradient(width * 0.25, 0, width * 0.75, 0);
  foilGrad.addColorStop(0, foil.shadow);
  foilGrad.addColorStop(0.45, foil.highlight);
  foilGrad.addColorStop(1, foil.solid);

  // ==================== BACK SIDE EXPORT ====================
  if (side === 'back') {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = colors.muted;
    ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(card.hosts.toUpperCase(), width / 2, height * 0.14);

    ctx.fillStyle = colors.isDark && !card.textColorOverride ? foilGrad : colors.text;
    ctx.font = `700 62px ${font.canvasFamily}`;
    ctx.fillText(card.backHeading || 'Tadbir tafsilotlari', width / 2, height * 0.21);

    ctx.strokeStyle = foilGrad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 70, height * 0.26);
    ctx.lineTo(width / 2 + 70, height * 0.26);
    ctx.stroke();

    let y = height * 0.34;
    const sched = card.schedule.split('\n').map((l) => l.trim()).filter(Boolean);
    if (sched.length) {
      ctx.fillStyle = colors.accent;
      ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('DASTUR', width / 2, y);
      y += 44;
      ctx.fillStyle = colors.text;
      ctx.font = '500 28px "Plus Jakarta Sans", system-ui, sans-serif';
      sched.slice(0, 4).forEach((line) => {
        ctx.fillText(line, width / 2, y);
        y += 44;
      });
    }

    if (card.dressCode.trim()) {
      y += 32;
      ctx.fillStyle = colors.accent;
      ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('KIYINISH USLUBI', width / 2, y);
      y += 40;
      ctx.fillStyle = colors.muted;
      ctx.font = '400 26px "Plus Jakarta Sans", system-ui, sans-serif';
      wrapText(ctx, card.dressCode, width - 260).forEach((line) => {
        ctx.fillText(line, width / 2, y);
        y += 36;
      });
    }

    if (card.rsvpPhone.trim()) {
      y += 32;
      ctx.fillStyle = colors.accent;
      ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('MA’LUMOT VA TASDIQLASH', width / 2, y);
      y += 42;
      ctx.fillStyle = colors.text;
      ctx.font = '600 34px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(card.rsvpPhone, width / 2, y);
    }

    // Bottom QR + Wax Seal side by side
    const bottomY = height * 0.84;
    const hasQr = Boolean(card.showQr && card.locationUrl.trim());
    if (hasQr) {
      try {
        const qrDataUrl = await QRCode.toDataURL(card.locationUrl.trim(), {
          margin: 1,
          width: 180,
          color: { dark: '#1D2421', light: '#FFFFFF' },
        });
        const qrImg = await loadImage(qrDataUrl);
        if (qrImg) {
          const qrSize = 148;
          const qx = width / 2 - qrSize - 28;
          const qy = bottomY - qrSize / 2;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(qx - 8, qy - 8, qrSize + 16, qrSize + 16);
          ctx.drawImage(qrImg, qx, qy, qrSize, qrSize);
          ctx.fillStyle = colors.muted;
          ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.fillText('Xarita kodi', qx + qrSize / 2, qy + qrSize + 26);
        }
      } catch {
        // Ignore QR generation error
      }
    }

    const sx = hasQr ? width / 2 + 86 : width / 2;
    ctx.save();
    ctx.translate(sx, bottomY - 12);
    const sg = ctx.createRadialGradient(-10, -10, 4, 0, 0, 42);
    sg.addColorStop(0, seal.highlight);
    sg.addColorStop(0.7, seal.fill);
    sg.addColorStop(1, seal.shadow);
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = seal.text;
    ctx.font = '700 22px "Fraunces", Georgia, serif';
    ctx.fillText((card.sealMonogram || 'T').slice(0, 3).toUpperCase(), 0, 2);
    ctx.restore();

    if (card.backNote.trim()) {
      ctx.fillStyle = colors.muted;
      ctx.font = 'italic 24px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(card.backNote, hasQr ? width / 2 + 86 : width / 2, bottomY + 52);
    }
  } else {
    // ==================== FRONT SIDE EXPORT ====================
    card.stickers.forEach((stk) => {
      const sx = (stk.x / 100) * width;
      const sy = (stk.y / 100) * height;
      drawCanvasSticker(ctx, stk.type, sx, sy, stk.scale * 1.15, stk.rotation, colors.accent, foil.solid);
    });

    const alignX = card.textAlign === 'center' ? width / 2 : 160;
    const maxTextW = width - 260;
    ctx.textAlign = card.textAlign === 'center' ? 'center' : 'left';
    ctx.textBaseline = 'middle';

    let y = height * 0.2;
    const kickerText = card.guestName.trim()
      ? `Hurmatli ${card.guestName.trim()}`
      : card.kicker;

    ctx.fillStyle = colors.muted;
    ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(kickerText.toUpperCase(), alignX, y);

    ctx.strokeStyle = foilGrad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (card.textAlign === 'center') {
      ctx.moveTo(width / 2 - 58, y + 34);
      ctx.lineTo(width / 2 + 58, y + 34);
    } else {
      ctx.moveTo(alignX, y + 34);
      ctx.lineTo(alignX + 116, y + 34);
    }
    ctx.stroke();
    y += 88;

    if (card.photoDataUrl) {
      const userImg = await loadImage(card.photoDataUrl);
      if (userImg) {
        const pw = 210;
        const ph = card.photoShape === 'circle' ? 210 : 240;
        const px = card.textAlign === 'center' ? width / 2 - pw / 2 : alignX;
        const py = y - 16;
        ctx.save();
        ctx.beginPath();
        if (card.photoShape === 'circle') {
          ctx.arc(px + pw / 2, py + ph / 2, pw / 2, 0, Math.PI * 2);
        } else if (card.photoShape === 'arch') {
          ctx.moveTo(px, py + ph);
          ctx.lineTo(px, py + pw / 2);
          ctx.arc(px + pw / 2, py + pw / 2, pw / 2, Math.PI, 0, false);
          ctx.lineTo(px + pw, py + ph);
          ctx.closePath();
        } else {
          ctx.roundRect(px, py, pw, ph, 18);
        }
        ctx.clip();
        drawCoverImage(ctx, userImg, px, py, pw, ph);
        ctx.restore();

        ctx.strokeStyle = foil.solid;
        ctx.lineWidth = 4;
        ctx.beginPath();
        if (card.photoShape === 'circle') {
          ctx.arc(px + pw / 2, py + ph / 2, pw / 2, 0, Math.PI * 2);
        } else if (card.photoShape === 'arch') {
          ctx.moveTo(px, py + ph);
          ctx.lineTo(px, py + pw / 2);
          ctx.arc(px + pw / 2, py + pw / 2, pw / 2, Math.PI, 0, false);
          ctx.lineTo(px + pw, py + ph);
          ctx.closePath();
        } else {
          ctx.roundRect(px, py, pw, ph, 18);
        }
        ctx.stroke();

        y += ph + 62;
      }
    }

    const baseFontPx = card.photoDataUrl ? 76 : 90;
    const finalFontPx = Math.round(baseFontPx * (card.titleScale || 1));
    ctx.fillStyle = colors.isDark && !card.textColorOverride ? foilGrad : colors.text;
    ctx.font = `700 ${finalFontPx}px ${font.canvasFamily}`;
    wrapText(ctx, card.title, maxTextW).forEach((line) => {
      ctx.fillText(line, alignX, y);
      y += Math.round(finalFontPx * 1.08);
    });

    ctx.fillStyle = colors.accent;
    ctx.font = `600 44px ${font.canvasFamily}`;
    y += 14;
    wrapText(ctx, card.hosts, maxTextW).forEach((line) => {
      ctx.fillText(line, alignX, y);
      y += 54;
    });

    ctx.fillStyle = colors.muted;
    ctx.font = '400 30px "Plus Jakarta Sans", system-ui, sans-serif';
    y += 28;
    wrapText(ctx, card.message, maxTextW - 40).forEach((line) => {
      ctx.fillText(line, alignX, y);
      y += 44;
    });

    y += 42;
    ctx.fillStyle = colors.text;
    ctx.font = '600 34px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`${card.date}  ·  ${card.time}`, alignX, y);

    y += 48;
    ctx.fillStyle = colors.muted;
    ctx.font = '500 28px "Plus Jakarta Sans", system-ui, sans-serif';
    wrapText(ctx, card.venue, maxTextW).forEach((line) => {
      ctx.fillText(line, alignX, y);
      y += 38;
    });

    if (card.note.trim()) {
      ctx.fillStyle = colors.muted;
      ctx.font = 'italic 26px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(card.note, alignX, height - 185);
    }

    if (card.sealStamped) {
      const sx = card.textAlign === 'center' ? width / 2 : width - 190;
      const sy = height - 115;
      ctx.save();
      ctx.translate(sx, sy);
      const sg = ctx.createRadialGradient(-12, -14, 6, 0, 0, 46);
      sg.addColorStop(0, seal.highlight);
      sg.addColorStop(0.7, seal.fill);
      sg.addColorStop(1, seal.shadow);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = seal.text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const mono = (card.sealMonogram || 'T').slice(0, 3).toUpperCase();
      ctx.font = `700 ${mono.length > 2 ? 21 : 27}px "Fraunces", Georgia, serif`;
      ctx.fillText(mono, 0, 2);
      ctx.restore();
    }
  }

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  const guestSlug = card.guestName
    ? `-${card.guestName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 20)}`
    : '';
  const safeName = (card.title || 'taklifnoma')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  link.download = `${safeName || 'taklifnoma'}${guestSlug}-${side === 'back' ? 'orqa' : 'oldi'}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadBothSidesAsPng(card: InvitationCard): Promise<void> {
  await downloadCardAsPng(card, 'front');
  await new Promise((r) => setTimeout(r, 260));
  await downloadCardAsPng(card, 'back');
}
