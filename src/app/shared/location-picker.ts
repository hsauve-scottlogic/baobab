import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { LocationService } from '../core/location.service';
import { REGIONS } from '../core/regions';
import { Icon } from './icon';
import { TranslatePipe } from '../i18n/translate.pipe';

let nextId = 0;

@Component({
  selector: 'app-location-picker',
  imports: [Icon, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.large]': "size() === 'large'" },
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--color-text);
    }
    label {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-weight: 700;
      font-size: 0.95rem;
      white-space: nowrap;
    }
    app-icon {
      color: var(--color-terracotta);
    }
    select {
      min-inline-size: 10rem;
    }
    :host(.large) {
      flex-direction: column;
      align-items: stretch;
      gap: 0.4rem;
      max-inline-size: 24rem;
    }
    :host(.large) label {
      font-size: 1.05rem;
    }
    :host(.large) select {
      font-size: 1.1rem;
      padding-block: 0.75rem;
    }
  `,
  template: `
    <label [for]="id">
      <app-icon name="pin" />
      {{ 'location.label' | t }}
    </label>
    <select
      class="select"
      [id]="id"
      (change)="choose($event)"
    >
      <option value="" [selected]="!location.regionId()">{{ 'location.allUk' | t }}</option>
      @for (region of regions; track region.id) {
        <option [value]="region.id" [selected]="region.id === location.regionId()">{{ region.name }}</option>
      }
    </select>
  `,
})
export class LocationPicker {
  protected readonly location = inject(LocationService);
  protected readonly regions = REGIONS;
  protected readonly id = `location-${nextId++}`;

  readonly size = input<'compact' | 'large'>('compact');

  protected choose(event: Event): void {
    this.location.setRegion((event.target as HTMLSelectElement).value || null);
  }
}
