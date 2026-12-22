// Workbooks and Journey share the same A4 writing area and font measurements.
window.InkbackTracing = (() => {
  const width = 180 * 96 / 25.4;
  const context = document.createElement('canvas').getContext('2d');
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null;

  function layout(family, size) {
    const font = size + 'px "' + family + '", cursive';
    const gap = Math.max(14, size * .65);
    const available = width - Math.max(12, size * .48);

    function measure(text) {
      context.font = font;
      return context.measureText(text).width;
    }

    function wrap(text) {
      const lines = [];
      for (const raw of text.split(/\r?\n/)) {
        let line = '';
        for (const word of raw.match(/\S+/gu) || []) {
          const next = line ? line + ' ' + word : word;
          if (measure(next) <= available) {
            line = next;
            continue;
          }
          if (line) lines.push(line);
          line = word;
          if (measure(word) <= available) continue;

          // Split unusually long words only between complete written characters.
          const units = segmenter
            ? Array.from(segmenter.segment(word), item => item.segment)
            : Array.from(word);
          line = '';
          for (const unit of units) {
            if (line && measure(line + unit) > available) {
              lines.push(line);
              line = '';
            }
            line += unit;
          }
        }
        if (line) lines.push(line);
      }
      return lines;
    }

    function fill(row, prompt) {
      const advance = measure(prompt);
      const count = Math.max(1, Math.floor((available + gap) / (advance + gap)));
      const sample = document.createElement('span');
      sample.className = 'trace-target';
      sample.textContent = prompt;
      row.replaceChildren(sample);
      // The activity label already announces the text once to screen readers.
      row.setAttribute('aria-hidden', 'true');
      for (let i = 1; i < count; i++) row.append(sample.cloneNode(true));
    }

    return { wrap, fill };
  }

  return { layout };
})();
