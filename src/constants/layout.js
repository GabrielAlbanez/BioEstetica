import { SPACING } from './theme';

export const TAB_BAR = {
  HEIGHT: 68,
  BOTTOM: 20,
  HORIZONTAL: 20,
};

export function getTabBarOffset(extra = 0) {
  return TAB_BAR.BOTTOM + TAB_BAR.HEIGHT + extra;
}

export function getScrollBottomPadding(safeAreaBottom = 0, extra = SPACING.md) {
  return getTabBarOffset(extra) + safeAreaBottom;
}

export const FIXED_FOOTER_HEIGHT = 76;

export function getScrollBottomPaddingWithFooter(safeAreaBottom = 0) {
  return getTabBarOffset(SPACING.sm) + FIXED_FOOTER_HEIGHT + safeAreaBottom;
}
