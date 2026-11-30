import { Component, DestroyRef, OnInit, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Observable, finalize } from 'rxjs';
import {
  Application,
  ApplicationPayload,
  ApplicationStatus,
  STATUS_OPTIONS,
} from '../../../core/models/application.model';
import { ApplicationService } from '../../../core/services/application.service';
import { apiErrorMessage } from '../../../shared/api-error';

const URL_PATTERN = /^https?:\/\/.+/i;

function toDateInput(value?: string | null): string {
  return value ? value.slice(0, 10) : '';
}

@Component({
  selector: 'app-application-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './application-form.html',
})
export class ApplicationForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(ApplicationService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  /** Paramètre de route `:id`, injecté grâce à withComponentInputBinding(). */
  readonly id = input<string>();

  readonly statusOptions = STATUS_OPTIONS;
  readonly saving = signal(false);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    company: ['', [Validators.required, Validators.maxLength(120)]],
    position: ['', [Validators.required, Validators.maxLength(120)]],
    location: [''],
    status: ['a_postuler' as ApplicationStatus, Validators.required],
    offerUrl: ['', Validators.pattern(URL_PATTERN)],
    contactName: [''],
    contactEmail: ['', Validators.email],
    appliedAt: [''],
    followUpAt: [''],
    notes: ['', Validators.maxLength(2000)],
  });

  get isEdit(): boolean {
    return !!this.id();
  }

  ngOnInit(): void {
    // Date d'envoi pré-remplie automatiquement quand on passe au statut "Postulée".
    this.form.controls.status.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((status) => {
      if (status === 'postulee' && !this.form.controls.appliedAt.value) {
        this.form.controls.appliedAt.setValue(new Date().toISOString().slice(0, 10));
      }
    });

    const id = this.id();
    if (!id) return;
    this.loading.set(true);
    this.service
      .get(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (app) => this.patch(app),
        error: (err) => this.error.set(apiErrorMessage(err, 'Candidature introuvable')),
      });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    const payload: Partial<ApplicationPayload> = {
      ...raw,
      appliedAt: raw.appliedAt || null,
      followUpAt: raw.followUpAt || null,
    };
    const id = this.id();
    const request$: Observable<Application> = id
      ? this.service.update(id, payload)
      : this.service.create(payload);

    this.saving.set(true);
    this.error.set(null);
    request$.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => this.router.navigate(['/applications']),
      error: (err) => this.error.set(apiErrorMessage(err)),
    });
  }

  private patch(app: Application): void {
    this.form.patchValue(
      {
        company: app.company,
        position: app.position,
        location: app.location ?? '',
        status: app.status,
        offerUrl: app.offerUrl ?? '',
        contactName: app.contactName ?? '',
        contactEmail: app.contactEmail ?? '',
        appliedAt: toDateInput(app.appliedAt),
        followUpAt: toDateInput(app.followUpAt),
        notes: app.notes ?? '',
      },
      { emitEvent: false },
    );
  }
}
