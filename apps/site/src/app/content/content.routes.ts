import type { Type } from '@angular/core';
import type { Route } from '@angular/router';
import { CONTENT_MANIFEST } from './content.manifest';
import { pageStateResolver, pageTitleResolver } from './page-state';

/**
 * Pages written as their own component, keyed by slug. A page listed here is real template code;
 * every other page still renders through the Markdown-body fallback in `DocArticle`.
 */
const PAGE_COMPONENTS: ReadonlyMap<string, () => Promise<Type<unknown>>> = new Map([
  [
    '/state-layer/sorting',
    () => import('../pages/docs/sorting/sorting.page').then((m) => m.SortingPage),
  ],
  ['/overview', () => import('../pages/docs/overview/overview.page').then((m) => m.OverviewPage)],
  [
    '/getting-started/introduction',
    () => import('../pages/docs/introduction/introduction.page').then((m) => m.IntroductionPage),
  ],
  [
    '/features/row-editing',
    () => import('../pages/docs/row-editing/row-editing.page').then((m) => m.RowEditingPage),
  ],
]);

const loadDocArticle = (): Promise<Type<unknown>> =>
  import('../pages/doc-article/doc-article').then((m) => m.DocArticle);

/** One route per manifest page, hidden pages included — they stay routable. */
export const contentRoutes: Route[] = CONTENT_MANIFEST.pages.map((page) => ({
  path: page.slug.slice(1),
  title: pageTitleResolver,
  resolve: { pageState: pageStateResolver },
  loadComponent: PAGE_COMPONENTS.get(page.slug) ?? loadDocArticle,
}));
