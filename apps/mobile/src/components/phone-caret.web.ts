/// <reference lib="dom" />
import { useEffect } from 'react';
import './phone-caret.css';

/** The compact phone field has a separated insertion mark after the last digit. */
export function usePhoneCaret(id: string, enabled: boolean, color: string) {
  useEffect(() => {
    if (!enabled) return;
    const element = document.getElementById(id);
    if (!(element instanceof HTMLInputElement) || !element.parentElement) return;
    const input = element;
    const frame = element.parentElement;
    const overlay = document.createElement('span');
    const mirror = document.createElement('span');
    const mark = document.createElement('span');
    overlay.className = 'abz-phone-caret';
    overlay.setAttribute('aria-hidden', 'true');
    mirror.style.visibility = 'hidden';
    mark.className = 'abz-phone-caret-mark';
    mark.style.backgroundColor = color;
    overlay.append(mirror, mark);
    frame.append(overlay);
    const prior = input.style.caretColor;
    const forcedColors = window.matchMedia('(forced-colors: active)');
    let composing = false;
    function update() {
      const trailing = document.activeElement === input && !composing && !!input.value &&
        input.selectionStart === input.value.length && input.selectionEnd === input.value.length &&
        !forcedColors.matches;
      input.style.caretColor = trailing ? 'transparent' : color;
      overlay.style.display = trailing ? 'flex' : 'none';
      if (!trailing) return;
      const css = getComputedStyle(input);
      mirror.style.fontFamily = css.fontFamily;
      mirror.style.fontSize = css.fontSize;
      mirror.style.fontWeight = css.fontWeight;
      mirror.style.fontStyle = css.fontStyle;
      mirror.style.fontFeatureSettings = css.fontFeatureSettings;
      mirror.style.fontVariantNumeric = css.fontVariantNumeric;
      mirror.style.letterSpacing = css.letterSpacing;
      mirror.textContent = input.value;
      overlay.style.left = (input.offsetLeft + parseFloat(css.paddingLeft || '0') - input.scrollLeft) + 'px';
    }
    function compositionStart() { composing = true; update(); }
    function compositionEnd() { composing = false; update(); }
    const events = ['input', 'focus', 'blur', 'select', 'scroll', 'keyup', 'pointerup'];
    events.forEach(name => input.addEventListener(name, update));
    input.addEventListener('compositionstart', compositionStart);
    input.addEventListener('compositionend', compositionEnd);
    document.addEventListener('selectionchange', update);
    forcedColors.addEventListener('change', update);
    const observer = new ResizeObserver(update);
    observer.observe(input);
    update();
    return () => {
      observer.disconnect();
      events.forEach(name => input.removeEventListener(name, update));
      input.removeEventListener('compositionstart', compositionStart);
      input.removeEventListener('compositionend', compositionEnd);
      document.removeEventListener('selectionchange', update);
      forcedColors.removeEventListener('change', update);
      input.style.caretColor = prior;
      overlay.remove();
    };
  }, [id, enabled, color]);
}
