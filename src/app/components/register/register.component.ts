import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { DepartmentService } from '../../services/department.service';
import { Department } from '../../models/department.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="auth-page">
      <div class="auth-left">
        <div class="brand">
          <div class="brand-shapes"><div class="shape s1"></div><div class="shape s2"></div><div class="shape s3"></div></div>
          <div class="brand-content">
            <div class="brand-badge">STUDENT REGISTRATION</div>
            <h1>Start your<br>learning path</h1>
            <p>Create your student account and access your department courses and materials.</p>
          </div>
        </div>
      </div>
      <div class="auth-right">
        <div class="auth-card">
          <h2>Create account</h2>
          <p class="subtitle">Register as a new student</p>

          <div class="alert error" *ngIf="formError">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            {{ formError }}
          </div>
          <div class="alert success" *ngIf="success">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            {{ success }}
          </div>

          <div class="dept-warn" *ngIf="deptError">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            <span>Departments couldn't be loaded — the backend may require authentication for this endpoint. Ask your admin to allow public access to <code>GET /api/Department</code>.</span>
            <button class="retry-btn" (click)="loadDepartments()">Retry</button>
          </div>

          <form (ngSubmit)="onRegister()">
            <div class="row2">
              <div class="field">
                <label>First Name</label>
                <input type="text" [(ngModel)]="form.fullName" name="fullName" placeholder="Ahmed Hassan" required>
              </div>
              <div class="field">
                <label>Age</label>
                <input type="number" [(ngModel)]="form.age" name="age" placeholder="20" required>
              </div>
            </div>
            <div class="field">
              <label>Email</label>
              <input type="email" [(ngModel)]="form.email" name="email" placeholder="ahmed@example.com" required>
            </div>
            <div class="field">
              <label>Password</label>
              <input type="password" [(ngModel)]="form.password" name="password" placeholder="Min 8 chars, uppercase, number, symbol" required>
            </div>
            <div class="row2">
              <div class="field">
                <label>Department</label>
                <select [(ngModel)]="form.departmentId" name="dept" [class.loading-select]="deptLoading">
                  <option [ngValue]="0" disabled>{{ deptLoading ? 'Loading...' : 'Select department' }}</option>
                  <option *ngFor="let d of departments" [ngValue]="d.id">{{ d.name }}</option>
                </select>
              </div>
              <div class="field">
                <label>Address</label>
                <input type="text" [(ngModel)]="form.address" name="address" placeholder="Cairo, Egypt" required>
              </div>
            </div>
            <button type="submit" class="btn-primary" [disabled]="loading">
              <span class="spinner" *ngIf="loading"></span>
              {{ loading ? 'Creating account...' : 'Create account' }}
            </button>
          </form>
          <p class="footer-text">Already have an account? <a routerLink="/login">Sign in</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page { display: flex; min-height: 100vh; margin: -24px -24px; }
    .auth-left { flex: 1; background: var(--accent); display: flex; align-items: center; justify-content: center; padding: 40px; position: relative; }
    .brand { position: relative; z-index: 2; color: white; max-width: 400px; }
    .brand-shapes { position: absolute; inset: 0; }
    .shape { position: absolute; border-radius: 50%; opacity: 0.1; }
    .s1 { width: 300px; height: 300px; top: -80px; right: -60px; background: white; }
    .s2 { width: 200px; height: 200px; bottom: -40px; left: -30px; background: white; }
    .s3 { width: 100px; height: 100px; top: 40%; left: 50%; background: white; }
    .brand-content { position: relative; z-index: 1; }
    .brand-badge { display: inline-block; padding: 4px 10px; border-radius: 12px; background: rgba(255,255,255,0.2); font-size: 11px; font-weight: 700; letter-spacing: 1px; margin-bottom: 16px; }
    .brand h1 { font-size: 32px; font-weight: 700; line-height: 1.2; margin-bottom: 12px; }
    .brand p { font-size: 14px; opacity: 0.85; line-height: 1.6; }
    .auth-right { flex: 0.8; display: flex; align-items: center; justify-content: center; padding: 40px; background: #f9fafb; overflow-y: auto; }
    .auth-card { width: 100%; max-width: 360px; }
    .auth-card h2 { font-size: 24px; font-weight: 700; color: var(--text-primary); margin-bottom: 4px; }
    .subtitle { color: var(--text-secondary); font-size: 14px; margin-bottom: 20px; }
    .alert { display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: 6px; font-size: 13px; margin-bottom: 14px; }
    .alert.error { background: var(--danger-bg); color: var(--danger); border: 1px solid #fecaca; }
    .alert.success { background: var(--success-bg); color: var(--success); border: 1px solid #bbf7d0; }
    .dept-warn { display: flex; align-items: flex-start; gap: 8px; padding: 10px 12px; border-radius: 6px; background: #fffbeb; border: 1px solid #fde68a; color: #92400e; font-size: 12px; margin-bottom: 14px; line-height: 1.4; }
    .dept-warn code { background: rgba(0,0,0,0.07); padding: 1px 4px; border-radius: 3px; font-size: 10px; }
    .retry-btn { margin-left: auto; flex-shrink: 0; padding: 4px 10px; border-radius: 4px; border: 1px solid #f59e0b; background: white; color: #92400e; font-size: 11px; font-weight: 600; cursor: pointer; }
    form { display: flex; flex-direction: column; gap: 12px; }
    .field label { display: block; font-size: 12px; font-weight: 600; color: var(--text-primary); margin-bottom: 4px; }
    .field input, .field select { width: 100%; height: 36px; padding: 0 10px; border-radius: 6px; border: 1px solid var(--border-color); background: white; font-size: 13px; color: var(--text-primary); transition: all 0.15s; }
    .field input:focus, .field select:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px #dbeafe; }
    .loading-select { color: var(--text-muted); }
    .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .btn-primary { height: 36px; border-radius: 6px; border: none; background: var(--accent); color: white; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.15s; display: flex; align-items: center; justify-content: center; gap: 6px; }
    .btn-primary:hover:not(:disabled) { background: var(--accent-hover); }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .spinner { width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.6s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .footer-text { text-align: center; margin-top: 14px; font-size: 12px; color: var(--text-secondary); }
    .footer-text a { color: var(--accent); text-decoration: none; font-weight: 600; }
    @media (max-width: 900px) { .auth-left { display: none; } .auth-right { flex: 1; } }
  `]
})
export class RegisterComponent implements OnInit {
  form: any = { fullName: '', email: '', password: '', departmentId: 0, address: '', age: 20 };
  departments: Department[] = [];
  formError = ''; success = ''; loading = false;
  deptError = false; deptLoading = true;

  constructor(private auth: AuthService, private deptService: DepartmentService, private router: Router, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void { this.loadDepartments(); }

  loadDepartments(): void {
    this.deptError = false;
    this.deptLoading = true;
    this.cdr.detectChanges();
    this.deptService.getAll().subscribe({
      next: res => {
        this.departments = res.data;
        this.deptLoading = false;
        this.deptError = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.deptLoading = false;
        this.deptError = true;
        this.cdr.detectChanges();
      }
    });
  }

  onRegister(): void {
    this.formError = ''; this.success = ''; this.loading = true;
    this.cdr.detectChanges();
    this.auth.register(this.form).subscribe({
      next: () => {
        this.loading = false;
        this.success = 'Account created! Redirecting to login...';
        this.cdr.detectChanges();
        setTimeout(() => { this.router.navigate(['/login']); }, 1500);
      },
      error: (err) => {
        this.loading = false;
        this.formError = err.error?.errors
          ? (Array.isArray(err.error.errors) ? err.error.errors.join(', ') : JSON.stringify(err.error.errors))
          : err.error?.message || 'Registration failed. Please check your details.';
        this.cdr.detectChanges();
      }
    });
  }
}
