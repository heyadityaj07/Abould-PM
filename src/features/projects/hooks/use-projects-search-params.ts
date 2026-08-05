'use client';

import { parseAsInteger, useQueryStates } from 'nuqs';
import { getSortingStateParser } from '@/lib/parsers';
import { PROJECT_SORTABLE_COLUMNS } from '@/features/projects/lib/sortable-columns';
import type { Project } from '@/features/projects/schemas/project';

export function useProjectsSearchParams() {
  return useQueryStates({
    page: parseAsInteger.withDefault(1),
    perPage: parseAsInteger.withDefault(10),
    sort: getSortingStateParser<Project>(PROJECT_SORTABLE_COLUMNS).withDefault([
      { id: 'name', desc: false }
    ])
  });
}
