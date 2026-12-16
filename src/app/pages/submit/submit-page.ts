import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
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
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ContentService } from '../../core/content.service';
import { ApiError, ListingsApi } from '../../core/listings-api';
import { Cost, Listing, ListingStatus, ListingType } from '../../core/models';
import { REGIONS } from '../../core/regions';
import { LISTING_TYPES, SECTIONS } from '../../core/sections';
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
  | 'venue'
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
  'venue',
  'schedule',
  'cost',
  'link',
  'confirm',
];

type Step = 'form' | 'preview' | 'sent';

@Component({
  selector: 'app-submit-page',
  imports: [ReactiveFormsModule, RouterLink, Icon, ListingCard, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './submit-page.html',
  styleUrl: './submit-page.scss',
})
export class SubmitPage implements OnInit {
  private readonly i18n = inject(TranslationService);
  private readonly injector = inject(Injector);
  private readonly auth = inject(AuthService);
  private readonly api = inject(ListingsApi);
  private readonly content = inject(ContentService);
  private readonly router = inject(Router);
  private readonly errorSummary = viewChild<ElementRef<HTMLElement>>('errorSummary');
  private readonly stepHeading = viewChild<ElementRef<HTMLElement>>('stepHeading');

  /** Pre-selects the listing type from `?type=` when coming from a section page. */
  readonly typeParam = input<string>(undefined, { alias: 'type' });
  /** `?edit=<id>`: change one of the organisation's own listings. */
  readonly editParam = input<string>(undefined, { alias: 'edit' });

  protected readonly types = LISTING_TYPES;
  protected readonly regions = REGIONS;
  protected readonly descriptionMax = DESCRIPTION_MAX;
  protected readonly trusted = computed(() => this.auth.profile()?.trusted ?? false);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    organisation: ['', [Validators.required, Validators.maxLength(120)]],
    contactEmail: ['', [Validators.required, Validators.email]],
    type: ['' as ListingType | '', Validators.required],
    title: ['', [Validators.required, Validators.maxLength(TITLE_MAX)]],
    description: ['', [Validators.required, Validators.maxLength(DESCRIPTION_MAX)]],
    category: ['', Validators.required],
    region: ['', Validators.required],
    venue: ['', Validators.maxLength(200)],
    schedule: ['', [Validators.required, Validators.maxLength(120)]],
    cost: ['' as Cost | '', Validators.required],
    costNote: ['', Validators.maxLength(120)],
    link: ['', Validators.pattern(/^https?:\/\/[^\s.]+\.\S+$/)],
    confirm: [false, Validators.requiredTrue],
    /** Honeypot: hidden from people, but spam bots fill it in. */
    website: [''],
  });

  protected readonly selectedType = toSignal(this.form.controls.type.valueChanges, {
    initialValue: this.form.controls.type.value,
  });
  protected readonly descriptionLength = toSignal(this.form.controls.description.valueChanges, {
    initialValue: '',
  });

  protected readonly step = signal<Step>('form');
  protected readonly submitted = signal(false);
  protected readonly errors = signal<{ name: FieldName; message: string }[]>([]);
  protected readonly preview = signal<Listing | null>(null);
  protected readonly sending = signal(false);
  protected readonly sendError = signal<string | null>(null);
  /** Status of the saved listing: `approved` straight away for trusted organisations. */
  protected readonly sentStatus = signal<ListingStatus>('pending');

  /** The listing being changed, if any. Kept so fields the form lacks (dates) are preserved. */
  protected readonly editing = signal<Listing | null>(null);
  protected readonly editLoad = signal<'none' | 'loading' | 'missing'>('none');

  ngOnInit(): void {
    // Categories differ by type, so a type change clears the category.
    this.form.controls.type.valueChanges.subscribe(() => this.form.controls.category.setValue(''));

    const editId = this.editParam();
    if (editId) {
      void this.loadForEdit(editId);
      return;
    }
    this.prefill();
    const type = this.typeParam();
    if (type && (LISTING_TYPES as string[]).includes(type)) {
      this.form.controls.type.setValue(type as ListingType);
    }
  }

  /** New listings start with the organisation's saved name and sign-in email. */
  private prefill(): void {
    this.form.patchValue({
      organisation: this.auth.profile()?.organisationName ?? '',
      contactEmail: this.auth.email() ?? '',
    });
  }

  private async loadForEdit(id: string): Promise<void> {
    this.editLoad.set('loading');
    try {
      const listing = await this.api.get(id);
      this.editing.set(listing);
      // type comes before category: setting the type clears the category.
      this.form.patchValue({
        organisation: listing.organisation,
        contactEmail: listing.contactEmail ?? '',
        type: listing.type,
        title: listing.title,
        description: listing.description,
        category: listing.category,
        region: listing.region,
        venue: listing.venue ?? '',
        schedule: listing.schedule,
        cost: listing.cost,
        costNote: listing.costNote ?? '',
        link: listing.link ?? '',
      });
      this.editLoad.set('none');
    } catch {
      this.editLoad.set('missing');
    }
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
    const editing = this.editing();
    this.preview.set({
      id: editing?.id ?? 'preview',
      startDate: editing?.startDate,
      endDate: editing?.endDate,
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
    this.sendError.set(null);
    this.goTo('preview');
  }

  /** Back from the preview to the form, keeping everything entered. */
  protected change(): void {
    this.goTo('form', 'f-organisation');
  }

  protected async send(): Promise<void> {
    const preview = this.preview();
    if (!preview || this.sending()) return;

    if (this.form.controls.website.value) {
      // A bot filled in the hidden field: look successful, save nothing.
      this.goTo('sent');
      return;
    }

    const { id, ...listing } = preview;
    this.sending.set(true);
    this.sendError.set(null);
    try {
      const editing = this.editing();
      const saved = editing
        ? await this.api.update(editing.id, listing)
        : await this.api.create(listing);
      this.sentStatus.set(saved.status);
      if (saved.status === 'approved') this.content.clearListings();
      this.goTo('sent');
    } catch (e) {
      this.sendError.set(
        this.i18n.t(
          e instanceof ApiError && e.code === 'rate_limit'
            ? 'submit.rateLimit'
            : 'submit.sendError',
        ),
      );
    } finally {
      this.sending.set(false);
    }
  }

  /** Shows a step and moves focus to its heading (or a field), for screen reader users. */
  private goTo(step: Step, focusId?: string): void {
    this.step.set(step);
    this.afterRender(() =>
      focusId
        ? document.getElementById(focusId)?.focus()
        : this.stepHeading()?.nativeElement.focus(),
    );
  }

  private afterRender(fn: () => void): void {
    afterNextRender(fn, { injector: this.injector });
  }

  /** "Add another listing": a fresh, empty form (also leaves edit mode). */
  protected async another(): Promise<void> {
    await this.router.navigate(['/submit']);
    this.form.reset();
    this.editing.set(null);
    this.submitted.set(false);
    this.errors.set([]);
    this.preview.set(null);
    this.prefill();
    this.goTo('form', 'f-organisation');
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
