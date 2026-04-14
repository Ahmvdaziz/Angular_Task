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
      <div class="loading-card">
        <div class="loading-spinner"></div>
        <p>Loading your profile…</p>
      </div>
    </div>

    <!-- Error -->
    <div class="error-screen" *ngIf="error">
      <div class="error-card">
        <div class="error-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
        </div>
        <h3>Oops, something went wrong</h3>
        <p>{{ error }}</p>
        <button class="retry-btn" (click)="loadProfile()">Try Again</button>
      </div>
    </div>

    <!-- Profile Page -->
    <div class="profile-page" *ngIf="profile">

      <!-- Profile Header -->
      <div class="profile-header">
        <div class="avatar-wrap">
          <div class="avatar">{{ getInitials() }}</div>
          <div class="avatar-ring"></div>
        </div>
        <div class="header-info">
          <p class="header-label">My Profile</p>
          <h1 class="header-name">{{ profile.fullName }}</h1>
          <div class="header-badges">
            <span class="hbadge dept-badge">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
              {{ profile.departmentName }}
            </span>
            <span class="hbadge student-badge">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="8" r="4"/><path d="M6 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/></svg>
              Student
            </span>
          </div>
        </div>
      </div>

      <!-- Cards Grid -->
      <div class="cards-grid">

        <!-- Personal Info Card -->
        <div class="card info-card">
          <div class="card-title">
            <div class="card-title-icon blue">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M6 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/></svg>
            </div>
            Personal Information
          </div>
          <div class="info-list">
            <div class="info-row">
              <div class="info-icon blue"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>
              <div class="info-body">
                <span class="info-lbl">Full Name</span>
                <span class="info-val">{{ profile.fullName }}</span>
              </div>
            </div>
            <div class="info-row">
              <div class="info-icon purple"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg></div>
              <div class="info-body">
                <span class="info-lbl">Email Address</span>
                <span class="info-val">{{ profile.email }}</span>
              </div>
            </div>
            <div class="info-row">
              <div class="info-icon amber"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div>
              <div class="info-body">
                <span class="info-lbl">Age</span>
                <span class="info-val">{{ profile.age }} years old</span>
              </div>
            </div>
            <div class="info-row">
              <div class="info-icon green"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg></div>
              <div class="info-body">
                <span class="info-lbl">Address</span>
                <span class="info-val">{{ profile.address || '—' }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Department Card -->
        <div class="card dept-card">
          <div class="card-title">
            <div class="card-title-icon green">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
            </div>
            Department
          </div>
          <div class="dept-body">
            <div class="dept-icon-wrap">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            </div>
            <div class="dept-details">
              <h2 class="dept-name">{{ profile.departmentName }}</h2>
              <p class="dept-desc" *ngIf="profile.departmentDescription">{{ profile.departmentDescription }}</p>
              <div class="dept-chips">
                <span class="chip location-chip" *ngIf="profile.departmentLocation">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  {{ profile.departmentLocation }}
                </span>
                <span class="chip courses-chip">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                  {{ profile.courses?.length || 0 }} courses
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    @keyframes fadeInUp  { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
    @keyframes cardIn    { from{opacity:0;transform:translateY(16px) scale(0.98)} to{opacity:1;transform:translateY(0) scale(1)} }
    @keyframes avatarIn  { from{opacity:0;transform:scale(0.7)} to{opacity:1;transform:scale(1)} }
    @keyframes spin      { to{transform:rotate(360deg)} }
    @keyframes ringPulse { 0%,100%{transform:scale(1);opacity:0.5} 50%{transform:scale(1.12);opacity:0.25} }

    /* ── Loading ── */
    .loading-screen { display:flex; align-items:center; justify-content:center; min-height:60vh; }
    .loading-card { display:flex; flex-direction:column; align-items:center; gap:16px; padding:40px 56px; background:var(--bg-surface); border-radius:20px; border:1px solid var(--border-color); }
    .loading-spinner { width:44px; height:44px; border:3px solid var(--border-color); border-top-color:var(--accent); border-radius:50%; animation:spin 0.7s linear infinite; }
    .loading-card p { font-size:14px; color:var(--text-secondary); font-weight:500; }

    /* ── Error ── */
    .error-screen { display:flex; align-items:center; justify-content:center; min-height:60vh; }
    .error-card { text-align:center; padding:48px; background:var(--bg-surface); border-radius:20px; border:1px solid #fecaca; max-width:380px; }
    .error-icon { width:60px; height:60px; border-radius:50%; background:var(--danger-bg); color:var(--danger); display:flex; align-items:center; justify-content:center; margin:0 auto 16px; }
    .error-card h3 { font-size:18px; font-weight:700; color:var(--text-primary); margin-bottom:8px; }
    .error-card p { color:var(--text-secondary); font-size:14px; margin-bottom:20px; }
    .retry-btn { padding:10px 24px; border-radius:12px; border:none; background:var(--accent-gradient); color:white; font-weight:600; cursor:pointer; font-size:14px; font-family:inherit; }

    /* ── Page ── */
    .profile-page { max-width: 860px; margin: 0 auto; }

    /* ── Header ── */
    .profile-header { display:flex; align-items:center; gap:28px; padding:40px 44px; background:var(--bg-surface); border-radius:20px; border:1px solid var(--border-color); margin-bottom:24px; animation:fadeInUp 0.45s cubic-bezier(0.22,1,0.36,1) both; position:relative; overflow:hidden; }
    .profile-header::before { content:''; position:absolute; top:0; left:0; right:0; height:4px; background:var(--accent-gradient); }
    .avatar-wrap { position:relative; flex-shrink:0; }
    .avatar { width:84px; height:84px; border-radius:22px; background:var(--accent-gradient); color:white; display:flex; align-items:center; justify-content:center; font-size:28px; font-weight:800; animation:avatarIn 0.5s 0.1s cubic-bezier(0.34,1.56,0.64,1) both; box-shadow:0 8px 28px var(--accent-shadow); position:relative; z-index:1; }
    .avatar-ring { position:absolute; inset:-6px; border-radius:28px; border:2px solid rgba(99,102,241,0.25); animation:ringPulse 3s ease-in-out infinite; }
    .header-label { font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:var(--text-muted); margin-bottom:6px; animation:fadeInUp 0.4s 0.15s both; }
    .header-name { font-size:32px; font-weight:800; color:var(--text-primary); letter-spacing:-0.8px; margin-bottom:14px; animation:fadeInUp 0.4s 0.2s both; }
    .header-badges { display:flex; flex-wrap:wrap; gap:8px; animation:fadeInUp 0.4s 0.28s both; }
    .hbadge { display:inline-flex; align-items:center; gap:6px; padding:6px 14px; border-radius:20px; font-size:13px; font-weight:600; }
    .dept-badge { background:rgba(16,185,129,0.1); color:#059669; border:1px solid rgba(16,185,129,0.2); }
    .student-badge { background:var(--accent-bg); color:var(--accent); border:1px solid rgba(99,102,241,0.2); }

    /* ── Cards Grid ── */
    .cards-grid { display:grid; grid-template-columns:1fr 1fr; gap:20px; }
    .card { background:var(--bg-surface); border-radius:18px; border:1px solid var(--border-color); padding:28px; animation:cardIn 0.45s cubic-bezier(0.22,1,0.36,1) both; }
    .info-card { animation-delay:0.08s; }
    .dept-card { animation-delay:0.15s; }
    .card:hover { box-shadow:0 8px 32px rgba(0,0,0,0.07); }

    /* ── Card Title ── */
    .card-title { display:flex; align-items:center; gap:10px; font-size:13px; font-weight:700; color:var(--text-secondary); text-transform:uppercase; letter-spacing:0.7px; margin-bottom:22px; }
    .card-title-icon { width:30px; height:30px; border-radius:9px; display:flex; align-items:center; justify-content:center; }
    .card-title-icon.blue   { background:rgba(99,102,241,0.12); color:var(--accent); }
    .card-title-icon.green  { background:rgba(16,185,129,0.12); color:#059669; }

    /* ── Info List ── */
    .info-list { display:flex; flex-direction:column; gap:2px; }
    .info-row { display:flex; align-items:center; gap:14px; padding:13px 0; border-bottom:1px solid var(--border-color); transition:background 0.15s; border-radius:8px; padding-left:4px; }
    .info-row:last-child { border-bottom:none; }
    .info-row:hover { background:var(--hover-bg); padding-left:8px; }
    .info-icon { width:36px; height:36px; border-radius:10px; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
    .info-icon.blue   { background:rgba(99,102,241,0.1);  color:var(--accent); }
    .info-icon.purple { background:rgba(124,58,237,0.1);  color:#7c3aed; }
    .info-icon.green  { background:rgba(16,185,129,0.1);  color:#059669; }
    .info-icon.amber  { background:rgba(245,158,11,0.1);  color:#d97706; }
    .info-body { display:flex; flex-direction:column; gap:2px; }
    .info-lbl { font-size:11px; font-weight:600; text-transform:uppercase; letter-spacing:0.5px; color:var(--text-muted); }
    .info-val { font-size:14px; font-weight:600; color:var(--text-primary); }

    /* ── Department Card ── */
    .dept-body { display:flex; gap:18px; align-items:flex-start; }
    .dept-icon-wrap { width:60px; height:60px; border-radius:16px; background:rgba(16,185,129,0.1); color:#059669; display:flex; align-items:center; justify-content:center; flex-shrink:0; transition:transform 0.2s; }
    .dept-card:hover .dept-icon-wrap { transform:scale(1.05) rotate(-3deg); }
    .dept-details { flex:1; }
    .dept-name { font-size:20px; font-weight:800; color:var(--text-primary); letter-spacing:-0.4px; margin-bottom:6px; }
    .dept-desc { font-size:13px; color:var(--text-secondary); line-height:1.6; margin-bottom:12px; }
    .dept-chips { display:flex; flex-wrap:wrap; gap:8px; }
    .chip { display:inline-flex; align-items:center; gap:5px; padding:4px 12px; border-radius:20px; font-size:12px; font-weight:500; }
    .location-chip { background:var(--bg-primary); color:var(--text-secondary); border:1px solid var(--border-color); }
    .courses-chip { background:var(--accent-bg); color:var(--accent); border:1px solid rgba(99,102,241,0.2); }

    @media (max-width: 768px) {
      .cards-grid { grid-template-columns: 1fr; }
      .profile-header { flex-direction: column; align-items: flex-start; padding: 28px 24px; gap: 20px; }
      .header-name { font-size: 26px; }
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
