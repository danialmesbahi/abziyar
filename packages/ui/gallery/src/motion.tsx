import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AzThemeProvider, Banner, Button, Skeleton, Toast } from '../../src';

function Fixture() {
  const [active, setActive] = useState(false);
  return <AzThemeProvider>
    <button id="toggle" onClick={() => setActive((old) => !old)}>تغییر وضعیت آزمون</button>
    {active && <>
      <div id="skeleton"><Skeleton /></div>
      <div id="loading"><Button loading label="در حال ثبت" /></div>
      <div id="critical"><Banner kind="crit" title="هشدار بحرانی" /></div>
      <div id="notice"><Toast text="ذخیره شد" /></div>
      <div id="undo"><Toast text="پیش‌نویس پاک شد" action="بازگردان" /></div>
    </>}
  </AzThemeProvider>;
}
createRoot(document.getElementById('root')!).render(<Fixture />);
