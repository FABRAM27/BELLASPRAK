(function (Bellasprak) {
  'use strict';

  function createSpeech(options) {
    var state = options.state;
    var els = options.els;
    var getCurrentChunk = options.getCurrentChunk;
    var showToast = options.showToast;
    var stripHtml = Bellasprak.content.stripHtml;
    var escapeHtml = Bellasprak.content.escapeHtml;
    var icons = Bellasprak.config.icons;
    var preferredVoiceNames = Bellasprak.config.preferredVoiceNames;
    var availableVoices = [];
    var android = Bellasprak.android;
    var stopWaiting;
    var retryTimer;

    function engine() {
      try { return android || window.speechSynthesis; }
      catch (error) { return null; }
    }

    // Field labels use the fixed registry, but an engine can offer additional
    // regional voices, such as fr-CA and es-419. Reject malformed voice tags.
    function voiceLocale(tag) {
      var known = Bellasprak.config.normalizeLocale(tag);
      if (known) return known;
      try { return Intl.getCanonicalLocales(String(tag || '').trim().replace(/_/g, '-'))[0] || ''; }
      catch (error) { return ''; }
    }

    function languageFamily(locale) {
      return locale.split('-')[0];
    }

    function quality(voice) {
      var description = [voice.name, voice.voiceURI, voice.quality].join(' ');
      if (/(^|[^a-z])natural([^a-z]|$)|neural\d*([^a-z]|$)/i.test(description) || /^very[ _-]?high$/i.test(voice.quality) || voice.quality >= 500) return 0;
      if (/enhanced|high[ _-]?quality|premium/i.test(description) || /^high$/i.test(voice.quality) || voice.quality >= 400) return 1;
      return 2;
    }

    function regionOrder(locale, requested, manual) {
      if (manual && locale === requested) return -1;
      var language = languageFamily(requested);
      var region = locale.split('-').slice(1).find(function (part) { return /^[A-Z]{2}$|^\d{3}$/.test(part); });
      if (language === 'en') return region === 'US' ? 0 : region === 'GB' ? 1 : 2;
      if (language === 'es') {
        if (region === 'MX') return 0;
        if (/^(419|AR|BO|CL|CO|CR|CU|DO|EC|GT|HN|NI|PA|PE|PR|PY|SV|UY|VE)$/.test(region)) return 1;
        return region === 'ES' ? 2 : 3;
      }
      return locale === requested ? 0 : 1;
    }

    function local(voice) {
      return voice.localService === true && !voice.networkRequired && !voice.requiresNetwork;
    }

    function available(voice) {
      return voice && voice.installed !== false && voice.available !== false &&
        !voice.paidOnly && !voice.paid && !voice.isPaid && !voice.requiresPayment && !voice.requiresSubscription &&
        !/\b(paid([- ]?only)?|subscription required|requires subscription|not installed|uninstalled)\b/i.test(voice.name);
    }

    function rankedVoices(locale, settings) {
      var requested = voiceLocale(locale);
      var language = languageFamily(requested);
      if (!language) return [];
      var localOnly = settings.localOnly || (window.navigator && window.navigator.onLine === false);
      var ranked = [];
      availableVoices.forEach(function (voice, index) {
        if (!available(voice) || (localOnly && !local(voice))) return;
        if (settings.excludeName && voice.name === settings.excludeName) return;
        var tag = voiceLocale(voice.lang);
        if (languageFamily(tag) !== language) return;
        var names = preferredVoiceNames[tag] || [];
        var name = String(voice.name || '').toLowerCase();
        var hint = names.findIndex(function (candidate) { return name.includes(candidate.toLowerCase()); });
        ranked.push({
          voice: voice,
          quality: quality(voice),
          region: regionOrder(tag, requested, settings.manual !== false),
          local: local(voice),
          hint: hint < 0 ? Number.MAX_SAFE_INTEGER : hint,
          index: index
        });
      });
      ranked.sort(function (a, b) {
        return a.quality - b.quality || a.region - b.region || Number(b.local) - Number(a.local) ||
          a.hint - b.hint || a.index - b.index;
      });
      return ranked.map(function (entry) { return entry.voice; });
    }

    function selectBestVoice(locale, settings) {
      return rankedVoices(locale, settings || {})[0] || null;
    }

    function renderVoiceOptions() {
      refreshVoices();
      var voices = rankedVoices(els.previewLanguage.value, {});
      var preferred = voices[0];
      if (preferred) {
        els.voiceDescription.textContent = 'Automatic choice: ' + preferred.name + ' · ' + preferred.lang +
          '. Natural and high-quality voices take priority.';
      } else if (!availableVoices.length) {
        els.voiceDescription.textContent = 'No voices are listed. Listen will try the system default for this language.';
      } else {
        els.voiceDescription.textContent = 'No compatible voice is ready. Check the connection and installed language data.';
      }
      els.voiceList.innerHTML = voices.length ? voices.map(function (voice, index) {
        return '<li>' + (index === 0 ? 'Preferred: ' : '') + escapeHtml(voice.name) + ' · ' + escapeHtml(voice.lang) + '</li>';
      }).join('') : '<li>No voices currently listed for this language.</li>';
    }

    function refreshVoices() {
      try {
        var synthesis = engine();
        availableVoices = synthesis && synthesis.getVoices ? Array.from(synthesis.getVoices() || []) : [];
      } catch (error) { availableVoices = []; }
      return availableVoices;
    }

    function waitForVoices(locale, maximumWait) {
      refreshVoices();
      if (selectBestVoice(locale)) return Promise.resolve();
      var started = Date.now();
      return new Promise(function (resolve) {
        stopWaiting = function () {
          window.clearInterval(timer);
          stopWaiting = null;
          resolve();
        };
        var timer = window.setInterval(function () {
          refreshVoices();
          if (selectBestVoice(locale) || Date.now() - started >= maximumWait) stopWaiting();
        }, 120);
      });
    }

    function updateRowButton(button, active) {
      if (!button.hasAttribute('data-speak-row')) return;
      button.innerHTML = active ? icons.stop : icons.play;
      var label = button.getAttribute('aria-label') || 'Play pronunciation';
      button.setAttribute('aria-label', label.replace(/^(Play|Stop)\b/, active ? 'Stop' : 'Play'));
      button.title = active ? 'Stop pronunciation' : 'Play pronunciation';
    }

    function clearSpeechButton() {
      if (!state.speechButton) return;
      updateRowButton(state.speechButton, false);
      state.speechButton.classList.remove('is-loading', 'is-speaking');
      state.speechButton.setAttribute('aria-pressed', 'false');
      state.speechButton.setAttribute('aria-busy', 'false');
    }

    function updateSpeechPresentation() {
      var previewActive = state.speechButton === els.previewVoiceButton;
      els.previewVoiceButton.textContent = previewActive ? 'Stop' : 'Listen';
      els.previewVoiceButton.setAttribute('aria-pressed', String(previewActive));
      els.practiceTableHead.querySelectorAll('[data-speak-column]').forEach(function (button) {
        var active = state.speechButton === button;
        var name = button.dataset.columnName;
        button.innerHTML = active ? icons.stop : icons.play;
        button.title = (active ? 'Stop column audio' : 'Play entire column') + ' · ' + name;
        button.setAttribute('aria-label', active ? 'Stop ' + name + ' column audio' : 'Play entire ' + name + ' column in this group');
        button.setAttribute('aria-pressed', String(active));
      });
      els.practiceTable.querySelectorAll('[data-practice-field]').forEach(function (cell) {
        cell.classList.toggle('is-audio-active', state.speechColumn !== null && Boolean(state.speechButton) && Number(cell.dataset.practiceField) === state.speechColumn);
      });
    }

    function finishSpeech() {
      clearSpeechButton();
      state.speechButton = null;
      state.speechUtterance = null;
      state.speechColumn = null;
      updateSpeechPresentation();
    }

    function cancelSpeech() {
      state.speechToken += 1;
      if (stopWaiting) stopWaiting();
      window.clearTimeout(retryTimer);
      try {
        var synthesis = engine();
        if (synthesis && typeof synthesis.cancel === 'function') synthesis.cancel();
      } catch (error) { /* Stale callbacks are already invalidated. */ }
      finishSpeech();
    }

    function fieldSpeech(record, fieldIndex) {
      if (options.getFieldSpeech) return options.getFieldSpeech(record, fieldIndex);
      return {
        text: stripHtml(record.fields[fieldIndex] || ''),
        locale: state.fields[fieldIndex].language,
        manual: true
      };
    }

    function speakable(item) {
      return item && item.text && item.locale;
    }

    function speakField(localIndex, fieldIndex, button) {
      var record = getCurrentChunk()[localIndex];
      if (!record) return;
      var item = fieldSpeech(record, fieldIndex);
      if (!speakable(item)) return;
      state.lastSpeech = { row: localIndex, field: fieldIndex, id: record.id };
      return playQueue([item], button);
    }

    function speakColumn(fieldIndex, button) {
      if (!state.fields[fieldIndex] || !state.fields[fieldIndex].enabled) return;
      var items = getCurrentChunk().map(function (record) { return fieldSpeech(record, fieldIndex); }).filter(speakable);
      if (!items.length) {
        showToast('This column has no text to read in the current group.', 'info');
        return;
      }
      return playQueue(items, button);
    }

    function playSpeech(text, locale, button, sequence) {
      var items = (sequence || [text]).map(function (value) {
        return { text: value, locale: locale, manual: true };
      }).filter(speakable);
      if (items.length) return playQueue(items, button);
    }

    async function playQueue(queue, button) {
      var stopping = state.speechButton === button;
      cancelSpeech();
      if (stopping) return;
      var synthesis = engine();
      var Utterance = android ? android.Utterance : window.SpeechSynthesisUtterance;
      if (!synthesis || typeof synthesis.speak !== 'function' || typeof Utterance !== 'function') {
        showToast('Speech playback is not supported in this browser.', 'error');
        return;
      }
      var token = state.speechToken;
      var queueIndex = 0;
      // A failed online engine should not force a different language offline.
      var localOnly = new Set();
      var warned = false;
      state.speechButton = button;
      state.speechColumn = button.hasAttribute('data-speak-column') ? Number(button.dataset.speakColumn) : null;
      updateRowButton(button, true);
      button.classList.add('is-loading');
      button.setAttribute('aria-pressed', 'true');
      button.setAttribute('aria-busy', 'true');
      updateSpeechPresentation();
      await waitForVoices(queue[0].locale, 960);

      function startUtterance() {
        if (token !== state.speechToken || state.speechButton !== button) return;
        refreshVoices();
        // Only a completely empty inventory permits a request to the system
        // default. Never substitute a known incompatible or unavailable voice.
        while (queueIndex < queue.length) {
          var item = queue[queueIndex];
          var language = languageFamily(voiceLocale(item.locale));
          var voice = selectBestVoice(item.locale, {
            localOnly: localOnly.has(language),
            manual: item.manual === true
          });
          if (voice || (language && !availableVoices.length && !localOnly.has(language))) break;
          if (!warned) showToast('No compatible voice is available for ' + item.locale + '.', 'info');
          warned = true;
          queueIndex += 1;
        }
        if (queueIndex === queue.length) return finishSpeech();

        var utterance = new Utterance(item.text);
        utterance.lang = voiceLocale(voice ? voice.lang : item.locale);
        utterance.rate = options.getPreferences().rate;
        utterance.pitch = 1;
        utterance.volume = 1;
        if (voice) utterance.voice = voice;
        state.speechUtterance = utterance;

        function current() {
          return token === state.speechToken && state.speechUtterance === utterance;
        }
        utterance.onstart = function () {
          if (!current()) return;
          button.classList.remove('is-loading');
          button.classList.add('is-speaking');
          button.setAttribute('aria-busy', 'false');
        };

        utterance.onend = function () {
          if (!current()) return;
          queueIndex += 1;
          if (queueIndex < queue.length) startUtterance();
          else finishSpeech();
        };

        utterance.onerror = function (event) {
          if (!current()) return;
          if (event.error === 'canceled' || event.error === 'interrupted') { finishSpeech(); return; }

          if (voice && !local(voice) && !localOnly.has(language) && event.error !== 'not-allowed') {
            state.speechUtterance = null;
            localOnly.add(language);
            button.classList.remove('is-speaking');
            button.classList.add('is-loading');
            retryTimer = window.setTimeout(startUtterance, 80);
            return;
          }

          finishSpeech();
          showToast('Speech could not start for this language.', 'error');
        };

        try {
          synthesis.speak(utterance);
        } catch (error) {
          utterance.onerror({ error: 'synthesis-failed' });
        }
      }

      startUtterance();
    }

    return { cancelSpeech: cancelSpeech, speakField: speakField, speakColumn: speakColumn, playSpeech: playSpeech, refreshVoices: refreshVoices, renderVoiceOptions: renderVoiceOptions, selectBestVoice: selectBestVoice };
  }

  Bellasprak.speech = { create: createSpeech };
}(window.Bellasprak = window.Bellasprak || {}));
