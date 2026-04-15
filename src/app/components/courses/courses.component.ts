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
        <button class="btn-add" (click)="openAdd()">Add Course</button>
      </div>

      <div class="courses-grid">
        <div class="course-card" *ngFor="let c of courses">
          <div class="course-top">
            <h3>{{ c.name }}</h3>
            <div class="course-actions">
              <button class="btn-text edit" (click)="openEdit(c)">Edit</button>
              <button class="btn-text delete" (click)="deleteCourse(c.id)">Delete</button>
            </div>
          </div>
          <div class="course-meta">
            <span class="badge duration">{{ c.duration }} hrs</span>
            <span class="badge dept">{{ c.departmentName }}</span>
          </div>
        </div>

        <div class="empty-card" *ngIf="courses.length === 0">
          <span>No courses yet</span>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" *ngIf="showModal" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ editingId ? 'Edit Course' : 'Add New Course' }}</h3>
          <button class="btn-close" (click)="closeModal()">✕</button>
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
    .page { max-width: 1200px; margin: 0 auto; padding-top: 20px; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .page-header h1 { font-size: 24px; font-weight: 700; color: #000; margin: 0 0 4px 0; }
    .page-header p { color: #666; font-size: 14px; margin: 0; }
    .btn-add { padding: 8px 16px; border-radius: 4px; border: none; background: #000; color: white; font-weight: 600; font-size: 14px; cursor: pointer; }
    
    .courses-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
    .course-card { background: white; border-radius: 8px; border: 1px solid #e5e7eb; padding: 20px; }
    .course-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
    .course-card h3 { font-size: 16px; font-weight: 700; color: #000; margin: 0; }
    
    .course-actions { display: flex; gap: 8px; }
    .btn-text { background: none; border: none; font-size: 12px; font-weight: 600; cursor: pointer; padding: 0; }
    .btn-text.edit { color: #000; }
    .btn-text.delete { color: #dc2626; }
    .btn-text:hover { text-decoration: underline; }
    
    .course-meta { display: flex; gap: 8px; flex-wrap: wrap; }
    .badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: 500; border: 1px solid #e5e7eb; background: #f9fafb; color: #000; }
    .empty-card { grid-column: 1 / -1; padding: 40px; text-align: center; color: #666; background: white; border-radius: 8px; border: 1px solid #e5e7eb; }

    .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: white; border-radius: 8px; width: 100%; max-width: 480px; border: 1px solid #e5e7eb; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #e5e7eb; }
    .modal-header h3 { font-size: 18px; font-weight: 700; margin: 0; color: #000; }
    .btn-close { background: none; border: none; font-size: 16px; cursor: pointer; color: #666; }
    
    .modal-form { padding: 20px 24px; display: flex; flex-direction: column; gap: 16px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .form-group label { display: block; font-size: 13px; font-weight: 600; color: #000; margin-bottom: 6px; }
    .modal-form input, .modal-form select { width: 100%; height: 38px; padding: 0 10px; border-radius: 4px; border: 1px solid #d1d5db; background: white; font-size: 14px; box-sizing: border-box; }
    .modal-form input:focus, .modal-form select:focus { outline: none; border-color: #000; }
    
    .modal-footer { display: flex; justify-content: flex-end; gap: 12px; margin-top: 8px; }
    .btn-cancel { padding: 8px 16px; border-radius: 4px; border: 1px solid #d1d5db; background: white; color: #000; font-weight: 600; cursor: pointer; font-size: 14px; }
    .btn-submit { padding: 8px 16px; border-radius: 4px; border: none; background: #000; color: white; font-weight: 600; cursor: pointer; font-size: 14px; }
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
