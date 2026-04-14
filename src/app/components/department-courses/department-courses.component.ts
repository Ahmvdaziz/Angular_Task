import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { DepartmentService } from '../../services/department.service';
import { CourseService } from '../../services/course.service';
import { Department } from '../../models/department.model';
import { Course, CreateCourse } from '../../models/course.model';

@Component({
  selector: 'app-department-courses',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="page">
      <a routerLink="/departments" class="back-link">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
        Back to Departments
      </a>

      <div class="dept-banner" *ngIf="department">
        <div class="dept-banner-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        </div>
        <div>
          <h1>{{ department.name }}</h1>
          <p>{{ department.description || 'No description' }} &middot; {{ department.location }}</p>
        </div>
      </div>

      <div class="section-header">
        <h2>Courses ({{ courses.length }})</h2>
        <button class="btn-add" (click)="openAdd()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Course
        </button>
      </div>

      <div class="courses-list">
        <div class="course-item" *ngFor="let c of courses">
          <div class="course-item-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
          </div>
          <div class="course-item-info">
            <span class="course-item-name">{{ c.name }}</span>
            <span class="course-item-dur">{{ c.duration }} hours</span>
          </div>
          <button class="btn-icon delete" (click)="deleteCourse(c.id)">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
        <div class="empty-state" *ngIf="courses.length === 0">
          No courses in this department yet. Add one!
        </div>
      </div>
    </div>

    <!-- Add Course Modal -->
    <div class="modal-overlay" *ngIf="showModal" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>Add Course to {{ department?.name }}</h3>
          <button class="btn-close" (click)="closeModal()">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <form (ngSubmit)="onSubmit()" class="modal-form">
          <div class="form-group">
            <label>Course Name</label>
            <input type="text" [(ngModel)]="form.crs_Name" name="name" required />
          </div>
          <div class="form-group">
            <label>Duration (hours)</label>
            <input type="number" [(ngModel)]="form.crs_Duration" name="duration" required />
          </div>
          <div class="modal-footer">
            <button type="button" class="btn-cancel" (click)="closeModal()">Cancel</button>
            <button type="submit" class="btn-submit" [disabled]="submitting">
              {{ submitting ? 'Adding...' : 'Add Course' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .page { max-width: 900px; margin: 0 auto; }
    .back-link { display: inline-flex; align-items: center; gap: 6px; color: var(--text-secondary); text-decoration: none; font-size: 14px; font-weight: 500; margin-bottom: 24px; transition: color 0.2s; }
    .back-link:hover { color: var(--accent); }
    .dept-banner { display: flex; align-items: center; gap: 20px; padding: 28px; background: var(--bg-surface); border-radius: 16px; border: 1px solid var(--border-color); margin-bottom: 32px; }
    .dept-banner-icon { width: 56px; height: 56px; border-radius: 14px; background: #ecfdf5; color: #059669; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .dept-banner h1 { font-family: 'DM Sans', sans-serif; font-size: 24px; font-weight: 700; color: var(--text-primary); margin-bottom: 4px; }
    .dept-banner p { font-size: 14px; color: var(--text-secondary); }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
    .section-header h2 { font-family: 'DM Sans', sans-serif; font-size: 20px; font-weight: 600; color: var(--text-primary); }
    .btn-add { display: flex; align-items: center; gap: 6px; padding: 8px 16px; border-radius: 10px; border: none; background: var(--accent-gradient); color: white; font-weight: 600; font-size: 13px; cursor: pointer; font-family: inherit; }
    .courses-list { display: flex; flex-direction: column; gap: 10px; }
    .course-item { display: flex; align-items: center; gap: 16px; padding: 18px 20px; background: var(--bg-surface); border-radius: 12px; border: 1px solid var(--border-color); transition: all 0.2s; }
    .course-item:hover { border-color: var(--accent); }
    .course-item-icon { width: 42px; height: 42px; border-radius: 10px; background: #f3f0ff; color: #7c3aed; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .course-item-info { flex: 1; display: flex; flex-direction: column; gap: 2px; }
    .course-item-name { font-weight: 600; font-size: 15px; color: var(--text-primary); }
    .course-item-dur { font-size: 13px; color: var(--text-secondary); }
    .btn-icon { width: 32px; height: 32px; border-radius: 8px; border: 1px solid var(--border-color); background: transparent; color: var(--text-secondary); cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
    .btn-icon.delete:hover { background: #fef2f2; border-color: #fca5a5; color: #dc2626; }
    .empty-state { padding: 48px; text-align: center; color: var(--text-muted); background: var(--bg-surface); border-radius: 12px; border: 1px dashed var(--border-color); }

    .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: var(--bg-surface); border-radius: 20px; width: 100%; max-width: 440px; box-shadow: 0 24px 80px rgba(0,0,0,0.2); }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 24px 28px 0; }
    .modal-header h3 { font-family: 'DM Sans', sans-serif; font-size: 18px; font-weight: 700; }
    .btn-close { background: none; border: none; color: var(--text-secondary); cursor: pointer; }
    .modal-form { padding: 24px 28px 28px; display: flex; flex-direction: column; gap: 18px; }
    .modal-form .form-group label { display: block; font-size: 13px; font-weight: 600; color: var(--text-primary); margin-bottom: 6px; }
    .modal-form input { width: 100%; height: 44px; padding: 0 14px; border-radius: 10px; border: 1.5px solid var(--border-color); background: var(--bg-primary); font-size: 14px; color: var(--text-primary); font-family: inherit; box-sizing: border-box; }
    .modal-form input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-ring); }
    .modal-footer { display: flex; justify-content: flex-end; gap: 12px; margin-top: 8px; }
    .btn-cancel { padding: 10px 20px; border-radius: 10px; border: 1px solid var(--border-color); background: transparent; color: var(--text-primary); font-weight: 500; cursor: pointer; font-size: 14px; font-family: inherit; }
    .btn-submit { padding: 10px 24px; border-radius: 10px; border: none; background: var(--accent-gradient); color: white; font-weight: 600; cursor: pointer; font-size: 14px; font-family: inherit; }
    .btn-submit:disabled { opacity: 0.6; }
  `]
})
export class DepartmentCoursesComponent implements OnInit {
  departmentId: number = 0;
  department: Department | null = null;
  courses: Course[] = [];
  showModal = false;
  submitting = false;
  form: any = { crs_Name: '', crs_Duration: 30 };

  constructor(
    private route: ActivatedRoute,
    private departmentService: DepartmentService,
    private courseService: CourseService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.departmentId = +this.route.snapshot.paramMap.get('id')!;
    this.departmentService.getById(this.departmentId).subscribe({
      next: d => { this.department = d; this.cdr.detectChanges(); },
      error: err => { console.error('Failed to load department', err); }
    });
    this.loadCourses();
  }

  loadCourses(): void {
    this.departmentService.getCourses(this.departmentId).subscribe({
      next: data => {
        this.courses = Array.isArray(data) ? data : (data as any).data ?? [];
        this.cdr.detectChanges();
      },
      error: err => { console.error('Failed to load courses', err); }
    });
  }

  openAdd(): void {
    this.form = { crs_Name: '', crs_Duration: 30 };
    this.showModal = true;
  }

  closeModal(): void { this.showModal = false; this.cdr.detectChanges(); }

  onSubmit(): void {
    this.submitting = true;
    const dto: CreateCourse = {
      crs_Name: this.form.crs_Name,
      crs_Duration: this.form.crs_Duration,
      departmentId: this.departmentId
    };
    this.courseService.create(dto).subscribe({
      next: () => { this.submitting = false; this.closeModal(); this.loadCourses(); },
      error: () => { this.submitting = false; this.cdr.detectChanges(); }
    });
  }

  deleteCourse(id: number): void {
    if (confirm('Delete this course?')) {
      this.courseService.delete(id).subscribe({
        next: () => this.loadCourses(),
        error: err => { console.error('Failed to delete course', err); }
      });
    }
  }
}
