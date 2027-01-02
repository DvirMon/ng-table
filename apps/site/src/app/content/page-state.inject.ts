import { computed, inject, type Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import type { PageState } from './page-state.types';

/** The route's resolved `PageState`, for a page component written by hand. */
export function injectPageState(): Signal<PageState> {
  const route = inject(ActivatedRoute);
  const data = toSignal(route.data, { initialValue: route.snapshot.data });
  return computed(() => data()['pageState'] as PageState);
}
