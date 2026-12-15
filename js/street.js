/* The tram at the Kennedy Town stop, from frame 17. In its Hong Kong letter,
   the picture is briefly readable as twenty-five rows of measurements. */
(() => {
  'use strict';
  // Photometer · c211d292aed7256d479eb8f78dcdb465c53265f12d495290decc885a46e71721
  const readings =
    'U1VYXl5QUE5TUJicwcKSv3yTfpGpj4mrlLGuucTDw8TExLtVQ0dES1JejKKadj9RgoiGj1k8OjU6OH9pODUvMS4sKikqKzZQ' +
    'pm1PWTcxLzE0NTM2Oz1ARUtSVFxcV11fV2JfWVtZU05MS0pLTFFQfadmaGpscId9hJKgrbrDxMTDxcTFxsa9m4d6g3uOkIWP' +
    'lJuTk489MHKdVJSisbW8qri4tqG8qbmvnKurssbHx8fHx7NXSE5GU19/qre3hkl6uLu5nHNsZllZUYxsRUA4Pzw3NS4wQFFx' +
    'rXJXbU05NThEQj89Ozc0NTc2NjQ4PD9FRkpPUlRWV15iYWNkX1xnmq1pZ2dobIqQgYF5dnJ5iJeot77Fxsa9mIV5f3SMioKM' +
    'OTdFgJc0M4eXQ5urw8HAu767u7q0uLW5vbi7xsfHx8fHx7d8b21hWHSXsLy6g1+bw8bFopWXnpWbm6iblI6FgHlvZllVY3OH' +
    'sG5VdVxLSEhLR0VFQz4+SEhIRkdCNjQzMy8yNDQ3Oj1CRElNUlZZWqxpZWZpaKC+t7F5b3BwcpGHg4iOj42MgoB0fWV9hoCE' +
    'IiIjLk0wOIiaSJyww8TExMTExMTFxMXHx8fHx8fHx8jKysCinJuTdZSptb28hnGnx8jHillRVFlkbKOJhZCao6Wzubu4try9' +
    'v6+tvJVqaGZpZGdkXldPU09NTVFLQkA9OTEwMDEuLjIxNjtFPzdJcrBsZWR9irDKysqHcm5yhYmGi5COi3hpdnV2fWl8gHp9' +
    'mZWOiIJ8dnSDcZ+2xMTFxcXGx8fHx8fHx8fHx8fIycrLy8GqoaaagoZ/mby9hXqnv8PAkTpJSUpHPJRcSk5PX5m8wsTEwbiu' +
    'qqyqnXZ5gHB0dnuOjIN5e4F/Zm9nYV1dU0M9OTc8QElETFJfR1uGiJ1rg22QnrPCxMSPhm54goeFlHCIi35semxzeVx6dHRz' +
    'oqGhoqOjpKOjpKO8xsbGx8fHx8jJycfHycrIx8rKy8vLzLmSj5SRhY5zgKCFcHSZvsO/kEVFP0B9eHR+nIZ9fXyHj5OWo6GM' +
    'fHV2cGxvek9SUVdUTF1pdHBsaG1sc29ueHx7d3NyUVJGTVpjUHuXla96fYmjqLW/xMahqYp7fo6XjHiCgX55iGdteGOChXFq' +
    'o6Ojo6OkpKOkpKS/xcbGx8fHyMnLy8jJy8vLy8rLzMzOzbFkSF5YYI1zX2Y2MDAwbpqwfmNiXF2IQXBYgVdDOkRGSUlJSVJ4' +
    'VVZXYmxydkxRYFxaRUdQVldTPjpHRkhQS0xOWmBoa2xmaG93b4WRnatmWltfY4egp7STmaGVbWpkX2Z2f3+TinFreVl7iHNs' +
    'pKSkpKSkpaWlpqaAfoKIjpSZnaKsr7GxsrO2tqOXmZGoq6WCal1AOo50Pz00MDAwmLWbfJ6tta6vT5GamGWOUVJccGpWTlCY' +
    'Tk1QU1ZNe1Y/NStPO0VYSjQ8UzVMTlXNcVdZVlRRT1dQU1hdZ2VLS1ZXWltdZGxvdXpvZ2BgX2JmaWdnb4RtiFlkdGF5hm5m' +
    'pqamp6eoqKiop6eig4d/kYN8eXl3dnp+hISCgYOCgH9/f4BSNjs0NI50PUk1MDAxW4WThZeemZWzj6mvrKCmjIeRp4l3hZmw' +
    'r66ssq+yt5hdPzc6T6q5qZqcUT5LNl7QdU9PTExMS0pLYGRMTUlOU1JPTUlKR01RcbG+xsnBu7WkmZ2YnaF6al1edGR2hm9o' +
    'oKOorK+ytLSzsayrm6+cs6SWj5mUkZqat7a2tra1tLKxr61rTFdFOI5zLUE6NTQ0M1F6h4yKiYeYmaXAtr6wpqWinKGhmoeK' +
    'nae3tbSyooVHREJGV5KIlXp2TU9NSkbNgE1MTEtKSktQgoprY11ha11eXGJiUUZFRURDQ0hOUFNaYGduc3l8hIdxanB0fWVd' +
    'R0pMc2ROakaXpaqhpaeqraqxtLe0s7a5vr2+vr2+vb29vb69s6Z5b49xPWVETFxgbJe9vby7ureoqaKam2t0b25vbWVubXya' +
    'nZqkusG3vYeRmJ2fqqmtpKeioJ+bmanIo4h+dmxlZ2VgXWFVVVBQT1FOUE5RTEZGRkZGR0RETlBQT01KQ0FAT19QQlhQS1BF' +
    'MzA/cGo2Ykl0b2ZBRkZHSUpLS1BUV1tlZGZpbnF0d3t9gICEh6G8voxyg7jDrp+foaSrr7S1tLamn4yNh3trdIKLk5eanamz' +
    'sbjFwsHCw6/Y29vZ2dnY2djX1tTQzsrEvbSomo6SkW5hb4SEhYiIhoN/fHl1cG5raGRfXFxdVlRTT0tHR0NBX1lJU2hNRVY/' +
    'Ny5KWHYzhXSrqk80ODgzNUlGOTZBOEM8PTs7QT49PTw8PDw+l5eaqI53Z7q7wXE+LipPX3FrUFptQlA/Q392Wl9TU2JotFNM' +
    'S1JSSEdbxZI4LCkvKjAwMjg9Pk5dZXN7aVVtdlRDamNqcn5/gIGDhIWGhoSCgH5+fn5+fX6BgYOAgoWHhX95dnNxcHBubm5q' +
    'NzNvZXE+eYmsqkU4ODcqYouDZlB/XIhwfpVhgVh6fUtEOjUueLGpropwfMfDlEg7MSo1QlNJR05yM1s6UJhvPElAQ0VAqVIv' +
    'NUBCNjtLYWcxKSM6JTM5NCgqJysuMTA+eH+AdEEtKzEzLDJDWlBKR0lKSklMT1hhZWdmZWRlZWVnamReYGJpa21yd3h2eHZz' +
    'KS6CZGFRaJmrpDw4NjIuMzs7LzM8PUNGSkhEREZveqm1rpBvXT1NZIhxUlBBPz4+KiYnN297a02aOHNiaVd7b2VjaWdelXaN' +
    'fFM7MTRLglA0OTNPVlg4QSslI0E6JiM1hJmdiUYqKS41MDFHaVxZT1RTTUlMT1xdY2FdYmFfXFZMO0E0LS9QUFBSU1VWV0c4' +
    'NTSOa01lXKOqmEFPTlZZPC0zcYuXp6iqloGDiY6jeoOOjo2Hf21BO4t2Sj1APT48Lic2RlZbYGWHhIeDdnzCZFVapKpWlnU1' +
    'mKiQemp3W1FteVNaT2ZAgXs6YXpMWFxBmbCzmkwqKCszLzFSdmZnY2ZmZltVV2huZmdnZWZnQVBJMkVJMTBYVFpYWFxPRUtA' +
    'MDqHeD10VaeoiDtJVlVmPjY4TVBZYVyRsZiKlHlXaY6Sj4V6WE42MHp5TD5TXkw4MC4tS7zY3Nra2rZxXYqkpqmno4hgaz41' +
    'PFN4Sy5Kvo1NSTNjSEdWo6doL1ODY5p5nLS7oU4pKCswKzFceW1vamJhcG5kb3V2cG90cWlmOkZINTZFQzVjWlldX2FLUVhN' +
    'KkNxgC97VqalloyGfmlgYEU9PkBDTGxwenV7WmR4jIyQjId9cEMrNmxwTDs7NztCRS8ifdjQyNHPuGVWVU1xk5qamIE3PjMv' +
    'MjQ/OzCNuo2EXC1pLUlMZGlTPiMkNkA1apV2cEwpKCwyLDFdgmprbGdpcntxfXhtZmdua2ZqQFFMUD46PUJqZWRnaGtebmVo' +
    'KVVgfip8XKKig1psaW5ubIBhT1NScoB+f4GCgoGFhoZ1U01XY2NYW2RkYWlfXk5DMS1qwbq9xdXNrDo4QUE6fpqepZ4tKzA6' +
    'PSpCXTtJUEVGPkRWLDgqLjE3MSIhIiIzdpxsYk4oKSorKC5egIGCgYB/f4KBgnloVFddXlhcRFxGQT83NzhgXl9eXl9fYmJi' +
    'KGVUbzFwaJ6Cd3p9goKCgoOEhIiKjIyNjY2Njo6OkYNxQlhukI+QjV9ahJeanZ6ionBEQEOvtaeBhHhAWVxfZ4GSn5NIL0VC' +
    'LiUuRyQlOlhZR0NdMTQsKCorLCIiJyQsao9hXlAtLSwqJSpYgYSEhIOEg4KAfmRNSEZFQTw8OTg0NTQyMDE9PDs8PDw/QURG' +
    'J3FRWzxcbIkuaJ2cnqCioqOjo6KipKSlpqempqmbl4Wbel15mqenomFckqh5b3J0bWA5LSqsv7l+l40taWWDgJWeqIxQKDI3' +
    'QUtLUytPgYRNWGJcTjJGO1hAMSY5PjQxU2xPUkkyNDUyMTQ/TUtIREBBP0A+QENGSlFZXWJma3J4fICHjZSZn6Snqq6xs7W1' +
    'W2NOZGJQe24qjK2urq6trrCvsLGwsK2sqqqrq6iMe3ugfU5kmKampWRaj6GchGBbSDMsNCprsrCCjYtCYiQiNWRbW10rLzYy' +
    'S11oYFNeVFdSUFVaVFVjRTs7PD9CRUhLTU9SVlthZ3B7g4qNjpKWm5+jpqirrq+wsbO0tLW2tra1tbSysa6sq6iopaGgoaGh' +
    'jIuLjY+RlJKNl5manZ2bmJSRkZGTk5GYmJqTg2tXX21zVEpUg5CRj313g4mHhIKAhHxjXWN3lpFzdWlcXneVnZqTinBeZmZl' +
    'd4WFhoKEfH6DipCUnaGin6Wqqay0trS1tK+npKKemZSXnpqgo6SjoJ2ak5aWjo2Oj46OjI2SlJSYmJiUkpOXmZuamJeYmZiW' +
    'TVZga3N8goiSnKKlpqinp6mooqSZl3+Fh4eGgn6CfXh1dHNuX15lYWFja3d4eXhvcmtlbXZ/hYuJkJagpqmvtru7uLawsK+y' +
    'tbSzt7e9vbm3tbGrqaSin56dm5mWmJeeqKefnp2al5iUk5CNi4iDgoSJkJaanZ+lqrGytba2saqkm5OKg4GCh4Z+fHp3e4WO' +
    'r6mfoKCgo6WnrK6ur7Cvr66urKysqainqKqnrKqnpKm1vLy8vry+vr27u7u6ubu6vLy3ubrAwL28ubi5vcDExcTAvby1r6yn' +
    'pKmjoqSnrKilpqKfnZubnKCflo6MjI6XoKGlpqqtq6WmpaitrrG1u767uLy4r6ulnpaRjoqGhYGFiIeIi5ScoKits7iyqZ2W';
  // End of readings

  const rows = 25,
    columns = 144;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (x) => x * x * (3 - 2 * x);
  function mount(figure) {
    const film = figure.querySelector('img'),
      layer = figure.querySelector('canvas');
    const link = figure.closest('button');
    const motion = Print.prefers;
    const ink = layer.getContext('2d');
    if (!ink) return () => {};
    let visible = false,
      frame = 0,
      prev = '',
      width = 0,
      height = 0,
      light,
      blue,
      values;
    let position,
      last = 0;
    const resources = new AbortController();
    const { signal } = resources;
    function wake() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(printRows);
    }
    function refresh() {
      width = 0;
      prev = '';
      position = undefined;
      wake();
    }
    function measure(r) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = r.width;
      height = r.height;
      layer.width = Math.max(1, Math.round(width * dpr));
      layer.height = Math.max(1, Math.round(height * dpr));
      ink.setTransform(layer.width / width, 0, 0, layer.height / height, 0, 0);
      const style = getComputedStyle(figure);
      light = style.getPropertyValue('--paper').trim();
      blue = style.color;
      values ??= Uint8Array.from(atob(readings), (s) => s.charCodeAt(0));
    }
    function printRows(now) {
      frame = 0;
      if (!visible || signal.aborted || document.hidden) return;
      const r = figure.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const arrived = Math.min(innerHeight * 0.48, Math.max(0, innerHeight - r.height - 16));
      const start = innerHeight * 0.94;
      const control = motion.matches || link.matches(':focus-visible') || !film.naturalWidth;
      const goal = control ? 1 : clamp((start - r.top) / Math.max(1, start - arrived));
      // Smooth wheel notches without intercepting native scrolling.
      const dt = Math.min(42, now - last || 17);
      last = now;
      if (control || position === undefined || Math.abs(goal - position) > 0.82) position = goal;
      else position += (goal - position) * (1 - Math.exp(-dt / 78));
      if (Math.abs(position - goal) < 0.0008) position = goal;
      else wake();
      const progress = position;
      if (progress >= 1 || r.bottom < 0) {
        layer.hidden = true;
        prev = '';
        return;
      }
      if (!width) measure(r);
      const key = progress.toFixed(4);
      if (prev === key) return;
      prev = key;
      const reveal = ease(progress);
      const from = width * (0.168 + 0.833 * reveal);
      const delta = height / rows;
      const step = width / (columns - 1);
      ink.clearRect(0, 0, width, height);
      // The moving edge is an aperture over one intact, uncropped image.
      // Bring each sample back to the baseline at the edge of the aperture.
      ink.fillStyle = light;
      ink.fillRect(from, 0, width - from, height);
      ink.strokeStyle = blue;
      ink.lineJoin = 'round';
      ink.lineWidth = Math.max(0.8, Math.min(1.35, width / 472));
      ink.globalAlpha = 0.87;
      const first = Math.max(1, Math.ceil(from / step));
      const shoulder = Math.max(1, width * 0.116);
      ink.beginPath();
      for (let j = 0; j < rows; j++) {
        const zero = delta * (j + 0.5);
        ink.moveTo(from, zero);
        for (let n = first; n < columns; n++) {
          const x = step * n;
          const sample = values[j * columns + n] / 255;
          const wave = ease(clamp((x - from) / shoulder)) * (1 - 0.66 * reveal);
          ink.lineTo(x, zero + (0.5 - sample) * delta * 1.04 * wave);
        }
      }
      ink.stroke();
      ink.globalAlpha = 1;
      layer.hidden = false;
    }
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (signal.aborted) return;
        visible = entry.isIntersecting;
        if (visible) {
          window.addEventListener('scroll', wake, { passive: true, signal });
          refresh();
        } else {
          window.removeEventListener('scroll', wake);
          cancelAnimationFrame(frame);
          frame = 0;
        }
      },
      { rootMargin: '180px 0px' }
    );
    const resize = new ResizeObserver(refresh);
    watcher.observe(figure);
    resize.observe(figure);
    for (const event of ['focus', 'blur']) link.addEventListener(event, wake, { signal });
    document.addEventListener('visibilitychange', refresh, { signal });
    window.addEventListener('resize', refresh, { signal });
    window.addEventListener('paperchange', refresh, { signal });
    motion.addEventListener('change', refresh, { signal });
    film.addEventListener('load', refresh, { signal });
    return () => {
      resources.abort();
      watcher.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
    };
  }
  window.Tram = { mount };
})();
