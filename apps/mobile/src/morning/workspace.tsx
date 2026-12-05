import {
  AzText,
  BackButton,
  Button,
  Card,
  CriticalScreen,
  faDigits,
  formatNumber,
  InlineWarning,
  ListGroup,
  ListRow,
  Progress,
  Screen,
  useAz,
} from '@abziyar/ui';
import { useRef, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import type { Me } from '@/auth/session';
import { nextPond, operation, reading, reasonLabel, type Pond, type Row } from './model';
import { needsReceipt } from './delivery';
import { DesktopNav } from './desktop-nav';
import { PondEntry } from './pond-entry';
import { newId, useRound } from './use-round';

type Page = 'today' | 'entry' | 'review';
function rowSummary(row?: Row) {
  if (!row) return 'مانده';
  if (row.form.reason)
    return 'اندازه‌گیری نشد · ' + reasonLabel[row.form.reason] + (row.form.note ? ' · ' + row.form.note : '');
  return (
    formatNumber(reading(row.form.oxygen)) +
    ' میلی‌گرم در لیتر · ' +
    formatNumber(reading(row.form.temp)) +
    ' درجه · ' +
    faDigits(row.form.time)
  );
}
function receipt(row?: Row) {
  if (row?.receipt?.status === 'applied') return 'رسید';
  if (row?.receipt) return 'نیاز به اصلاح';
  return row?.op ? 'در انتظار رسید' : row ? 'پیش‌نویس' : 'مانده';
}
export function MorningWorkspace({
  user,
  farm,
  onBack,
  signOut,
}: {
  user: string;
  farm: Me['farms'][number];
  onBack?: () => void;
  signOut: () => void;
}) {
  const { c } = useAz();
  const state = useRound(user, farm.id);
  const [formReset, resetForm] = useState(0);
  const [desktopFocus, focusPond] = useState<string | null>(null);
  const [page, setPage] = useState<Page>('today');
  const [editing, setEditing] = useState<string | null>(null);
  const [showPonds, setShowPonds] = useState(false);
  const [confirmPartial, setConfirmPartial] = useState(false);
  const submitLock = useRef(false);
  const wide = useWindowDimensions().width >= 840;
  const home = () => {
    focusPond(null);
    setPage('today');
    setEditing(null);
    setShowPonds(false);
  };
  const title = page === 'today' ? 'امروز' : page === 'review' ? 'بازبینی دور صبح' : 'اکسیژن و دمای صبح';
  const { loaded, change } = state;
  if (!loaded)
    return (
      <Screen maxWidth={640}>
        <AzText variant="largeTitle">امروز</AzText>
        <AzText>{state.error || 'در حال دریافت برنامه مزرعه…'}</AzText>
        {state.error && <Button label="تلاش دوباره" onPress={state.reload} />}
        {onBack && <Button kind="plain" label="انتخاب مزرعه" onPress={onBack} />}
        <Button kind="plain" label="خروج از حساب" onPress={signOut} />
      </Screen>
    );
  const { round, context } = loaded;
  const ponds = context.ponds;
  const completed = ponds.filter((p) => round.rows[p.id]).length;
  const remaining = ponds.filter((p) => !round.rows[p.id]);
  const anyDraft =
    completed > 0 || Object.keys(round.scratch).length > 0 || Object.keys(state.unsaved).length > 0;
  const count = faDigits(completed) + ' از ' + faDigits(ponds.length) + ' استخر';
  const pond =
    ponds.find((p) => p.id === (editing ?? desktopFocus ?? round.current)) ?? remaining[0] ?? ponds[0];
  const date = new Intl.DateTimeFormat('fa-IR', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(context.day + 'T12:00:00Z'));
  const waiting = Object.values(round.rows).filter((r) => needsReceipt(r, loaded.liveEpoch)).length;
  const rejected = Object.values(round.rows).filter(
    (r) => r.receipt && r.receipt.status !== 'applied',
  ).length;
  const alertPond = ponds.find((p) => round.rows[p.id]?.critical && !round.rows[p.id]?.action);
  const error = state.error ? <InlineWarning kind="crit">{state.error}</InlineWarning> : null;
  function select(p: Pond) {
    if (page === 'review') setEditing(p.id);
    else {
      focusPond(p.id);
      void change((base) => ({ ...base, current: p.id })).catch(() => {});
    }
    setShowPonds(false);
    setPage('entry');
  }
  async function save(pond: Pond, row: Row) {
    await change((base) => {
      const scratch = { ...base.scratch };
      delete scratch[pond.id];
      const previous = base.rows[pond.id];
      if (previous?.op && previous.receipt?.status !== 'rejected') throw new Error('locked');
      const saved: Row = { ...row };
      if (base.submitted && previous?.op) {
        saved.op = operation({ ...saved, op: previous.op }, pond, base, base.submittedAt!, newId);
      }
      const rows = { ...base.rows, [pond.id]: saved };
      return { ...base, rows, scratch, current: nextPond(ponds, rows, pond.id) };
    });
    if (editing || (!round.rows[pond.id] && completed + 1 >= ponds.length)) setPage('review');
    focusPond(null);
    setEditing(null);
  }
  async function submit() {
    if (!state.connected || submitLock.current || round.submitted) return;
    if (remaining.length && !confirmPartial) {
      setConfirmPartial(true);
      return;
    }
    submitLock.current = true;
    try {
      await change((base) => {
        if (base.submitted) return base;
        const rows = { ...base.rows };
        const at = new Date().toISOString();
        for (const p of ponds) {
          const row = rows[p.id];
          if (row) rows[p.id] = { ...row, op: operation(row, p, base, at, newId) };
        }
        return { ...base, submitted: true, submittedAt: at, rows };
      });
      setConfirmPartial(false);
    } catch {
      /* The storage error stays on this screen. */
    } finally {
      submitLock.current = false;
    }
  }
  if (alertPond) {
    const row = round.rows[alertPond.id]!;
    const respond = (action: 'started' | 'later') => {
      void change((base) => {
        const previous = base.rows[alertPond.id];
        if (!previous || previous.action) return base;
        const updated = {
          ...previous,
          action,
          actionAt: action === 'started' ? new Date().toISOString() : undefined,
        };
        return { ...base, rows: { ...base.rows, [alertPond.id]: updated } };
      }).catch(() => {});
    };
    return (
      <CriticalScreen
        title={'اکسیژن استخر ' + faDigits(alertPond.label) + ' پایین است'}
        value={formatNumber(reading(row.form.oxygen))}
        unit="میلی‌گرم در لیتر"
        detail={
          'ساعت ' +
          faDigits(row.form.time) +
          '، زیر آستانه مزرعه ' +
          formatNumber(row.threshold ?? context.threshold ?? NaN)
        }
        primary={{ label: 'هواده روشن شد', onPress: () => respond('started') }}
        secondary={{ label: 'بعداً، ادامه دور', onPress: () => respond('later') }}
      >
        {error}
      </CriticalScreen>
    );
  }
  function pondList(review: boolean) {
    return (
      <ListGroup>
        {ponds.map((p) => {
          const row = round.rows[p.id];
          const draft = state.unsaved[p.id] ?? round.scratch[p.id];
          const localStatus = state.unsaved[p.id]
            ? state.error
              ? 'ذخیره نشد'
              : 'در حال ذخیره'
            : draft
              ? 'پیش‌نویس'
              : row && needsReceipt(row, loaded?.liveEpoch)
                ? 'در انتظار رسید'
                : receipt(row);
          const editable = !round.submitted || row?.receipt?.status === 'rejected';
          return (
            <ListRow
              key={p.id}
              title={'استخر ' + faDigits(p.label)}
              subtitle={
                (!row && draft
                  ? [draft.oxygen, draft.temp, faDigits(draft.time)].filter(Boolean).join(' · ')
                  : rowSummary(row)) +
                (row && review
                  ? Object.entries(row.form.confirmed)
                      .filter(([, v]) => !!v)
                      .map(
                        ([field, v]) =>
                          ' · تأیید ' +
                          (field === 'oxygen' ? 'اکسیژن' : 'دما') +
                          ' ' +
                          formatNumber(v.value) +
                          (v.previous !== null ? ' (قبلی ' + formatNumber(v.previous) + ')' : '') +
                          '، ساعت ' +
                          new Intl.DateTimeFormat('fa-IR', {
                            timeZone: context.timeZone,
                            hour: '2-digit',
                            minute: '2-digit',
                          }).format(new Date(v.at)),
                      )
                      .join('')
                  : '') +
                (row?.critical ? ' · هشدار اکسیژن' : '') +
                (row?.actionAt
                  ? ' · هواده روشن شد ' +
                    new Intl.DateTimeFormat('fa-IR', {
                      timeZone: context.timeZone,
                      hour: '2-digit',
                      minute: '2-digit',
                    }).format(new Date(row.actionAt))
                  : '')
              }
              value={review ? localStatus : undefined}
              onPress={editable ? () => select(p) : undefined}
            />
          );
        })}
      </ListGroup>
    );
  }
  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: c.bg }}>
      {wide && (
        <DesktopNav
          farm={farm.name}
          page={page}
          today={home}
          enter={() => {
            setEditing(null);
            setPage(round.submitted ? 'review' : 'entry');
          }}
          review={() => setPage('review')}
          farms={onBack}
          logout={signOut}
          hasPonds={ponds.length > 0}
        />
      )}
      <Screen maxWidth={wide ? 1120 : 560} contentStyle={{ paddingTop: wide ? 32 : 14 }}>
        {!wide && page !== 'today' && (
          <View style={{ alignItems: 'flex-start' }}>
            <BackButton label="امروز" onPress={home} />
          </View>
        )}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <AzText variant={wide ? 'dTitle1' : 'largeTitle'} accessibilityRole="header">
            {title}
          </AzText>
          {!wide && page === 'today' && onBack && (
            <Button kind="plain" size="sm" label="تغییر مزرعه" onPress={onBack} />
          )}
        </View>
        <AzText variant="subhead" color="text2">
          {date} | {farm.name}
        </AzText>
        {!state.connected && <InlineWarning>اتصال قطع است. پیش‌نویس در این مرورگر می‌ماند.</InlineWarning>}
        {error}
        {state.error && (
          <Button
            kind="plain"
            size="sm"
            label="بازخوانی آخرین نسخه"
            onPress={() => {
              resetForm((n) => n + 1);
              state.reload();
            }}
          />
        )}
        {page === 'today' && state.otherDays.length > 0 && (
          <ListGroup>
            {Array.from(new Set([state.today, ...state.otherDays]))
              .filter((d) => d !== context.day)
              .map((d) => (
                <ListRow
                  key={d}
                  title={
                    'دور ' +
                    new Intl.DateTimeFormat('fa-IR', {
                      month: 'long',
                      day: 'numeric',
                      timeZone: 'UTC',
                    }).format(new Date(d + 'T12:00:00Z'))
                  }
                  onPress={() => {
                    home();
                    state.openDay(d);
                  }}
                />
              ))}
          </ListGroup>
        )}
        {page === 'today' && (
          <>
            <AzText variant="footnote" color="text2">
              {round.submitted
                ? rejected
                  ? faDigits(rejected) + ' ثبت نیاز به اصلاح دارد'
                  : waiting
                    ? faDigits(waiting) + ' ثبت در انتظار رسید'
                    : 'ثبت‌های ارسالی رسید'
                : Object.keys(state.unsaved).length
                  ? state.error
                    ? 'تغییر ذخیره‌نشده'
                    : 'در حال ذخیره پیش‌نویس'
                  : anyDraft
                    ? 'پیش‌نویس روی این دستگاه ذخیره شده'
                    : 'پیش‌نویسی نیست'}
            </AzText>
            <Card variant="hero" title={anyDraft ? 'دور صبح' : 'کار بعدی'}>
              <AzText variant={wide ? 'dTitle2' : 'title2'}>اکسیژن و دمای صبح</AzText>
              <AzText variant="subhead" color="text2">
                {ponds.length ? count : 'استخری با دوره فعال وجود ندارد.'}
              </AzText>
              {ponds.length > 0 && (
                <Button
                  label={
                    round.submitted || completed === ponds.length
                      ? 'مشاهده دور'
                      : anyDraft
                        ? 'ادامه دور'
                        : 'شروع'
                  }
                  size={wide ? 'desk' : 'lg'}
                  style={wide ? { alignSelf: 'flex-start' } : undefined}
                  onPress={() => setPage(round.submitted || completed === ponds.length ? 'review' : 'entry')}
                />
              )}
            </Card>
            {context.schedule?.length ? (
              <Card title="بقیه کارهای امروز">
                <ListGroup>
                  {context.schedule.map((s, i) => (
                    <ListRow key={i} title={s.title} value={s.time ? faDigits(s.time) : 'هر وقت'} />
                  ))}
                </ListGroup>
              </Card>
            ) : (
              <AzText variant="footnote" color="text2">
                برنامه دیگری برای امروز ثبت نشده است.
              </AzText>
            )}
            {!wide && <Button kind="plain" label="خروج از حساب" onPress={signOut} />}
          </>
        )}
        {page === 'entry' && pond && (
          <>
            <Progress label={count + ' وارد شد'} value={completed / ponds.length} />
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              <Button
                kind="secondary"
                size="sm"
                label="انتخاب استخر"
                onPress={() => setShowPonds(!showPonds)}
              />
              <Button
                kind="secondary"
                size="sm"
                label="بازبینی دور"
                onPress={() => {
                  setEditing(null);
                  setPage('review');
                }}
              />
            </View>
            {showPonds && pondList(false)}
            <Card>
              {wide && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <AzText variant="footnote" style={{ width: 85 }}>
                    استخر
                  </AzText>
                  <AzText variant="footnote" style={{ flex: 1 }}>
                    اکسیژن (میلی‌گرم در لیتر)
                  </AzText>
                  <AzText variant="footnote" style={{ flex: 1 }}>
                    دما (سانتی‌گراد)
                  </AzText>
                  <AzText variant="footnote" style={{ width: 110 }}>
                    ساعت
                  </AzText>
                  <AzText variant="footnote" style={{ width: 88 }}>
                    وضعیت
                  </AzText>
                </View>
              )}
              {ponds.map((p) => {
                const row = round.rows[p.id];
                const visible = (wide && !editing && !round.submitted) || p.id === pond.id;
                if (!visible) return null;
                return (
                  <PondEntry
                    key={p.id + ':' + formReset}
                    pond={p}
                    context={context}
                    wide={wide}
                    active={p.id === (desktopFocus ?? pond.id)}
                    select={() => focusPond(p.id)}
                    initial={state.unsaved[p.id] ?? round.scratch[p.id]}
                    saved={row}
                    onDraft={(form) => {
                      if (!row) state.saveScratch(p.id, form);
                    }}
                    onSave={(value) => save(p, value)}
                    onCancel={() => {
                      setEditing(null);
                      resetForm((n) => n + 1);
                      setPage('review');
                    }}
                  />
                );
              })}
            </Card>
          </>
        )}
        {page === 'review' && (
          <>
            {!round.submitted && (
              <Card variant="soft" title="آخرین فرصت اصلاح">
                <AzText variant="subhead">
                  عددها و ساعت را بررسی کنید. بعد از رسیدن ثبت، فقط صاحب مزرعه می‌تواند آن را اصلاح کند.
                </AzText>
              </Card>
            )}
            <Progress label={count + ' وارد شد'} value={ponds.length ? completed / ponds.length : 0} />
            {pondList(true)}
            {confirmPartial && (
              <InlineWarning>
                {'استخرهای مانده: ' + remaining.map((p) => faDigits(p.label)).join('، ')}
              </InlineWarning>
            )}
            {!round.submitted && (
              <Button
                disabled={!completed || !state.connected}
                label={confirmPartial ? 'ثبت با استخرهای مانده' : 'ثبت دور'}
                onPress={() => void submit()}
              />
            )}
            {confirmPartial && (
              <Button
                kind="plain"
                label="برگرد و ثبت کن"
                onPress={() => {
                  setConfirmPartial(false);
                  setPage('entry');
                }}
              />
            )}
            {waiting > 0 && (
              <Button label="تلاش دوباره برای ارسال" loading={state.busy} onPress={() => void state.send()} />
            )}
          </>
        )}
      </Screen>
    </View>
  );
}
