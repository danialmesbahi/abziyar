import { InlineWarning, AzText, Button, faDigits, ListGroup, ListRow, Sheet, TextField, useAz } from '@abziyar/ui';
import { DotsThreeIcon } from '@abziyar/ui';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { PhoneBar } from '@/advisor/plan';
import { DeskTable } from '@/components/desk-table';
import { DeskHead, Page, useFrame } from '@/consultant/ui';
import { Window } from '@/inventory/feed-loans';
import { dm, phone, ROLE, useRead, useSend, when, type UserRow } from './data';
import { Filters } from './ui';

type Filter = 'all' | UserRow['role'];
const FILTERS: { key: Filter; label: string; short?: string }[] = [
  { key: 'all', label: 'همه' }, { key: 'owner', label: 'صاحب مزرعه' }, { key: 'farm_expert', label: 'کارشناس مزرعه', short: 'کارشناس' },
  { key: 'storekeeper', label: 'انباردار' }, { key: 'consultant', label: 'مشاور' },
];
const ended = (u: UserRow) => !!u.revokedAt || !!u.blockedAt;
const state = (u: UserRow) => (u.blockedAt ? 'مسدود | ' + dm(u.blockedAt) : u.revokedAt ? 'لغو به دست صاحب مزرعه | ' + dm(u.revokedAt) : u.until ? 'فعال تا ' + dm(u.until) : 'فعال');
const role = (u: UserRow) => ROLE[u.role] + (u.keeper ? ' و انباردار' : '');

/**
 * ت۵-۱ (desktop) and ت۵-۲ (phone): one row for each role in each farm. Roles are the owner's to give and take (م۵); the
 * team can only close every sign-in of a lost phone or block a person, with a reason, and both are logged.
 */
export function UsersPage({ back }: { back?: () => void }) {
  const { wide } = useFrame();
  const { c } = useAz();
  const r = useRead<UserRow[]>('/admin/users');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [menu, setMenu] = useState<UserRow | null>(null);
  const all = r.data ?? [];
  const q = search.trim().replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/\s/g, '');
  const order = (u: UserRow) => (ended(u) ? 1 : 0);
  const rows = all
    .filter((u) => (filter === 'all' ? true : filter === 'storekeeper' ? u.role === 'storekeeper' || u.keeper : u.role === filter))
    .filter((u) => !q || (u.name ?? '').includes(search.trim()) || u.mobile.replace('+98', '0').includes(q))
    .sort((a, b) => order(a) - order(b));
  const people = new Set(all.map((u) => u.userId)).size;
  const grey = (u: UserRow, v: string) => (ended(u) ? <AzText key="g" variant="dBody" color="text3">{v}</AzText> : v);
  return (
    <Page>
      {wide ? <DeskHead title="کاربران و نقش‌ها" sub={faDigits(people) + ' کاربر'} /> : <PhoneBar title="کاربران و نقش‌ها" back={back} label="بیشتر" />}
      <Filters search={search} setSearch={setSearch} placeholder="نام یا موبایل" deskPlaceholder="جست‌وجوی نام یا موبایل" items={FILTERS} value={filter} onChange={setFilter} />
      {!!r.error && <InlineWarning retry={r.load}>{r.error}</InlineWarning>}
      {wide ? (
        <DeskTable columns={[1.3, 1.3, 1.2, 1.2, 1.1, 1.8, 0.4]} head={['نام', 'موبایل', 'نقش', 'مزرعه', 'آخرین ورود', 'وضعیت', '']}
          rows={rows.map((u) => ({
            key: u.userId + u.farmId + u.role,
            cells: [grey(u, u.name ?? '—'), grey(u, phone(u.mobile)), grey(u, role(u)), grey(u, u.farm), grey(u, u.seenAt ? when(u.seenAt) : '—'), grey(u, state(u)),
              ended(u) ? '' : (
                <Pressable key="m" accessibilityRole="button" accessibilityLabel={'گزینه‌های ' + (u.name ?? '')} onPress={() => setMenu(u)}
                  style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 16 }}>
                  <DotsThreeIcon size={20} color={c.text2} />
                </Pressable>
              )],
          }))} />
      ) : (
        <ListGroup>
          {rows.map((u) => (
            <ListRow key={u.userId + u.farmId + u.role} title={u.name ?? phone(u.mobile)} chevron onPress={ended(u) ? undefined : () => setMenu(u)}
              subtitle={[role(u).replace('کارشناس مزرعه', 'کارشناس مزرعه'), u.farm, ended(u) ? state(u).replace(' | ', ' ') : u.until ? 'تا ' + dm(u.until) : u.seenAt ? when(u.seenAt) : null].filter(Boolean).join(' | ')} />
          ))}
        </ListGroup>
      )}
      {menu && <UserMenu u={menu} close={() => setMenu(null)} done={() => (setMenu(null), r.load())} />}
    </Page>
  );
}

/** ت۵-۱ note 2 (proposed, waiting for the company): «ورود همه‌جا را ببند» and «مسدود کردن» with a required reason. */
function UserMenu({ u, close, done }: { u: UserRow; close: () => void; done: () => void }) {
  const { wide } = useFrame();
  const { send, busy } = useSend();
  const [blocking, setBlocking] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  async function act(block: boolean) {
    try {
      await send('/admin/users/' + u.userId + (block ? '/block' : '/sign-out'), block ? { reason: reason.trim() } : {});
      done();
    } catch {
      setError('انجام نشد. دوباره امتحان کنید.');
    }
  }
  const title = (u.name ?? phone(u.mobile)) + ' | ' + ROLE[u.role];
  const body = blocking ? (
    <TextField desk={wide} multiline label="دلیل مسدود کردن" value={reason} onChangeText={setReason} error={error || undefined}
      helper="این کار و دلیلش در سابقه دسترسی می‌ماند." />
  ) : (
    <View style={{ gap: 8 }}>
      <AzText variant={wide ? 'dBody' : 'body'} color="text2">«ورود همه‌جا را ببند» برای گوشی گمشده است: همه ورودها بسته می‌شود و کاربر دوباره با کد وارد می‌شود.</AzText>
      {!!error && <InlineWarning kind="crit">{error}</InlineWarning>}
    </View>
  );
  const actions = blocking
    ? [<Button key="b" size={wide ? 'desk' : 'lg'} full={!wide} kind="destructive" label="مسدود کردن" disabled={reason.trim().length < 3} loading={busy} onPress={() => void act(true)} />]
    : [<Button key="s" size={wide ? 'desk' : 'lg'} full={!wide} label="ورود همه‌جا را ببند" loading={busy} onPress={() => void act(false)} />,
      <Button key="b" size={wide ? 'desk' : 'lg'} full={!wide} kind={wide ? 'secondary' : 'plain'} label="مسدود کردن" onPress={() => setBlocking(true)} />];
  if (wide) return <Window title={title} close={close} actions={<>{actions}<Button size="desk" kind="plain" label="انصراف" onPress={close} /></>}>{body}</Window>;
  return <Sheet visible title={title} subtitle={u.farm} cancelLabel="انصراف" onClose={close}>{body}{actions}</Sheet>;
}
