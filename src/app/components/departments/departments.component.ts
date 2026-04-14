import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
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
        <button class="btn-add" (click)="openAdd()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Department
        </button>
      </div>

      <div class="dept-grid">
        <div class="dept-card" *ngFor="let d of departments">
          <div class="dept-card-header">
            <div class="dept-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            </div>
            <div class="dept-actions">
              <button class="btn-icon edit" (click)="openEdit(d)" title="Edit">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button class="btn-icon delete" (click)="deleteDept(d.id)" title="Delete">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
            </div>
          </div>
          <h3>{{ d.name }}</h3>
          <p class="dept-desc">{{ d.description || 'No description' }}</p>
          <p class="dept-location">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            {{ d.location || 'N/A' }}
          </p>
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
          <a [routerLink]="['/departments', d.id, 'courses']" class="view-courses-btn">
            View Courses
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
          </a>
        </div>

        <div class="empty-card" *ngIf="departments.length === 0">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
          <span>No departments yet</span>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" *ngIf="showModal" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ editingId ? 'Edit Department' : 'Add New Department' }}</h3>
          <button class="btn-close" (click)="closeModal()">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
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
    @keyframes fadeInUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
    @keyframes cardIn   { from{opacity:0;transform:translateY(20px) scale(0.97)} to{opacity:1;transform:translateY(0) scale(1)} }
    .page { max-width: 1200px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 28px; animation: fadeInUp 0.35s ease-out both; }
    .page-header h1 { font-family: 'DM Sans', sans-serif; font-size: 28px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.5px; margin-bottom: 4px; }
    .page-header p { color: var(--text-secondary); font-size: 15px; }
    .btn-add { display: flex; align-items: center; gap: 8px; padding: 10px 22px; border-radius: 12px; border: none; background: var(--accent-gradient); color: white; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.25s; font-family: inherit; box-shadow: 0 2px 10px var(--accent-shadow); }
    .btn-add:hover { transform: translateY(-2px); box-shadow: 0 6px 20px var(--accent-shadow); }
    .btn-add:active { transform: translateY(0); }
    .dept-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 20px; }
    .dept-card { background: var(--bg-surface); border-radius: 16px; border: 1px solid var(--border-color); padding: 24px; transition: all 0.25s cubic-bezier(0.4,0,0.2,1); animation: cardIn 0.4s ease-out both; }
    .dept-card:nth-child(1){animation-delay:0.05s} .dept-card:nth-child(2){animation-delay:0.1s}
    .dept-card:nth-child(3){animation-delay:0.15s} .dept-card:nth-child(4){animation-delay:0.2s}
    .dept-card:nth-child(n+5){animation-delay:0.25s}
    .dept-card:hover { transform: translateY(-4px); box-shadow: 0 12px 40px rgba(0,0,0,0.08); border-color: rgba(99,102,241,0.2); }
    .dept-card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
    .dept-icon { width: 48px; height: 48px; border-radius: 12px; background: #ecfdf5; color: #059669; display: flex; align-items: center; justify-content: center; }
    .dept-actions { display: flex; gap: 6px; }
    .btn-icon { width: 32px; height: 32px; border-radius: 8px; border: 1px solid var(--border-color); background: transparent; color: var(--text-secondary); cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
    .btn-icon.edit:hover { background: #eff6ff; border-color: #93c5fd; color: #2563eb; }
    .btn-icon.delete:hover { background: #fef2f2; border-color: #fca5a5; color: #dc2626; }
    .dept-card h3 { font-family: 'DM Sans', sans-serif; font-size: 18px; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; }
    .dept-desc { font-size: 14px; color: var(--text-secondary); margin-bottom: 8px; line-height: 1.5; }
    .dept-location { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--text-muted); margin-bottom: 18px; }
    .dept-stats { display: flex; gap: 16px; padding: 16px 0; border-top: 1px solid var(--border-color); border-bottom: 1px solid var(--border-color); margin-bottom: 16px; }
    .dept-stat { display: flex; flex-direction: column; align-items: center; flex: 1; }
    .stat-val { font-family: 'DM Sans', sans-serif; font-size: 22px; font-weight: 700; color: var(--text-primary); }
    .stat-lbl { font-size: 12px; color: var(--text-secondary); }
    .view-courses-btn { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 11px; border-radius: 10px; background: var(--accent-bg); color: var(--accent); font-size: 14px; font-weight: 600; text-decoration: none; transition: all 0.25s; }
    .view-courses-btn:hover { background: var(--accent); color: white; transform: translateY(-1px); box-shadow: 0 4px 12px var(--accent-shadow); }
    .view-courses-btn:hover svg { transform: translateX(3px); }
    .view-courses-btn svg { transition: transform 0.2s; }
    .empty-card { grid-column: 1 / -1; padding: 64px; text-align: center; color: var(--text-muted); display: flex; flex-direction: column; align-items: center; gap: 12px; background: var(--bg-surface); border-radius: 16px; border: 1px solid var(--border-color); }

    .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: var(--bg-surface); border-radius: 20px; width: 100%; max-width: 480px; box-shadow: 0 24px 80px rgba(0,0,0,0.2); }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 24px 28px 0; }
    .modal-header h3 { font-family: 'DM Sans', sans-serif; font-size: 20px; font-weight: 700; color: var(--text-primary); }
    .btn-close { background: none; border: none; color: var(--text-secondary); cursor: pointer; padding: 4px; border-radius: 8px; }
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
export class DepartmentsComponent implements OnInit {
  departments: Department[] = [];
  showModal = false;
  editingId: number | null = null;
  submitting = false;
  form: any = { dept_Name: '', dept_Desc: '', dept_Location: '' };

  constructor(private departmentService: DepartmentService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void { this.loadDepartments(); }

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
      this.departmentService.delete(id).subscribe(() => this.loadDepartments());
    }
  }
}
