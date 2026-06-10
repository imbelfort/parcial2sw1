import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="app-menu" *ngIf="auth.isAuthenticated()">
      <div class="brand">
        <div class="dot animate-pulse-subtle"></div>
        <span class="brand-text">SWP1<span class="brand-accent">.flow</span></span>
      </div>

      <nav>
        <a routerLink="/dashboard" routerLinkActive="active">
          <span class="nav-dot"></span>
          Dashboard
        </a>
        <a *ngIf="auth.isAdmin()" routerLink="/designer" routerLinkActive="active">
          <span class="nav-dot"></span>
          Diseño
        </a>
        <a *ngIf="auth.isFuncionario()" routerLink="/monitor" routerLinkActive="active">
          <span class="nav-dot"></span>
          Monitor
        </a>
        <a routerLink="/reportes" routerLinkActive="active">
          <span class="nav-dot"></span>
          Reportes
        </a>
      </nav>

      <div class="user-profile">
        <div class="avatar-circle">
          {{ (auth.currentUser()?.username || 'U').charAt(0) | uppercase }}
        </div>
        <div class="user-meta">
          <p class="name">{{ auth.currentUser()?.username }}</p>
          <span class="role-badge" [class.admin]="auth.isAdmin()">{{ auth.currentUser()?.role }}</span>
        </div>
        <button (click)="logout()" class="logout-btn">
          Salir
        </button>
      </div>
    </header>
  `,
  styles: [`
    .app-menu {
      min-height: 64px;
      background: #0b0f19;
      border-bottom: 1px solid #2d3748;
      display: flex;
      align-items: center;
      gap: 24px;
      padding: 0 24px;
      color: #f3f4f6;
      position: sticky;
      top: 0;
      z-index: 100;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 800;
      font-size: 1.2rem;
      color: #ffffff;
      flex: 0 0 auto;
      letter-spacing: -0.02em;
    }

    .brand-text {
      color: #ffffff;
    }

    .brand-accent {
      color: #6366f1;
      font-weight: 600;
    }

    .dot {
      width: 8px;
      height: 8px;
      background: #6366f1;
      border-radius: 50%;
    }

    nav {
      display: flex;
      align-items: center;
      gap: 16px;
      flex: 1;
      min-width: 0;
    }

    nav a {
      min-height: 36px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      text-decoration: none;
      color: #9ca3af;
      font-size: 0.875rem;
      font-weight: 600;
      transition: all 0.15s ease;
      white-space: nowrap;
      border: none;
      background: transparent;
    }

    nav a:hover {
      color: #ffffff;
    }

    .nav-dot {
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: transparent;
      transition: all 0.15s;
    }

    nav a.active {
      color: #6366f1;
    }

    nav a.active .nav-dot {
      background: #6366f1;
    }

    .user-profile {
      display: flex;
      align-items: center;
      gap: 12px;
      flex: 0 0 auto;
    }

    .avatar-circle {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: #1e293b;
      border: 1px solid #2d3748;
      color: #ffffff;
      display: grid;
      place-items: center;
      font-weight: 700;
      font-size: 0.85rem;
    }

    .user-meta {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 1px;
    }

    .name {
      color: #ffffff;
      font-size: 0.875rem;
      font-weight: 700;
      max-width: 120px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      margin: 0;
      line-height: 1.2;
    }

    .role-badge {
      font-size: 0.68rem;
      font-weight: 600;
      color: #9ca3af;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .role-badge.admin {
      color: #818cf8;
    }

    .logout-btn {
      background: transparent;
      border: none;
      color: #9ca3af;
      padding: 0 8px;
      font-size: 0.875rem;
      font-weight: 600;
      min-height: auto;
    }

    .logout-btn:hover {
      color: #ef4444;
      background: transparent;
    }

    @media (max-width: 760px) {
      .app-menu {
        min-height: auto;
        align-items: stretch;
        flex-direction: column;
        gap: 12px;
        padding: 12px;
      }

      nav {
        width: 100%;
        overflow-x: auto;
        padding-bottom: 4px;
      }

      .user-profile {
        justify-content: space-between;
        border-top: 1px solid #2d3748;
        padding-top: 10px;
      }
    }
  `]
})
export class SidebarComponent {
  public auth = inject(AuthService);
  private router = inject(Router);

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
