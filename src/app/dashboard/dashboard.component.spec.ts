import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';

import { AuthService } from '../core/services/auth.service';
import { ProjectsService } from '../core/services/projects.service';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent, RouterTestingModule],
      providers: [
        {
          provide: AuthService,
          useValue: {
            user$: of(null),
            currentUser: null
          }
        },
        {
          provide: ProjectsService,
          useValue: {
            watchProjects: jasmine.createSpy('watchProjects').and.returnValue(of([])),
            createProject: jasmine.createSpy('createProject'),
            deleteProject: jasmine.createSpy('deleteProject')
          }
        }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
