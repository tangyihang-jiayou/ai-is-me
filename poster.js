/* 9:16 share card. All artwork and QR encoding stay on the player's device. */
(() => {
  'use strict';
  const ink = '#131831', paper = '#fff8e3', blue = '#3155f4', yellow = '#ffdb31', red = '#ff5143';

  // Outlined arcade numerals, so the high score looks the same on every phone.
  const figures = [
    'M18 0H88L106 18V138L88 156H18L0 138V18Z M39 35V121H67V35Z',
    'M37 0H75V122H99V156H7V122H36V45L7 57V19Z',
    'M18 0H88L106 18V79L88 97H39V121H106V156H0V79L18 62H67V35H39V49H0V18Z',
    'M18 0H88L106 18V63L91 77L106 91V138L88 156H18L0 138V107H39V121H67V95H27V60H67V35H39V49H0V18Z',
    'M0 0H39V76H61V0H100V76H111V111H100V156H61V111H0Z',
    'M0 0H106V35H39V58H88L106 76V138L88 156H18L0 138V107H39V121H67V93H0Z',
    'M18 0H92V35H39V58H88L106 76V138L88 156H18L0 138V18Z M39 93V121H67V93Z',
    'M0 0H106V44L58 156H16L66 35H37V51H0Z',
    'M18 0H88L106 18V63L91 77L106 91V138L88 156H18L0 138V91L15 77L0 63V18Z M39 34V60H67V34Z M39 95V122H67V95Z',
    'M18 0H88L106 18V138L88 156H14V121H67V98H18L0 80V18Z M39 35V63H67V35Z'
  ];

  function backdrop(c) {
    c.fillStyle = blue;
    c.fillRect(0, 0, 1080, 1920);
    c.save();
    c.translate(540, 648);
    function ray(angle, base, size, fill) {
      c.save();
      c.rotate(angle);
      c.fillStyle = fill;
      c.beginPath();
      c.moveTo(0, base);
      c.lineTo(-size, 1040);
      c.lineTo(size, 1040);
      c.fill();
      c.restore();
    }
    for (let i = 0; i < 25; i++) {
      const a = i * 2 * Math.PI / 25;
      ray(a, 0, 69, '#467fff');
      ray(a + 0.11, 265 + i % 3 * 95, 17, '#79c9ff');
      ray(a + 0.15, 376 + i % 5 * 40, 5, paper);
    }
    c.restore();

    const seam = new Path2D('M-30 780L113 819L80 775L230 828L783 785L950 690L923 744L1110 641V1520H-30Z');
    c.lineWidth = 45;
    c.strokeStyle = ink;
    c.stroke(seam);
    c.lineWidth = 21;
    c.strokeStyle = paper;
    c.stroke(seam);
    c.fillStyle = yellow;
    c.fill(seam);
    c.fillStyle = ink;
    c.fill(new Path2D('M0 1460L1080 1402V1920H0Z'));

    // Two-tone halftone on the ink and paper layers.
    for (let y = -10; y < 1920; y += 20) {
      for (let x = y % 40 > 10 ? 0 : 10; x < 1080; x += 20) {
        const size = Math.min(8, (Math.abs(x - 540) - 230) / 34);
        if (size < 0.35) continue;
        if (y < 210 - Math.min(x, 1080 - x)) c.fillStyle = '#193cca';
        else if (y > 895 && y < 1396) c.fillStyle = '#ffac28';
        else if (y > 1640 + Math.min(x, 1080 - x)) c.fillStyle = '#1c2550';
        else continue;
        c.beginPath();
        c.arc(x, y, size, 0, 2 * Math.PI);
        c.fill();
      }
    }
    const flash = new Path2D('M-5 -82L55 -82L15 -20L55 -20L-40 90L-14 18L-59 18Z');
    const glint = new Path2D('M0 -56Q6 -7 43 0Q6 7 0 56Q-6 7 -43 0Q-6 -7 0 -56Z');
    for (const [x, y, s, t, path, fill] of [
      [96, 446, -1, 0.14, flash, yellow], [980, 379, 1, 0.1, flash, yellow],
      [120, 608, 0.65, 0, glint, paper], [1020, 539, 0.57, 0, glint, paper],
      [71, 207, 0.72, -0.15, glint, yellow], [975, 106, 0.84, 0.1, glint, paper],
      [62, 947, 0.51, 0.12, glint, paper], [968, 1246, 0.65, 0.27, glint, paper],
    ]) {
      c.save();
      c.translate(x, y);
      c.rotate(t);
      c.scale(s, Math.abs(s));
      c.lineWidth = 11;
      c.strokeStyle = ink;
      c.stroke(path);
      c.fillStyle = fill;
      c.fill(path);
      c.restore();
    }
  }

  function drawScore(c, score, font) {
    const digits = String(score).split('').map(d => new Path2D(figures[d]));
    const width = digits.length * 120 - 14;
    const sx = Math.min(1.68, 786 / width);
    c.save();
    c.translate(534, 1092);
    c.rotate(-0.057);
    c.translate(-(width * sx + 112) / 2, 0);
    c.save();
    c.scale(sx, 1.6);
    c.transform(1, 0, -0.14, 1, 10, -78);

    function layer(fill, stroke, size, y) {
      c.save();
      c.translate(0, y);
      c.fillStyle = fill;
      c.strokeStyle = stroke;
      c.lineWidth = size;
      for (const n of digits) {
        c.stroke(n);
        c.fill(n, 'evenodd');
        c.translate(120, 0);
      }
      c.restore();
    }
    const paint = c.createLinearGradient(0, 0, 0, 156);
    paint.addColorStop(0, '#ff7735');
    paint.addColorStop(0.49, red);
    paint.addColorStop(0.5, '#ff363e');
    paint.addColorStop(1, '#eb1c38');
    layer(ink, ink, 24, 12);
    layer(paper, ink, 24, 0);
    layer(paper, paper, 13, 0);
    layer(paint, ink, 7, 0);

    c.restore();
    c.transform(1, 0, -0.12, 1, width * sx + 81, 68);
    c.font = '900 108px ' + font;
    c.strokeStyle = ink;
    c.lineWidth = 24;
    c.strokeText('分', 0, 0);
    c.strokeStyle = paper;
    c.lineWidth = 5;
    c.strokeText('分', 0, 0);
    c.fillStyle = paper;
    c.fillText('分', 0, 0);
    c.restore();
  }

  function drawQR(c, url) {
    const qr = window.qrcode(0, 'M');
    qr.addData(new URL(url).href);
    qr.make();
    const n = qr.getModuleCount();
    const scale = Math.floor(320 / (n + 8));
    const x = 870 - Math.floor(n * scale / 2), y = 1686 - Math.floor(n * scale / 2);
    c.fillStyle = '#fff';
    c.fillRect(710, 1526, 320, 320);
    c.fillStyle = ink;
    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) {
        if (qr.isDark(row, col)) c.fillRect(x + col * scale, y + row * scale, scale, scale);
      }
    }
  }

  window.makePoster = async function ({score, correct, total, combo, rank, quote, cat, logo, url}) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const c = canvas.getContext('2d', {alpha: false});
    const font = '"Heavy","PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
    if (document.fonts) await document.fonts.load('900 80px "Heavy"', rank + quote + '分答对最高连击扫码挑战我的分数0123456789').catch(() => {});
    c.lineJoin = 'round';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.imageSmoothingQuality = 'high';
    function art(image, x, y, w, h) {
      const fit = Math.min(w / image.naturalWidth, h / image.naturalHeight);
      const width = image.naturalWidth * fit, height = image.naturalHeight * fit;
      c.drawImage(image, x - width / 2, y - height / 2, width, height);
    }
    function label(str, x, y, size, maxWidth, color, weight = 900) {
      c.save();
      c.translate(x, y);
      c.font = weight + ' ' + size + 'px ' + font;
      c.scale(Math.min(1, maxWidth / c.measureText(str).width), 1);
      c.fillStyle = c.strokeStyle = color;
      c.lineWidth = size * (weight >= 900 ? 0.018 : 0.008);
      c.strokeText(str, 0, 0);
      c.fillText(str, 0, 0);
      c.restore();
    }

    backdrop(c);
    art(cat, 540, 596, 870, 648);
    art(logo, 540, 164, 846, 320);
    drawScore(c, score, font);

    c.save();
    c.translate(540, 1349);
    c.rotate(-0.055);
    function metric(x, title, number) {
      c.font = '900 78px ' + font;
      const numWidth = Math.min(358 - 53 * title.length, c.measureText(number).width);
      label(title, x - (numWidth + 26) / 2, 2, 53, 53 * title.length, ink);
      label(number, x + (53 * title.length + 26) / 2, 0, 78, numWidth, ink);
    }
    metric(-244, '答对', correct + '/' + total);
    c.fillStyle = ink;
    c.fillRect(-9, -30, 6, 60);
    metric(244, '最高连击', String(combo));
    c.restore();

    c.textAlign = 'left';
    label(rank, 55, 1557, 83, 612, yellow);
    const split = Math.ceil(quote.length / 2);
    const at = quote.length > 13 ? quote.slice(5, Math.min(13, split + 3)).search(/[，。？！：…]/) : -1;
    const pos = at < 0 ? split : at + 6;
    if (quote.length > 13) {
      label(quote.slice(0, pos), 57, 1667, 47, 600, paper, 700);
      label(quote.slice(pos), 57, 1729, 47, 600, paper, 700);
    } else label(quote, 57, 1694, 47, 600, paper, 700);

    c.fillStyle = red;
    c.fill(new Path2D('M67 1801H536L512 1874H43Z M557 1801H588L564 1874H533Z M609 1801H627L603 1874H585Z'));
    label('扫码挑战我的分数', 98, 1838, 46, 391, paper);
    drawQR(c, url);
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('海报生成失败')), 'image/png');
    });
  };
})();
