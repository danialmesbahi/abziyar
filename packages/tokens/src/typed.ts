/**
 * Typed design tokens for the UI package (`@abziyar/tokens/typed`): camelCase keys, numbers in dp/ms,
 * day and night palettes with literal types, so a missing token is a compile error.
 * Generated from src/tokens.json, like the name-keyed API in ./index.ts.
 */
export * from './typed.generated';
export * from './contrast';
import { colors } from './typed.generated';

export type ThemeName = keyof typeof colors;
export type ColorName = keyof (typeof colors)['day'];
export type Palette = { readonly [K in ColorName]: string };
