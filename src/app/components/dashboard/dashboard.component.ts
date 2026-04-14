import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { StudentService } from '../../services/student.service';
import { DepartmentService } from '../../services/department.service';
import { CourseService } from '../../services/course.service';
import { Student } from '../../models/student.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dash">
      <div class="welcome"><h1>Welcome back, <span>{{ userName }}</span></h1><p>Here's what's happening in your portal today</p></div>
      <div class="stats">
        <a routerLink="/students" class="stat-card">
          <div class="stat-icon si-blue"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></div>
          <div class="stat-data"><span class="stat-num">{{ sCount }}</span><span class="stat-lbl">Students</span></div>
          <svg class="stat-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </a>
        <a routerLink="/departments" class="stat-card">
          <div class="stat-icon si-green"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg></div>
          <div class="stat-data"><span class="stat-num">{{ dCount }}</span><span class="stat-lbl">Departments</span></div>
          <svg class="stat-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </a>
        <a routerLink="/courses" class="stat-card">
          <div class="stat-icon si-purple"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg></div>
          <div class="stat-data"><span class="stat-num">{{ cCount }}</span><span class="stat-lbl">Courses</span></div>
          <svg class="stat-arrow" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        </a>
      </div>
      <div class="recent-section" *ngIf="recentStudents.length">
        <h2>Recent Students</h2>
        <div class="recent-list">
          <div class="recent-item" *ngFor="let s of recentStudents">
            <div class="ri-avatar">{{ s.fullName?.split(' ').map(n=>n[0]).join('').toUpperCase().substring(0,2) }}</div>
            <div class="ri-info"><span class="ri-name">{{ s.fullName }}</span><span class="ri-dept">{{ s.departmentName }}</span></div>
            <span class="ri-email">{{ s.email }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dash { max-width: 1000px; margin: 0 auto; }
    .welcome { margin-bottom: 28px; }
    .welcome h1 { font-size: 28px; font-weight: 700; color: var(--text-primary); margin-bottom: 4px; }
    .welcome h1 span { color: var(--accent); }
    .welcome p { color: var(--text-secondary); font-size: 14px; }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 32px; }
    .stat-card {
      display: flex; align-items: center; gap: 16px; padding: 20px;
      border-radius: var(--radius-md); background: white; border: 1px solid var(--border-color);
      text-decoration: none; transition: all 0.15s;
    }
    .stat-card:hover { border-color: var(--accent); box-shadow: 0 2px 8px rgba(37,99,235,0.1); }
    .stat-icon { width: 48px; height: 48px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .si-blue   { background: #dbeafe; color: var(--accent); }
    .si-green  { background: #d1fae5; color: var(--success); }
    .si-purple { background: #e9d5ff; color: #9333ea; }
    .stat-data { display: flex; flex-direction: column; gap: 2px; }
    .stat-num { font-size: 24px; font-weight: 700; color: var(--text-primary); }
    .stat-lbl { font-size: 12px; color: var(--text-secondary); font-weight: 500; }
    .stat-arrow { margin-left: auto; color: var(--text-muted); }
    .recent-section { }
    h2 { font-size: 16px; font-weight: 700; color: var(--text-primary); margin-bottom: 12px; }
    .recent-list { display: flex; flex-direction: column; gap: 6px; }
    .recent-item {
      display: flex; align-items: center; gap: 12px; padding: 12px 16px;
      background: white; border-radius: var(--radius-md); border: 1px solid var(--border-color);
      transition: all 0.15s;
    }
    .recent-item:hover { border-color: var(--accent); }
    .ri-avatar { width: 36px; height: 36px; border-radius: 6px; background: var(--accent); color: white; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; flex-shrink: 0; }
    .ri-info { display: flex; flex-direction: column; gap: 1px; flex: 1; }
    .ri-name { font-size: 13px; font-weight: 600; color: var(--text-primary); }
    .ri-dept { font-size: 11px; color: var(--text-secondary); }
    .ri-email { font-size: 12px; color: var(--text-muted); }
    @media (max-width: 768px) { .stats { grid-template-columns: 1fr; } }
  `]
})
export class DashboardComponent implements OnInit {
  userName = ''; sCount = 0; dCount = 0; cCount = 0;
  recentStudents: Student[] = [];
  constructor(private auth: AuthService, private ss: StudentService, private ds: DepartmentService, private cs: CourseService, private cdr: ChangeDetectorRef) {}
  ngOnInit(): void {
    this.userName = this.auth.getStoredName() || 'Admin';
    this.ss.getAll().subscribe({
      next: d => {
        const list = Array.isArray(d) ? d : (d as any).data ?? [];
        this.sCount = list.length;
        this.recentStudents = list.slice(-5).reverse();
        this.cdr.detectChanges();
      },
      error: err => { console.error('Failed to load students', err); }
    });
    this.ds.getAll().subscribe({
      next: d => {
        this.dCount = d.total ?? (d as any).data?.length ?? 0;
        this.cdr.detectChanges();
      },
      error: err => { console.error('Failed to load departments', err); }
    });
    this.cs.getAll().subscribe({
      next: d => {
        const list = Array.isArray(d) ? d : (d as any).data ?? [];
        this.cCount = list.length;
        this.cdr.detectChanges();
      },
      error: err => { console.error('Failed to load courses', err); }
    });
  }
}
