import { describe, expect, it } from 'vitest';
import { CLIENT_ERROR_LIMITS, redactErrorText } from './redact';

describe('redactErrorText', () => {
  it('removes readings, counts and decimals, with Persian digits too', () => {
    expect(redactErrorText('oxygen 4.2 below threshold 3,5 at temp ۲۹٫۵ for 400000 fish')).toBe(
      'oxygen # below threshold # at temp # for # fish',
    );
    expect(redactErrorText('feed 12.5kg rejected')).toBe('feed #kg rejected');
  });

  it('removes phone numbers in any common format', () => {
    for (const n of ['09123456789', '+989123456789', '0912 345 6789', '۰۹۱۲۳۴۵۶۷۸۹', '+98-912-345-6789']) {
      expect(redactErrorText(`user ${n} not invited`)).toBe('user <phone> not invited');
    }
  });

  it('removes farm, pond and record ids', () => {
    expect(redactErrorText('farm 0196a3b2-7c1d-7e2f-8a3b-4c5d6e7f8a9b has no sync state')).toBe('farm <id> has no sync state');
    expect(redactErrorText('/farms/0196A3B2-7C1D-7E2F-8A3B-4C5D6E7F8A9B/morning')).toBe('/farms/<id>/morning');
  });

  it('removes Persian names, farm names and pond labels', () => {
    expect(redactErrorText('cannot save for مریم احمدی on مزرعه نمونه')).toBe('cannot save for <fa> on <fa>');
    expect(redactErrorText('pond «استخر ۳» missing')).toBe('pond «<fa> #» missing');
  });

  it('removes values of sensitive keys, quoted or not', () => {
    expect(redactErrorText('{"farmName":"Sunrise","pondId":"x"} name=Ali label: A3')).toBe(
      '{"farmName":<redacted>,"pondId":"x"} name=<redacted> label: <redacted>',
    );
  });

  it('removes tokens and emails', () => {
    expect(redactErrorText('Bearer abc.def.ghi failed')).toBe('Bearer <token> failed');
    expect(redactErrorText('jwt eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.sig expired')).toBe('jwt <token> expired');
    expect(redactErrorText('mail a.b@example.com bounced')).toBe('mail <email> bounced');
  });

  it('keeps the error type and words that contain digits', () => {
    expect(redactErrorText("TypeError: Cannot read properties of undefined (reading 'oxygenMgL')")).toBe(
      "TypeError: Cannot read properties of undefined (reading 'oxygenMgL')",
    );
    expect(redactErrorText('Int32Array utf8 v1')).toBe('Int32Array utf8 v1');
  });

  it('keeps stack frame positions but redacts the repeated message line', () => {
    const stack = [
      'Error: oxygen 4.2 for 09123456789',
      '    at save (http://localhost:8081/index.bundle?platform=ios:1234:56)',
      '    at MorningWorkspace (src/morning/workspace.tsx:87:12)',
      'submit@https://app.example/_expo/static/js/web/entry-ab12.js:2:34567',
    ].join('\n');
    expect(redactErrorText(stack, { stack: true })).toBe(
      [
        'Error: oxygen # for <phone>',
        '    at save (http://localhost:#/index.bundle?platform=ios:1234:56)',
        '    at MorningWorkspace (src/morning/workspace.tsx:87:12)',
        'submit@https://app.example/_expo/static/js/web/entry-ab12.js:2:34567',
      ].join('\n'),
    );
  });

  it('trims long text and long stacks', () => {
    expect(redactErrorText('x'.repeat(2000))).toHaveLength(CLIENT_ERROR_LIMITS.message);
    const deep = Array.from({ length: 100 }, (_, i) => `    at f${i} (a.js:1:2)`).join('\n');
    expect(redactErrorText(deep, { stack: true }).split('\n')).toHaveLength(CLIENT_ERROR_LIMITS.stackLines);
  });
});
