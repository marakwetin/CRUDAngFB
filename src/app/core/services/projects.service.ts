import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { User } from 'firebase/auth';
import { onValue, push, ref, remove, set } from 'firebase/database';

import { firebaseRtdb } from '../firebase/firebase.config';
import { CreateProjectRequest, Project } from '../models/project.model';

@Injectable({
  providedIn: 'root'
})
export class ProjectsService {
  watchProjects(ownerId: string): Observable<Project[]> {
    return new Observable<Project[]>(subscriber => {
      const projectsRef = ref(firebaseRtdb, `projects/${ownerId}`);
      const unsubscribe = onValue(
        projectsRef,
        snapshot => {
          const value = snapshot.val() as Record<string, Omit<Project, 'id'>> | null;

          if (!value) {
            subscriber.next([]);
            return;
          }

          const projects = Object.entries(value)
            .map(([id, project]) => ({
              id,
              ...project
            }))
            .sort((left, right) => right.createdAt.localeCompare(left.createdAt));

          subscriber.next(projects);
        },
        error => subscriber.error(error)
      );

      return () => unsubscribe();
    });
  }

  async createProject(project: CreateProjectRequest, user: User): Promise<void> {
    const now = new Date().toISOString();
    const projectRef = push(ref(firebaseRtdb, `projects/${user.uid}`));

    await set(projectRef, {
      name: project.name.trim(),
      description: project.description.trim(),
      budget: Number(project.budget),
      ownerId: user.uid,
      ownerEmail: user.email ?? '',
      createdAt: now,
      updatedAt: now
    });
  }

  async deleteProject(projectId: string, ownerId: string): Promise<void> {
    await remove(ref(firebaseRtdb, `projects/${ownerId}/${projectId}`));
  }
}
