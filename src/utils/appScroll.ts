/**
 * The app shell scrolls an inner grid, not the document — production's
 * `.composable-layout-shell` is `overflow: hidden` and `.composable-layout`
 * is `overflow: auto`, so the sidebar can sit sticky beside scrolling content.
 *
 * That means `window.scrollTo` / `window.scrollY` are no-ops on sidebar pages.
 * Everything that needs to read or move app scroll position goes through here.
 * Flows render outside the shell, so we fall back to the window for those.
 */

function getScroller(): HTMLElement | null {
  return document.querySelector<HTMLElement>('.composable-layout');
}

/** Scroll the app back to the top. */
export function scrollAppToTop(behavior: ScrollBehavior = 'instant'): void {
  const el = getScroller();
  if (el) {
    el.scrollTo({ top: 0, behavior });
  } else {
    window.scrollTo({ top: 0, behavior });
  }
}

/** Current app scroll offset in px. */
export function getAppScrollTop(): number {
  const el = getScroller();
  return el ? el.scrollTop : window.scrollY;
}

/** Subscribe to app scroll. Returns an unsubscribe function. */
export function subscribeAppScroll(handler: () => void): () => void {
  const target: HTMLElement | Window = getScroller() ?? window;
  target.addEventListener('scroll', handler, { passive: true });
  return () => target.removeEventListener('scroll', handler);
}
