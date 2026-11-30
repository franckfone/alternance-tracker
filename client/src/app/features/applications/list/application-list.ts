import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import {
  BehaviorSubject,
  Subject,
  catchError,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  map,
  of,
  startWith,
  switchMap,
  tap,
} from 'rxjs';
import {
  Application,
  ApplicationStatus,
  Paginated,
  STATUS_OPTIONS,
  SortOption,
} from '../../../core/models/application.model';
import { ApplicationService } from '../../../core/services/application.service';
import { StatusLabelPipe } from '../../../shared/status-label.pipe';
import { apiErrorMessage } from '../../../shared/api-error';

@Component({
  selector: 'app-application-list',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, StatusLabelPipe],
  templateUrl: './application-list.html',
})
export class ApplicationList {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(ApplicationService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly statusOptions = STATUS_OPTIONS;
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  private readonly page$ = new BehaviorSubject<number>(1);
  private readonly refresh$ = new Subject<void>();

  readonly filters = this.fb.nonNullable.group({
    search: this.route.snapshot.queryParamMap.get('search') ?? '',
    status: (this.route.snapshot.queryParamMap.get('status') ?? '') as ApplicationStatus | '',
    sort: (this.route.snapshot.queryParamMap.get('sort') ?? 'recent') as SortOption,
  });

  /** Filtres : debounce sur la recherche, pas de requête si rien n'a changé, retour page 1. */
  private readonly filters$ = this.filters.valueChanges.pipe(
    startWith(this.filters.getRawValue()),
    debounceTime(300),
    map(() => this.filters.getRawValue()),
    distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
    tap((f) => {
      this.syncUrl(f);
      if (this.page$.value !== 1) this.page$.next(1);
    }),
  );

  /** switchMap annule la requête précédente si les filtres changent pendant le chargement. */
  readonly result = toSignal(
    combineLatest([this.filters$, this.page$, this.refresh$.pipe(startWith(undefined))]).pipe(
      tap(() => {
        this.loading.set(true);
        this.error.set(null);
      }),
      switchMap(([filters, page]) =>
        this.service.list({ ...filters, page }).pipe(
          catchError((err) => {
            this.error.set(apiErrorMessage(err));
            return of<Paginated<Application> | null>(null);
          }),
        ),
      ),
      tap(() => this.loading.set(false)),
    ),
  );

  goToPage(page: number): void {
    this.page$.next(page);
  }

  resetFilters(): void {
    this.filters.setValue({ search: '', status: '', sort: 'recent' });
  }

  isOverdue(app: Application): boolean {
    return (
      !!app.followUpAt &&
      new Date(app.followUpAt) <= new Date() &&
      (app.status === 'postulee' || app.status === 'relance')
    );
  }

  changeStatus(app: Application, status: ApplicationStatus): void {
    this.service
      .update(app.id, { status })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.refresh$.next(),
        error: (err) => this.error.set(apiErrorMessage(err)),
      });
  }

  remove(app: Application): void {
    if (!confirm(`Supprimer la candidature chez ${app.company} ?`)) return;
    this.service
      .delete(app.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.refresh$.next(),
        error: (err) => this.error.set(apiErrorMessage(err)),
      });
  }

  private syncUrl(f: { search: string; status: string; sort: string }): void {
    this.router.navigate([], {
      queryParams: {
        search: f.search || null,
        status: f.status || null,
        sort: f.sort !== 'recent' ? f.sort : null,
      },
      replaceUrl: true,
    });
  }
}
