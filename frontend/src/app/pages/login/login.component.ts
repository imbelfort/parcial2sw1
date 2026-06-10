import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

type DemoRole = 'ADMIN' | 'FUNCIONARIO';

interface DemoAccount {
  name: string;
  email: string;
  password: string;
  role: DemoRole;
  area: string;
  departamentoId?: string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-page">
      <div class="login-container">
        <section class="login-card animate-pop">
          <div class="logo-section">
            <div class="logo-wrap">
              <div class="logo-icon">SW</div>
              <div>
                <h1>SWP1 <span class="accent-text">Workflow</span></h1>
                <p class="subtitle">Acceso a cuentas demo de control operativo</p>
              </div>
            </div>
            <div class="logo-footer">
              <span class="secure-badge">
                <span class="dot-green"></span>
                Conexión Segura SSL
              </span>
            </div>
          </div>

          <div class="form-section">
            <form (submit)="onSubmit($event)">
              <div class="form-grid">
                <div class="form-group">
                  <label for="email-input">Correo Electrónico</label>
                  <input 
                    id="email-input"
                    type="email" 
                    [(ngModel)]="username" 
                    name="username" 
                    placeholder="funcionario1@swp1.demo"
                    required
                  >
                </div>

                <div class="form-group">
                  <label for="password-input">Contraseña</label>
                  <input 
                    id="password-input"
                    type="password" 
                    [(ngModel)]="password" 
                    name="password" 
                    placeholder="••••••••"
                    required
                  >
                </div>
              </div>

              <button type="submit" class="primary-action-btn">
                Iniciar Sesión
              </button>
            </form>

            <div class="quick-roles">
              <div class="section-head">
                <strong>Ingreso Rápido</strong>
                <span>{{ demoAccounts.length }} usuarios demo</span>
              </div>

