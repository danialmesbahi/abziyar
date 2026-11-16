import type { ComponentType } from 'react';

export type IconWeight = 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone';

/** Any Phosphor icon component (`import { DropIcon } from 'phosphor-react-native'`). */
export type AzIcon = ComponentType<{ size?: number; color?: string; weight?: IconWeight; mirrored?: boolean }>;
