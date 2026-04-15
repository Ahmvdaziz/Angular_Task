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
            <div class="logo-mark">ITI</div>
            <span class="logo-text">Portal</span>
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
            <div class="user-meta">
              <span class="user-name">{{ auth.getStoredName() }}</span>
              <span class="user-role">{{ auth.getRole() }}</span>
            </div>
          </div>
          <button class="btn-logout" (click)="logout()" title="Logout">
            Logout
          </button>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .nav { border-bottom: 1px solid #e5e7eb; position: sticky; top: 0; z-index: 100; background: white; }
    .nav-inner { max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; height: 60px; padding: 0 24px; }
    .nav-left { display: flex; align-items: center; gap: 32px; }
    .logo { display: flex; align-items: center; gap: 8px; text-decoration: none; }
    .logo-mark { padding: 4px 8px; background: #000; color: white; font-weight: 700; font-size: 13px; border-radius: 4px; }
    .logo-text { font-weight: 600; font-size: 15px; color: #000; }
    .nav-links { display: flex; gap: 8px; }
    .nav-links a { padding: 6px 12px; text-decoration: none; color: #666; font-size: 14px; font-weight: 500; border-radius: 4px; }
    .nav-links a:hover { color: #000; background: #f3f4f6; }
    .nav-links a.active { color: #000; background: #f3f4f6; font-weight: 600; }
    .nav-right { display: flex; align-items: center; gap: 16px; }
    .user-pill { display: flex; align-items: center; text-align: right; }
    .user-meta { display: flex; flex-direction: column; }
    .user-name { font-size: 13px; font-weight: 600; color: #000; }
    .user-role { font-size: 11px; color: #666; text-transform: uppercase; letter-spacing: 0.5px; }
    .btn-logout { padding: 6px 12px; border: 1px solid #e5e7eb; border-radius: 4px; background: white; color: #000; font-size: 13px; font-weight: 500; cursor: pointer; }
    .btn-logout:hover { background: #f3f4f6; }
    @media (max-width: 768px) { .nav-inner { padding: 0 16px; } .user-meta { display: none; } }
  `]
})
export class NavbarComponent {
  constructor(public auth: AuthService, private router: Router) {}
  getInitials(): string { return (this.auth.getStoredName() || '').split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2); }
  logout(): void { this.auth.logout(); this.router.navigate(['/login']); }
}
