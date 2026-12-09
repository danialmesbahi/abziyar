/**
 * The window width from which a role's shell uses the desktop layout: the sidebar and the desktop pages. Below it the
 * tablet rail (from 600) or the phone tab bar shows the 560-wide pages. At 840 the sidebar left the desktop pages about
 * 540 points, and text in their tables and side-by-side cards wrapped into thin stacks (Mahdi, 9 Dec 2026), so the
 * desktop starts where its pages have room.
 */
export const DESKTOP_MIN = 1024;

/** From this width (below DESKTOP_MIN) the tab bar becomes the tablet rail beside the 560-wide pages. */
export const RAIL_MIN = 600;
