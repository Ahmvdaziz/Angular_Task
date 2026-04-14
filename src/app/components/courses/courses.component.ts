import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CourseService } from '../../services/course.service';
import { DepartmentService } from '../../services/department.service';
import { Course, CreateCourse, UpdateCourse } from '../../models/course.model';
import { Department } from '../../models/department.model';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Courses</h1>
          <p>Manage all available courses</p>
        </div>
        <button class="btn-add" (click)="openAdd()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Course
        </button>
      </div>

      <div class="courses-grid">
        <div class="course-card" *ngFor="let c of courses">
          <div class="course-top">
            <div class="course-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
            </div>
            <div class="course-actions">
              <button class="btn-icon edit" (click)="openEdit(c)">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button class="btn-icon delete" (click)="deleteCourse(c.id)">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </div>
          </div>
          <h3>{{ c.name }}</h3>
          <div class="course-meta">
            <span class="badge duration">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              {{ c.duration }} hrs
            </span>
            <span class="badge dept">{{ c.departmentName }}</span>
          </div>
        </div>

        <div class="empty-card" *ngIf="courses.length === 0">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
          <span>No courses yet</span>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" *ngIf="showModal" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ editingId ? 'Edit Course' : 'Add New Course' }}</h3>
          <button class="btn-close" (click)="closeModal()">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <form (ngSubmit)="onSubmit()" class="modal-form">
          <div class="form-group">
            <label>Course Name</label>
            <input type="text" [(ngModel)]="form.crs_Name" name="name" required />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Duration (hours)</label>
              <input type="number" [(ngModel)]="form.crs_Duration" name="duration" required />
            </div>
            <div class="form-group">
              <label>Department</label>
              <select [(ngModel)]="form.departmentId" name="dept" required>
                <option [ngValue]="0" disabled>Select department</option>
                <option *ngFor="let d of departments" [ngValue]="d.id">{{ d.name }}</option>
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn-cancel" (click)="closeModal()">Cancel</button>
            <button type="submit" class="btn-submit" [disabled]="submitting">
              {{ submitting ? 'Saving...' : (editingId ? 'Update' : 'Create') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    @keyframes fadeInUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
    @keyframes cardIn   { from{opacity:0;transform:translateY(20px) scale(0.97)} to{opacity:1;transform:translateY(0) scale(1)} }
    .page { max-width: 1200px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 28px; animation: fadeInUp 0.35s ease-out both; }
    .page-header h1 { font-family: 'DM Sans', sans-serif; font-size: 28px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.5px; margin-bottom: 4px; }
    .page-header p { color: var(--text-secondary); font-size: 15px; }
    .btn-add { display: flex; align-items: center; gap: 8px; padding: 10px 22px; border-radius: 12px; border: none; background: var(--accent-gradient); color: white; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.25s; font-family: inherit; box-shadow: 0 2px 10px var(--accent-shadow); }
    .btn-add:hover { transform: translateY(-2px); box-shadow: 0 6px 20px var(--accent-shadow); }
    .btn-add:active { transform: translateY(0); }
    .courses-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
    .course-card { background: var(--bg-surface); border-radius: 16px; border: 1px solid var(--border-color); padding: 24px; transition: all 0.25s cubic-bezier(0.4,0,0.2,1); animation: cardIn 0.4s ease-out both; }
    .course-card:nth-child(1){animation-delay:0.05s} .course-card:nth-child(2){animation-delay:0.1s}
    .course-card:nth-child(3){animation-delay:0.15s} .course-card:nth-child(4){animation-delay:0.2s}
    .course-card:nth-child(n+5){animation-delay:0.25s}
    .course-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,0.08); border-color: rgba(124,58,237,0.2); }
    .course-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    .course-icon { width: 48px; height: 48px; border-radius: 12px; background: #f3f0ff; color: #7c3aed; display: flex; align-items: center; justify-content: center; }
    .course-actions { display: flex; gap: 6px; }
    .btn-icon { width: 32px; height: 32px; border-radius: 8px; border: 1px solid var(--border-color); background: transparent; color: var(--text-secondary); cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
    .btn-icon.edit:hover { background: #eff6ff; border-color: #93c5fd; color: #2563eb; }
    .btn-icon.delete:hover { background: #fef2f2; border-color: #fca5a5; color: #dc2626; }
    .course-card h3 { font-family: 'DM Sans', sans-serif; font-size: 17px; font-weight: 700; color: var(--text-primary); margin-bottom: 12px; }
    .course-meta { display: flex; gap: 8px; flex-wrap: wrap; }
    .badge { display: inline-flex; align-items: center; gap: 5px; padding: 5px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; }
    .badge.duration { background: #fef3c7; color: #92400e; }
    .badge.dept { background: #ecfdf5; color: #059669; }
    .empty-card { grid-column: 1 / -1; padding: 64px; text-align: center; color: var(--text-muted); display: flex; flex-direction: column; align-items: center; gap: 12px; background: var(--bg-surface); border-radius: 16px; border: 1px solid var(--border-color); }

    .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: var(--bg-surface); border-radius: 20px; width: 100%; max-width: 480px; box-shadow: 0 24px 80px rgba(0,0,0,0.2); }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 24px 28px 0; }
    .modal-header h3 { font-family: 'DM Sans', sans-serif; font-size: 20px; font-weight: 700; }
    .btn-close { background: none; border: none; color: var(--text-secondary); cursor: pointer; padding: 4px; border-radius: 8px; }
    .modal-form { padding: 24px 28px 28px; display: flex; flex-direction: column; gap: 18px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .modal-form .form-group label { display: block; font-size: 13px; font-weight: 600; color: var(--text-primary); margin-bottom: 6px; }
    .modal-form input, .modal-form select { width: 100%; height: 44px; padding: 0 14px; border-radius: 10px; border: 1.5px solid var(--border-color); background: var(--bg-primary); font-size: 14px; color: var(--text-primary); font-family: inherit; box-sizing: border-box; }
    .modal-form input:focus, .modal-form select:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-ring); }
    .modal-footer { display: flex; justify-content: flex-end; gap: 12px; margin-top: 8px; }
    .btn-cancel { padding: 10px 20px; border-radius: 10px; border: 1px solid var(--border-color); background: transparent; color: var(--text-primary); font-weight: 500; cursor: pointer; font-size: 14px; font-family: inherit; }
    .btn-submit { padding: 10px 24px; border-radius: 10px; border: none; background: var(--accent-gradient); color: white; font-weight: 600; cursor: pointer; font-size: 14px; font-family: inherit; }
    .btn-submit:disabled { opacity: 0.6; }
  `]
})
export class CoursesComponent implements OnInit {
  courses: Course[] = [];
  departments: Department[] = [];
  showModal = false;
  editingId: number | null = null;
  submitting = false;
  form: any = { crs_Name: '', crs_Duration: 30, departmentId: 0 };

  constructor(private courseService: CourseService, private departmentService: DepartmentService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadCourses();
    this.departmentService.getAll(1, 100).subscribe({
      next: res => { this.departments = res.data; this.cdr.detectChanges(); },
      error: err => { console.error('Failed to load departments', err); }
    });
  }

  loadCourses(): void {
    this.courseService.getAll().subscribe({
      next: data => {
        this.courses = Array.isArray(data) ? data : (data as any).data ?? [];
        this.cdr.detectChanges();
      },
      error: err => { console.error('Failed to load courses', err); }
    });
  }

  openAdd(): void {
    this.editingId = null;
    this.form = { crs_Name: '', crs_Duration: 30, departmentId: 0 };
    this.showModal = true;
  }

  openEdit(c: Course): void {
    this.editingId = c.id;
    this.form = { crs_Name: c.name, crs_Duration: c.duration, departmentId: c.departmentId };
    this.showModal = true;
  }

  closeModal(): void { this.showModal = false; this.cdr.detectChanges(); }

  onSubmit(): void {
    this.submitting = true;
    if (this.editingId) {
      this.courseService.update(this.editingId, this.form).subscribe({
        next: () => { this.submitting = false; this.closeModal(); this.loadCourses(); },
        error: () => { this.submitting = false; this.cdr.detectChanges(); }
      });
    } else {
      this.courseService.create(this.form).subscribe({
        next: () => { this.submitting = false; this.closeModal(); this.loadCourses(); },
        error: () => { this.submitting = false; this.cdr.detectChanges(); }
      });
    }
  }

  deleteCourse(id: number): void {
    if (confirm('Delete this course?')) {
      this.courseService.delete(id).subscribe(() => this.loadCourses());
    }
  }
}
