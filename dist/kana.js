const Kana = (() => {
  const groups = [
    { name: 'Basic', first: 0, end: 10 },
    { name: 'Voiced & P sounds', first: 10, end: 15 },
    { name: 'Combinations', first: 15, end: 26 }
  ];
  const rows = [
    ['Vowels', 'あいうえお', 'a i u e o', 'Say each vowel on its own. Keep the “o” short and steady.'],
    ['K row', 'かきくけこ', 'ka ki ku ke ko', 'Use the same five vowels and add a k sound in front.'],
    ['S row', 'さしすせそ', 'sa shi su se so', 'Listen for “shi” in the second spot.'],
    ['T row', 'たちつてと', 'ta chi tsu te to', 'Practice “chi” and “tsu” slowly. Say “tsu” as one beat.'],
    ['N row', 'なにぬねの', 'na ni nu ne no', 'Pair an n sound with each of the five vowels.'],
    ['H row', 'はひふへほ', 'ha hi fu he ho', 'For “fu”, blow gently through your lips without touching your teeth.'],
    ['M row', 'まみむめも', 'ma mi mu me mo', 'Close your lips lightly, then open them for each vowel.'],
    ['Y row', 'やゆよ', 'ya yu yo', 'This row has three sounds. Use the vowels a, u and o.'],
    ['R row', 'らりるれろ', 'ra ri ru re ro', 'Tap your tongue once just behind your top teeth.'],
    ['W row & n', 'わをん', 'wa wo n', 'The particle written “wo” sounds like “o”. Final “n” takes its own beat.'],
    ['G row', 'がぎぐげご', 'ga gi gu ge go', 'The two small marks turn the k sounds into g sounds.'],
    ['Z row', 'ざじずぜぞ', 'za ji zu ze zo', 'Add two small marks to the s row. “Shi” becomes “ji”.'],
    ['D row', 'だぢづでど', 'da ji zu de do', 'The second and third sounds usually match “ji” and “zu” in the z row.'],
    ['B row', 'ばびぶべぼ', 'ba bi bu be bo', 'Add two small marks to the h row for b sounds.'],
    ['P row', 'ぱぴぷぺぽ', 'pa pi pu pe po', 'The little circle on the h row gives a p sound.'],
    ['Kya row', 'きゃ きゅ きょ', 'kya kyu kyo'],
    ['Sha row', 'しゃ しゅ しょ', 'sha shu sho'],
    ['Cha row', 'ちゃ ちゅ ちょ', 'cha chu cho'],
    ['Nya row', 'にゃ にゅ にょ', 'nya nyu nyo'],
    ['Hya row', 'ひゃ ひゅ ひょ', 'hya hyu hyo'],
    ['Mya row', 'みゃ みゅ みょ', 'mya myu myo'],
    ['Rya row', 'りゃ りゅ りょ', 'rya ryu ryo'],
    ['Gya row', 'ぎゃ ぎゅ ぎょ', 'gya gyu gyo'],
    ['Ja row', 'じゃ じゅ じょ', 'ja ju jo'],
    ['Bya row', 'びゃ びゅ びょ', 'bya byu byo'],
    ['Pya row', 'ぴゃ ぴゅ ぴょ', 'pya pyu pyo']
  ];
  let serial = 0;
  const cards = rows.map(([, kana, readings]) => {
    const sounds = readings.split(' ');
    return kana.split(kana.includes(' ') ? ' ' : '').map((hiragana, i) => ({
      id: serial++,
      Hiragana: hiragana,
      Katakana: [...hiragana].map(c => String.fromCharCode(c.charCodeAt(0) + 96)).join(''),
      romaji: sounds[i]
    }));
  });
  const statuses = ['Not started', 'Learning', 'Revised'];
  const paths = {
    chart: '<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
    cards: '<rect x="3" y="7" width="16" height="14" rx="3"/><path d="M6 3h12a4 4 0 0 1 4 4v9"/>',
    check: '<path d="m5 12 4 4 10-10"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/>',
    repeat: '<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9a2.5 2.5 0 1 1 3.65 2.3C12.2 12 12 12.4 12 13.6m0 3v.1"/>'
  };
  function icon(key) {
    return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[key]}</svg>`;
  }
  function shuffle(items) {
    const list = items.slice();
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }
  function quizOptions(row, card) {
    const peers = shuffle(cards[row].map(c => c.romaji).filter(r => r !== card.romaji));
    if (peers.length < 3) {
      const group = groups.find(g => row < g.end);
      const other = cards.slice(group.first, group.end).flat().filter(c => !cards[row].includes(c));
      peers.push(shuffle(other)[0].romaji);
    }
    return shuffle([card.romaji, ...peers.slice(0, 3)]);
  }

  const listeners = new WeakMap();
  function render(root, opts) {
    listeners.get(root)?.abort();
    const controller = new AbortController();
    listeners.set(root, controller);
    let script = opts.script === 'Katakana' ? 'Katakana' : 'Hiragana';
    let row = Number.isInteger(opts.row) && cards[opts.row] ? opts.row : 0;
    let group = groups.findIndex(g => row < g.end);
    let chart = false;
    let mode = 'learn';
    let position = 0;
    let hidden = false;
    let deck = cards[row];
    let responses = new Map();
    let options = [];
    const key = card => (script === 'Hiragana' ? 'h' : 'k') + card.id;
    const state = card => Math.max(0, statuses.indexOf(opts.status(key(card))));
    const button = (action, text, style = '', attrs = '') =>
      `<button type="button" data-kana="${action}" class="kana-button ${style}" ${attrs}>${text}</button>`;
    const toggle = (action, text, selected) =>
      button(action, text, 'kana-toggle', `aria-pressed="${selected}"`);
    const selected = (left, right) => left === right ? ' selected' : '';
    const rowOptions = () => groups.map(g => `<optgroup label="${g.name}">${rows.slice(g.first, g.end).map(([name], i) =>
      `<option value="${i + g.first}"${selected(i + g.first, row)}>${name}</option>`).join('')}</optgroup>`).join('');
    function begin(focus = 0) {
      mode = 'learn';
      deck = cards[row];
      position = focus;
      hidden = false;
      responses = new Map();
      if (!chart) group = groups.findIndex(g => row < g.end);
    }
    function quiz() {
      mode = 'quiz';
      deck = shuffle(cards[row]);
      position = 0;
      responses = new Map();
      options = quizOptions(row, deck[0]);
    }
    function toolbar() {
      return `<div class="kana-toolbar">
        <div class="kana-switch" role="group" aria-label="Writing system">
          ${toggle('Hiragana','<span lang="ja">あ</span> Hiragana',script === 'Hiragana')}
          ${toggle('Katakana','<span lang="ja">ア</span> Katakana',script === 'Katakana')}
        </div>
        ${chart
          ? `<select class="kana-select kana-group" data-kana-input="group" aria-label="Chart group">${groups.map((g, i) => `<option value="${i}"${selected(i, group)}>${g.name}</option>`).join('')}</select>`
          : `<select class="kana-select kana-group" data-kana-input="row" aria-label="Practice row">${rowOptions()}</select>`}
        <div class="kana-tools">
        ${button('chart', chart ? icon('cards') + ' Back to practice' : icon('chart') + ' Kana chart', 'kana-outline')}
        ${opts.fromSession ? button('finish', icon('check') + ' Finish session', 'kana-primary') : ''}
        </div>
      </div>`;
    }
    function chartPanel() {
      const range = groups[group];
      const included = cards.slice(range.first, range.end);
      const all = included.flat();
      return `<section class="kana-panel kana-chart">
        <div class="kana-chart-top">
          <div><h2>${script} chart</h2><p>Choose a character to practice it and update its status.</p></div>
          <div class="kana-legend">${statuses.map((s, n) =>
            `<span class="kana-state-${n}">${s} · ${all.filter(c => state(c) === n).length}</span>`).join('')}
          </div>
        </div>
        <div class="kana-grid kana-cols-${group === 2 ? 3 : 5}">
          ${included.map((list, i) => `<div class="kana-chart-row">
            ${button('row-' + (range.first + i), rows[range.first + i][0], 'kana-row-name', `aria-label="Practice ${rows[range.first + i][0]}"`)}
            <div class="kana-cells">${list.map((card, j) => {
              const n = state(card);
              const col = i === 7 && group === 0 ? 1 + j * 2 : j + 1;
              return button(`pick-${range.first + i}-${j}`,
                `<span lang="ja">${card[script]}</span> ${card.romaji}`,
                'kana-cell kana-state-' + n, `style="grid-column:${col}" aria-label="${card[script]}, ${card.romaji}, ${statuses[n]}"`);
            }).join('')}</div>
          </div>`).join('')}
        </div>
      </section>`;
    }
    function guide() {
      const revised = cards[row].filter(c => state(c) === 2).length;
      const note = rows[row][3] || 'Read the pair as a single beat. The smaller second character changes the sound.';
      return `<section class="kana-panel kana-guide">
        <div class="kana-guide-heading"><h2>${rows[row][0]}</h2>
          <span>${revised} of ${deck.length} revised</span>
        </div>
        <div class="kana-progress" aria-hidden="true"><span style="width:${100 * revised / deck.length}%"></span></div>
        <div class="kana-list">
          ${cards[row].map((card, i) => {
            const n = state(card);
            const seen = mode === 'learn' || responses.has(card.id);
            const label = `<span lang="ja">${card[script]}</span><span>${seen ? card.romaji : '•••'}</span>`;
            return `<div class="kana-entry${mode === 'learn' && i === position ? ' kana-current' : ''}">
              ${mode === 'learn' ? button('card-' + i, label, 'kana-jump', `aria-label="Study ${card[script]}, ${card.romaji}"`) : `<div class="kana-jump">${label}</div>`}
              <select class="kana-select kana-status kana-state-${n}" aria-label="Status for ${card[script]}" data-kana-input="status-${i}">
                ${statuses.map((s, k) => `<option${selected(k, n)}>${s}</option>`).join('')}
              </select>
            </div>`;
          }).join('')}
        </div>
        <div class="kana-tip">${icon('info')}<span>${mode === 'quiz' ? 'Readings appear as you answer. You can update your study status for each character here.' : note}</span></div>
      </section>`;
    }
    function results() {
      const misses = deck.filter(c => responses.get(c.id) !== c.romaji);
      const revised = deck.every(c => state(c) === 2);
      return `<div class="kana-results">
        <div class="kana-score">${deck.length - misses.length} / ${deck.length}</div>
        <h2>${!misses.length ? 'Perfect round!' : 'Round complete'}</h2>
        <p>${!misses.length ? 'Try writing each character once without looking.' : 'Spend a little more time on these sounds.'}</p>
        <div class="kana-review">${misses.map(c => `<span><b lang="ja">${c[script]}</b> ${c.romaji}</span>`).join('')}</div>
        ${!misses.length ? button('revised', icon('check') + (revised ? ' Row revised' : ' Mark row revised'), 'kana-outline', revised ? 'disabled' : '') : ''}
        <div class="kana-actions">
          ${button('retry', icon('repeat') + ' Try again', 'kana-soft')}
          ${row < cards.length - 1 ? button('nextrow', 'Next row', 'kana-primary') : button('chart', 'Open chart', 'kana-primary')}
        </div>
      </div>`;
    }
    function exercise() {
      const card = deck[position];
      const answer = responses.get(card.id);
      const correct = answer === card.romaji;
      const last = position + 1 === deck.length;
      return `<section class="kana-panel kana-exercise">
        <div class="kana-mode">
          <div class="kana-switch" role="group" aria-label="Study mode">
            ${toggle('learn', icon('cards') + ' Flashcards', mode === 'learn')}
            ${toggle('quiz', icon('quiz') + ' Quiz', mode !== 'learn')}
          </div>
          <span>${mode === 'results' ? 'Results' : `${position + 1} of ${deck.length}`}</span>
        </div>
        <div class="kana-stage" aria-live="polite">
          ${mode === 'results' ? results() :
          `<div class="kana-paper"><div class="kana-glyph${card[script].length > 1 ? ' kana-pair' : ''}" lang="ja">${card[script]}</div></div>
          ${mode === 'learn' ?
            `<div class="kana-reading">${hidden ? '•••' : card.romaji}</div>
            <p>Trace the shape, then write it from memory.</p>
            <div class="kana-actions">
              ${button('hide', hidden ? 'Show reading' : 'Hide reading', 'kana-soft')}
              ${button('next', last ? 'Start quiz' : 'Next card', 'kana-primary')}
            </div>`
          : `<div class="kana-prompt">Which reading matches?</div>
            <div class="kana-choices">${options.map(r =>
              button('answer-' + r, r, 'kana-choice' + (!answer ? '' : r === card.romaji ? ' kana-correct' : r === answer ? ' kana-wrong' : ''), answer ? 'disabled' : '')).join('')}
            </div>
            <div class="kana-feedback">${answer ?
              `<strong class="${correct ? 'kana-right' : 'kana-miss'}">${correct ? 'Correct!' : `This is “${card.romaji}”.`}</strong>
              ${button('next', last ? 'See results' : 'Next card', 'kana-primary')}` : ''}</div>`}`}
        </div>
      </section>`;
    }
    function paint(focus) {
      root.innerHTML = `<div class="kana-area">${toolbar()}${chart ? chartPanel() : `<div class="kana-layout">${exercise()}${guide()}</div>`}</div>`;
      if (focus) root.querySelector(focus)?.focus({ preventScroll: true });
    }
    const focusButton = key => `[data-kana="${key}"]`;
    root.addEventListener('click', event => {
      const button = event.target.closest('[data-kana]');
      if (!button || button.disabled) return;
      const [action, first, second] = button.dataset.kana.split('-');
      let focus = focusButton(button.dataset.kana);
      switch (action) {
        case 'Hiragana':
        case 'Katakana':
          if (action === script) return;
          script = action;
          begin();
          break;
        case 'chart':
          chart = !chart;
          if (!chart) group = groups.findIndex(g => row < g.end);
          break;
        case 'row':
        case 'pick':
          row = +first;
          chart = false;
          begin(+second || 0);
          focus = focusButton('learn');
          break;
        case 'learn':
          if (mode === 'learn') return;
          begin();
          break;
        case 'card':
          begin(+first);
          break;
        case 'hide':
          hidden = !hidden;
          break;
        case 'quiz':
          if (mode === 'quiz') return;
          quiz();
          break;
        case 'retry':
          quiz();
          focus = '.kana-choice';
          break;
        case 'answer':
          if (mode !== 'quiz' || responses.has(deck[position].id)) return;
          responses.set(deck[position].id, first);
          focus = focusButton('next');
          break;
        case 'next':
          if (mode === 'learn') {
            if (position + 1 === deck.length) {
              quiz();
              focus = '.kana-choice';
            } else {
              position++;
              hidden = false;
            }
          } else if (position + 1 < deck.length) {
            position++;
            options = quizOptions(row, deck[position]);
            focus = '.kana-choice';
          } else {
            mode = 'results';
            focus = focusButton('retry');
          }
          break;
        case 'revised':
          deck.forEach(card => opts.setStatus(key(card), 'Revised'));
          focus = focusButton('retry');
          break;
        case 'nextrow':
          row++;
          begin();
          focus = focusButton('learn');
          break;
        case 'finish':
          opts.finish();
          return;
        default: return;
      }
      paint(focus);
      if (action === 'pick' || action === 'row') root.scrollIntoView({ block: 'start' });
    }, { signal: controller.signal });
    root.addEventListener('change', event => {
      const target = event.target;
      if (!target.dataset.kanaInput) return;
      const [action, index] = target.dataset.kanaInput.split('-');
      if (action === 'group') group = +target.value;
      else if (action === 'row') {
        row = +target.value;
        begin();
      } else if (action === 'status') {
        opts.setStatus(key(cards[row][index]), target.value);
      }
      paint(`[data-kana-input="${target.dataset.kanaInput}"]`);
    }, { signal: controller.signal });
    paint();
  }
  return { render };
})();
