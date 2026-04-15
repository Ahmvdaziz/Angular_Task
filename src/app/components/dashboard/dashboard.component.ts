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
      <div class="welcome">
        <h1>Welcome, {{ userName }}</h1>
      </div>
      
      <div class="stats">
        <div class="stat-card">
          <div class="stat-num">{{ sCount }}</div>
          <div class="stat-lbl">Total Students</div>
        </div>
        <div class="stat-card">
          <div class="stat-num">{{ dCount }}</div>
          <div class="stat-lbl">Departments</div>
        </div>
        <div class="stat-card">
          <div class="stat-num">{{ cCount }}</div>
          <div class="stat-lbl">Courses</div>
        </div>
      </div>

      <div class="recent-section" *ngIf="recentStudents.length">
        <h2>Recent Registrations</h2>
        <div class="recent-list">
          <div class="recent-item" *ngFor="let s of recentStudents">
            <div class="ri-info">
              <span class="ri-name">{{ s.fullName }}</span>
              <span class="ri-dept">{{ s.departmentName }}</span>
            </div>
            <span class="ri-email">{{ s.email }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dash { max-width: 900px; margin: 0 auto; padding-top: 20px; }
    .welcome { margin-bottom: 30px; }
    .welcome h1 { font-size: 24px; font-weight: 700; color: #000; margin: 0; }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 40px; }
    .stat-card {
      display: flex; flex-direction: column; padding: 24px;
      border-radius: 8px; background: white; border: 1px solid #e5e7eb;
    }
    .stat-num { font-size: 32px; font-weight: 700; color: #000; margin-bottom: 4px; }
    .stat-lbl { font-size: 13px; color: #666; font-weight: 500; text-transform: uppercase; letter-spacing: 0.5px; }
    
    .recent-section h2 { font-size: 16px; font-weight: 700; color: #000; margin: 0 0 16px 0; border-bottom: 1px solid #e5e7eb; padding-bottom: 12px; }
    .recent-list { display: flex; flex-direction: column; gap: 8px; }
    .recent-item {
      display: flex; align-items: center; justify-content: space-between; padding: 16px;
      background: white; border-radius: 8px; border: 1px solid #e5e7eb;
    }
    .ri-info { display: flex; flex-direction: column; gap: 4px; }
    .ri-name { font-size: 14px; font-weight: 600; color: #000; }
    .ri-dept { font-size: 12px; color: #666; }
    .ri-email { font-size: 13px; color: #666; }
    @media (max-width: 768px) { .stats { grid-template-columns: 1fr; } .recent-item { flex-direction: column; align-items: flex-start; gap: 10px; } }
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
