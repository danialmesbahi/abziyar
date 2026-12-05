import {
  AzText,
  BackButton,
  Banner,
  Button,
  Card,
  CriticalScreen,
  GlassButton,
  TopBar,
  LargeTitle,
  SyncBar,
  Sheet,
  AlertDialog,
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
import { Keyboard, ScrollView, useWindowDimensions, View } from 'react-native';
import type { Me } from '@/auth/session';
import {
  inspect,
  measuredAt,
  nextPond,
  operation,
  reading,
  reasonLabel,
  type Form,
  type Pond,
  type Row,
} from './model';
import { needsReceipt } from './delivery';
import { DesktopNav, destinationTitle, type Destination } from './desktop-nav';
import { RoundReview } from './round-review';
import { PondEntry } from './pond-entry';
import { newId, useRound } from './use-round';

type Page = 'today' | 'entry' | 'review';
function rowSummary(row?: Row) {
  if (!row) return 'مانده';
  if (row.form.reason)
    return (
      'اندازه‌گیری نشد · ' + reasonLabel[row.form.reason] + (row.form.note ? ' · ' + row.form.note : '')
    );
  return (
    formatNumber(reading(row.form.oxygen)) +
    ' میلی‌گرم در لیتر · ' +
    formatNumber(reading(row.form.temp)) +
    ' درجه · ' +
    faDigits(row.form.time)
  );
}
export function MorningWorkspace({
  user,
  person,
  farm,
  onBack,
  signOut,
}: {
  user: string;
  person: string;
  farm: Me['farms'][number];
  onBack?: () => void;
  signOut: () => void;
}) {
  const { c } = useAz();
  const state = useRound(user, farm.id);
  const [formReset, resetForm] = useState(0);
  const [desktopFocus, focusPond] = useState<string | null>(null);
  const [destination, setDestination] = useState<Destination>('today');
  const [page, setPage] = useState<Page>('today');
  const [editing, setEditing] = useState<string | null>(null);
  const [skipPond, setSkipPond] = useState<string | null>(null);
  const [showPonds, setShowPonds] = useState(false);
  const [confirmPartial, setConfirmPartial] = useState(false);
  const responseLock = useRef(false);
  const saveEntry = useRef<(() => void) | null>(null);
  const submitLock = useRef(false);
  const wide = useWindowDimensions().width >= 840;
  const home = () => {
    setDestination('today');
    focusPond(null);
    setSkipPond(null);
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
  const morningItem = context.schedule?.find((s) => s.title === 'اکسیژن و دمای صبح');
  const morningTime = morningItem?.time;
  const laterTasks = context.schedule?.filter((s) => s !== morningItem) ?? [];
  const TaskPanel = wide ? Card : View;
  const count = faDigits(completed) + ' از ' + faDigits(ponds.length) + ' استخر';
  const pond =
    ponds.find((p) => p.id === (editing ?? desktopFocus ?? round.current)) ?? remaining[0] ?? ponds[0];
  const resume = anyDraft && !round.submitted && remaining.length > 0;
  const resumePond =
    remaining.find((p) => p.id === round.current) ??
    remaining.find((p) => state.unsaved[p.id] || round.scratch[p.id]) ??
    remaining[0];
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
  const criticalDraft = round.pendingCritical;
  const alertPond =
    ponds.find((p) => p.id === criticalDraft?.pondId) ??
    ponds.find((p) => round.rows[p.id]?.critical && !round.rows[p.id]?.action);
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
    setSkipPond(null);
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
  let desktopAlert;
  if (alertPond) {
    const row = criticalDraft
      ? { form: criticalDraft.form, threshold: criticalDraft.threshold }
      : round.rows[alertPond.id]!;
    const respond = (action: 'started' | 'later') => {
      if (criticalDraft) {
        if (responseLock.current) return;
        responseLock.current = true;
        const actionAt = action === 'started' ? new Date().toISOString() : undefined;
        const form: Form = {
          ...criticalDraft.form,
          oxygenAlert: {
            value: reading(criticalDraft.form.oxygen),
            time: criticalDraft.form.time,
            action,
            actionAt,
          },
        };
        const v = inspect(form, alertPond);
        const at = measuredAt(context.day, form.time, context.timeZone);
        void (async () => {
          await change((base) => {
            if (base.pendingCritical !== criticalDraft) return base;
            return {
              ...base,
              pendingCritical: undefined,
              current: alertPond.id,
              scratch: { ...base.scratch, [alertPond.id]: form },
            };
          });
          if (criticalDraft.resumeSave && at && !Object.keys(v.errors).length && !v.needs.length) {
            await save(alertPond, {
              form,
              threshold: criticalDraft.threshold,
              occurredAt: at,
              critical: true,
              action,
              actionAt,
            });
          } else {
            focusPond(alertPond.id);
            if (round.rows[alertPond.id]) setEditing(alertPond.id);
            resetForm((n) => n + 1);
            setPage('entry');
          }
        })()
          .catch(() => {})
          .finally(() => {
            responseLock.current = false;
          });
        return;
      }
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
    const alertTitle = 'اکسیژن استخر ' + faDigits(alertPond.label) + ' بحرانی است';
    const detail =
      formatNumber(reading(row.form.oxygen)) +
      ' میلی‌گرم در لیتر | زیر آستانه ' +
      formatNumber(row.threshold ?? context.threshold ?? NaN, { decimals: 1 }) +
      ' | ساعت ' +
      faDigits(row.form.time);
    if (wide)
      desktopAlert = (
        <AlertDialog
          visible
          title={alertTitle}
          message={detail}
          onDismiss={undefined}
          actions={[
            { label: 'هواده روشن شد', style: 'primary', onPress: () => respond('started') },
            { label: 'بعداً، ادامه دور', onPress: () => respond('later') },
          ]}
        />
      );
    else
      return (
        <CriticalScreen
          title={alertTitle}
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
  function pondList() {
    return (
      <ListGroup>
        {ponds.map((p) => {
          const row = round.rows[p.id],
            draft = state.unsaved[p.id] ?? round.scratch[p.id];
          const status = row
            ? row.form.reason
              ? 'اندازه‌گیری نشد'
              : 'وارد شد'
            : draft
              ? 'پیش‌نویس'
              : 'مانده';
          return (
            <ListRow
              key={p.id}
              title={'استخر ' + faDigits(p.label)}
              subtitle={row ? rowSummary(row) : undefined}
              value={status}
              checked={p.id === pond?.id}
              onPress={() => select(p)}
            />
          );
        })}
      </ListGroup>
    );
  }
  const entryPhone = !wide && page === 'entry';

  const openPonds = () => {
    Keyboard.dismiss();
    setShowPonds(true);
  };
  const syncText = !state.connected
    ? 'اتصال قطع است. پیش‌نویس در این مرورگر می‌ماند.'
    : rejected
      ? faDigits(rejected) + ' ثبت نیاز به اصلاح دارد'
      : waiting
        ? faDigits(waiting) + ' ثبت در صف ارسال'
        : round.submitted
          ? 'همه ثبت‌های دور رسید'
          : Object.keys(state.unsaved).length
            ? 'پیش‌نویس در انتظار ذخیره روی دستگاه'
            : anyDraft
              ? 'پیش‌نویس روی این دستگاه ذخیره شده'
              : 'آنلاین | پیش‌نویسی نیست';
  const status = (
    <SyncBar
      state={!state.connected ? 'offline' : rejected ? 'failed' : waiting ? 'sending' : 'sent'}
      text={syncText}
    />
  );
  const header = wide ? undefined : page === 'today' ? (
    <LargeTitle title="امروز" subtitle={date + ' | ' + farm.name} />
  ) : (
    <TopBar
      title={page === 'review' ? 'بازبینی دور صبح' : undefined}
      start={<BackButton label="امروز" onPress={home} />}
      end={
        entryPhone && pond ? (
          <GlassButton
            label="اندازه‌گیری نشد"
            showLabel
            onPress={() => {
              Keyboard.dismiss();
              setSkipPond(pond.id);
            }}
          />
        ) : undefined
      }
    />
  );
  return (
    <View
      style={{
        flex: 1,
        flexDirection: 'row',
        backgroundColor: c.bg,
        backgroundImage: wide ? `linear-gradient(180deg, ${c.bgTint} 0px, ${c.bg} 260px)` : undefined,
      }}
    >
      {wide && (
        <DesktopNav
          farm={farm.name}
          person={person}
          active={destination}
          open={(d) => {
            home();
            setDestination(d);
          }}
          farms={onBack}
        />
      )}
      {destination !== 'today' ? (
        <Screen gradientHeight={260} contentStyle={{ paddingHorizontal: wide ? 32 : 16, paddingTop: 26 }}>
          {!wide && <BackButton label="امروز" onPress={home} />}
          <AzText variant={wide ? 'dTitle1' : 'largeTitle'} accessibilityRole="header">
            {destinationTitle[destination]}
          </AzText>
          <AzText variant="subhead" color="text2">
            {date + ' | ' + farm.name}
          </AzText>
          {destination === 'ponds' && (
            <Card title={'استخرهای دوره‌دار | ' + faDigits(ponds.length)}>
              <ListGroup>
                {ponds.map((p) => (
                  <ListRow
                    key={p.id}
                    title={'استخر ' + faDigits(p.label)}
                    subtitle={round.rows[p.id] ? rowSummary(round.rows[p.id]) : 'دور صبح وارد نشده'}
                    onPress={() => {
                      home();
                      if (round.submitted) setPage('review');
                      else select(p);
                    }}
                  />
                ))}
              </ListGroup>
            </Card>
          )}
          {destination === 'records' && (
            <Card title="اکسیژن و دمای صبح">
              <AzText>{count + ' | ' + (round.submitted ? 'دور ثبت شده' : 'پیش از ثبت دور')}</AzText>
              <Button
                label="بازبینی دور"
                size="desk"
                onPress={() => {
                  home();
                  setPage('review');
                }}
              />
            </Card>
          )}
          {destination === 'sync' && (
            <Card title="وضعیت ارسال دور صبح">
              {status}
              {round.submitted && (
                <RoundReview
                  ponds={ponds}
                  round={round}
                  epoch={loaded.liveEpoch}
                  timeZone={context.timeZone}
                  onSelect={(p) => {
                    setDestination('today');
                    setEditing(p.id);
                    setPage('entry');
                  }}
                />
              )}
              {waiting > 0 && (
                <Button
                  label="تلاش دوباره برای ارسال"
                  onPress={() => void state.send()}
                  loading={state.busy}
                />
              )}
            </Card>
          )}
          {destination === 'settings' && (
            <Card title={farm.name}>
              <ListGroup>
                <ListRow title="منطقه زمانی" value={context.timeZone} />
                <ListRow
                  title="آستانه اکسیژن مزرعه"
                  value={
                    context.threshold == null
                      ? 'تعیین نشده'
                      : formatNumber(context.threshold, { decimals: 1 }) + ' میلی‌گرم در لیتر'
                  }
                />
              </ListGroup>
            </Card>
          )}
          {destination === 'guide' && (
            <Card title="ثبت اکسیژن و دمای صبح">
              <AzText>
                از «امروز» دور را شروع کنید. برای هر استخر اکسیژن و دما را وارد کنید. برای تغییر ساعت روی
                ساعت بزنید.
              </AzText>
              <AzText>
                اگر اندازه‌گیری ممکن نیست، «اندازه‌گیری نشد» را بزنید و دلیل را انتخاب کنید. در پایان،
                ردیف‌ها را بازبینی کنید و «ثبت دور» را بزنید.
              </AzText>
            </Card>
          )}
          {destination === 'account' && (
            <Card title={person}>
              <AzText>کارشناس مزرعه | {farm.name}</AzText>
              {onBack && <Button label="تغییر مزرعه" kind="secondary" onPress={onBack} />}
              <Button label="خروج از حساب" kind="plain" onPress={signOut} />
            </Card>
          )}
          {destination === 'alerts' && (
            <Card title="هشدارهای دور صبح">
              {ponds.some((p) => round.rows[p.id]?.critical) ? (
                ponds
                  .filter((p) => round.rows[p.id]?.critical)
                  .map((p) => (
                    <ListRow
                      key={p.id}
                      title={'اکسیژن استخر ' + faDigits(p.label) + ' بحرانی است'}
                      subtitle={rowSummary(round.rows[p.id])}
                    />
                  ))
              ) : (
                <AzText color="text2">برای دور صبح این دستگاه هشدار اکسیژن ثبت نشده است.</AzText>
              )}
            </Card>
          )}
        </Screen>
      ) : (
        <Screen
          top={header}
          footer={
            entryPhone &&
            pond && (
              <Button
                size="lg"
                label={round.rows[pond.id] ? 'ذخیره و بازگشت' : 'ذخیره و استخر بعدی'}
                onPress={() => saveEntry.current?.()}
              />
            )
          }
          gradientHeight={wide ? 260 : 300}
          maxWidth={wide ? undefined : 560}
          contentStyle={{
            flexGrow: 1,
            gap: wide ? 20 : 16,
            paddingHorizontal: wide ? 32 : 16,
            paddingTop: wide ? 26 : 8,
          }}
        >
          {wide && (
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 16,
              }}
            >
              <View style={{ gap: 4 }}>
                <AzText variant="dTitle1" accessibilityRole="header">
                  {page === 'entry' ? 'دور اکسیژن و دمای صبح' : title}
                </AzText>
                <AzText variant="subhead" color="text2">
                  {date} | {farm.name}
                </AzText>
              </View>
              {page === 'today' && status}
            </View>
          )}
          {!state.connected && page !== 'today' && <InlineWarning>{syncText}</InlineWarning>}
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
              {!wide && status}
              <View
                style={{
                  flexDirection: wide ? 'row' : 'column',
                  alignItems: wide ? 'flex-start' : 'stretch',
                  gap: 16,
                }}
              >
                <Card
                  variant="hero"
                  gap={wide ? 12 : 10}
                  style={wide ? { flex: 1, paddingHorizontal: 18, borderRadius: 20 } : undefined}
                >
                  <AzText variant="caption" color="text2">
                    {resume ? 'ادامه دور' : anyDraft ? 'دور صبح' : 'کار بعدی'}
                  </AzText>
                  <AzText variant={wide ? 'dTitle2' : 'title3'}>اکسیژن و دمای صبح</AzText>
                  {resume && (
                    <Progress
                      label={faDigits(completed) + ' از ' + faDigits(ponds.length) + ' وارد شد'}
                      value={completed / ponds.length}
                    />
                  )}
                  <AzText variant="footnote" color="text2">
                    {resume
                      ? 'ادامه از استخر ' +
                        faDigits(resumePond.label) +
                        (state.unsaved[resumePond.id] || round.scratch[resumePond.id]
                          ? ' | پیش‌نویس دارد'
                          : '')
                      : ponds.length
                        ? anyDraft
                          ? count
                          : faDigits(ponds.length) +
                            ' استخر' +
                            (morningTime ? ' | از ' + faDigits(morningTime.replace(/^0/, '')) : '') +
                            (wide ? ' | جدول ورود برای همه استخرها' : '')
                        : 'استخری با دوره فعال وجود ندارد.'}
                  </AzText>
                  {ponds.length > 0 && (
                    <Button
                      label={
                        round.submitted || completed === ponds.length
                          ? 'مشاهده دور'
                          : anyDraft
                            ? 'ادامه'
                            : 'شروع'
                      }
                      size={wide ? 'desk' : 'lg'}
                      style={wide ? { alignSelf: 'flex-start' } : undefined}
                      onPress={() => {
                        if (resume) focusPond(resumePond.id);
                        setPage(round.submitted || completed === ponds.length ? 'review' : 'entry');
                      }}
                    />
                  )}
                </Card>
                {laterTasks.length ? (
                  <TaskPanel
                    style={
                      wide
                        ? { flex: 1, paddingHorizontal: 18, paddingVertical: 16, borderRadius: 20, gap: 12 }
                        : { gap: 8 }
                    }
                  >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <AzText variant={wide ? 'dBodyStrong' : 'footnote'} weight={600}>
                        بقیه کارهای امروز
                      </AzText>
                      {!wide && (
                        <AzText variant="footnote" color="text2">
                          به ترتیب ساعت
                        </AzText>
                      )}
                    </View>
                    <ListGroup>
                      {laterTasks.map((s, i) => (
                        <ListRow
                          key={i}
                          title={s.title}
                          value={s.time ? faDigits(s.time.replace(/^0/, '')) : 'هر وقت'}
                        />
                      ))}
                    </ListGroup>
                  </TaskPanel>
                ) : (
                  <AzText variant="footnote" color="text2">
                    برنامه دیگری برای امروز ثبت نشده است.
                  </AzText>
                )}
              </View>
              {!wide && onBack && <Button kind="plain" label="تغییر مزرعه" onPress={onBack} />}
              {!wide && <Button kind="plain" label="خروج از حساب" onPress={signOut} />}
            </>
          )}
          {page === 'entry' && pond && (
            <>
              <Progress
                label={
                  (wide ? '' : 'اکسیژن و دمای صبح | ') +
                  faDigits(completed) +
                  ' از ' +
                  faDigits(ponds.length) +
                  ' وارد شد'
                }
                value={completed / ponds.length}
              />
              {wide && (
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
              )}
              {wide && showPonds && pondList()}
              {!wide && (
                <Sheet title="انتخاب استخر" visible={showPonds} onClose={() => setShowPonds(false)}>
                  <ScrollView style={{ maxHeight: 350 }}>{pondList()}</ScrollView>
                  <Button
                    kind="secondary"
                    label="بازبینی دور"
                    onPress={() => {
                      setShowPonds(false);
                      setEditing(null);
                      setPage('review');
                    }}
                  />
                </Sheet>
              )}
              <View
                style={
                  wide
                    ? { padding: 16, gap: 10, borderRadius: 18, backgroundColor: c.surface }
                    : { flexGrow: 1 }
                }
              >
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
                      saveRef={!wide ? saveEntry : undefined}
                      key={p.id + ':' + formReset}
                      pond={p}
                      context={context}
                      wide={wide}
                      active={p.id === (desktopFocus ?? pond.id)}
                      select={() => focusPond(p.id)}
                      initial={state.unsaved[p.id] ?? round.scratch[p.id]}
                      saved={row}
                      skipOpen={skipPond === p.id}
                      closeSkip={() => setSkipPond(null)}
                      choosePond={openPonds}
                      onCritical={(form, threshold, resumeSave) =>
                        change((base) => {
                          if (
                            base.pendingCritical ||
                            (base.submitted && base.rows[p.id]?.receipt?.status !== 'rejected')
                          )
                            return base;
                          return {
                            ...base,
                            current: p.id,
                            pendingCritical: { pondId: p.id, form, threshold, resumeSave },
                          };
                        })
                      }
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
              </View>
            </>
          )}
          {page === 'review' && (
            <>
              {!round.submitted && (
                <Banner title="آخرین فرصت اصلاح">
                  عددها را یک بار نگاه کنید. بعد از ثبت، فقط صاحب مزرعه می‌تواند اصلاح کند.
                </Banner>
              )}
              <AzText variant="caption" color="text2">
                اکسیژن: میلی‌گرم در لیتر | دما: درجه سانتی‌گراد
              </AzText>
              <RoundReview
                ponds={ponds}
                round={round}
                epoch={loaded.liveEpoch}
                timeZone={context.timeZone}
                onSelect={select}
              />
              {!round.submitted && (
                <AzText variant="footnote" color="text2">
                  برای اصلاح، ردیف را لمس کنید.
                </AzText>
              )}
              {!round.submitted && (
                <Button
                  disabled={!completed || !state.connected}
                  label={'ثبت دور | ' + faDigits(completed) + ' از ' + faDigits(ponds.length)}
                  size={wide ? 'desk' : 'lg'}
                  onPress={() => void submit()}
                />
              )}
              <AlertDialog
                visible={confirmPartial}
                title="استخر مانده است"
                message={'استخرهای مانده: ' + remaining.map((p) => faDigits(p.label)).join('، ')}
                onDismiss={() => setConfirmPartial(false)}
                actions={[
                  {
                    label: 'برگرد و وارد کن',
                    style: 'primary',
                    onPress: () => {
                      setConfirmPartial(false);
                      if (remaining[0]) select(remaining[0]);
                    },
                  },
                  { label: 'همین‌طور ثبت کن', onPress: () => void submit() },
                ]}
              />
              {waiting > 0 && (
                <Button
                  label="تلاش دوباره برای ارسال"
                  loading={state.busy}
                  onPress={() => void state.send()}
                />
              )}
            </>
          )}
        </Screen>
      )}
      {desktopAlert}
    </View>
  );
}
