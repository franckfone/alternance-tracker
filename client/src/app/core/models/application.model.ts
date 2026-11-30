export type ApplicationStatus =
  | 'a_postuler'
  | 'postulee'
  | 'relance'
  | 'entretien'
  | 'offre'
  | 'refusee';

export const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: 'a_postuler', label: 'À postuler' },
  { value: 'postulee', label: 'Postulée' },
  { value: 'relance', label: 'Relancée' },
  { value: 'entretien', label: 'Entretien' },
  { value: 'offre', label: 'Offre reçue' },
  { value: 'refusee', label: 'Refusée' },
];

export interface Application {
  id: string;
  company: string;
  position: string;
  location?: string;
  status: ApplicationStatus;
  offerUrl?: string;
  contactName?: string;
  contactEmail?: string;
  appliedAt?: string | null;
  followUpAt?: string | null;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type ApplicationPayload = Omit<Application, 'id' | 'createdAt' | 'updatedAt'>;

export type SortOption = 'recent' | 'oldest' | 'company' | 'followUp';

export interface ApplicationFilters {
  search: string;
  status: ApplicationStatus | '';
  sort: SortOption;
  page: number;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface ApplicationStats {
  total: number;
  byStatus: Record<ApplicationStatus, number>;
  followUpsDue: number;
  responseRate: number;
}