              <div class="account-list">
                <button *ngFor="let account of demoAccounts" type="button" class="account-card" (click)="loginAs(account)">
                  <div class="account-header">
                    <span class="account-role" [class.admin]="account.role === 'ADMIN'">
                      {{ account.role === 'ADMIN' ? 'Administrador' : account.area }}
                    </span>
                    <span class="role-dot" [class.admin]="account.role === 'ADMIN'"></span>
                  </div>
                  <strong>{{ account.name }}</strong>
                  <span class="account-email">{{ account.email }}</span>
                  <div class="account-pass">
                    <code>{{ account.password }}</code>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      display: block;
      height: 100%;
      min-height: 100dvh;
      color: #e4e4e7;
      background: #0b0f19;
      position: relative;
      overflow-y: auto;
    }

    .login-container {
      min-height: 100dvh;
      display: grid;
      place-items: center;
      padding: 24px;
      position: relative;
      z-index: 1;
    }

    .login-card {
      width: min(900px, 100%);
      display: grid;
      grid-template-columns: 320px minmax(0, 1fr);
      gap: 32px;
      padding: 32px;
      border: 1px solid #2d3748;
      border-radius: 8px;
      background: #161e2e;
    }

    .logo-section {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 100%;
      border-right: 1px solid #2d3748;
      padding-right: 32px;
    }

    .logo-wrap {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .logo-icon {
      display: grid;
      place-items: center;
      width: 54px;
      height: 54px;
      border-radius: 6px;
      background: #6366f1;
      color: #ffffff;
      font-weight: 950;
      font-size: 1.5rem;
      letter-spacing: -0.05em;
    }

    h1 {
      color: #ffffff;
      font-size: 1.6rem;
      font-weight: 800;
      line-height: 1.15;
      letter-spacing: -0.03em;
    }

    .accent-text {
      color: #6366f1;
    }

    .subtitle {
      margin-top: 8px;
      color: #9ca3af;
      font-size: 0.85rem;
      line-height: 1.45;
    }

    .logo-footer {
      padding-top: 24px;
    }

    .secure-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 0.72rem;
      font-weight: 700;
      color: #9ca3af;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .dot-green {
      width: 6px;
      height: 6px;
      background-color: #10b981;
      border-radius: 50%;
    }

    .form-section {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .form-group label {
      color: #9ca3af;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    input {
      width: 100%;
      min-height: 42px;
      border: 1px solid #334155;
      border-radius: 6px;
      padding: 0 14px;
      color: #ffffff;
      background: #1e293b;
      outline: none;
      font-size: 0.9rem;
      transition: all 0.15s ease;
    }

    input:focus {
      border-color: #6366f1;
    }

    .primary-action-btn {
      min-height: 42px;
      border: none;
      border-radius: 6px;
      color: #ffffff;
      background: #6366f1;
      font-weight: 700;
      font-size: 0.95rem;
      cursor: pointer;
    }

    .primary-action-btn:hover {
      background: #4f46e5;
    }

    .quick-roles {
      display: flex;
      flex-direction: column;
      gap: 12px;
      border-top: 1px solid #2d3748;
      padding-top: 20px;
    }

    .section-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .section-head strong {
      color: #ffffff;
      font-size: 0.875rem;
      font-weight: 700;
    }

    .section-head span {
      color: #9ca3af;
      font-size: 0.75rem;
    }

    .account-list {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }

    .account-card {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
      min-height: 128px;
      border: 1px solid #2d3748;
      border-radius: 6px;
      padding: 14px;
      text-align: left;
      color: #d4d4d8;
      background: #1e293b;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .account-card:hover {
      border-color: #6366f1;
      background: #2d3748;
    }

    .account-header {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2px;
    }

    .account-role {
      color: #38bdf8;
      font-size: 0.68rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }

    .account-role.admin {
      color: #fb923c;
    }

    .role-dot {
      width: 5px;
      height: 5px;
      border-radius: 50%;
      background: #38bdf8;
    }

    .role-dot.admin {
      background: #fb923c;
    }

    .account-card strong {
      color: #ffffff;
      font-size: 0.9rem;
      font-weight: 700;
    }

    .account-email {
      color: #9ca3af;
      font-size: 0.75rem;
      margin-bottom: 4px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      width: 100%;
    }

    .account-pass {
      margin-top: auto;
      width: 100%;
    }

    .account-card code {
      display: inline-flex;
      align-items: center;
      padding: 2px 8px;
      border: 1px solid #2d3748;
      border-radius: 4px;
      color: #ffffff;
      background: #161e2e;
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      font-size: 0.72rem;
      font-weight: 600;
      transition: all 0.15s ease;
    }

    .account-card:hover code {
      border-color: #6366f1;
      background: #1e293b;
    }

    @media (max-width: 760px) {
      .login-card {
        grid-template-columns: 1fr;
        padding: 24px;
        gap: 24px;
      }

      .logo-section {
        border-right: none;
        border-bottom: 1px solid #2d3748;
        padding-right: 0;
        padding-bottom: 20px;
        min-height: auto;
      }

      .form-grid {
        grid-template-columns: 1fr;
      }

      .account-list {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class LoginComponent {
  username = '';
  password = '';

  demoAccounts: DemoAccount[] = [
    { name: 'Admin 1', email: 'admin@swp1.demo', password: 'admin123', role: 'ADMIN', area: 'Administracion' },
    { name: 'Funcionario', email: 'funcionario1@swp1.demo', password: 'funcionario123', role: 'FUNCIONARIO', area: 'Atencion', departamentoId: 'd-atencion' },
    { name: 'Funcionario 2', email: 'funcionario2@swp1.demo', password: 'funcionario123', role: 'FUNCIONARIO', area: 'Riesgos', departamentoId: 'd-riesgos' },
    { name: 'Funcionario 3', email: 'funcionario3@swp1.demo', password: 'funcionario123', role: 'FUNCIONARIO', area: 'Aprobacion', departamentoId: 'd-aprobacion' },
    { name: 'Funcionario Tecnico', email: 'tecnico@swp1.demo', password: 'funcionario123', role: 'FUNCIONARIO', area: 'Tecnico', departamentoId: 'd-tecnico' },
    { name: 'Funcionario Caja', email: 'caja@swp1.demo', password: 'funcionario123', role: 'FUNCIONARIO', area: 'Caja', departamentoId: 'd-caja' }
  ];

  private auth = inject(AuthService);
  private router = inject(Router);

  onSubmit(event: Event) {
    event.preventDefault();

    const email = this.username.trim().toLowerCase();
    const account = this.demoAccounts.find(item => item.email === email && item.password === this.password);

    if (!account) {
      alert('Correo o contrasena demo incorrectos.');
      return;
    }

    this.loginAs(account);
  }

  loginAs(account: DemoAccount) {
    this.auth.login(account.role, account.name, account.email, account.departamentoId);
    this.router.navigate(['/dashboard']);
  }
}
