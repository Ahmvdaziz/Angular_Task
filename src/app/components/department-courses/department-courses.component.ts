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
        &larr; Back to Departments
      </a>

      <div class="dept-banner" *ngIf="department">
        <div>
          <h1>{{ department.name }}</h1>
          <p>{{ department.description || 'No description' }} &middot; {{ department.location }}</p>
        </div>
      </div>

      <div class="section-header">
        <h2>Courses ({{ courses.length }})</h2>
        <button class="btn-add" (click)="openAdd()">Add Course</button>
      </div>

      <div class="courses-list">
        <div class="course-item" *ngFor="let c of courses">
          <div class="course-item-info">
            <span class="course-item-name">{{ c.name }}</span>
            <span class="course-item-dur">{{ c.duration }} hours</span>
          </div>
          <button class="btn-text delete" (click)="deleteCourse(c.id)">Delete</button>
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
          <button class="btn-close" (click)="closeModal()">✕</button>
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
    .page { max-width: 900px; margin: 0 auto; padding-top: 20px; }
    .back-link { display: inline-block; color: #000; text-decoration: none; font-size: 14px; font-weight: 600; margin-bottom: 24px; }
    .back-link:hover { text-decoration: underline; }
    
    .dept-banner { padding: 24px; background: white; border-radius: 8px; border: 1px solid #e5e7eb; margin-bottom: 32px; }
    .dept-banner h1 { font-size: 24px; font-weight: 700; color: #000; margin: 0 0 8px 0; }
    .dept-banner p { font-size: 14px; color: #666; margin: 0; }
    
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; border-bottom: 1px solid #e5e7eb; padding-bottom: 12px; }
    .section-header h2 { font-size: 18px; font-weight: 700; color: #000; margin: 0; }
    
    .btn-add { padding: 8px 16px; border-radius: 4px; border: none; background: #000; color: white; font-weight: 600; font-size: 13px; cursor: pointer; }
    
    .courses-list { display: flex; flex-direction: column; gap: 8px; }
    .course-item { display: flex; align-items: center; justify-content: space-between; padding: 16px; background: white; border-radius: 8px; border: 1px solid #e5e7eb; }
    
    .course-item-info { display: flex; flex-direction: column; gap: 4px; }
    .course-item-name { font-weight: 700; font-size: 16px; color: #000; }
    .course-item-dur { font-size: 13px; color: #666; }
    
    .btn-text { background: none; border: none; font-size: 13px; font-weight: 600; cursor: pointer; padding: 0; }
    .btn-text.delete { color: #dc2626; }
    .btn-text:hover { text-decoration: underline; }
    
    .empty-state { padding: 40px; text-align: center; color: #666; background: white; border-radius: 8px; border: 1px dashed #e5e7eb; }

    .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: white; border-radius: 8px; width: 100%; max-width: 440px; border: 1px solid #e5e7eb; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #e5e7eb; }
    .modal-header h3 { font-size: 18px; font-weight: 700; margin: 0; color: #000; }
    .btn-close { background: none; border: none; font-size: 16px; cursor: pointer; color: #666; }
    
    .modal-form { padding: 20px 24px; display: flex; flex-direction: column; gap: 16px; }
    .form-group label { display: block; font-size: 13px; font-weight: 600; color: #000; margin-bottom: 6px; }
    .modal-form input { width: 100%; height: 38px; padding: 0 10px; border-radius: 4px; border: 1px solid #d1d5db; background: white; font-size: 14px; box-sizing: border-box; }
    .modal-form input:focus { outline: none; border-color: #000; }
    
    .modal-footer { display: flex; justify-content: flex-end; gap: 12px; margin-top: 8px; }
    .btn-cancel { padding: 8px 16px; border-radius: 4px; border: 1px solid #d1d5db; background: white; color: #000; font-weight: 600; cursor: pointer; font-size: 14px; }
    .btn-submit { padding: 8px 16px; border-radius: 4px; border: none; background: #000; color: white; font-weight: 600; cursor: pointer; font-size: 14px; }
    .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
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
