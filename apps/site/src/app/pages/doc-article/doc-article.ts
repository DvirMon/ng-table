import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  resource,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { MarkdownBody } from '../../content/markdown-body/markdown-body';
import { toPageBodyUrl } from '../../content/page-body-url';
import type { PageState } from '../../content/page-state.types';
import { CategoryBadge } from '../../design-system/category-badge/category-badge';
import { Prose } from '../../design-system/prose/prose';
import { DocsShell } from '../../layout/docs-shell/docs-shell';

/**
 * Doc Article archetype (`specs/pages/Doc Article.md`): eyebrow, H1, then the page's Markdown body
 * inside the docs shell. The shell owns sidebar, TOC and prev/next. The body is fetched from the
 * file the content generator writes (`toPageBodyUrl`), so the manifest stays text-free.
 */
@Component({
  selector: 'ngpt-doc-article',
  templateUrl: './doc-article.html',
  styleUrl: './doc-article.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DocsShell, CategoryBadge, Prose, MarkdownBody],
})
export class DocArticle {
  private readonly route = inject(ActivatedRoute);

  private readonly data = toSignal(this.route.data, { initialValue: this.route.snapshot.data });

  protected readonly pageState = computed(() => this.data()['pageState'] as PageState);

  private readonly fragment = toSignal(this.route.fragment, {
    initialValue: this.route.snapshot.fragment,
  });

  protected readonly body = resource({
    params: () => this.pageState().entry?.slug,
    loader: async ({ params: slug, abortSignal }) => {
      const url = new URL(toPageBodyUrl(slug), document.baseURI);
      const response = await fetch(url, { signal: abortSignal });
      if (!response.ok) {
        throw new Error(`[doc-article] ${url.pathname} failed to load: HTTP ${response.status}`);
      }
      return response.text();
    },
  });

  /** A deep link (`/page#heading`) loads before the body exists, so scroll once it has rendered. */
  private readonly scrollToFragment = afterRenderEffect(() => {
    const fragment = this.fragment();
    if (fragment && this.body.hasValue()) {
      document.getElementById(fragment)?.scrollIntoView({ block: 'start' });
    }
  });
}
