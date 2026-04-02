import { AsyncPipe, CommonModule, CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { RouterLink } from '@angular/router';

import { Project } from '../core/models/project.model';
import { AuthService } from '../core/services/auth.service';
import { ProjectsService } from '../core/services/projects.service';
import { getFirebaseMessage } from '../core/utils/firebase-error.util';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [AsyncPipe, CommonModule, CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {
  readonly user$ = inject(AuthService).user$;
  readonly projects$: Observable<Project[]>;

  private readonly authService = inject(AuthService);
  private readonly projectsService = inject(ProjectsService);

  draftProject = {
    name: '',
    description: '',
    budget: null as number | null
  };

  isSaving = false;
  errorMessage = '';
  successMessage = '';

  constructor() {
    this.projects$ = this.user$.pipe(
      switchMap(user => (user ? this.projectsService.watchProjects(user.uid) : of([])))
    );
  }

  async addProject(): Promise<void> {
    this.errorMessage = '';
    this.successMessage = '';

    const currentUser = this.authService.currentUser;
    if (!currentUser) {
      this.errorMessage = 'Sign in before creating projects.';
      return;
    }

    if (!this.draftProject.name.trim() || !this.draftProject.description.trim()) {
      this.errorMessage = 'Project name and description are required.';
      return;
    }

    if (this.draftProject.budget === null || this.draftProject.budget < 0) {
      this.errorMessage = 'Enter a valid project budget.';
      return;
    }

    const budget = this.draftProject.budget;
    this.isSaving = true;

    try {
      await this.projectsService.createProject(
        {
          name: this.draftProject.name,
          description: this.draftProject.description,
          budget
        },
        currentUser
      );

      this.draftProject = {
        name: '',
        description: '',
        budget: null
      };
      this.successMessage = 'Project saved to Realtime Database.';
    } catch (error) {
      this.errorMessage = getFirebaseMessage(error);
    } finally {
      this.isSaving = false;
    }
  }

  async deleteProject(projectId: string): Promise<void> {
    this.errorMessage = '';
    this.successMessage = '';

    const currentUser = this.authService.currentUser;
    if (!currentUser) {
      this.errorMessage = 'Sign in before deleting projects.';
      return;
    }

    try {
      await this.projectsService.deleteProject(projectId, currentUser.uid);
      this.successMessage = 'Project deleted.';
    } catch (error) {
      this.errorMessage = getFirebaseMessage(error);
    }
  }
}
