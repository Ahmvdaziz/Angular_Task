import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="nav" *ngIf="auth.isAuthenticated()">
      <div class="nav-inner">
        <div class="nav-left">
          <a [routerLink]="auth.isAdmin() ? '/dashboard' : '/student-home'" class="logo">
            <div class="logo-mark">S</div>
            <span class="logo-text">ITI Portal</span>
          </a>
          <div class="nav-links" *ngIf="auth.isAdmin()">
            <a routerLink="/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Dashboard</a>
            <a routerLink="/students" routerLinkActive="active">Students</a>
            <a routerLink="/departments" routerLinkActive="active">Departments</a>
            <a routerLink="/courses" routerLinkActive="active">Courses</a>
          </div>
          <div class="nav-links" *ngIf="auth.isStudent()">
            <a routerLink="/student-home" routerLinkActive="active">Home</a>
            <a routerLink="/student-profile" routerLinkActive="active">Profile</a>
          </div>
        </div>
        <div class="nav-right">
          <div class="user-pill">
            <div class="user-avatar">{{ getInitials() }}</div>
            <div class="user-meta">
              <span class="user-name">{{ auth.getStoredName() }}</span>
              <span class="user-role">{{ auth.getRole() }}</span>
            </div>
          </div>
          <button class="btn-logout" (click)="logout()" title="Logout">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          </button>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .nav { border-bottom: 1px solid var(--border-color); position: sticky; top: 0; z-index: 100; background: white; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    .nav-inner { max-width: 1400px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; height: 60px; padding: 0 24px; }
    .nav-left { display: flex; align-items: center; gap: 32px; }
    .logo { display: flex; align-items: center; gap: 10px; text-decoration: none; transition: opacity 0.15s; }
    .logo:hover { opacity: 0.8; }
    .logo-mark { width: 32px; height: 32px; border-radius: 6px; background: var(--accent); color: white; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 15px; }
    .logo-text { font-weight: 600; font-size: 16px; color: var(--text-primary); }
    .nav-links { display: flex; gap: 4px; }
    .nav-links a { padding: 6px 12px; border-radius: var(--radius-sm); text-decoration: none; color: var(--text-secondary); font-size: 13px; font-weight: 500; transition: all 0.15s; }
    .nav-links a:hover { color: var(--accent); background: var(--hover-bg); }
    .nav-links a.active { color: var(--accent); background: var(--accent-bg); font-weight: 600; }
    .nav-right { display: flex; align-items: center; gap: 12px; }
    .user-pill { display: flex; align-items: center; gap: 8px; padding: 4px 8px 4px 4px; border-radius: 20px; background: var(--hover-bg); border: 1px solid var(--border-color); }
    .user-avatar { width: 28px; height: 28px; border-radius: 50%; background: var(--accent); color: white; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; }
    .user-meta { display: flex; flex-direction: column; }
    .user-name { font-size: 12px; font-weight: 600; color: var(--text-primary); }
    .user-role { font-size: 10px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.3px; }
    .btn-logout { width: 32px; height: 32px; border-radius: 6px; border: 1px solid var(--border-color); background: white; color: var(--text-secondary); cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.15s; }
    .btn-logout:hover { background: var(--danger-bg); border-color: #fecaca; color: var(--danger); }
    @media (max-width: 768px) { .nav-inner { padding: 0 16px; } .user-meta { display: none; } }
  `]
})
export class NavbarComponent {
  constructor(public auth: AuthService, private router: Router) {}
  getInitials(): string { return (this.auth.getStoredName() || '').split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2); }
  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
