export interface Project {
  id: string

  name: string
  description?: string
  folderPath?: string

  createdAt: string
  updatedAt: string
}

export type CreateProjectInput = Omit<Project, 'id' | 'createdAt' | 'updatedAt'> & {
  id?: string
}

export type UpdateProjectInput = Partial<Omit<Project, 'id' | 'createdAt'>>
