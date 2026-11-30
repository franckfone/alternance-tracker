import { Pipe, PipeTransform } from '@angular/core';
import { ApplicationStatus, STATUS_OPTIONS } from '../core/models/application.model';

@Pipe({ name: 'statusLabel' })
export class StatusLabelPipe implements PipeTransform {
  transform(status: ApplicationStatus): string {
    return STATUS_OPTIONS.find((s) => s.value === status)?.label ?? status;
  }
}
