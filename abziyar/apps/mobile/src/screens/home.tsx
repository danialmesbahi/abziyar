import { SignOutButton } from '@/components/sign-out-button';
import { Storekeeper } from '@/inventory/storekeeper';
import { Admin } from '@/admin/admin';
import { Consultant } from '@/consultant/consultant';
import { initialView, useWorkspaceNavigation } from '@/morning/use-workspace-navigation';
import { OwnerHome } from '@/morning/owner-home';
import { MorningWorkspace } from '@/morning/workspace';
import { formatIranMobile } from '@abziyar/domain';
import { AzText, Button, Card, ListGroup, ListRow, Screen, Sheet, TopBar, faDigits, EmptyState, PlantIcon } from '@abziyar/ui';
import { View } from 'react-native';
import { type ReactNode, useEffect, useState } from 'react';
import { read, write } from '@/morning/storage';
import { useSession, type Me } from '@/auth/session';
import { useNet } from '@/sync/net';
import { PageSkeleton } from '@/components/page-skeleton';

import { farmRoleNames } from '@/auth/farm-roles';
import { rolePages } from '@/navigation/url';
import { NotFoundScreen, PageMissing } from './not-found';

/** Farm selection is scoped to the signed-in account. */
export function HomeScreen() {
  const s = useSession();
  const me = s.status === 'signedIn' ? s.me : null;
  // ت۱ to ت۵: the Abziyar team, who belongs to no farm. ش۱ to ش۴: a consultant has no farm of their own.
  if (me && me.staff && !me.farms.length) return <Admin me={me} signOut={s.signOut} />;
  if (me && !me.farms.length && me.consultant) return <Consultant me={me} signOut={s.signOut} />;
  return <FarmHome key={me?.user.id ?? 'offline'} me={me} signOut={s.signOut} />;
}

