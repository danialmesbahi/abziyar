// Compare displayed data before attributing pixel changes to design. Inputs on the real page
// store their values as DOM properties; the reference prototype draws them as ordinary text.
function readVisibleValues(root) {
  const document = root.ownerDocument;
  const screen = root === document.body
    ? { left: 0, top: 0, right: innerWidth, bottom: innerHeight }
    : root.getBoundingClientRect();
  const clips = new Map();
  function clip(el) {
    if (el === root || !el) return screen;
    if (clips.has(el)) return clips.get(el);
    const outer = clip(el.parentElement);
    const css = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const limitX = css.overflowX !== 'visible';
    const limitY = css.overflowY !== 'visible';
    const bounds = {
      left: limitX ? Math.max(rect.left, outer.left) : outer.left,
      right: limitX ? Math.min(rect.right, outer.right) : outer.right,
      top: limitY ? Math.max(rect.top, outer.top) : outer.top,
      bottom: limitY ? Math.min(rect.bottom, outer.bottom) : outer.bottom,
    };
    clips.set(el, bounds);
    return bounds;
  }
  const opaque = new Map();
  function blocksBelow(el) {
    if (opaque.has(el)) return opaque.get(el);
    const color = getComputedStyle(el).backgroundColor;
    let solid = /^rgb\(/.test(color) || /^rgba\(.*,[ ]*1\)$/.test(color);
    for (let node = el; solid && node && node !== root; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (Number(style.opacity) < 1 || style.mixBlendMode !== 'normal' || style.maskImage !== 'none')
        solid = false;
    }
    opaque.set(el, solid);
    return solid;
  }
  function covered(x, y, el) {
    // Hit testing tells us the paint order. A transparent backdrop cannot hide the
    // directory data beneath a desktop dialog; a solid full-screen mobile form can.
    for (const layer of document.elementsFromPoint(x, y)) {
      if (layer === el || layer.contains(el) || el.contains(layer)) return false;
      if (root.contains(layer) && blocksBelow(layer)) return true;
    }
    return false;
  }
  function visible(el, rect) {
    const bounds = clip(el);
    const left = Math.max(rect.left, bounds.left), right = Math.min(rect.right, bounds.right);
    const top = Math.max(rect.top, bounds.top), bottom = Math.min(rect.bottom, bounds.bottom);
    if (right <= left || bottom <= top || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
      getComputedStyle(el).color === 'rgba(0, 0, 0, 0)') return false;
    return [0.15, 0.5, 0.85].some(x => [0.25, 0.75].some(y =>
      !covered(left + (right - left) * x, top + (bottom - top) * y, el)));
  }
  const parts = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!/[۰-۹٠-٩0-9]/.test(node.textContent)) continue;
    range.selectNodeContents(node);
    if ([...range.getClientRects()].some(rect => visible(node.parentElement, rect))) parts.push(node.textContent);
  }
  for (const field of root.querySelectorAll('input,textarea')) {
    if (visible(field, field.getBoundingClientRect())) parts.push(field.value || field.placeholder || '');
  }
  const text = parts.join(' ');
  const normalized = text
    .replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)))
    .replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)))
    .replace(/٫/g, '.').replace(/٬/g, ',')
    .replace(/\b(09\d{2})[ \u00a0](\d{3})[ \u00a0](\d{4})\b/g, '$1$2$3');
  // The raw screenshot remains untouched, including Persian digits, grouping and alignment.
  const values = (normalized.match(/\d+(?:[.,:/]\d+)*/g) ?? []).map((value) => {
    if (/^\d{1,2}:\d{2}$/.test(value)) {
      const [hour, minute] = value.split(':');
      return Number(hour) + ':' + minute;
    }
    if (/^\d+\.\d+$/.test(value)) return String(Number(value));
    return value;
  });
  return [...new Set(values)].sort();
}

// Run inside Chromium with the two unscaled PNG screenshots from the same test run.
async function comparePixels({ reference, actual }) {
  async function pixels(encoded) {
    const image = new Image();
    image.src = 'data:image/png;base64,' + encoded;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  }
  const [wanted, rendered] = await Promise.all([pixels(reference), pixels(actual)]);
  const referenceSize = [wanted.width, wanted.height];
  const actualSize = [rendered.width, rendered.height];
  if (wanted.width !== rendered.width || wanted.height !== rendered.height)
    return { status: 'different-size', referenceSize, actualSize };
  let differingPixels = 0;
  for (let i = 0; i < wanted.data.length; i += 4) {
    if (
      wanted.data[i] !== rendered.data[i] ||
      wanted.data[i + 1] !== rendered.data[i + 1] ||
      wanted.data[i + 2] !== rendered.data[i + 2] ||
      wanted.data[i + 3] !== rendered.data[i + 3]
    ) differingPixels++;
  }
  return {
    status: differingPixels ? 'different-pixels' : 'match',
    referenceSize, actualSize, differingPixels, totalPixels: wanted.width * wanted.height,
  };
}

async function assessBoards(catalog, scenarios, captures, compare, measurements) {
  const boardIds = new Set(catalog.map((board) => board.id));
  const flows = new Set(catalog.map((board) => board.flow));
  if (catalog.length !== 200 || boardIds.size !== 200 || flows.size !== 47)
    throw new Error('Expected the complete v19 catalog of 200 unique boards in 47 flows');
  const byId = new Map(scenarios);
  if (byId.size !== scenarios.length || new Set(byId.values()).size !== scenarios.length)
    throw new Error('A reference board or live scenario was mapped more than once');
  for (const id of byId.keys()) if (!boardIds.has(id)) throw new Error('Unknown reference board: ' + id);

  const boards = [];
  for (const board of catalog) {
    const scenario = byId.get(board.id);
    const themes = {};
    for (const scheme of ['day', 'night']) {
      const pair = captures.get(scheme + '/' + scenario);
      if (!scenario || !pair?.reference || !pair?.actual) {
        themes[scheme] = { status: 'missing' };
        continue;
      }
      const missingValues = pair.referenceValues.filter((value) => !pair.actualValues.includes(value));
      const extraValues = pair.actualValues.filter((value) => !pair.referenceValues.includes(value));
      if (missingValues.length || extraValues.length) {
        themes[scheme] = { status: 'different-displayed-values', missingValues, extraValues, pixels: await compare(pair) };
        continue;
      }
      themes[scheme] = await compare(pair);
    }
    boards.push({ ...board, scenario: scenario ?? null, themes });
  }
  const geometryDifferences = measurements.filter(
    ({ expected, actual }) => !Number.isFinite(expected) || !Number.isFinite(actual) || Math.abs(actual - expected) > 1,
  );
  const matched = boards.filter(({ themes }) => themes.day.status === 'match' && themes.night.status === 'match').length;
  const missing = boards.filter(({ themes }) => themes.day.status === 'missing' || themes.night.status === 'missing').length;
  return {
    status: matched === 200 && geometryDifferences.length === 0 ? 'passed' : 'blocked',
    total: boards.length, flows: flows.size, matched, missing, geometryDifferences, boards,
  };
}

module.exports = { assessBoards, comparePixels, readVisibleValues };
