export interface Project {
  id: string;
  name: string;
  description: string;
  budget: number;
  ownerId: string;
  ownerEmail: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectRequest {
  name: string;
  description: string;
  budget: number;
}