function FarmHome({ me, signOut }: { me: Me | null; signOut: () => void }) {
  const net = useNet();
  const navigation = useWorkspaceNavigation();
  const selection = navigation.view.farm;
  // The first choice keeps the page a link opened (`/ponds` before the farm is known); a later one starts at «امروز».
  const choose = (farm: string | null) => {
    const { destination, directoryPond } = navigation.view;
    navigation.patch({ ...initialView, farm, ...(selection || !farm ? {} : { destination, directoryPond }) });
  };
  const farm =
    me?.farms.find((f) => f.id === selection) ?? (me?.farms.length === 1 ? me.farms[0] : undefined);
  // Someone in several farms reopens the farm they last worked in; «انتخاب مزرعه» still lists them all. A page's
  // address that names its farm opens that farm instead.
  const [lastKey] = useState(() => (me && me.farms.length > 1 && !selection ? 'farm:last:' + me.user.id : null));
  const [restoring, setRestoring] = useState(lastKey !== null);
  useEffect(() => {
    if (!lastKey) return;
    let alive = true;
    void read<string>(lastKey)
      .then((id) => {
        if (alive && id && me?.farms.some((f) => f.id === id)) navigation.settle({ farm: id });
      })
      .catch(() => {})
      .finally(() => alive && setRestoring(false));
    return () => void (alive = false);
    // Only once per account: a later «انتخاب مزرعه» must show the list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastKey]);
  const saveKey = me && me.farms.length > 1 ? 'farm:last:' + me.user.id : null;
  useEffect(() => {
    if (saveKey && selection && me?.farms.some((f) => f.id === selection)) void write(saveKey, selection).catch(() => {});
  }, [saveKey, selection, me]);
  // «انتخاب مزرعه» opens over the page it was pressed on: the page stays put, and only a new choice loads the other farm.
  const [picking, setPicking] = useState(false);
  const pick = me && me.farms.length > 1 ? () => setPicking(true) : undefined;
  const withPicker = (page: ReactNode) => (
    <>
      {page}
      {me && pick && (
        <Sheet visible={picking} onClose={() => setPicking(false)} title="انتخاب مزرعه">
          <ListGroup>
            {me.farms.map((f) => (
              <ListRow key={f.id} title={f.name} done={f.id === farm?.id}
                subtitle={farmRoleNames(f).join('، ') + (f.pondCount != null ? ' | ' + faDigits(f.pondCount) + ' استخر' : '')}
                onPress={() => { setPicking(false); if (f.id !== farm?.id) choose(f.id); }} />
            ))}
          </ListGroup>
        </Sheet>
      )}
    </>
  );
  if (restoring) return null;
  // An address that names no page, a page outside the farm's role, or a farm outside this account: «صفحه پیدا نشد»,
  // in the middle of the role's own page (its menu and tab bar stay).
  const destination = navigation.view.destination === 'today' && farm?.role === 'storekeeper' ? 'stock' : navigation.view.destination;
  const lost = !!me && (!!navigation.view.missing || (!!selection && !farm) || (!!farm && !rolePages[farm.role].has(destination)));
  if (lost && !farm) return <NotFoundScreen onHome={() => navigation.patch({ ...initialView })} />;
  const goHome = () => navigation.patch({ ...initialView, farm: farm?.id ?? null });
  const withFarms = (page: ReactNode) => <PageMissing.Provider value={lost ? goHome : null}>{withPicker(page)}</PageMissing.Provider>;
  if (me && farm?.role === 'owner') return withFarms(<OwnerHome user={me.user.id} key={me.user.id + farm.id}
    farm={farm} person={me.user.fullName?.trim() || formatIranMobile(me.user.mobile)}
    navigation={navigation} signOut={signOut} onFarms={pick} />);
  if (me && farm?.role === 'storekeeper') return withFarms(<Storekeeper key={farm.id} me={me} farm={farm} navigation={navigation}
    chooseFarm={pick} signOut={signOut}/>);
  if (me && farm?.role === 'farm_expert')
    return withFarms(
      <MorningWorkspace
        key={me.user.id + farm.id}
        navigation={navigation}
        user={me.user.id}
        person={me.user.fullName?.trim() || formatIranMobile(me.user.mobile)}
        farm={farm}
        signOut={signOut}
        onBack={pick}
      />
    );
  if (!farm && me && me.farms.length > 1)
    return (
      <Screen top={<TopBar title="انتخاب مزرعه" />} maxWidth={560}>
        <AzText variant="subhead" color="text2" prose>
          {'شما در ' +
            (me.farms.length === 2 ? 'دو' : faDigits(me.farms.length)) +
            ' مزرعه نقش دارید. بعداً از «بیشتر» عوض می‌شود.'}
        </AzText>
        <ListGroup>
          {me.farms.map((f) => (
            <ListRow
              key={f.id}
              title={f.name}
              subtitle={
                farmRoleNames(f).join('، ') + (f.pondCount != null ? ' | ' + faDigits(f.pondCount) + ' استخر' : '')
              }
              onPress={() => choose(f.id)}
            />
          ))}
        </ListGroup>
      </Screen>
    );
  return (
    <Screen scroll={false} maxWidth={480}>
      <AzText variant="largeTitle" accessibilityRole="header" style={{ paddingTop: 16 }}>
        امروز
      </AzText>
      {me ? (
        <>
          <AzText variant="subhead" color="text2">
            وارد شدید با{' '}
            <AzText variant="subhead" color="text2">{`⁦${formatIranMobile(me.user.mobile)}⁩`}</AzText>
          </AzText>
          {me.farms.length === 0 ? (
            <Card>
              <EmptyState bare icon={PlantIcon} title="هنوز مزرعه‌ای برای شما ثبت نشده است" />
            </Card>
          ) : (
            <ListGroup>
              {me.farms.map((f) => (
                <ListRow
                  key={f.id}
                  title={f.name}
                  subtitle={farmRoleNames(f).join('، ')}
                  onPress={f.role === 'farm_expert' ? () => choose(f.id) : undefined}
                />
              ))}
            </ListGroup>
          )}
        </>
      ) : net.offlineSince ? (
        <AzText color="text2">بدون اینترنت؛ اطلاعات بعداً به‌روز می‌شود.</AzText>
      ) : (
        // Mahdi, 2026-12-09: while the account is still on its way only the loading state shows, never «بدون اینترنت».
        <PageSkeleton label="در حال دریافت حساب…" />
      )}
      <View style={{ flex: 1 }} />
      {me && me.farms.length > 1 && (
        <Button kind="secondary" label="انتخاب مزرعه" onPress={() => choose(null)} />
      )}
      <SignOutButton onConfirm={signOut} />
    </Screen>
  );
}
