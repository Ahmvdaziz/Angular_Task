import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { StudentService } from '../../services/student.service';
import { AuthService } from '../../services/auth.service';
import { StudentProfile } from '../../models/student.model';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Loading -->
    <div class="loading-screen" *ngIf="!profile && !error">
      <p>Loading...</p>
    </div>

    <!-- Error -->
    <div class="error-screen" *ngIf="error">
      <div class="error-card">
        <h3>Error</h3>
        <p>{{ error }}</p>
        <button class="retry-btn" (click)="loadProfile()">Try Again</button>
      </div>
    </div>

    <!-- Profile Page -->
    <div class="profile-page" *ngIf="profile">

      <!-- Profile Header -->
      <div class="profile-header">
        <div class="header-info">
          <p class="header-label">My Profile</p>
          <h1 class="header-name">{{ profile.fullName }}</h1>
          <div class="header-badges">
            <span class="hbadge dept-badge">{{ profile.departmentName }}</span>
            <span class="hbadge student-badge">Student</span>
          </div>
        </div>
      </div>

      <!-- Cards Grid -->
      <div class="cards-grid">

        <!-- Personal Info Card -->
        <div class="card info-card">
          <div class="card-title">Personal Information</div>
          <div class="info-list">
            <div class="info-row">
              <div class="info-body">
                <span class="info-lbl">Full Name</span>
                <span class="info-val">{{ profile.fullName }}</span>
              </div>
            </div>
            <div class="info-row">
              <div class="info-body">
                <span class="info-lbl">Email Address</span>
                <span class="info-val">{{ profile.email }}</span>
              </div>
            </div>
            <div class="info-row">
              <div class="info-body">
                <span class="info-lbl">Age</span>
                <span class="info-val">{{ profile.age }} years old</span>
              </div>
            </div>
            <div class="info-row">
              <div class="info-body">
                <span class="info-lbl">Address</span>
                <span class="info-val">{{ profile.address || '—' }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Department Card -->
        <div class="card dept-card">
          <div class="card-title">Department</div>
          <div class="dept-body">
            <div class="dept-details">
              <h2 class="dept-name">{{ profile.departmentName }}</h2>
              <p class="dept-desc" *ngIf="profile.departmentDescription">{{ profile.departmentDescription }}</p>
              <div class="dept-chips">
                <span class="chip location-chip" *ngIf="profile.departmentLocation">
                  Location: {{ profile.departmentLocation }}
                </span>
                <span class="chip courses-chip">
                  Courses: {{ profile.courses?.length || 0 }}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    .loading-screen { padding: 40px; text-align: center; }
    .error-screen { padding: 40px; text-align: center; }
    .error-card { border: 1px solid #dc2626; padding: 20px; background: #fef2f2; color: #dc2626; max-width: 400px; margin: 0 auto; border-radius: 4px; }
    .retry-btn { padding: 8px 16px; border: 1px solid #dc2626; background: white; color: #dc2626; cursor: pointer; font-weight: 600; border-radius: 4px; }

    .profile-page { max-width: 860px; margin: 0 auto; padding-top: 20px; }

    .profile-header { padding: 32px; background: white; border-radius: 8px; border: 1px solid #e5e7eb; margin-bottom: 24px; }
    .header-label { font-size: 14px; font-weight: 600; text-transform: uppercase; color: #666; margin: 0 0 8px 0; letter-spacing: 1px; }
    .header-name { font-size: 32px; font-weight: 800; color: #000; margin: 0 0 16px 0; }
    
    .header-badges { display: flex; gap: 8px; }
    .hbadge { padding: 4px 12px; border-radius: 4px; font-size: 13px; font-weight: 600; background: #f9fafb; border: 1px solid #e5e7eb; color: #000; }

    .cards-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .card { background: white; border-radius: 8px; border: 1px solid #e5e7eb; padding: 24px; }

    .card-title { font-size: 14px; font-weight: 700; color: #000; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 20px; border-bottom: 1px solid #e5e7eb; padding-bottom: 12px; }
    
    .info-list { display: flex; flex-direction: column; gap: 16px; }
    .info-row { display: flex; align-items: center; border-bottom: 1px dashed #e5e7eb; padding-bottom: 12px; }
    .info-row:last-child { border-bottom: none; padding-bottom: 0; }
    .info-body { display: flex; flex-direction: column; gap: 4px; }
    .info-lbl { font-size: 12px; font-weight: 600; text-transform: uppercase; color: #666; }
    .info-val { font-size: 15px; font-weight: 600; color: #000; }

    .dept-name { font-size: 20px; font-weight: 700; color: #000; margin: 0 0 8px 0; }
    .dept-desc { font-size: 14px; color: #666; margin: 0 0 16px 0; line-height: 1.5; }
    
    .dept-chips { display: flex; flex-direction: column; gap: 8px; }
    .chip { font-size: 13px; color: #666; }

    @media (max-width: 768px) {
      .cards-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class StudentProfileComponent implements OnInit {
  profile: StudentProfile | null = null;
  error = '';

  constructor(
    private studentService: StudentService,
    private auth: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    if (this.auth.isAdmin()) { this.router.navigate(['/dashboard']); return; }
    this.loadProfile();
  }

  loadProfile(): void {
    this.error = '';
    this.cdr.detectChanges();
    this.studentService.getMyProfile().subscribe({
      next: (data) => { this.profile = data; this.cdr.detectChanges(); },
      error: (err) => { this.error = err.error?.message || 'Failed to load your profile. Please try again.'; this.cdr.detectChanges(); }
    });
  }

  getInitials(): string {
    return (this.profile?.fullName || '').split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  }
}
