import {
  archiveProject,
  createProject,
  getProject,
  getProjectOptions,
  getProjects,
  updateProject,
  updateProjectStatus
} from '@/repositories/projects';
import type { ProjectFormValues, ProjectStatus } from '@/features/projects/schemas/project';
import type { ProjectsSearchParams } from '@/features/projects/lib/search-params';

export const projectService = {
  list: (params: ProjectsSearchParams) => getProjects(params),
  options: (clientId: string) => getProjectOptions(clientId),
  get: getProject,
  create: (data: ProjectFormValues) => createProject(data),
  update: (id: string, data: ProjectFormValues) => updateProject(id, data),
  updateStatus: (id: string, status: ProjectStatus) => updateProjectStatus(id, status),
  archive: (id: string) => archiveProject(id)
};
