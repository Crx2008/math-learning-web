(function (root) {
  'use strict';
  const cache = new Map();
  function html(tex) {
    if (!cache.has(tex)) {
      const rendered = root.katex.renderToString(tex, {
        displayMode: false, output: 'htmlAndMathml',
        throwOnError: true, strict: 'error', trust: false
      });
      if (cache.size >= 128) cache.delete(cache.keys().next().value);
      cache.set(tex, '<span class="math-inline">' + rendered + '</span>');
    }
    return cache.get(tex);
  }
  function number(value, digits = 4) {
    if (value === 0) return '0';
    const rounded = Math.abs(value) < 10 ** (-digits)
      ? value.toExponential(2) : Number(value.toFixed(digits)).toString();
    return rounded.replace(/e([+-]?\d+)$/, (_, exponent) => '\\times10^{' + Number(exponent) + '}');
  }
  root.CalculusTypeset = { html, number };
})(window);
