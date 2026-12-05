import type { ViewStyle } from 'react-native';

// Board ک۲-۱۴ at desktop width. At the expanded breakpoint the four data
// columns can shrink while status and row actions remain reachable.
export const roundColumns = {
  pond: { flexBasis: 120, flexShrink: 1, minWidth: 38 },
  oxygen: { flexBasis: 220, flexShrink: 1, minWidth: 58 },
  temp: { flexBasis: 180, flexShrink: 1, minWidth: 58 },
  time: { flexBasis: 120, flexShrink: 1, minWidth: 58 },
  status: { flexGrow: 1, flexBasis: 56, minWidth: 44 },
  actions: { width: 40 },
} satisfies Record<string, ViewStyle>;
