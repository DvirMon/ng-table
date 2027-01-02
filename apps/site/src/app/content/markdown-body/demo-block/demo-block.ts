import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, resource } from '@angular/core';
import { DEMO_LOADERS } from '../../../demos/demo.registry';
import { PreviewWindow } from '../../../design-system/preview-window/preview-window';
import { fetchDemoSource, joinDemoSource } from './demo-block.source';

/**
 * A `::demo <feature>/<recipe>` block: the live demo on the Preview tab and its source files on
 * the Source tab. Both load on demand, so a page without demos fetches neither.
 */
@Component({
  selector: 'ngpt-demo-block',
  imports: [NgComponentOutlet, PreviewWindow],
  templateUrl: './demo-block.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: block' },
})
export class DemoBlock {
  readonly demo = input.required<string>();

  protected readonly demoComponent = resource({
    params: () => this.demo(),
    loader: ({ params }) => {
      const load = DEMO_LOADERS.get(params);
      if (!load) {
        throw new Error(`No demo registered as "${params}".`);
      }
      return load();
    },
  });

  protected readonly source = resource({
    params: () => this.demo(),
    loader: ({ params }) => fetchDemoSource(params),
  });

  protected readonly code = computed(() => {
    const files = this.source.value();
    return files ? joinDemoSource(files) : '';
  });
}
