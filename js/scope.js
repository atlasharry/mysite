/* The southern sky in the journal and an album of eleven prints.
   The date belongs to the trip. The scene is an optical reconstruction. */
(() => {
  'use strict';
  function markup() {
    const { say, t, attrs, escape, icon, button } = Print;
    const { byId, night, sky } = Book;
    const lake = byId.newzealand;
    const memory = t(lake.text.body)[4];
    const line = memory.slice(memory.indexOf(say('我把望远镜支在湖边', 'I planted the telescope')));
    const quote = line.split(say('；', ';'))[0] + say('。', '.');
    const cut = quote.indexOf(say('银河从', 'The Milky Way rose'));
    const first = escape(quote.slice(0, cut).trim());
    const last = escape(quote.slice(cut));
    const title = say('星空', 'Night sky');
    const journal = say(
      '读新西兰手记《仰望与坠落》',
      'Read the New Zealand journal, Looking Up, Falling Down'
    );
    const area = say('天文摄影集，全部 11 张照片', 'Album of all 11 astronomical photographs');
    const album = say('天文摄影集', 'Photo album');
    const field = say('人马座小恒星云', 'Small Sagittarius Star Cloud');
    const approach = say('靠近目镜', 'Look through');
    const scene = say(
      '重现新西兰手记中的蒂卡波湖。望远镜架在岸边，指向雪山上方的银河。',
      'A scene after the Tekapo journal. From the shore, a telescope points at the Milky Way above the snowy range.'
    );
    const view = say(
      '模拟目镜视野。密集的星群中，有两片深色的星际尘埃。',
      'Simulated eyepiece view. Two dark dust clouds stand out against a dense field of stars.'
    );
    return `<section id="astro" class="observatory" aria-label="${title}">
      <div class="lake-stage">
        <div class="high-country">
          <div class="shore-view" role="img" aria-label="${escape(scene)}"></div>
          <header class="shore-note">
            <h2 id="astro-name">${title}</h2>
            <p>
              <a class="at-the-eyepiece" ${attrs(lake)} aria-label="${journal}">${say('新西兰，蒂卡波湖', 'Lake Tekapo, New Zealand')}${icon('open')}</a>
              <time datetime="2016-08">${say('2016 年 8 月', 'August 2016')}</time>
            </p>
            <div class="night-ways">
              <button type="button" class="link towards" aria-controls="observing-room">${approach}${icon('down')}</button>
              <a class="link sky-album" ${attrs(night)} aria-label="${area}">${album}${icon('open')}</a>
            </div>
          </header>
        </div>
        <button type="button" class="via-key" hidden aria-controls="observing-room">${approach}</button>
        <div class="under-the-dome" id="observing-room">
          <div class="observing">
            <header class="night-title">
              <h3>${title}</h3>
              <a class="link all-night" ${attrs(night)} data-exposure="0"
                aria-label="${area}">${album}${icon('open')}</a>
            </header>
            <a class="sky-quote" ${attrs(lake)} aria-label="${journal}">
              <blockquote><span>${first}</span> <span>${last}</span></blockquote>
              <span class="link">${say('新西兰手记《仰望与坠落》', 'New Zealand journal')}${icon('open')}</span>
            </a>
            <div class="star-register" aria-live="polite" aria-atomic="true">
              <div class="observation-label">
                <span class="finder-name"><i lang="en">M24</i>${field}</span>
                <p>${say('模拟观测', 'Simulated view')}<span>·</span><a href="https://www.cosmos.esa.int/web/gaia/dr3" target="_blank" rel="noreferrer" lang="en">ESA/Gaia/DPAC</a></p>
              </div>
              <div class="negative-label" hidden>
                <span class="finder-name"></span>
                <button class="link read-print" type="button" aria-haspopup="dialog">${say('查看原片', 'Full photograph')}${icon('expand')}</button>
              </div>
            </div>
            <div class="night-choices">
              <button class="link open-exposures" type="button" aria-controls="observing-room"></button>
              <div class="star-dial" hidden role="group" aria-label="${area}">
                ${button('back', say('上一张天文摄影', 'Previous photograph'), 'data-prev')}
                <span class="exposure-count" dir="ltr"><b>01</b><span> / </span>${sky.length}</span>
                ${button('next', say('下一张天文摄影', 'Next photograph'), 'data-next')}
              </div>
            </div>
          </div>
          <div class="eyepiece">
            <div class="still-field" role="img" aria-label="${escape(view)}"></div>
            <button type="button" class="eye-motion" aria-label="${say('调整眼位，轻点回正', 'Move your eye. Tap to centre.')}"
              aria-describedby="eye-gesture eye-keys" aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home"></button>
            <button type="button" class="star-image" aria-haspopup="dialog"
              aria-describedby="star-keys" aria-keyshortcuts="ArrowLeft ArrowRight Home End" hidden></button>
          </div>
          <div class="sky-exits">
            <button type="button" class="link back-to-water">${icon('up')}<span class="full-cue">${say('回到湖边', 'Back to the lake')}</span><span class="brief-cue">${say('湖边', 'Lake')}</span></button>
            <button type="button" class="link back-to-sky" hidden><span class="full-cue">${say('观测 M24', 'Observe M24')}</span><span class="brief-cue">M24</span></button>
          </div>
          <div class="eye-hint" id="eye-gesture">
            <span class="fine-hint">${say('移动鼠标换眼位，上下拖动调远近，单击回正', 'Move to look around. Drag vertically for distance. Click to centre.')}</span>
            <span class="touch-hint">${say('左右移动眼位，松手回正', 'Slide sideways. Release to centre.')}</span>
          </div>
          <p hidden id="star-keys">${say('左右方向键切换照片，回车查看原片。', 'Use the left and right arrows to change photographs. Press Enter to see the full image.')}</p>
          <p hidden id="eye-keys">${say('左右方向键偏移，上键靠近，下键退后。按回车键回正。', 'Use left and right to shift your eye, up to move closer, down to pull away. Press Enter to centre.')}</p>
        </div>
      </div>
      <div class="walk-measure" aria-hidden="true"><span></span></div>
    </section>`;
  }
  window.Scope = { markup, mount: (root) => window.Tekapo.walk(root) };
})();
