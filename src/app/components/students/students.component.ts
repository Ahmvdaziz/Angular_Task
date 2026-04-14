import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StudentService } from '../../services/student.service';
import { DepartmentService } from '../../services/department.service';
import { Student, CreateStudent, UpdateStudent } from '../../models/student.model';
import { Department } from '../../models/department.model';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Students</h1>
          <p>Manage all registered students</p>
        </div>
        <button class="btn-add" (click)="openAdd()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Student
        </button>
      </div>

      <div class="table-card">
        <div class="table-toolbar">
          <div class="search-box">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" [(ngModel)]="searchTerm" (input)="filterStudents()" placeholder="Search students..." />
          </div>
          <span class="record-count">{{ filtered.length }} students</span>
        </div>

        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Age</th>
                <th>Address</th>
                <th>Department</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of filtered">
                <td>
                  <div class="user-cell">
                    <div class="mini-avatar">{{ getInitials(s.fullName) }}</div>
                    <span class="name-text">{{ s.fullName }}</span>
                  </div>
                </td>
                <td class="email-cell">{{ s.email }}</td>
                <td><span class="badge age">{{ s.age }}</span></td>
                <td>{{ s.address }}</td>
                <td><span class="badge dept">{{ s.departmentName }}</span></td>
                <td>
                  <div class="action-btns">
                    <button class="btn-icon edit" (click)="openEdit(s)" title="Edit">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                    <button class="btn-icon delete" (click)="deleteStudent(s.id)" title="Delete">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="filtered.length === 0">
                <td colspan="6" class="empty-state">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                  <span>No students found</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" *ngIf="showModal" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ editingId ? 'Edit Student' : 'Add New Student' }}</h3>
          <button class="btn-close" (click)="closeModal()">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div class="error-box" *ngIf="modalError">{{ modalError }}</div>

        <form (ngSubmit)="onSubmit()" class="modal-form">
          <div class="form-row">
            <div class="form-group">
              <label>First Name</label>
              <input type="text" [(ngModel)]="form.st_Fname" name="fname" required />
            </div>
            <div class="form-group">
              <label>Last Name</label>
              <input type="text" [(ngModel)]="form.st_Lname" name="lname" required />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Age</label>
              <input type="number" [(ngModel)]="form.st_Age" name="age" required />
            </div>
            <div class="form-group">
              <label>Department</label>
              <select [(ngModel)]="form.departmentId" name="dept" required>
                <option [ngValue]="0" disabled>Select department</option>
                <option *ngFor="let d of departments" [ngValue]="d.id">{{ d.name }}</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>Address</label>
            <input type="text" [(ngModel)]="form.st_Address" name="address" required />
          </div>
          <div class="form-row" *ngIf="!editingId">
            <div class="form-group">
              <label>Email</label>
              <input type="email" [(ngModel)]="form.email" name="email" required />
            </div>
            <div class="form-group">
              <label>Password</label>
              <input type="password" [(ngModel)]="form.password" name="password" required />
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
    @keyframes rowIn    { from{opacity:0;transform:translateX(-8px)} to{opacity:1;transform:translateX(0)} }
    .page { max-width: 1200px; margin: 0 auto; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 28px; animation: fadeInUp 0.35s ease-out both; }
    .page-header h1 { font-family: 'DM Sans', sans-serif; font-size: 28px; font-weight: 700; color: var(--text-primary); letter-spacing: -0.5px; margin-bottom: 4px; }
    .page-header p { color: var(--text-secondary); font-size: 15px; }
    .btn-add { display: flex; align-items: center; gap: 8px; padding: 10px 22px; border-radius: 12px; border: none; background: var(--accent-gradient); color: white; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.25s; font-family: inherit; box-shadow: 0 2px 10px var(--accent-shadow); }
    .btn-add:hover { transform: translateY(-2px); box-shadow: 0 6px 20px var(--accent-shadow); }
    .btn-add:active { transform: translateY(0); }
    .table-card { background: var(--bg-surface); border-radius: 16px; border: 1px solid var(--border-color); overflow: hidden; animation: fadeInUp 0.4s 0.08s ease-out both; box-shadow: var(--shadow-sm); }
    .table-toolbar { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid var(--border-color); }
    .search-box { display: flex; align-items: center; gap: 10px; padding: 0 14px; height: 42px; border-radius: 10px; border: 1.5px solid var(--border-color); background: var(--bg-primary); color: var(--text-secondary); min-width: 280px; }
    .search-box:focus-within { border-color: var(--accent); }
    .search-box input { flex: 1; border: none; outline: none; background: transparent; font-size: 14px; color: var(--text-primary); font-family: inherit; }
    .record-count { font-size: 13px; color: var(--text-secondary); font-weight: 500; }
    .table-wrapper { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th { text-align: left; padding: 14px 24px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-secondary); background: var(--bg-primary); border-bottom: 1px solid var(--border-color); }
    td { padding: 16px 24px; font-size: 14px; color: var(--text-primary); border-bottom: 1px solid var(--border-color); }
    tr:last-child td { border-bottom: none; }
    tbody tr { animation: rowIn 0.3s ease-out both; }
    tbody tr:nth-child(1){animation-delay:0.05s} tbody tr:nth-child(2){animation-delay:0.09s}
    tbody tr:nth-child(3){animation-delay:0.13s} tbody tr:nth-child(4){animation-delay:0.17s}
    tbody tr:nth-child(5){animation-delay:0.21s} tbody tr:nth-child(6){animation-delay:0.25s}
    tbody tr:nth-child(n+7){animation-delay:0.29s}
    tr:hover td { background: var(--hover-bg); }
    .user-cell { display: flex; align-items: center; gap: 12px; }
    .mini-avatar { width: 34px; height: 34px; border-radius: 8px; background: var(--accent-gradient); color: white; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; flex-shrink: 0; }
    .name-text { font-weight: 600; }
    .email-cell { color: var(--text-secondary); }
    .badge { padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 600; }
    .badge.age { background: #fef3c7; color: #92400e; }
    .badge.dept { background: var(--accent-bg); color: var(--accent); }
    .action-btns { display: flex; gap: 6px; }
    .btn-icon { width: 34px; height: 34px; border-radius: 8px; border: 1px solid var(--border-color); background: transparent; color: var(--text-secondary); cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
    .btn-icon:hover { transform: scale(1.1); }
    .btn-icon.edit:hover { background: #eff6ff; border-color: #93c5fd; color: #2563eb; }
    .btn-icon.delete:hover { background: #fef2f2; border-color: #fca5a5; color: #dc2626; }
    .empty-state { text-align: center; padding: 48px 24px !important; color: var(--text-muted); display: flex; flex-direction: column; align-items: center; gap: 12px; }

    .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: var(--bg-surface); border-radius: 20px; width: 100%; max-width: 560px; max-height: 90vh; overflow-y: auto; box-shadow: 0 24px 80px rgba(0,0,0,0.2); }
    .modal-header { display: flex; justify-content: space-between; align-items: center; padding: 24px 28px 0; }
    .modal-header h3 { font-family: 'DM Sans', sans-serif; font-size: 20px; font-weight: 700; color: var(--text-primary); }
    .btn-close { background: none; border: none; color: var(--text-secondary); cursor: pointer; padding: 4px; border-radius: 8px; }
    .btn-close:hover { background: var(--hover-bg); }
    .error-box { margin: 16px 28px 0; padding: 12px 16px; border-radius: 10px; background: #fef2f2; border: 1px solid #fecaca; color: #dc2626; font-size: 13px; }
    .modal-form { padding: 24px 28px 28px; display: flex; flex-direction: column; gap: 18px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .modal-form .form-group label { display: block; font-size: 13px; font-weight: 600; color: var(--text-primary); margin-bottom: 6px; }
    .modal-form input, .modal-form select { width: 100%; height: 44px; padding: 0 14px; border-radius: 10px; border: 1.5px solid var(--border-color); background: var(--bg-primary); font-size: 14px; color: var(--text-primary); font-family: inherit; box-sizing: border-box; }
    .modal-form input:focus, .modal-form select:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-ring); }
    .modal-footer { display: flex; justify-content: flex-end; gap: 12px; margin-top: 8px; }
    .btn-cancel { padding: 10px 20px; border-radius: 10px; border: 1px solid var(--border-color); background: transparent; color: var(--text-primary); font-weight: 500; cursor: pointer; font-size: 14px; font-family: inherit; }
    .btn-submit { padding: 10px 24px; border-radius: 10px; border: none; background: var(--accent-gradient); color: white; font-weight: 600; cursor: pointer; font-size: 14px; font-family: inherit; }
    .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
  `]
})
export class StudentsComponent implements OnInit {
  students: Student[] = [];
  filtered: Student[] = [];
  departments: Department[] = [];
  searchTerm = '';
  showModal = false;
  editingId: number | null = null;
  modalError = '';
  submitting = false;

  form: any = { st_Fname: '', st_Lname: '', st_Address: '', st_Age: 20, departmentId: 0, email: '', password: '' };

  constructor(private studentService: StudentService, private departmentService: DepartmentService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadStudents();
    this.departmentService.getAll(1, 100).subscribe({
      next: res => { this.departments = res.data; this.cdr.detectChanges(); },
      error: err => { console.error('Failed to load departments', err); }
    });
  }

  loadStudents(): void {
    this.studentService.getAll().subscribe({
      next: data => {
        this.students = Array.isArray(data) ? data : (data as any).data ?? [];
        this.filterStudents();
        this.cdr.detectChanges();
      },
      error: err => { console.error('Failed to load students', err); }
    });
  }

  filterStudents(): void {
    const term = this.searchTerm.toLowerCase();
    this.filtered = this.students.filter(s =>
      s.fullName?.toLowerCase().includes(term) ||
      s.email?.toLowerCase().includes(term) ||
      s.departmentName?.toLowerCase().includes(term)
    );
  }

  getInitials(name: string): string {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) || '??';
  }

  openAdd(): void {
    this.editingId = null;
    this.form = { st_Fname: '', st_Lname: '', st_Address: '', st_Age: 20, departmentId: 0, email: '', password: '' };
    this.modalError = '';
    this.showModal = true;
  }

  openEdit(s: Student): void {
    this.editingId = s.id;
    const names = s.fullName.split(' ');
    this.form = {
      st_Fname: names[0] || '',
      st_Lname: names.slice(1).join(' ') || '',
      st_Address: s.address,
      st_Age: s.age,
      departmentId: s.departmentId,
      email: '', password: ''
    };
    this.modalError = '';
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.cdr.detectChanges();
  }

  onSubmit(): void {
    this.modalError = '';
    this.submitting = true;

    if (this.editingId) {
      const dto: UpdateStudent = {
        st_Fname: this.form.st_Fname,
        st_Lname: this.form.st_Lname,
        st_Address: this.form.st_Address,
        st_Age: this.form.st_Age,
        departmentId: this.form.departmentId
      };
      this.studentService.update(this.editingId, dto).subscribe({
        next: () => { this.submitting = false; this.closeModal(); this.loadStudents(); },
        error: (err) => { this.submitting = false; this.modalError = err.error?.message || 'Update failed'; this.cdr.detectChanges(); }
      });
    } else {
      const dto: CreateStudent = { ...this.form };
      this.studentService.create(dto).subscribe({
        next: () => { this.submitting = false; this.closeModal(); this.loadStudents(); },
        error: (err) => {
          this.submitting = false;
          if (err.error?.errors) {
            this.modalError = Array.isArray(err.error.errors) ? err.error.errors.join(', ') : JSON.stringify(err.error.errors);
          } else {
            this.modalError = err.error?.message || 'Creation failed';
          }
          this.cdr.detectChanges();
        }
      });
    }
  }

  deleteStudent(id: number): void {
    if (confirm('Are you sure you want to delete this student?')) {
      this.studentService.delete(id).subscribe(() => this.loadStudents());
    }
  }
}
