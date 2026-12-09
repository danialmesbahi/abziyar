import type { ComponentType } from 'react';

export type IconWeight = 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone';

/** Any Abziyar icon component (`import { DropIcon } from '@abziyar/ui'`, drawn in icons/). */
export type AzIcon = ComponentType<{ size?: number; color?: string; weight?: IconWeight; mirrored?: boolean }>;
