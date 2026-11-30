import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { STATUS_OPTIONS } from '../../core/models/application.model';
import { ApplicationService } from '../../core/services/application.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly applications = inject(ApplicationService);
  readonly user = inject(AuthService).user;

  readonly stats = toSignal(this.applications.stats().pipe(catchError(() => of(null))));

  readonly statusCards = computed(() => {
    const stats = this.stats();
    if (!stats) return [];
    return STATUS_OPTIONS.map((s) => ({
      ...s,
      count: stats.byStatus[s.value],
      percent: stats.total ? Math.round((stats.byStatus[s.value] / stats.total) * 100) : 0,
    }));
  });
}
