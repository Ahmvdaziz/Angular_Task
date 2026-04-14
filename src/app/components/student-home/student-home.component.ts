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
      <div class="loading-card">
        <div class="spin-ring"></div>
        <p>Loading your dashboard…</p>
      </div>
    </div>

    <!-- Error -->
    <div class="error-screen" *ngIf="error">
      <div class="error-box">
        <div class="error-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        <h3>Couldn't load your dashboard</h3>
        <p>{{ error }}</p>
        <button class="btn-retry" (click)="load()">Retry</button>
      </div>
    </div>

    <!-- Home Page -->
    <div class="home" *ngIf="profile">

      <!-- ── Welcome Hero ── -->
      <div class="hero">
        <div class="hero-bg">
          <div class="orb o1"></div>
          <div class="orb o2"></div>
          <div class="orb o3"></div>
        </div>
        <div class="hero-inner">
          <div class="hero-text">
            <span class="time-tag">{{ greeting }}</span>
            <h1>{{ profile.fullName }}<span class="wave"> 👋</span></h1>
            <p class="hero-sub">Welcome back to your ITI Portal. Here's everything about your department.</p>
            <div class="hero-chips">
              <div class="chip chip-dept">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
                {{ profile.departmentName }}
              </div>
              <div class="chip chip-courses">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                {{ profile.courses?.length || 0 }} Courses
              </div>
            </div>
          </div>
          <div class="hero-avatar">{{ initials }}</div>
        </div>
      </div>

      <!-- ── Stats Row ── -->
      <div class="stats-row">
        <div class="stat-tile" style="animation-delay:.06s">
          <div class="stat-icon-wrap blue">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
          </div>
          <div class="stat-text">
            <span class="stat-num">{{ profile.courses?.length || 0 }}</span>
            <span class="stat-lbl">Total Courses</span>
          </div>
        </div>
        <div class="stat-tile" style="animation-delay:.12s">
          <div class="stat-icon-wrap green">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          </div>
          <div class="stat-text">
            <span class="stat-num dept-num">{{ profile.departmentName }}</span>
            <span class="stat-lbl">Department</span>
          </div>
        </div>
        <div class="stat-tile" style="animation-delay:.18s">
          <div class="stat-icon-wrap purple">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
          <div class="stat-text">
            <span class="stat-num">{{ totalHours }}</span>
            <span class="stat-lbl">Total Hours</span>
          </div>
        </div>
      </div>

      <!-- ── Department Section ── -->
      <div class="section" style="animation-delay:.22s">
        <div class="section-header">
          <div class="section-title">
            <div class="section-icon green-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            </div>
            <h2>Your Department</h2>
          </div>
        </div>
        <div class="dept-banner">
          <div class="dept-banner-left">
            <div class="dept-big-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            </div>
            <div>
              <h3 class="dept-banner-name">{{ profile.departmentName }}</h3>
              <p class="dept-banner-desc">{{ profile.departmentDescription || 'No description provided for this department.' }}</p>
              <div class="dept-tags">
                <span class="dtag" *ngIf="profile.departmentLocation">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  {{ profile.departmentLocation }}
                </span>
                <span class="dtag courses-dtag">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                  {{ profile.courses?.length || 0 }} courses
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ── Courses Section ── -->
      <div class="section" style="animation-delay:.3s">
        <div class="section-header">
          <div class="section-title">
            <div class="section-icon purple-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
            </div>
            <h2>Department Courses</h2>
          </div>
          <span class="courses-count-badge">{{ profile.courses?.length || 0 }} courses</span>
        </div>

        <div class="courses-grid" *ngIf="profile.courses?.length">
          <div class="course-card" *ngFor="let c of profile.courses; let i = index"
               [style.animation-delay]="(0.32 + i * 0.05) + 's'">
            <div class="course-card-top">
              <div class="course-num">{{ i + 1 }}</div>
              <div class="course-card-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
              </div>
            </div>
            <h4 class="course-card-name">{{ c.name }}</h4>
            <div class="course-card-dur">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              {{ c.duration }} hours
            </div>
          </div>
        </div>

        <div class="no-courses" *ngIf="!profile.courses?.length">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
          <p>No courses in your department yet.</p>
        </div>
      </div>

    </div>
  `,
  styles: [`
    @keyframes fadeInUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
    @keyframes heroIn   { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
    @keyframes avatarIn { from{opacity:0;transform:scale(0.5) rotate(-15deg)} to{opacity:1;transform:scale(1) rotate(0)} }
    @keyframes tileIn   { from{opacity:0;transform:translateY(14px) scale(0.97)} to{opacity:1;transform:translateY(0) scale(1)} }
    @keyframes spin     { to{transform:rotate(360deg)} }
    @keyframes float    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-14px)} }
    @keyframes pulse    { 0%,100%{opacity:.5;transform:scale(1)} 50%{opacity:1;transform:scale(1.06)} }
    @keyframes gradShift{ 0%,100%{background-position:0% 50%} 50%{background-position:100% 50%} }
    @keyframes cardIn   { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
    @keyframes wave     { 0%,100%{transform:rotate(0deg)} 25%{transform:rotate(18deg)} 75%{transform:rotate(-8deg)} }

    /* Loading */
    .loading-screen { display:flex;align-items:center;justify-content:center;min-height:60vh; }
    .loading-card { display:flex;flex-direction:column;align-items:center;gap:16px;padding:40px 60px;background:var(--bg-surface);border-radius:var(--radius-xl);border:1px solid var(--border-color);box-shadow:var(--shadow-md); }
    .spin-ring { width:44px;height:44px;border:3px solid var(--border-color);border-top-color:var(--accent);border-radius:50%;animation:spin 0.7s linear infinite; }
    .loading-card p { font-size:14px;color:var(--text-secondary);font-weight:500; }

    /* Error */
    .error-screen { display:flex;align-items:center;justify-content:center;min-height:60vh; }
    .error-box { text-align:center;padding:48px;background:var(--bg-surface);border-radius:var(--radius-xl);border:1px solid #fecaca;max-width:360px; }
    .error-icon { width:58px;height:58px;border-radius:50%;background:var(--danger-bg);color:var(--danger);display:flex;align-items:center;justify-content:center;margin:0 auto 16px; }
    .error-box h3 { font-size:18px;font-weight:700;margin-bottom:8px; }
    .error-box p { color:var(--text-secondary);font-size:14px;margin-bottom:20px; }
    .btn-retry { padding:10px 24px;border-radius:var(--radius-md);border:none;background:var(--accent-gradient);color:white;font-weight:600;cursor:pointer;font-size:14px;font-family:inherit; }

    /* Page */
    .home { max-width:1060px;margin:0 auto; }

    /* Hero */
    .hero { position:relative;border-radius:var(--radius-xl);overflow:hidden;margin-bottom:24px;padding:46px 48px;animation:heroIn 0.5s cubic-bezier(0.22,1,0.36,1) both; }
    .hero-bg { position:absolute;inset:0;background:linear-gradient(135deg,#4f46e5 0%,#7c3aed 50%,#a78bfa 100%);background-size:200% 200%;animation:gradShift 8s ease infinite; }
    .orb { position:absolute;border-radius:50%; }
    .o1 { width:340px;height:340px;top:-100px;right:-80px;background:rgba(255,255,255,0.06);animation:float 7s ease-in-out infinite; }
    .o2 { width:180px;height:180px;bottom:-50px;left:8%;background:rgba(255,255,255,0.04);animation:float 9s 2s ease-in-out infinite; }
    .o3 { width:90px;height:90px;top:25%;left:42%;background:rgba(255,255,255,0.05);animation:pulse 5s ease-in-out infinite; }
    .hero-inner { position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:24px;color:white; }
    .hero-text { flex:1; }
    .time-tag { display:inline-block;padding:5px 14px;background:rgba(255,255,255,0.18);border-radius:20px;font-size:12px;font-weight:700;letter-spacing:1px;margin-bottom:14px;backdrop-filter:blur(8px);animation:fadeInUp 0.4s 0.15s both; }
    .hero-text h1 { font-size:38px;font-weight:800;letter-spacing:-1px;margin-bottom:8px;animation:fadeInUp 0.4s 0.2s both; }
    .wave { display:inline-block;animation:wave 2s ease-in-out infinite; }
    .hero-sub { font-size:15px;opacity:.82;margin-bottom:22px;animation:fadeInUp 0.4s 0.25s both;max-width:480px;line-height:1.6; }
    .hero-chips { display:flex;flex-wrap:wrap;gap:8px;animation:fadeInUp 0.4s 0.3s both; }
    .chip { display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:20px;font-size:13px;font-weight:600;backdrop-filter:blur(10px); }
    .chip-dept    { background:rgba(255,255,255,0.18); }
    .chip-courses { background:rgba(255,255,255,0.12); }
    .hero-avatar { width:92px;height:92px;border-radius:22px;background:rgba(255,255,255,0.2);backdrop-filter:blur(12px);border:2px solid rgba(255,255,255,0.35);display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:800;color:white;flex-shrink:0;animation:avatarIn 0.5s 0.1s cubic-bezier(0.34,1.56,0.64,1) both;box-shadow:0 8px 32px rgba(0,0,0,0.18); }

    /* Stats Row */
    .stats-row { display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:24px; }
    .stat-tile { display:flex;align-items:center;gap:16px;padding:22px 20px;background:var(--bg-surface);border-radius:var(--radius-lg);border:1px solid var(--border-color);box-shadow:var(--shadow-sm);transition:all 0.22s;animation:tileIn 0.4s ease-out both; }
    .stat-tile:hover { transform:translateY(-3px);box-shadow:var(--shadow-md);border-color:rgba(99,102,241,0.2); }
    .stat-icon-wrap { width:46px;height:46px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:transform 0.2s; }
    .stat-tile:hover .stat-icon-wrap { transform:scale(1.08) rotate(-4deg); }
    .blue   { background:linear-gradient(135deg,rgba(99,102,241,.14),rgba(99,102,241,.07));color:var(--accent); }
    .green  { background:linear-gradient(135deg,rgba(16,185,129,.14),rgba(16,185,129,.07));color:#059669; }
    .purple { background:linear-gradient(135deg,rgba(124,58,237,.14),rgba(124,58,237,.07));color:#7c3aed; }
    .stat-text { display:flex;flex-direction:column;gap:2px;overflow:hidden; }
    .stat-num { font-size:26px;font-weight:800;color:var(--text-primary);letter-spacing:-0.5px;line-height:1; }
    .dept-num { font-size:15px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }
    .stat-lbl { font-size:12px;color:var(--text-secondary);font-weight:500; }

    /* Sections */
    .section { background:var(--bg-surface);border-radius:var(--radius-lg);border:1px solid var(--border-color);padding:28px;margin-bottom:20px;box-shadow:var(--shadow-sm);animation:cardIn 0.45s ease-out both; }
    .section-header { display:flex;justify-content:space-between;align-items:center;margin-bottom:22px; }
    .section-title { display:flex;align-items:center;gap:12px; }
    .section-title h2 { font-size:17px;font-weight:700;color:var(--text-primary);letter-spacing:-0.3px; }
    .section-icon { width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center; }
    .green-icon  { background:rgba(16,185,129,.12); color:#059669; }
    .purple-icon { background:rgba(124,58,237,.12); color:#7c3aed; }

    /* Department Banner */
    .dept-banner { display:flex;align-items:flex-start;gap:20px; }
    .dept-banner-left { display:flex;gap:18px;align-items:flex-start;flex:1; }
    .dept-big-icon { width:56px;height:56px;border-radius:14px;background:linear-gradient(135deg,rgba(16,185,129,.15),rgba(16,185,129,.07));color:#059669;display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:transform 0.2s; }
    .section:hover .dept-big-icon { transform:scale(1.06) rotate(-4deg); }
    .dept-banner-name { font-size:20px;font-weight:800;color:var(--text-primary);letter-spacing:-0.4px;margin-bottom:6px; }
    .dept-banner-desc { font-size:13px;color:var(--text-secondary);line-height:1.6;margin-bottom:12px; }
    .dept-tags { display:flex;flex-wrap:wrap;gap:8px; }
    .dtag { display:inline-flex;align-items:center;gap:5px;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:500;background:var(--bg-primary);color:var(--text-secondary);border:1px solid var(--border-color); }
    .courses-dtag { color:var(--accent);background:var(--accent-bg);border-color:rgba(99,102,241,.2); }

    /* Courses */
    .courses-count-badge { font-size:12px;font-weight:600;color:var(--accent);background:var(--accent-bg);padding:4px 14px;border-radius:20px; }
    .courses-grid { display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px; }
    .course-card { background:var(--bg-primary);border-radius:var(--radius-md);border:1px solid var(--border-color);padding:18px;transition:all 0.22s;position:relative;overflow:hidden;animation:tileIn 0.35s ease-out both; }
    .course-card::after { content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--accent-gradient);transform:scaleY(0);transition:transform 0.2s;border-radius:2px; }
    .course-card:hover { border-color:rgba(99,102,241,.3);background:white;box-shadow:0 4px 16px var(--accent-ring);transform:translateY(-3px); }
    .course-card:hover::after { transform:scaleY(1); }
    .course-card-top { display:flex;align-items:center;justify-content:space-between;margin-bottom:12px; }
    .course-num { font-size:22px;font-weight:800;color:rgba(99,102,241,.18);letter-spacing:-1px; }
    .course-card-icon { width:36px;height:36px;border-radius:9px;background:linear-gradient(135deg,rgba(124,58,237,.14),rgba(124,58,237,.07));color:#7c3aed;display:flex;align-items:center;justify-content:center;transition:transform 0.2s; }
    .course-card:hover .course-card-icon { transform:scale(1.1); }
    .course-card-name { font-size:14px;font-weight:700;color:var(--text-primary);margin-bottom:8px;line-height:1.4; }
    .course-card-dur { display:inline-flex;align-items:center;gap:4px;font-size:12px;color:var(--text-secondary);background:var(--bg-primary);padding:3px 10px;border-radius:12px;border:1px solid var(--border-color); }
    .no-courses { display:flex;flex-direction:column;align-items:center;gap:12px;padding:48px 24px;color:var(--text-muted); }
    .no-courses p { font-size:14px; }

    @media (max-width: 768px) {
      .hero { padding:32px 24px; }
      .hero-text h1 { font-size:28px; }
      .hero-inner { flex-direction:column-reverse;align-items:flex-start; }
      .hero-avatar { width:72px;height:72px;font-size:24px; }
      .stats-row { grid-template-columns:1fr; }
    }
  `]
})
export class StudentHomeComponent implements OnInit {
  profile: StudentProfile | null = null;
  error = '';
  greeting = '';
  initials = '';
  totalHours = 0;

  constructor(
    private studentService: StudentService,
    private auth: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const h = new Date().getHours();
    this.greeting = h < 12 ? '☀️ Good Morning' : h < 17 ? '🌤 Good Afternoon' : '🌙 Good Evening';
    this.load();
  }

  load(): void {
    this.error = '';
    this.cdr.detectChanges();
    this.studentService.getMyProfile().subscribe({
      next: data => {
        this.profile = data;
        this.initials = (data.fullName || '').split(' ').map((n: string) => n[0]).join('').toUpperCase().substring(0, 2);
        this.totalHours = (data.courses || []).reduce((sum: number, c: any) => sum + (c.duration || 0), 0);
        this.cdr.detectChanges();
      },
      error: err => {
        this.error = err.error?.message || 'Failed to load your dashboard.';
        this.cdr.detectChanges();
      }
    });
  }
}
