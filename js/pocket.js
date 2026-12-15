/* The programme on the museum bench is a folded map. Its cover is
   printed here from the measured skyline in the New Zealand journal.
   No replacement photograph and no rasterised text in the reading UI. */
(() => {
  'use strict';
  const { min, max, sin, PI } = Math;

  function cover() {
    const page = document.createElement('canvas');
    const w = (page.width = 928),
      h = (page.height = 1280);
    const pen = page.getContext('2d');
    const { RNG } = Tekapo.math;
    const rand = RNG(8456612);
    const blue = '#19394a',
      red = '#a84732',
      stock = '#f1e7d0';
    const rule = (x, y, x1, y1, width = 1, c = blue) => {
      pen.beginPath();
      pen.moveTo(x, y);
      pen.lineTo(x1, y1);
      pen.strokeStyle = c;
      pen.lineWidth = width;
      pen.stroke();
    };
    const word = (title, y, size, font = 'News', k = 0, c = blue) => {
      pen.font = size + 'px ' + font + ', serif';
      pen.textBaseline = 'alphabetic';
      pen.textAlign = 'center';
      pen.fillStyle = c;
      pen.letterSpacing = k + 'px';
      pen.fillText(title, w * 0.5 + k * 0.5, y, 789);
    };
    pen.fillStyle = stock;
    pen.fillRect(0, 0, w, h);
    const edge = pen.createLinearGradient(0, 0, w, 0);
    edge.addColorStop(0.0, '#42230e40');
    edge.addColorStop(0.015, '#a58c5a1f');
    edge.addColorStop(0.066, '#fefbde1c');
    edge.addColorStop(0.93, '#fff0');
    edge.addColorStop(1, '#78583821');
    pen.fillStyle = edge;
    pen.fillRect(0, 0, w, h);
    // Two passes of old blue ink, one of vermilion.
    const left = 64,
      right = w - left;
    rule(left, 82, 332, 82, 2.3);
    rule(w - 332, 82, right, 82, 2.3);
    word('2014 – 2025', 97, 35, 'News', 1.23);
    if (Print.lang() === 'zh') {
      word('旅行手记', 309, 142, 'Song', 18.5);
      word('Travel Journals', 403, 65, '"Margins", News', 1.2, red);
    } else {
      word('Travel Journals', 305, 129, 'News', -1.85);
      word('旅行手记', 411, 66, 'Song', 16.6, red);
    }
    const top = 487,
      foot = 1078,
      middle = 866;
    pen.save();
    pen.beginPath();
    pen.rect(left, top, right - left, foot - top);
    pen.clip();
    pen.fillStyle = '#b7c8c4';
    pen.fillRect(left, top, right - left, foot - top);
    for (let i = top; i < middle; i += 4.5) {
      const weight = 0.48 + 0.5 * rand();
      rule(left, i, right, i, 1.95 * weight, '#fdf7dd80');
    }
    const sunX = 572;
    pen.fillStyle = '#c75737';
    pen.beginPath();
    pen.arc(sunX, 681, 116, 0, 2 * PI);
    pen.fill();
    const ridge = Uint8Array.from(atob(Tekapo.ridge.height), (c) => c.charCodeAt(0));
    function elevation(x) {
      const t = (x - left) / (right - left);
      const i = Math.min(ridge.length - 1, max(0, Math.round(t * (ridge.length - 1))));
      return 691 + (ridge[i] - 116) * 0.967;
    }
    const line = Array.from({ length: right - left + 1 }, (_, j) => elevation(j + left));
    function slope(sample, colour, bottom) {
      pen.fillStyle = colour;
      pen.beginPath();
      pen.moveTo(left, bottom);
      sample.forEach((y, i) => pen.lineTo(left + i, y));
      pen.lineTo(right, bottom);
      pen.closePath();
      pen.fill();
    }
    slope(line, blue, middle);
    for (let j = 0; j < line.length - 1; j++) {
      const x = left + j,
        y = line[j];
      const high = y - line[max(0, j - 6)];
      const snow = max(6, 26 + (702 - y) * 0.12 + high * 0.65);
      if (rand() > 0.73) continue;
      const deep = rand() * rand() * snow;
      pen.beginPath();
      pen.moveTo(x, y);
      for (let k = 0; k < 6; k++) {
        pen.lineTo(x + k * (0.95 + 0.9 * rand()), y + (k * deep) / 5 + rand() * 3.8);
      }
      pen.strokeStyle = rand() > 0.3 ? '#f2edd9' : '#aebcb6';
      pen.lineWidth = rand() * 2.65;
      pen.stroke();
    }
    const inlet = line.map((l, i) =>
      min(middle, 756 + 0.28 * (l - 690) + 34 * sin(i * 0.0074 - 1.6) + 5 * sin(i * 0.037) + rand() * 5)
    );
    slope(inlet, '#0e2737', middle);
    pen.fillStyle = '#244d5f';
    pen.fillRect(left, middle, right - left, foot - middle);
    const reflected = line.map((l, i) => middle + (middle - l) * 0.562 + 9 * sin(i * 0.074) + rand() * 7);
    for (let y = middle + 2; y < foot; y += 2.37) {
      const l = (y - middle) / (foot - middle);
      for (let x = left; x < right; x += rand() * 32 + 4) {
        const water = y - reflected[Math.floor(x - left)] > 0;
        const flare = Math.abs(sunX - x) + rand() * 92 < 0.5 * (76 + 83 * l);
        const tint = flare
          ? rand() > 0.49
            ? '#db8052'
            : '#efcc97'
          : water
            ? rand() > 0.33
              ? '#b1c6c0'
              : '#e1e1c8'
            : rand() > 0.33
              ? '#0a2a3c'
              : '#406675';
        rule(x, y, x + rand() * (20 + 24 * l), y, rand() * 3.28, tint);
      }
    }
    // A single faint interruption in the lithographic ink.
    for (let i = 0; i < 3490; i++) {
      const x = left + rand() * (right - left),
        y = top + rand() * (foot - top);
      rule(x, y, x + rand() * 4, y, 0.53 + rand(), rand() > 0.43 ? '#ffefd528' : '#0b12191c');
    }
    pen.restore();
    pen.strokeStyle = blue;
    pen.lineWidth = 2.21;
    pen.strokeRect(left, top, right - left, foot - top);
    rule(left, 1151, right, 1151, 2.2);
    rule(left, 1159, right, 1159, 1.1);
    word('HARRY YU', 1221, 35, 'News', 6.38);
    return page;
  }
  window.Pocket = { cover };
})();
