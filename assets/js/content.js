(function (Bellasprak) {
  'use strict';

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function escapeAttr(value) {
    return escapeHtml(value).replace(/\n/g, ' ');
  }

  function sanitizedRoot(value) {
    var parser = new DOMParser();
    var doc = parser.parseFromString('<div>' + String(value == null ? '' : value) + '</div>', 'text/html');
    var root = doc.body.firstElementChild;
    var allowed = ['B', 'STRONG', 'I', 'EM', 'U', 'BR', 'SPAN', 'DIV', 'P', 'UL', 'OL', 'LI', 'SUB', 'SUP', 'SMALL', 'MARK', 'RUBY', 'RT', 'RB'];
    var nodes = Array.prototype.slice.call(root.querySelectorAll('*'));

    nodes.forEach(function (node) {
      if (allowed.indexOf(node.tagName) === -1) {
        node.replaceWith(doc.createTextNode(node.textContent || ''));
        return;
      }

      Array.prototype.slice.call(node.attributes).forEach(function (attribute) {
        if (attribute.name !== 'lang' && attribute.name !== 'dir') {
          node.removeAttribute(attribute.name);
        }
      });
    });

    return root;
  }

  function sanitizeHtml(value) {
    return sanitizedRoot(value).innerHTML;
  }

  function readableText(root) {
    root.querySelectorAll('br, div, p, li').forEach(function (node) { node.after(' '); });
    return root.textContent.replace(/\s+/g, ' ').trim();
  }

  function stripHtml(value) {
    return readableText(sanitizedRoot(value));
  }

  // Interpret only a recognized leading locale. Later bullets, punctuation
  // and literal angle brackets in plain-text files belong to the learner.
  function readCell(record, index) {
    var value = record.fields[index] || '';
    var fieldLocale = Bellasprak.config.fieldLocale;
    var root = record.html !== false && /[<&]/.test(value) ? sanitizedRoot(value) : null;
    var first = root && document.createTreeWalker(root, NodeFilter.SHOW_TEXT).nextNode();
    var leading = first ? first.data : value;
    var bullet = leading.indexOf('•');
    var tag = bullet > 0 ? fieldLocale(leading.slice(0, bullet)) : '';
    if (tag) {
      if (first) first.data = leading.slice(bullet + 1).trimStart();
      else value = leading.slice(bullet + 1).trim();
    } else if (root && root.childElementCount === 1 && root.firstElementChild.textContent.trim() === root.textContent.trim()) {
      tag = fieldLocale(root.firstElementChild.lang);
    }
    if (!tag && record.sourceId && index < 2) {
      var pair = record.sourceId.split('•', 3);
      if (pair.length === 3 && fieldLocale(pair[0]) && fieldLocale(pair[1])) tag = fieldLocale(pair[index]);
    }
    return {
      tag: tag,
      html: root ? root.innerHTML : escapeHtml(value),
      text: root ? readableText(root) : value.trim()
    };
  }

  function normalizeAnswer(value) {
    return stripHtml(value)
      .normalize('NFC')
      .toLocaleLowerCase()
      .replace(/[“”„]/g, '"')
      .replace(/[‘’]/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
  }

  function normalizeUploadedText(text) {
    // A line break inside a quoted field is data. Keep it until CSV decoding.
    return String(text || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  }

  function readPreamble(text) {
    var headers = Object.create(null);
    var lines = text.split('\n');
    var i = 0;
    for (; i < lines.length; i += 1) {
      var rest = lines[i].trim();
      if (!rest) continue;
      if (rest.charAt(0) !== '#') break;
      // The original Bellasprak paste format has all directives and the first
      // record on one line. Anki normally puts each directive on its own line.
      while (rest.charAt(0) === '#') {
        var entry = /^#([a-z]+(?: +column)?)\s*:\s*(.*)$/i.exec(rest);
        if (!entry) { rest = ''; break; }
        var key = entry[1].toLowerCase().replace(/ +/g, ' ');
        var value = entry[2];
        var boundary = /^(?:separator|html)$| column$/.test(key)
          ? value.search(/\s/) : value.search(/\s+#[a-z]+(?: +column)?\s*:/i);
        headers[key] = boundary < 0 ? value : value.slice(0, boundary);
        rest = boundary < 0 ? '' : value.slice(boundary).trimStart();
      }
      if (rest) { lines[i] = rest; break; }
    }
    return { headers: headers, data: lines.slice(i).join('\n') };
  }

  function separatorFor(header, data) {
    if (header) {
      var named = { pipe: '|', tab: '\t', '\\t': '\t', comma: ',', semicolon: ';', colon: ':', space: ' ' };
      if (Object.hasOwn(named, header.toLowerCase())) return named[header.toLowerCase()];
      if (header.length === 1) return header;
      throw new Error('Unsupported Anki separator. Use a single character or a named separator.');
    }
    // Prefer structural delimiters over commas in sentences.
    var sample = data.slice(0, 32768).replace(/"(?:[^"]|"")*"/g, '');
    var first = sample.split('\n').find(function (line) { return /[\t|;,]/.test(line); });
    return first ? ['\t', '|', ';', ','].find(function (separator) { return first.includes(separator); }) : '';
  }

  function readRows(data, separator) {
    var rows = [], row = [], field = '';
    var quoted = false, errors = 0;
    for (var i = 0; i <= data.length; i += 1) {
      var ch = data[i];
      if (quoted) {
        if (ch === undefined) { errors += 1; break; }
        if (ch !== '"') field += ch;
        else if (data[i + 1] === '"') { field += '"'; i += 1; }
        else quoted = false;
      } else if (ch === '"' && !field) {
        quoted = true;
      } else if (ch === separator) {
        row.push(field);
        field = '';
      } else if (ch === undefined || ch === '\n' || (separator === '|' && ch === '↓')) {
        if (row.length || field.trim()) {
          row.push(field);
          rows.push(row);
        }
        row = [];
        field = '';
      } else if (ch === '#' && !row.length && !field) {
        // Ignore comments at the start of a record, never inside a quoted cell.
        var next = data.indexOf('\n', i);
        if (next === -1) break;
        i = next;
      } else field += ch;
    }
    return { rows: rows, errors: errors };
  }

  function columnKey(name) {
    return name.trim().toLowerCase().replace(/[ _-]/g, '');
  }

  function tagged(value) {
    return /^[a-z]{2,3}(?:[-_]\w+)*•/i.test(value);
  }

  function courseFields(noteType, values, courseFile) {
    if (noteType) return /^LL[12]$/i.test(noteType);
    var first = values[0] || '';
    // Course IDs can start with a locale too. A tagged word or sentence by
    // itself is a practice field, even when the next two fields have tags.
    if (/^[a-z]{2,3}(?:[-_]\w+)*•(?:en|[a-z]{2,3}[-_]\w+|[\w-]+_U\d+_L\d+)•\S+$/i.test(first)) return true;
    if (tagged(first)) return false;
    return courseFile || (tagged(values[1]) && tagged(values[2])) ||
      /^(?:id(?:[-_:].+|\d+)?|(?:w|q|ex)[-_]?\d+|\d+|[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12})$/i.test(first);
  }

  var importSequence = 0;

  function parseData(raw, fileName) {
    var source = readPreamble(normalizeUploadedText(raw));
    if (!source.data.trim()) throw new Error('Add Anki data before parsing.');
    var headers = source.headers;
    var separator = separatorFor(headers.separator, headers.columns || source.data);
    var result = readRows(source.data, separator);
    var rows = result.rows;
    var labels = headers.columns ? readRows(headers.columns, separator).rows[0] : null;
    var first = rows[0] || [];
    var keys = first.map(columnKey);
    if (!labels && rows.length > 1 && ((keys.includes('front') && keys.includes('back')) ||
        (keys.includes('deck') && (keys.includes('id') || keys.includes('notetype'))))) {
      labels = rows.shift();
    }

    // Anki numbers special columns from one. Neither metadata nor the course's
    // permanent ID should be a visible practice field.
    var roles = Object.create(null);
    var labelKeys = labels ? labels.map(columnKey) : [];
    ['deck', 'notetype', 'guid', 'tags', 'id'].forEach(function (role) {
      var key = role + ' column';
      if (key in headers) {
        var column = Number(headers[key]);
        if (!Number.isSafeInteger(column) || column < 1) throw new Error('Invalid Anki ' + key + '.');
        roles[role] = column - 1;
      } else if (labels) {
        var index = labelKeys.indexOf(role);
        if (index >= 0) roles[role] = index;
      }
    });
    var fallback = String(fileName || '').split(/[\\/]/).pop().replace(/\.[^.]+$/, '').trim();
    var sample = rows.find(function (row) { return row.length >= 3; }) || rows[0] || [];
    var courseFile = /^(?:Vocabulary|Examples|Questions)$/i.test(fallback);
    if (!labels && !headers.deck && !Object.keys(roles).length && sample.length >= 3) {
      // A pipe by itself is ambiguous. A known native note type, deck path
      // or field separator takes priority over a suggestive filename.
      var pipe = separator === '|' && !headers.notetype;
      var nativeHint = /^(?:Basic(?:\s+.*)?|Cloze|Image Occlusion|LL[12])$/i.test(sample[0].trim()) ||
        sample[1].includes('::') || sample.slice(2).some(function (cell) { return cell.includes('↑'); });
      var courseHint = courseFields(headers.notetype, sample, courseFile && sample.length === 4);
      var legacyPaste = !fallback && !courseHint && !sample.some(tagged);
      if (pipe && (nativeHint || legacyPaste)) {
        roles.notetype = 0;
        roles.deck = 1;
      } else if (sample.length === 4 && (courseHint || sample[3].includes('::'))) {
        roles.deck = 3;
      }
    }
    var nativeLayout = roles.notetype === 0 && roles.deck === 1;
    var nativeFields = nativeLayout && separator === '|' && !labels && Object.keys(roles).length === 2;
    var metadata = Object.values(roles);
    var parsed = [];
    var maxFields = 0;
    var widths = new Set();
    var prefix = 'row-' + Date.now().toString(36) + '-' + (++importSequence) + '-';
    rows.forEach(function (row, index) {
      var deck = (roles.deck === undefined ? headers.deck || fallback || 'Imported' : row[roles.deck] || '').trim();
      var noteType = (roles.notetype === undefined ? headers.notetype || '' : row[roles.notetype] || '').trim();
      var fields = [], fieldNames = [];
      if (nativeFields) {
        var values = row.slice(2);
        var joined = values.join('|');
        fields = (joined.includes('↑') ? joined.split('↑') : values).map(function (value) { return value.trim(); });
      } else {
        row.forEach(function (value, i) {
          if (metadata.includes(i)) return;
          fields.push(value);
          if (labels) fieldNames.push((labels[i] || '').trim());
        });
      }
      var sourceId = row[roles.id];
      // A normal Anki export can also include the note type, GUID or tags
      // before the three LL fields. Read the ID only after removing metadata.
      var course = !labels && roles.id === undefined && fields.length === 3 &&
        courseFields(noteType, fields, courseFile && row.length === 4 && roles.deck === 3);
      if (course) sourceId = fields.shift();
      if (!noteType && sourceId && tagged(fields[0]) && tagged(fields[1])) noteType = 'LL2';
      if (!deck || !fields.length || ((course || roles.id !== undefined) && !(sourceId || '').trim()) ||
          (row.length === 1 && rows.length === 1 && !fallback && !labels && !Object.keys(headers).length &&
            !(tagged(row[0]) && Bellasprak.config.fieldLocale(row[0].split('•', 1)[0])))) {
        result.errors += 1;
        return;
      }
      var html = headers.html === undefined ? (nativeLayout && !/^LL2$/i.test(noteType)) || /^LL1$/i.test(noteType) : /^true$/i.test(headers.html);
      var record = { id: prefix + index, noteType: noteType || 'Basic', deck: deck, fields: fields, html: html };
      if (sourceId !== undefined) record.sourceId = sourceId;
      if (labels) record.fieldNames = fieldNames;
      else if ((!nativeFields || course) && fields.length <= 2) record.fieldNames = ['Front', 'Back'].slice(0, fields.length);
      parsed.push(record);
      maxFields = Math.max(maxFields, fields.length);
      widths.add(fields.length);
    });

    if (!parsed.length) throw new Error('No valid records found. Check the column layout and deck names.');
    parsed.forEach(function (record) {
      while (record.fields.length < maxFields) record.fields.push('');
    });
    return { records: parsed, maxFields: maxFields, errors: result.errors, inconsistentWidths: widths.size > 1 };
  }

  Bellasprak.content = { readCell: readCell, escapeHtml: escapeHtml, escapeAttr: escapeAttr, sanitizeHtml: sanitizeHtml, stripHtml: stripHtml, normalizeAnswer: normalizeAnswer, normalizeUploadedText: normalizeUploadedText, parseData: parseData };
}(window.Bellasprak = window.Bellasprak || {}));
