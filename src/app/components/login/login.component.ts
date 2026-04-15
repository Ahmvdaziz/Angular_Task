import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="login-page">
      <div class="login-box">

        <h2>Welcome Back </h2>
        <p class="subtitle">Login to your account</p>

        <div class="alert error" *ngIf="error">
          {{ error }}
        </div>

        <form (ngSubmit)="onLogin()">

          <div class="input-group">
            <input 
              type="email"
              [(ngModel)]="email"
              name="email"
              required
            >
            <label>Email</label>
          </div>

          <div class="input-group">
            <input 
              [type]="showPw ? 'text' : 'password'"
              [(ngModel)]="password"
              name="password"
              required
            >
            <label>Password</label>

            <span class="toggle" (click)="showPw=!showPw">
              👁
            </span>
          </div>

          <button type="submit" [disabled]="loading">
            {{ loading ? 'Loading...' : 'Login' }}
          </button>

        </form>

        <p class="signup">
          Don't have an account?
          <a routerLink="/register">Sign up</a>
        </p>

      </div>
    </div>
  `,
  styles: [`
    .login-page {
      height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      background: linear-gradient(135deg, #1e293b, #0f172a);
    }

    .login-box {
      width: 350px;
      background: white;
      padding: 40px 30px;
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
      text-align: center;
    }

    h2 {
      margin-bottom: 5px;
    }

    .subtitle {
      color: #666;
      font-size: 14px;
      margin-bottom: 25px;
    }

    .alert {
      padding: 10px;
      margin-bottom: 15px;
      border-radius: 6px;
      font-size: 13px;
      background: #fee2e2;
      color: #991b1b;
    }

    .input-group {
      position: relative;
      margin-bottom: 20px;
    }

    .input-group input {
      width: 100%;
      padding: 12px;
      border: 1px solid #ccc;
      border-radius: 6px;
      outline: none;
    }

    .input-group label {
      position: absolute;
      left: 10px;
      top: 50%;
      transform: translateY(-50%);
      background: white;
      padding: 0 5px;
      color: #888;
      font-size: 13px;
      transition: 0.3s;
    }

    .input-group input:focus + label,
    .input-group input:valid + label {
      top: -8px;
      font-size: 11px;
      color: #000;
    }

    .toggle {
      position: absolute;
      right: 10px;
      top: 50%;
      transform: translateY(-50%);
      cursor: pointer;
    }

    button {
      width: 100%;
      padding: 12px;
      border: none;
      background: #000;
      color: white;
      border-radius: 6px;
      cursor: pointer;
      font-weight: bold;
    }

    button:disabled {
      opacity: 0.6;
    }

    .signup {
      margin-top: 15px;
      font-size: 13px;
    }

    .signup a {
      color: #0c0c0c;
      font-weight: bold;
      text-decoration: none;
    }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';
  loading = false;
  showPw = false;

  constructor(private auth: AuthService, private router: Router) {
    if (auth.isAuthenticated()) {
      router.navigate([auth.isAdmin() ? '/dashboard' : '/student-home']);
    }
  }

  onLogin(): void {
    this.error = '';
    this.loading = true;

    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: (res) => {
        this.loading = false;
        this.router.navigate([
          res.role === 'Admin' ? '/dashboard' : '/student-home'
        ]);
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Invalid email or password';
      }
    });
  }
}