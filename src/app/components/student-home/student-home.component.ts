import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { StudentService } from '../../services/student.service';
import { AuthService } from '../../services/auth.service';
import { StudentProfile } from '../../models/student.model';

@Component({
  selector: 'app-student-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <!-- Loading -->
    <div class="loading-screen" *ngIf="!profile && !error">
      <p>Loading...</p>
    </div>

    <!-- Error -->
    <div class="error-screen" *ngIf="error">
      <div class="error-box">
        <h3>Error</h3>
        <p>{{ error }}</p>
        <button class="btn-retry" (click)="load()">Retry</button>
      </div>
    </div>

    <!-- Home Page -->
    <div class="home" *ngIf="profile">

      <div class="hero">
        <div class="hero-inner">
          <div class="hero-text">
            <span>{{ greeting }}</span>
            <h1>{{ profile.fullName }}</h1>
            <p>Welcome back to your ITI Portal.</p>
            <div class="hero-chips">
              <div class="chip">Department: {{ profile.departmentName }}</div>
              <div class="chip">Courses: {{ profile.courses?.length || 0 }}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-tile">
          <div class="stat-text">
            <span class="stat-num">{{ profile.courses?.length || 0 }}</span>
            <span class="stat-lbl">Total Courses</span>
          </div>
        </div>
        <div class="stat-tile">
          <div class="stat-text">
            <span class="stat-num dept-num">{{ profile.departmentName }}</span>
            <span class="stat-lbl">Department</span>
          </div>
        </div>
        <div class="stat-tile">
          <div class="stat-text">
            <span class="stat-num">{{ totalHours }}</span>
            <span class="stat-lbl">Total Hours</span>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-header">
          <h2>Your Department</h2>
        </div>
        <div class="dept-banner">
          <div class="dept-banner-left">
            <div>
              <h3 class="dept-banner-name">{{ profile.departmentName }}</h3>
              <p class="dept-banner-desc">{{ profile.departmentDescription || 'No description' }}</p>
              <p class="dept-location" *ngIf="profile.departmentLocation">Location: {{ profile.departmentLocation }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-header">
          <h2>Department Courses</h2>
          <span class="courses-count-badge">{{ profile.courses?.length || 0 }} courses</span>
        </div>

        <div class="courses-grid" *ngIf="profile.courses?.length">
          <div class="course-card" *ngFor="let c of profile.courses; let i = index">
            <div class="course-card-top">
              <div class="course-num">#{{ i + 1 }}</div>
            </div>
            <h4 class="course-card-name">{{ c.name }}</h4>
            <div class="course-card-dur">{{ c.duration }} hours</div>
          </div>
        </div>

        <div class="no-courses" *ngIf="!profile.courses?.length">
          <p>No courses in your department yet.</p>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .loading-screen { padding: 40px; text-align: center; color: #000; }
    .error-screen { padding: 40px; text-align: center; }
    .error-box { max-width: 400px; margin: 0 auto; border: 1px solid #dc2626; padding: 20px; border-radius: 4px; background: #fef2f2; color: #dc2626; }
    .btn-retry { padding: 8px 16px; border: 1px solid #dc2626; background: white; color: #dc2626; cursor: pointer; border-radius: 4px; font-weight: 600; }
    
    .home { max-width: 1060px; margin: 0 auto; padding-top: 20px; }

    .hero { border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 24px; padding: 32px; background: white; }
    .hero-inner { display: flex; align-items: center; justify-content: space-between; }
    .hero-text span { font-size: 14px; color: #666; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; }
    .hero-text h1 { font-size: 32px; font-weight: 800; margin: 8px 0; color: #000; }
    .hero-text p { font-size: 16px; color: #666; margin-bottom: 20px; }
    
    .hero-chips { display: flex; gap: 8px; }
    .chip { padding: 6px 12px; border-radius: 4px; font-size: 13px; font-weight: 600; background: #f9fafb; border: 1px solid #e5e7eb; color: #000; }

    .stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 24px; }
    .stat-tile { padding: 20px; background: white; border-radius: 8px; border: 1px solid #e5e7eb; }
    .stat-text { display: flex; flex-direction: column; gap: 4px; }
    .stat-num { font-size: 24px; font-weight: 800; color: #000; }
    .stat-lbl { font-size: 13px; color: #666; font-weight: 500; }

    .section { background: white; border-radius: 8px; border: 1px solid #e5e7eb; padding: 24px; margin-bottom: 20px; }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 1px solid #e5e7eb; padding-bottom: 12px; }
    .section-header h2 { font-size: 18px; font-weight: 700; color: #000; margin: 0; }
    
    .dept-banner-name { font-size: 20px; font-weight: 700; color: #000; margin: 0 0 8px 0; }
    .dept-banner-desc { font-size: 14px; color: #666; margin: 0 0 8px 0; }
    .dept-location { font-size: 14px; color: #666; margin: 0; font-weight: 500; }

    .courses-count-badge { font-size: 13px; font-weight: 600; color: #000; background: #f9fafb; border: 1px solid #e5e7eb; padding: 4px 10px; border-radius: 4px; }
    .courses-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }
    .course-card { background: white; border-radius: 8px; border: 1px solid #e5e7eb; padding: 20px; }
    .course-num { font-size: 14px; font-weight: 700; color: #666; margin-bottom: 8px; }
    .course-card-name { font-size: 16px; font-weight: 700; color: #000; margin: 0 0 12px 0; }
    .course-card-dur { font-size: 13px; color: #666; }
    
    .no-courses { padding: 40px; text-align: center; color: #666; border: 1px dashed #e5e7eb; border-radius: 8px; }

    @media (max-width: 768px) {
      .stats-row { grid-template-columns: 1fr; }
    }
  `]
})
export class StudentHomeComponent implements OnInit {
  profile: StudentProfile | null = null;
  error = '';
  greeting = '';

  constructor(
    private studentService: StudentService,
    private auth: AuthService,
    private cdr: ChangeDetectorRef
  ) {
    const hr = new Date().getHours();
    this.greeting = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
  }

  ngOnInit(): void {
    if (!this.auth.isAdmin()) {
      this.load();
    }
  }

  load(): void {
    this.error = '';
    this.cdr.detectChanges();
    this.studentService.getMyProfile().subscribe({
      next: data => {
        this.profile = data;
        this.cdr.detectChanges();
      },
      error: err => {
        this.error = err.error?.message || 'Failed to load data';
        this.cdr.detectChanges();
      }
    });
  }

  get totalHours(): number {
    if (!this.profile?.courses) return 0;
    return this.profile.courses.reduce((a, b) => a + (b.duration || 0), 0);
  }
}
 