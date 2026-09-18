export interface Prompt {
  id: string
  projectId: string

  title: string
  content: string

  category?: string

  isFavorite: boolean
  isPinned: boolean

  createdAt: string
  updatedAt: string
  lastUsedAt?: string
}

export type CreatePromptInput = Omit<Prompt, 'id' | 'createdAt' | 'updatedAt'> & {
  id?: string
}

export type UpdatePromptInput = Partial<Omit<Prompt, 'id' | 'createdAt'>>
