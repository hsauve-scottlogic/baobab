import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Injector,
  input,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Cost, Listing, ListingType } from '../../core/models';
import { REGIONS } from '../../core/regions';
import { LISTING_TYPES, SECTIONS } from '../../core/sections';
import { SITE } from '../../core/site';
import { Icon } from '../../shared/icon';
import { ListingCard } from '../../shared/listing-card';
import { TranslatePipe } from '../../i18n/translate.pipe';
import { TranslationService } from '../../i18n/translation.service';

export const DESCRIPTION_MAX = 600;
const TITLE_MAX = 100;

type FieldName =
  | 'organisation'
  | 'contactEmail'
  | 'type'
  | 'title'
  | 'description'
  | 'category'
  | 'region'
  | 'schedule'
  | 'cost'
  | 'link'
  | 'confirm';

/** Fields chosen from a list get "Choose …" rather than "Enter …" messages. */
const CHOICE_FIELDS = new Set<FieldName>(['type', 'category', 'region', 'cost']);

/** Order of fields in the error summary, matching the page. */
const FIELD_ORDER: FieldName[] = [
  'organisation',
  'contactEmail',
  'type',
  'title',
  'description',
  'category',
  'region',
  'schedule',
  'cost',
  'link',
  'confirm',
];

@Component({
  selector: 'app-submit-page',
  imports: [ReactiveFormsModule, Icon, ListingCard, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './submit-page.html',
  styleUrl: './submit-page.scss',
})
export class SubmitPage implements OnInit {
  private readonly i18n = inject(TranslationService);
  private readonly injector = inject(Injector);
  private readonly errorSummary = viewChild<ElementRef<HTMLElement>>('errorSummary');
  private readonly previewHeading = viewChild<ElementRef<HTMLElement>>('previewHeading');

  /** Pre-selects the listing type from `?type=` when coming from a section page. */
  readonly typeParam = input<string>(undefined, { alias: 'type' });

  protected readonly types = LISTING_TYPES;
  protected readonly regions = REGIONS;
  protected readonly descriptionMax = DESCRIPTION_MAX;
  protected readonly contactEmail = SITE.contactEmail;

  protected readonly form = inject(FormBuilder).nonNullable.group({
    organisation: ['', [Validators.required, Validators.maxLength(120)]],
    contactEmail: ['', [Validators.required, Validators.email]],
    type: ['' as ListingType | '', Validators.required],
    title: ['', [Validators.required, Validators.maxLength(TITLE_MAX)]],
    description: ['', [Validators.required, Validators.maxLength(DESCRIPTION_MAX)]],
    category: ['', Validators.required],
    region: ['', Validators.required],
    venue: [''],
    schedule: ['', [Validators.required, Validators.maxLength(120)]],
    cost: ['' as Cost | '', Validators.required],
    costNote: ['', Validators.maxLength(120)],
    link: ['', Validators.pattern(/^https?:\/\/[^\s.]+\.\S+$/)],
    confirm: [false, Validators.requiredTrue],
  });

  protected readonly selectedType = toSignal(this.form.controls.type.valueChanges, {
    initialValue: this.form.controls.type.value,
  });
  protected readonly descriptionLength = toSignal(this.form.controls.description.valueChanges, {
    initialValue: '',
  });

  protected readonly submitted = signal(false);
  protected readonly errors = signal<{ name: FieldName; message: string }[]>([]);
  protected readonly preview = signal<Listing | null>(null);

  ngOnInit(): void {
    const type = this.typeParam();
    if (type && (LISTING_TYPES as string[]).includes(type)) {
      this.form.controls.type.setValue(type as ListingType);
    }
    // Categories differ by type, so a type change clears the category.
    this.form.controls.type.valueChanges.subscribe(() => this.form.controls.category.setValue(''));
  }

  protected categoriesFor(type: ListingType | ''): readonly string[] {
    return type ? SECTIONS[type].categories : [];
  }

  /** The message to show beside a field, once the user has tried to submit. */
  protected errorFor(name: FieldName): string | null {
    if (!this.submitted()) return null;
    return this.errors().find((e) => e.name === name)?.message ?? null;
  }

  protected submit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    this.errors.set(this.collectErrors());

    if (this.form.invalid) {
      // Wait for the summary to render, then move focus to it.
      this.afterRender(() => this.errorSummary()?.nativeElement.focus());
      return;
    }

    const v = this.form.getRawValue();
    this.preview.set({
      id: 'preview',
      type: v.type as ListingType,
      title: v.title.trim(),
      organisation: v.organisation.trim(),
      description: v.description.trim(),
      category: v.category,
      region: v.region,
      venue: v.venue.trim() || undefined,
      schedule: v.schedule.trim(),
      cost: v.cost as Cost,
      costNote: v.costNote.trim() || undefined,
      link: v.link.trim() || undefined,
      contactEmail: v.contactEmail.trim(),
    });
    this.afterRender(() => this.previewHeading()?.nativeElement.focus());
  }

  private afterRender(fn: () => void): void {
    afterNextRender(fn, { injector: this.injector });
  }

  protected reset(): void {
    this.form.reset();
    this.submitted.set(false);
    this.errors.set([]);
    this.preview.set(null);
  }

  protected focusField(event: Event, name: FieldName): void {
    event.preventDefault();
    document.getElementById(`f-${name}`)?.focus();
  }

  private collectErrors(): { name: FieldName; message: string }[] {
    const t = (key: string, params?: Record<string, string | number>) => this.i18n.t(key, params);
    const result: { name: FieldName; message: string }[] = [];

    for (const name of FIELD_ORDER) {
      const errors = this.form.controls[name].errors;
      if (!errors) continue;
      const field = t(`submit.fieldNames.${name}`);
      let message: string;
      if (name === 'confirm') message = t('submit.errors.confirm');
      else if (errors['required'])
        message = t(CHOICE_FIELDS.has(name) ? 'submit.errors.choose' : 'submit.errors.required', {
          field,
        });
      else if (errors['email']) message = t('submit.errors.email');
      else if (errors['pattern']) message = t('submit.errors.url');
      else if (errors['maxlength'])
        message = t('submit.errors.maxlength', {
          field: capitalise(t(`submit.fieldNames.${name}`).replace(/^(a|an|the|your) /, '')),
          max: errors['maxlength'].requiredLength,
        });
      else continue;
      result.push({ name, message });
    }
    return result;
  }
}

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
