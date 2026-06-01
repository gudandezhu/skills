// extract-tokens.js — 在浏览器控制台或 CDP 中执行，提取 design tokens
// 用法: 在 agent-browser CDP 中直接注入此文件内容

(() => {
  const SELECTORS = [
    'body', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    'p', 'a', 'button', 'input', 'textarea', 'select',
    'nav', 'header', 'footer', 'main', 'section', 'article',
    '[class*="card"]', '[class*="Card"]',
    '[class*="badge"]', '[class*="Badge"]',
    '[class*="chip"]', '[class*="Chip"]',
    '[class*="btn"]', '[class*="Button"]',
    '[class*="input"]', '[class*="Input"]',
    '[class*="nav"]', '[class*="Nav"]',
  ];

  const MAX_ELEMENTS = 280;

  const elements = [];
  for (const sel of SELECTORS) {
    const els = document.querySelectorAll(sel);
    for (const el of els) {
      if (elements.length >= MAX_ELEMENTS) break;
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        elements.push(el);
      }
    }
    if (elements.length >= MAX_ELEMENTS) break;
  }

  const colors = {};
  const typography = {};
  const spacing = {};
  const radius = {};
  const shadows = new Set();

  function normalizeColor(c) {
    if (!c || c === 'transparent' || c === 'rgba(0, 0, 0, 0)') return null;
    const d = document.createElement('div');
    d.style.color = c;
    document.body.appendChild(d);
    const computed = getComputedStyle(d).color;
    document.body.removeChild(d);
    const m = computed.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!m) return null;
    return '#' + [m[1], m[2], m[3]].map(x => parseInt(x).toString(16).padStart(2, '0')).join('');
  }

  function addFreq(map, key) {
    if (!key) return;
    map[key] = (map[key] || 0) + 1;
  }

  for (const el of elements) {
    const s = getComputedStyle(el);
    const tag = el.tagName.toLowerCase();

    addFreq(colors, normalizeColor(s.color));
    addFreq(colors, normalizeColor(s.backgroundColor));
    addFreq(colors, normalizeColor(s.borderColor));
    addFreq(colors, normalizeColor(s.outlineColor));

    const tk = `${s.fontFamily}|${s.fontSize}|${s.fontWeight}|${s.lineHeight}|${s.letterSpacing}`;
    if (!typography[tk]) {
      typography[tk] = {
        count: 0,
        fontFamily: s.fontFamily,
        fontSize: s.fontSize,
        fontWeight: s.fontWeight,
        lineHeight: s.lineHeight,
        letterSpacing: s.letterSpacing,
        tags: new Set(),
      };
    }
    typography[tk].count++;
    typography[tk].tags.add(tag);

    if (['section', 'article', 'main', 'div'].includes(tag) ||
        (el.className && (el.className.includes('card') || el.className.includes('Card')))) {
      addFreq(spacing, s.paddingTop);
      addFreq(spacing, s.paddingBottom);
      addFreq(spacing, s.paddingLeft);
      addFreq(spacing, s.paddingRight);
      addFreq(spacing, s.marginTop);
      addFreq(spacing, s.marginBottom);
    }

    if (['button', 'input', 'textarea', 'select'].includes(tag) ||
        (el.className && (el.className.includes('card') || el.className.includes('Card')))) {
      addFreq(radius, s.borderRadius);
    }

    if (s.boxShadow && s.boxShadow !== 'none') {
      shadows.add(s.boxShadow);
    }
  }

  function topN(map, n = 15) {
    return Object.entries(map)
      .filter(([k]) => k && k !== '#000000')
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(([k, v]) => ({ value: k, count: v }));
  }

  const typoSorted = Object.values(typography)
    .filter(t => t.count > 1)
    .sort((a, b) => parseFloat(b.fontSize) - parseFloat(a.fontSize))
    .slice(0, 12);

  return {
    meta: {
      url: location.href,
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.content || '',
    },
    colors: topN(colors, 15),
    typography: typoSorted.map(t => ({
      fontFamily: t.fontFamily,
      fontSize: t.fontSize,
      fontWeight: t.fontWeight,
      lineHeight: t.lineHeight,
      letterSpacing: t.letterSpacing,
      count: t.count,
      usedIn: [...t.tags],
    })),
    spacing: topN(spacing, 10),
    radius: topN(radius, 8),
    shadows: [...shadows],
    elementCount: elements.length,
  };
})();
