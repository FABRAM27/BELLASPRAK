(function (Bellasprak) {
  'use strict';

  // Inline vector flags stay available offline, including on Windows systems
  // whose emoji font renders regional-indicator letters instead of flag images.
  const svg = body => '<svg viewBox="0 0 60 60" aria-hidden="true" focusable="false">' + body + '</svg>';
  const stripes = colors => colors.map((c, i) => `<rect y="${i * 20}" width="60" height="20" fill="${c}"/>`).join("");
  const vertical = colors => colors.map((c, i) => `<rect x="${i * 20}" width="20" height="60" fill="${c}"/>`).join("");
  const cross = (background, color, inset) => svg(
    `<rect width="60" height="60" fill="${background}"/>` +
    `<path d="M22 0v60M0 30h60" stroke="${color}" stroke-width="${inset ? 15 : 11}"/>` +
    (inset ? `<path d="M22 0v60M0 30h60" stroke="${inset}" stroke-width="8"/>` : ""));
  const art = {
    pl: svg('<path fill="#fff" d="M0 0h60v30H0z"/><path fill="#dc143c" d="M0 30h60v30H0z"/>'),
    // Saudi Arabia artwork adapted from HatScripts/circle-flags (sa.svg).
    // Use the button's circular clipping instead of repeating an SVG mask ID.
    ar: svg('<!-- # MIT License Copyright (c) 2026 HatScripts Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE. -->' +
      '<g transform="scale(0.1171875)"><path fill="#006c35" d="M0 0h512v512H0Z"/><path fill="#fff" d="M336 356v16H128l24 24h184v16h16v-16h32v-24h-32v-16zM131.4 174v41.4h-15.8v-26.7H97.8q-6.3 0-10.8 2.3a15 15 0 0 0-6.7 6.4 22 22 0 0 0-2.3 10.5q0 6 2.3 10.3 2.3 4 6.7 6 4.5 2.1 10.8 2.1H173V174h-13v41.4h-15.8V174zm52.9 0v52.3h12.8V174zm55.3 0v41.4h-11v-31h-12.8v31h-9.3v10.9h45.9V174zm24.3 0v52.3h12.8V174zm77.8 0v41.4H326v-26.7h-17.8q-6.3 0-10.8 2.3a15 15 0 0 0-6.7 6.4 22 22 0 0 0-2.3 10.5q0 6 2.3 10.3 2.3 4 6.7 6 4.5 2.1 10.8 2.1h46.5V174zm24.2 0v52.3h12.8V174zm55.3 0v41.4h-11v-31h-12.8v31h-9.3v10.9h46V174ZM97.8 199.6h5v15.8h-5q-2.4 0-4-.4-1.5-.5-2.2-2a13 13 0 0 1-.8-5.1q0-3.7.8-5.4 1-1.8 2.5-2.3 1.5-.6 3.7-.6m210.3 0h5v15.8h-5q-2.4 0-4-.4-1.5-.5-2.2-2a13 13 0 0 1-.8-5.1q0-3.7.8-5.4 1-1.8 2.5-2.3 1.6-.6 3.7-.6M114.8 247v28.5h-10.9V257H91.6q-4.4 0-7.4 1.6-3 1.4-4.6 4.4t-1.6 7.2q0 4.3 1.6 7 1.5 2.9 4.6 4.3t7.4 1.4h51.7v-36h-8.8v28.5h-10.9V247Zm36.3 0v36h8.8v-36Zm39.7 0v35.8q0 1.5-.6 2.7t-2 2q-1.5.6-4 .7t-4.2-.7-2.4-2q-.9-1.3-.9-3.1l.2-2.8 1.5-10.8-8.7-1.1-1.2 8.4-.6 6.4q0 3.7 2 6.7a14 14 0 0 0 5.9 4.8q3.6 1.7 8.3 1.7 4.5 0 8-1.6 3.6-1.6 5.5-4.6 2-2.8 2-6.7V247Zm159.5 10a36 36 0 0 0-10 1.4 40 40 0 0 0-1.3 7.4 57 57 0 0 0 0 9.6h-11v-2a20 20 0 0 0-1.9-9.2q-1.8-3.6-5.4-5.3a20 20 0 0 0-8.7-1.8h-4.2v7.5h4.2q2.7 0 4.3.8 1.5.7 2.2 2.6.6 1.8.7 5.4v2h-12.7v7.6H434v-12.8q0-5-1.6-7.8-1.5-3-4.7-4.1-3.2-1.4-8-1.3a36 36 0 0 0-10 1.4 40 40 0 0 0-1.4 7.4 57 57 0 0 0 0 9.6h-10.9v-4.8q0-4.2-2-7.2t-5.5-4.6a18 18 0 0 0-7.9-1.7q-2.1 0-4.2.4l-4.3.8.7 7a48 48 0 0 1 6.7-.6q4 0 6 1.5 1.7 1.5 1.7 4.4v4.9h-23.9v-5.3q0-5-1.6-7.8-1.6-3-4.8-4.1-3-1.4-8-1.3m-131.7.1q-4.3 0-7.4 1.6-3 1.4-4.6 4.4t-1.6 7.2q0 4.3 1.6 7 1.6 2.9 4.6 4.3t7.4 1.4h3.5v1.6q0 2.3-1.5 3.4-1.4 1.2-4.7 1.2l-3-.2q-1.8 0-4.3-.4l-1.2 7a59 59 0 0 0 8.5 1q4.5 0 7.8-1.4 3.4-1.5 5.3-4.2a11 11 0 0 0 1.9-6.4V283h22.9a15 15 0 0 0 7.9-2q1 .6 2.2 1 2.3 1 4.7 1h13.9v-14l-.3-3.3-1.3-8.6-8.7 1.3a118 118 0 0 1 1.4 10.5v6.6h-5l-1.9-.4-.9-.5q.7-2.7.7-6.2v-8.6h-8.8v8.6q0 3-.4 4.6-.3 1.5-1 2a5 5 0 0 1-2.5.5h-3v-13h-9v13H231V257zm73.8 0v26.6q0 2.7-1 4-1 1.5-2.8 1.5h-2.8l-.2 7.3 3.1.2q3.8 0 6.6-1.7t4.3-4.6 1.6-6.7V257zm58 7.4q2.1 0 3.3.5t1.7 1.7q.4 1.3.4 3.4v5.4h-8a71 71 0 0 1 0-8.6l.2-2.3zm69.3 0q2.2 0 3.4.5t1.6 1.7q.5 1.3.5 3.4v5.4h-8a71 71 0 0 1-.1-8.6l.2-2.3zm-328.1.1H95v10.9h-3.4q-1.7 0-2.7-.3-1-.4-1.6-1.4a9 9 0 0 1-.5-3.5q0-2.6.6-3.7A3 3 0 0 1 89 265a8 8 0 0 1 2.5-.4m127 0h3.5v10.9h-3.5q-1.6 0-2.7-.3-1-.4-1.6-1.4a9 9 0 0 1-.5-3.5q0-2.6.6-3.7a3 3 0 0 1 1.7-1.6 8 8 0 0 1 2.5-.4"/></g>'),
    gb: svg('<rect width="60" height="60" fill="#012169"/><path d="M0 10l60 40M0 50l60-40" stroke="#fff" stroke-width="12"/><path d="M0 10l60 40M0 50l60-40" stroke="#c8102e" stroke-width="5"/><path d="M30 0v60M0 30h60" stroke="#fff" stroke-width="19"/><path d="M30 0v60M0 30h60" stroke="#c8102e" stroke-width="11"/>'),
    spain: svg('<rect width="60" height="60" fill="#aa151b"/><rect y="15" width="60" height="30" fill="#f1bf00"/><path d="M15 25h10v9l-5 3-5-3z" fill="#aa151b" stroke="#fff"/>'),
    portugal: svg('<rect width="60" height="60" fill="#da291c"/><rect width="24" height="60" fill="#046a38"/><circle cx="24" cy="30" r="12" fill="#ffcd00"/><path d="M18 23h12v10l-6 5-6-5z" fill="white" stroke="#da291c" stroke-width="3"/>'),
    sv: cross("#006aa7", "#fecc02"),
    da: cross("#c8102e", "#fff"),
    fi: cross("#fff", "#002f6c"),
    is: cross("#02529c", "#fff", "#dc1e35"),
    en: svg('<rect width="60" height="60" fill="#fff"/><path d="M0 4h60M0 14h60M0 24h60M0 34h60M0 44h60M0 54h60" stroke="#b22234" stroke-width="5"/><path d="M0 0h32v32H0z" fill="#3c3b6e"/><path d="M6 7h2m6 0h2m6 0h2M6 15h2m6 0h2m6 0h2M6 23h2m6 0h2m6 0h2" stroke="#fff" stroke-width="3"/>'),
    es: svg(vertical(['#006847', '#fff', '#ce1126']) + '<path d="M26 36q4 6 8 0M27 27l7 6-6 2z" fill="#876332" stroke="#536d32" stroke-width="2"/>'),
    pt: svg('<rect width="60" height="60" fill="#009b3a"/><path d="M4 30L30 10l26 20-26 20z" fill="#ffdf00"/><circle cx="30" cy="30" r="12" fill="#002776"/><path d="M19 26q12-2 22 9" fill="none" stroke="#fff" stroke-width="3"/>'),
    fr: svg(vertical(['#002395', '#fff', '#ed2939'])),
    it: svg(vertical(['#009246', '#fff', '#ce2b37'])),
    de: svg(stripes(['#151515', '#d00', '#ffce00'])),
    nb: cross("#ba0c2f", "#fff", "#00205b"),
    ru: svg(stripes(['#fff', '#0039a6', '#d52b1e'])),
    zh: svg('<rect width="60" height="60" fill="#de2910"/><path d="m17 10 2.4 7.2H27l-6.2 4.5 2.4 7.3-6.2-4.5-6.2 4.5 2.4-7.3L7 17.2h7.6z" fill="#ffde00"/><g fill="#ffde00"><circle cx="31" cy="10" r="2"/><circle cx="38" cy="17" r="2"/><circle cx="38" cy="26" r="2"/><circle cx="31" cy="33" r="2"/></g>'),
    ja: svg('<rect width="60" height="60" fill="#fff"/><circle cx="30" cy="30" r="16" fill="#bc002d"/>'),
    ko: svg('<rect width="60" height="60" fill="#fff"/><circle cx="30" cy="30" r="13" fill="#cd2e3a"/><path d="M17 30a13 13 0 0 0 26 0c0-7-13-7-13 0s-13 7-13 0" fill="#0047a0"/><g stroke="#111" stroke-width="2.5"><path d="m8 16 9-8m-7 11 9-8m-7 11 9-8M39 48l9-8m-6 11 9-8m-6 11 9-8M8 43l9 8m-7-11 9 8m-7-11 9 8M39 11l9 8m-6-11 9 8m-6-11 9 8"/></g>')
  };

  // AnkiCardsMaker language profiles. Keep the selector, flags, preference
  // hints and Settings preview in sync without fetching any external assets.
  var languages = [];
  var flags = Object.create(null);
  var preferredVoiceNames = Object.create(null);
  var previews = Object.create(null);
  var localeCodes = Object.create(null);
  function language(label, code, flag, names, preview) {
    languages.push({ label: label, code: code });
    flags[code] = flag;
    preferredVoiceNames[code] = names;
    previews[code] = preview;
    localeCodes[code.toLowerCase()] = code;
  }
  language('English (US)', 'en-US', art.en, ['Ava', 'Emma', 'Jenny', 'Aria', 'Guy'], 'A little practice every day.');
  language('English (UK)', 'en-GB', art.gb, ['Sonia', 'Ryan', 'Libby'], 'A little practice every day.');
  language('Spanish (Spain)', 'es-ES', art.spain, ['Elvira', 'Alvaro', 'Abril', 'Ximena'], 'Un poco de práctica cada día.');
  language('Spanish (Mexico)', 'es-MX', art.es, ['Dalia', 'Jorge'], 'Un poco de práctica cada día.');
  language('Korean', 'ko-KR', art.ko, ['SunHi', 'InJoon', 'Hyunsu'], '매일 조금씩 연습하세요.');
  language('Japanese', 'ja-JP', art.ja, ['Nanami', 'Keita', 'Aoi'], '毎日少しずつ練習しましょう。');
  language('Portuguese (Brazil)', 'pt-BR', art.pt, ['Francisca', 'Antonio', 'Thalita'], 'Um pouco de prática todos os dias.');
  language('Portuguese (Portugal)', 'pt-PT', art.portugal, ['Raquel', 'Duarte'], 'Um pouco de prática todos os dias.');
  language('German', 'de-DE', art.de, ['Katja', 'Conrad', 'Amala'], 'Jeden Tag ein wenig üben.');
  language('Norwegian Bokmål', 'nb-NO', art.nb, ['Pernille', 'Finn', 'Iselin'], 'Litt øvelse hver dag.');
  language('Italian', 'it-IT', art.it, ['Elsa', 'Diego', 'Isabella'], 'Un po’ di pratica ogni giorno.');
  language('French', 'fr-FR', art.fr, ['Denise', 'Henri', 'Eloise'], 'Un peu de pratique chaque jour.');
  language('Swedish', 'sv-SE', art.sv, ['Sofie', 'Mattias', 'Hillevi'], 'Lite övning varje dag.');
  language('Danish', 'da-DK', art.da, ['Christel', 'Jeppe'], 'Lidt øvelse hver dag.');
  language('Finnish', 'fi-FI', art.fi, ['Selma', 'Harri', 'Noora'], 'Vähän harjoittelua joka päivä.');
  language('Icelandic', 'is-IS', art.is, ['Gudrun', 'Gunnar'], 'Smá æfing á hverjum degi.');
  language('Polish', 'pl-PL', art.pl, ['Agnieszka', 'Marek', 'Zofia'], 'Trochę ćwiczeń każdego dnia.');
  language('Arabic', 'ar-SA', art.ar, ['Zariyah', 'Hamed'], 'القليل من التدريب كل يوم.');
  language('Russian', 'ru-RU', art.ru, ['Svetlana', 'Dmitry'], 'Немного практики каждый день.');
  language('Mandarin Chinese', 'zh-CN', art.zh, ['Xiaoxiao', 'Yunxi'], '每天练习一点。');

  var baseLocales = Object.create(null);
  languages.forEach(function (entry) {
    var base = entry.code.split('-')[0];
    if (!baseLocales[base]) baseLocales[base] = entry.code;
  });
  // Course shorthand stays stable even if the language menu is reordered.
  baseLocales.en = 'en-US';
  baseLocales.es = 'es-MX';

  // Bare field tags use a default region. Engine voices with only a language
  // code must keep their unspecified region during voice ranking.
  function fieldLocale(tag) {
    return normalizeLocale(tag) || baseLocales[String(tag || '').trim().toLowerCase()] || '';
  }

  Object.assign(localeCodes, { nb: 'nb-NO', no: 'nb-NO', 'no-no': 'nb-NO', pl: 'pl-PL', ar: 'ar-SA' });
  function normalizeLocale(tag) {
    var key = String(tag || '').trim().replace(/_/g, '-').toLowerCase();
    return localeCodes[key] || '';
  }

  var sampleRows = [
    ['the cause', 'die Ursache', 'What was the cause of the delay?'],
    ['the choice', 'die Wahl', 'You always have a choice.'],
    ['the experience', 'die Erfahrung', 'It was a valuable experience.'],
    ['the freedom', 'die Freiheit', 'Freedom requires responsibility.'],
    ['the habit', 'die Gewohnheit', 'Reading became a daily habit.'],
    ['the knowledge', 'das Wissen', 'Knowledge grows when it is shared.'],
    ['the opinion', 'die Meinung', 'Everyone may express an opinion.'],
    ['the reason', 'der Grund', 'There is a reason for the change.'],
    ['the result', 'das Ergebnis', 'The result exceeded expectations.'],
    ['the truth', 'die Wahrheit', 'The truth eventually came out.'],
    ['the value', 'der Wert', 'The value is difficult to measure.'],
    ['the way', 'der Weg', 'We found a better way forward.'],
    ['the world', 'die Welt', 'The world is full of languages.']
  ];

  var sampleFrench = [
    ['to learn', 'apprendre', 'I learn something new each day.'],
    ['to understand', 'comprendre', 'Do you understand the question?'],
    ['to remember', 'se souvenir', 'Try to remember this phrase.'],
    ['to speak', 'parler', 'We speak three languages.'],
    ['to write', 'écrire', 'She likes to write by hand.']
  ];

  var sampleData = '#separator:pipe #html:true #notetype column:1 #deck column:2 ' +
    sampleRows.map(function (row) {
      return 'Basic|Languages::German::Core Nouns|' + row.join('↑');
    }).join('↓') + '↓' +
    sampleFrench.map(function (row) {
      return 'Basic|Languages::French::Core Verbs|' + row.join('↑');
    }).join('↓');

  var themes = [
    { id: 'default', name: 'Default', tokens: {} },
    { id: 'ocean', name: 'Ocean', tokens: {
      '--ink': '#122a38', '--ink-2': '#405a68', '--ink-3': '#526a78', '--paper': '#f1f8fb', '--surface-soft': '#eaf3f7',
      '--line': '#cddde5', '--line-strong': '#9fb9c7', '--blue': '#146b8c', '--blue-dark': '#0d526c', '--blue-soft': '#e3f3f8',
      '--teal': '#076f68', '--teal-soft': '#e0f3ee', '--accent-light': '#64b7d4', '--accent-rgb': '20, 107, 140', '--teal-rgb': '8, 126, 118', '--nav-rgb': '7, 34, 48', '--nav-muted': '#b9d5df', '--shadow-rgb': '18, 42, 56'
    } },
    { id: 'forest', name: 'Forest', tokens: {
      '--ink': '#192c23', '--ink-2': '#435c4e', '--ink-3': '#566e5f', '--paper': '#f3f7f1', '--surface-soft': '#edf3e9',
      '--line': '#d1dece', '--line-strong': '#a3b99f', '--blue': '#28734a', '--blue-dark': '#1e5839', '--blue-soft': '#e6f3e9',
      '--teal': '#256d52', '--teal-soft': '#e6f2e8', '--accent-light': '#79b489', '--accent-rgb': '40, 115, 74', '--teal-rgb': '37, 109, 82', '--nav-rgb': '19, 40, 30', '--nav-muted': '#c0d2c4', '--shadow-rgb': '25, 44, 35'
    } },
    { id: 'lavender', name: 'Lavender', tokens: {
      '--ink': '#2c213e', '--ink-2': '#62516e', '--ink-3': '#6c5c78', '--paper': '#f8f5fc', '--surface-soft': '#f0ebf7',
      '--line': '#ddd3eb', '--line-strong': '#b9a7cf', '--blue': '#7250b8', '--blue-dark': '#59398f', '--blue-soft': '#f0eafa',
      '--teal': '#4e6d65', '--teal-soft': '#e7f1ed', '--accent-light': '#b29ad8', '--accent-rgb': '114, 80, 184', '--teal-rgb': '78, 109, 101', '--nav-rgb': '36, 28, 55', '--nav-muted': '#d0c3df', '--shadow-rgb': '44, 33, 62'
    } },
    { id: 'warm-neutral', name: 'Warm Neutral', tokens: {
      '--ink': '#332a23', '--ink-2': '#655549', '--ink-3': '#746252', '--paper': '#f9f5ef', '--surface': '#fffdf9eb', '--surface-strong': '#fffdf9', '--surface-soft': '#f3ede4',
      '--line': '#ddd0c2', '--line-strong': '#b5a18e', '--blue': '#8a5839', '--blue-dark': '#6a3f28', '--blue-soft': '#f6ece1',
      '--teal': '#476b57', '--teal-soft': '#e8f0e5', '--accent-light': '#c99e76', '--accent-rgb': '138, 88, 57', '--teal-rgb': '71, 107, 87', '--nav-rgb': '44, 33, 26', '--nav-muted': '#d7c6b7', '--shadow-rgb': '51, 42, 35'
    } },
    { id: 'arctic-ice', name: 'Arctic Ice', tokens: {
      '--page-gradient': 'linear-gradient(130deg, #edf6ff 0%, #e9f8f8 50%, #dff4ee 100%)',
      '--ink': '#163340', '--ink-2': '#405c68', '--ink-3': '#526d77', '--paper': '#eef8fb', '--surface': '#fcfefff2', '--surface-strong': '#fcfeff', '--surface-soft': '#e8f3f5',
      '--line': '#cadfe5', '--line-strong': '#9ab7c1', '--blue': '#086b83', '--blue-dark': '#075367', '--blue-soft': '#ddf3f6',
      '--teal': '#076e66', '--teal-soft': '#dff5ef', '--accent-light': '#6dc4ce', '--accent-rgb': '8, 107, 131', '--teal-rgb': '7, 110, 102', '--nav-rgb': '10, 36, 49', '--nav-muted': '#bed6df', '--shadow-rgb': '22, 51, 64'
    } },
    { id: 'golden-sunset', name: 'Golden Sunset', tokens: {
      '--page-gradient': 'linear-gradient(125deg, #f9e8ef 0%, #fbeadf 50%, #fbf1d5 100%)',
      '--ink': '#3c2c31', '--ink-2': '#6a4d50', '--ink-3': '#795e60', '--paper': '#fff5ef', '--surface': '#fffdfaf2', '--surface-strong': '#fffdfa', '--surface-soft': '#faeee7',
      '--line': '#e8d3c8', '--line-strong': '#c4a293', '--blue': '#99513e', '--blue-dark': '#773d30', '--blue-soft': '#fbe9de',
      '--teal': '#6e6540', '--teal-soft': '#f4efdc', '--accent-light': '#e8ac93', '--accent-rgb': '153, 81, 62', '--teal-rgb': '148, 116, 58', '--nav-rgb': '53, 33, 38', '--nav-muted': '#dfc9c8', '--shadow-rgb': '60, 44, 49'
    } },
    { id: 'lavender-dream', name: 'Lavender Dream', tokens: {
      '--page-gradient': 'linear-gradient(135deg, #eee7fa 0%, #eaeafb 50%, #e1f0fa 100%)',
      '--ink': '#2b2948', '--ink-2': '#575372', '--ink-3': '#696581', '--paper': '#f5f3fc', '--surface': '#fefcfff2', '--surface-strong': '#fefcff', '--surface-soft': '#eeebf7',
      '--line': '#d9d4eb', '--line-strong': '#b3a9d0', '--blue': '#6653ac', '--blue-dark': '#4e3e88', '--blue-soft': '#ece7fa',
      '--teal': '#446d7c', '--teal-soft': '#e5f1f6', '--accent-light': '#b3a4df', '--accent-rgb': '102, 83, 172', '--teal-rgb': '68, 109, 124', '--nav-rgb': '32, 30, 55', '--nav-muted': '#ccc8e3', '--shadow-rgb': '43, 41, 72'
    } },
    { id: 'mint-serenity', name: 'Mint Serenity', tokens: {
      '--page-gradient': 'linear-gradient(125deg, #f2f3e5 0%, #e6f3e9 48%, #dff2ef 100%)',
      '--ink': '#203a32', '--ink-2': '#486257', '--ink-3': '#5a7167', '--paper': '#f1f8f1', '--surface': '#fdfef9f2', '--surface-strong': '#fdfef9', '--surface-soft': '#e9f2e9',
      '--line': '#cddfd3', '--line-strong': '#9ebbad', '--blue': '#286e59', '--blue-dark': '#1e5445', '--blue-soft': '#e0f2e9',
      '--teal': '#286b66', '--teal-soft': '#dff2ef', '--accent-light': '#96c7b4', '--accent-rgb': '40, 110, 89', '--teal-rgb': '40, 107, 102', '--nav-rgb': '22, 44, 37', '--nav-muted': '#c2d9cc', '--shadow-rgb': '32, 58, 50'
    } },
    { id: 'midnight-aurora', name: 'Midnight Aurora', tokens: {
      '--app-color-scheme': 'dark', '--page-gradient': 'linear-gradient(130deg, #101b31 0%, #122c35 52%, #26223e 100%)',
      '--ink': '#e8edf7', '--ink-2': '#bbc8dc', '--ink-3': '#a3b3cb', '--paper': '#101b2c', '--surface': '#17263bf5', '--surface-strong': '#1a2a40', '--surface-soft': '#20334b',
      '--line': '#344a63', '--line-strong': '#607993', '--blue': '#8cbbfa', '--blue-dark': '#afd1ff', '--blue-soft': '#263f60', '--on-accent': '#101d30',
      '--teal': '#86dbcc', '--teal-soft': '#193e40', '--success': '#8ad9b6', '--success-soft': '#1c3d36', '--success-rgb': '138, 217, 182',
      '--danger': '#ffb1bf', '--danger-soft': '#492b3b', '--danger-rgb': '255, 177, 191', '--warning': '#f5cf8b', '--warning-soft': '#403824', '--warning-border': '#ae8b51',
      '--accent-light': '#c3b2f0', '--accent-rgb': '140, 187, 250', '--teal-rgb': '78, 167, 157', '--nav-rgb': '11, 20, 36', '--nav-muted': '#b7c8e1', '--shadow-rgb': '4, 10, 22'
    } }
  ];

  var usefulLetters = {
    'en-US': [], 'en-GB': [],
    'es-ES': ['á', 'é', 'í', 'ó', 'ú', 'ü', 'ñ', '¿', '¡'],
    'de-DE': ['ä', 'ö', 'ü', 'ß'],
    'pt-BR': ['ã', 'õ', 'â', 'ê', 'ô', 'à', 'ç'],
    'nb-NO': ['æ', 'ø', 'å'],
    'sv-SE': ['å', 'ä', 'ö'],
    'da-DK': ['æ', 'ø', 'å'],
    'fi-FI': ['ä', 'ö', 'å'],
    'is-IS': ['á', 'ð', 'é', 'í', 'ó', 'ú', 'ý', 'þ', 'æ', 'ö'],
    'pl-PL': ['ą', 'ć', 'ę', 'ł', 'ń', 'ó', 'ś', 'ź', 'ż'],
    'ar-SA': ['آ', 'أ', 'إ', 'ؤ', 'ئ', 'ء', 'ة', 'ى', '،', '؟'],
    'ru-RU': ['ё'],
    'it-IT': ['à', 'è', 'é', 'ì', 'ò', 'ù'],
    'fr-FR': ['à', 'â', 'æ', 'ç', 'è', 'é', 'ê', 'ë', 'î', 'ï', 'ô', 'œ', 'ù', 'û', 'ü', 'ÿ']
  };
  usefulLetters['es-MX'] = usefulLetters['es-ES'];
  usefulLetters['pt-PT'] = usefulLetters['pt-BR'];

  var icons = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z" fill="currentColor"/></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 12s3-5 8.5-5 8.5 5 8.5 5-3 5-8.5 5-8.5-5-8.5-5Z" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12" r="2.2" stroke="currentColor" stroke-width="1.7"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 4 20 20M10.2 7.2A9.9 9.9 0 0 1 12 7c5.5 0 8.5 5 8.5 5a12.9 12.9 0 0 1-2.2 2.7M14.3 16.7c-.7.2-1.5.3-2.3.3-5.5 0-8.5-5-8.5-5a13 13 0 0 1 3-3.3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M10.2 10.2a2.5 2.5 0 0 0 3.6 3.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    chevronRight: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9.5 7 5 5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  Bellasprak.config = {
    languages: languages, normalizeLocale: normalizeLocale, fieldLocale: fieldLocale, flags: flags,
    preferredVoiceNames: preferredVoiceNames, previews: previews,
    sampleData: sampleData, themes: themes, usefulLetters: usefulLetters, icons: icons
  };
}(window.Bellasprak = window.Bellasprak || {}));
