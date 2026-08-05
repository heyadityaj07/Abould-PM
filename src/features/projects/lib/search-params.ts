import { parseAsInteger } from 'nuqs/server';
import { getSortingStateParser } from '@/lib/parsers';
import { PROJECT_SORTABLE_COLUMNS } from '@/features/projects/lib/sortable-columns';
import type { Project } from '@/features/projects/schemas/project';

export const projectsSearchParamsShape = {
  page: parseAsInteger.withDefault(1),
  perPage: parseAsInteger.withDefault(10),
  sort: getSortingStateParser<Project>(PROJECT_SORTABLE_COLUMNS).withDefault([
    { id: 'name', desc: false }
  ])
};

export interface ProjectsSearchParams {
  page: number;
  perPage: number;
  sort: { id: string; desc: boolean }[];
}
