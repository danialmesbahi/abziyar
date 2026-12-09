// These motion paths are explicitly exercised in motion.check.cjs. A shared component
// test does not establish how a different screen actually presents or dismisses it.
const motionCases = {
  'phone-otp': ['auth-route'],
  'phone-meal-entry': ['meal-entry'],
  'phone-meal-feed': ['meal-feed-sheet'],
  'phone-mortality': ['mortality-sheet'],
  'phone-mortality-warning': ['mortality-confirm'],
  'phone-exchange': ['exchange-sheet'],
  'phone-biometry': ['biometry-sheet'],
  'phone-survival': ['survival-page'],
  'phone-entry': ['workspace-route'],
  'desktop-table': ['menu-open', 'menu-close', 'row-saved'],
  'phone-time': ['sheet-open', 'sheet-close', 'live-preference'],
  'phone-review': ['review-banner'],
};

function assessAcceptance(visual, behavior, motion, runtimeFailures, motionMapping = motionCases, components) {
  const visualStatus = visual.status;
  let behaviorVerified = 0, motionVerified = 0;
  for (const board of visual.boards) {
    const notes = board.notes ?? [];
    board.behavior = notes.map(({ number, title, requirement }) => ({
      number, title, requirement,
      themes: Object.fromEntries(['day', 'night'].map(theme => [
        theme, behavior.get([board.id, number, theme].join('/')) ?? 'unverified',
      ])),
    }));
    if (notes.length && board.behavior.every(note => Object.values(note.themes).every(value => value === 'passed')))
      behaviorVerified++;
    const required = motionMapping[board.scenario] ?? [];
    const missing = [];
    for (const id of required) for (const engine of ['chromium', 'webkit']) {
      for (const preference of ['reduce', 'no-preference']) {
        const matches = motion?.cases?.filter(c => c.id === id && c.engine === engine && c.preference === preference) ?? [];
        const measured = matches.length === 1 ? matches[0] : null;
        if (measured?.passed !== true || !measured.measurement || Object.keys(measured.measurement).length === 0)
          missing.push({ id, engine, preference });
      }
    }
    board.motion = { required, missing, status: !required.length ? 'unverified' : missing.length ? 'incomplete' : 'observed' };
    if (board.motion.status === 'observed') motionVerified++;
  }
  const componentsVerified = components?.passed === true && components.scope === 'shared-component-gallery' &&
    ['chromium', 'webkit'].every(engine => ['reduce', 'no-preference'].every(preference => {
      const matches = components.cases?.filter(c => c.engine === engine && c.preference === preference) ?? [];
      return matches.length === 1 && matches[0].passed === true && Object.keys(matches[0].measurement ?? {}).length > 0;
    }));
  const passed = componentsVerified && visualStatus === 'passed' && behaviorVerified === visual.total && motionVerified === visual.total &&
    motion?.passed === true && !motion.errors?.length && !runtimeFailures.length;
  return { ...visual, scope: 'web', visualStatus, status: passed ? 'passed' : 'blocked',
    behaviorVerified, motionVerified, componentsVerified, componentSuite: components ?? null, runtimeFailures, motionSuite: motion ?? { passed: false, errors: ['No current-export measurement'] } };
}

module.exports = { assessAcceptance };
