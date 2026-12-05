import { createContext, useContext } from 'react';

/**
 * «No card inside a card» (Dani 2026-11-13): a surface placed inside a card, a panel or a sheet
 * loses its own card look (shadow and white fill) and turns into a flat grey tile or plain rows.
 */
export const InsideSurface = createContext<'none' | 'card' | 'sheet'>('none');
export const useInsideSurface = () => useContext(InsideSurface);
