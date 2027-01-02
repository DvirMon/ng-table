import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterRenderEffect,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import type { ContentHeading } from '../../content/content.types';
import { findActiveAnchor } from './toc-column.utils';

/**
 * Right column of the page grid — "On this page" (`specs/layout/TOC Column.md`). Desktop-only.
 * Headings come from `PageState.headings` (the manifest), never authored here. The active item
 * follows the scroll position: the last heading whose top has passed the sticky offset.
 */
@Component({
  selector: 'ngpt-toc-column',
  templateUrl: './toc-column.html',
  styleUrl: './toc-column.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  host: {
    'aria-label': 'On this page',
    '(window:scroll)': 'syncActive()',
    '(window:resize)': 'syncActive()',
  },
})
export class TocColumn {
  readonly headings = input.required<readonly ContentHeading[]>();

  protected readonly activeId = signal<string | null>(null);

  private readonly destroyRef = inject(DestroyRef);
  private lockTimer: ReturnType<typeof setTimeout> | undefined;
  private alignAnchor: string | undefined;

  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.lockTimer));
    // Re-measure once the new page's headings are in the DOM.
    afterRenderEffect(() => {
      this.headings();
      this.syncActive();
    });
  }

  protected syncActive(): void {
    if (this.lockTimer !== undefined) {
      // A click scroll is still running: keep the clicked item, and wait for the scroll to settle.
      this.holdUntilSettled();
      return;
    }
    this.activeId.set(
      findActiveAnchor(
        this.headings().map((heading) => ({
          anchor: heading.anchor,
          top: document.getElementById(heading.anchor)?.getBoundingClientRect().top ?? null,
        })),
        this.scrollOffset() + 16,
      ),
    );
  }

  /**
   * The link keeps the current route and only sets the fragment, so the page never reloads; the
   * heading is already in the DOM, so the scroll happens here instead of waiting on the router.
   */
  protected scrollTo(anchor: string): void {
    this.activeId.set(anchor);
    this.holdUntilSettled(anchor);
    document.getElementById(anchor)?.scrollIntoView({ block: 'start' });
  }

  /**
   * While a click scroll passes other headings, the scroll position must not change the active item.
   * Each scroll event restarts a short timer; the hold ends once the scroll has been quiet for it.
   */
  private holdUntilSettled(alignAnchor?: string): void {
    this.alignAnchor = alignAnchor ?? this.alignAnchor;
    clearTimeout(this.lockTimer);
    this.lockTimer = setTimeout(() => {
      this.lockTimer = undefined;
      this.realign();
    }, 150);
  }

  /**
   * Content above the target (a demo, highlighted code) can grow while the smooth scroll runs, so
   * the heading lands a few pixels off. Once the scroll is quiet, jump the last pixels.
   */
  private realign(): void {
    const target = this.alignAnchor && document.getElementById(this.alignAnchor);
    this.alignAnchor = undefined;
    if (target && Math.abs(target.getBoundingClientRect().top - this.scrollOffset()) > 1) {
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }

  /** The sticky navbar's clearance: where a heading's top edge should sit after a TOC click. */
  private scrollOffset(): number {
    const offset = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue(
        '--ngpt-sys-layout-scroll-offset',
      ),
    );
    return Number.isNaN(offset) ? 0 : offset;
  }
}
