import {
  DestroyRef,
  inject,
  provideEnvironmentInitializer,
  type EnvironmentProviders,
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';

function pathOf(url: string): string {
  return url.split(/[?#]/)[0];
}

/**
 * A new page opens at the top. Only the path decides: a TOC click changes the URL fragment on the
 * same page, and that must keep scrolling to its heading, not reset to the top first.
 */
export function provideScrollToTopOnPageChange(): EnvironmentProviders {
  return provideEnvironmentInitializer(() => {
    const router = inject(Router);
    let path = pathOf(router.url);
    const subscription = router.events.subscribe((event) => {
      if (!(event instanceof NavigationEnd)) {
        return;
      }
      const next = pathOf(event.urlAfterRedirects);
      if (next !== path) {
        path = next;
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  });
}
