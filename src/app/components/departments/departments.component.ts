import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { DepartmentService } from '../../services/department.service';
import { Department, CreateDepartment, UpdateDepartment } from '../../models/department.model';

@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Departments</h1>
          <p>Manage departments and view their courses</p>
        </div>
        <button class="btn-add" (click)="openAdd()">Add Department</button>
      </div>

      <!-- Alert Banner -->
      <div class="alert-banner" *ngIf="alertMessage" [ngClass]="alertType">
        <span>{{ alertMessage }}</span>
        <button class="btn-close-alert" (click)="clearAlert()">✕</button>
      </div>

      <div class="dept-grid">
        <div class="dept-card" *ngFor="let d of departments">
          <div class="dept-card-header">
            <h3>{{ d.name }}</h3>
            <div class="dept-actions">
              <button class="btn-text edit" (click)="openEdit(d)">Edit</button>
              <button class="btn-text delete" (click)="deleteDept(d.id)">Delete</button>
            </div>
          </div>
          <p class="dept-desc">{{ d.description || 'No description' }}</p>
          <p class="dept-location">{{ d.location || 'N/A' }}</p>
          
          <div class="dept-stats">
            <div class="dept-stat">
              <span class="stat-val">{{ d.studentsCount }}</span>
              <span class="stat-lbl">Students</span>
            </div>
            <div class="dept-stat">
              <span class="stat-val">{{ d.coursesCount }}</span>
              <span class="stat-lbl">Courses</span>
            </div>
            <div class="dept-stat">
              <span class="stat-val">{{ d.instructorsCount }}</span>
              <span class="stat-lbl">Instructors</span>
            </div>
          </div>
          
          <a [routerLink]="['/departments', d.id, 'courses']" class="view-courses-btn">View Courses</a>
        </div>

        <div class="empty-card" *ngIf="departments.length === 0">
          <span>No departments yet</span>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" *ngIf="showModal" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ editingId ? 'Edit Department' : 'Add New Department' }}</h3>
          <button class="btn-close" (click)="closeModal()">✕</button>
        </div>
        <form (ngSubmit)="onSubmit()" class="modal-form">
          <div class="form-group">
            <label>Department Name</label>
            <input type="text" [(ngModel)]="form.dept_Name" name="name" required />
          </div>
          <div class="form-group">
            <label>Description</label>
            <input type="text" [(ngModel)]="form.dept_Desc" name="desc" />
          </div>
          <div class="form-group">
            <label>Location</label>
            <input type="text" [(ngModel)]="form.dept_Location" name="location" />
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
    
    .alert-banner { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-radius: 4px; margin-bottom: 20px; font-size: 14px; font-weight: 600; border: 1px solid; }
    .alert-banner.success { background: white; border-color: #000; color: #000; }
    .alert-banner.error { background: #fef2f2; border-color: #dc2626; color: #dc2626; }
    .btn-close-alert { background: none; border: none; font-size: 14px; cursor: pointer; color: inherit; padding: 0; margin-left: 16px; opacity: 0.7; }
    .btn-close-alert:hover { opacity: 1; }

    .dept-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 16px; }
    .dept-card { background: white; border-radius: 8px; border: 1px solid #e5e7eb; padding: 20px; }
    .dept-card-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
    .dept-card h3 { font-size: 18px; font-weight: 700; color: #000; margin: 0; }
    
    .dept-actions { display: flex; gap: 8px; }
    .btn-text { background: none; border: none; font-size: 12px; font-weight: 600; cursor: pointer; padding: 0; }
    .btn-text.edit { color: #000; }
    .btn-text.delete { color: #dc2626; }
    .btn-text:hover { text-decoration: underline; }
    
    .dept-desc { font-size: 14px; color: #666; margin: 0 0 8px 0; line-height: 1.5; }
    .dept-location { font-size: 13px; color: #666; margin: 0 0 16px 0; }
    
    .dept-stats { display: flex; gap: 16px; padding: 16px 0; border-top: 1px solid #e5e7eb; border-bottom: 1px solid #e5e7eb; margin-bottom: 16px; }
    .dept-stat { display: flex; flex-direction: column; align-items: center; flex: 1; }
    .stat-val { font-size: 20px; font-weight: 700; color: #000; }
    .stat-lbl { font-size: 12px; color: #666; }
    
    .view-courses-btn { display: block; text-align: center; padding: 10px; border-radius: 4px; background: #f9fafb; color: #000; font-size: 14px; font-weight: 600; text-decoration: none; border: 1px solid #e5e7eb; }
    .view-courses-btn:hover { background: #e5e7eb; }
    
    .empty-card { grid-column: 1 / -1; padding: 40px; text-align: center; color: #666; background: white; border-radius: 8px; border: 1px solid #e5e7eb; }

    .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: white; border-radius: 8px; width: 100%; max-width: 480px; border: 1px solid #e5e7eb; }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #e5e7eb; }
    .modal-header h3 { font-size: 18px; font-weight: 700; color: #000; margin: 0; }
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
export class DepartmentsComponent implements OnInit {
  departments: Department[] = [];
  showModal = false;
  editingId: number | null = null;
  submitting = false;
  form: any = { dept_Name: '', dept_Desc: '', dept_Location: '' };
  
  alertMessage: string = '';
  alertType: 'success' | 'error' = 'success';

  constructor(private departmentService: DepartmentService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void { this.loadDepartments(); }

  clearAlert(): void {
    this.alertMessage = '';
    this.cdr.detectChanges();
  }

  loadDepartments(): void {
    this.departmentService.getAll(1, 100).subscribe({
      next: res => { this.departments = res.data ?? []; this.cdr.detectChanges(); },
      error: err => { console.error('Failed to load departments', err); }
    });
  }

  openAdd(): void {
    this.editingId = null;
    this.form = { dept_Name: '', dept_Desc: '', dept_Location: '' };
    this.showModal = true;
  }

  openEdit(d: Department): void {
    this.editingId = d.id;
    this.form = { dept_Name: d.name, dept_Desc: d.description, dept_Location: d.location };
    this.showModal = true;
  }

  closeModal(): void { this.showModal = false; this.cdr.detectChanges(); }

  onSubmit(): void {
    this.submitting = true;
    if (this.editingId) {
      this.departmentService.update(this.editingId, this.form).subscribe({
        next: () => { this.submitting = false; this.closeModal(); this.loadDepartments(); },
        error: () => { this.submitting = false; this.cdr.detectChanges(); }
      });
    } else {
      this.departmentService.create(this.form).subscribe({
        next: () => { this.submitting = false; this.closeModal(); this.loadDepartments(); },
        error: () => { this.submitting = false; this.cdr.detectChanges(); }
      });
    }
  }

  deleteDept(id: number): void {
    if (confirm('Delete this department?')) {
      this.departmentService.delete(id).subscribe({
        next: () => {
          this.alertMessage = 'Department deleted successfully.';
          this.alertType = 'success';
          this.loadDepartments();
        },
        error: (err: HttpErrorResponse) => {
          console.error('Delete error:', err);
          
          this.alertType = 'error';
          
          if (err.error && typeof err.error === 'object' && err.error.message) {
            this.alertMessage = err.error.message;
          } else if (typeof err.error === 'string') {
            this.alertMessage = err.error;
          } else {
            this.alertMessage = 'Cannot delete department. It may have students or courses associated with it.';
          }
          
          this.cdr.detectChanges();
        }
      });
    }
  }
}
