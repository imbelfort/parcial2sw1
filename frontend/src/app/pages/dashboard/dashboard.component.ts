import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WorkflowService } from '../../services/workflow.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard-shell animate-pop">
      <section class="topbar">
        <div class="topbar-info">
          <span class="eyebrow">Workspace</span>
          <h1>Panel de Automatizaciones</h1>
          <p class="topbar-desc">
            Hola, <span class="username-highlight">{{ auth.currentUser()?.username }}</span>. 
            {{ auth.isAdmin() ? 'Supervisa políticas, trámites en curso y ejecuciones operativas desde tu panel de control.' : 'Estas son las tareas operativas que requieren tu atención inmediata.' }}
          </p>
        </div>

        <div class="top-actions">
          <button class="icon-btn" type="button" title="Refrescar datos" (click)="loadData()">
            <span class="refresh-icon">↻</span>
          </button>
          <button class="primary-action" type="button" *ngIf="auth.isAdmin()" (click)="crearPolitica()">
            + Nuevo flujo
          </button>
        </div>
      </section>

      <section class="metrics">
        <article class="metric-card">
          <span class="metric-label">Flujos Activos</span>
          <strong>{{ policies.length }}</strong>
          <small>políticas de trabajo</small>
          <div class="metric-progress orange"></div>
        </article>
        <article class="metric-card">
          <span class="metric-label">{{ auth.isAdmin() ? 'Trámites Activos' : 'Mis Tareas Pendientes' }}</span>
          <strong>{{ visibleTramites.length }}</strong>
          <small>{{ auth.isAdmin() ? 'procesos en ejecución' : 'tareas asignadas' }}</small>
          <div class="metric-progress blue"></div>
        </article>
        <article class="metric-card">
          <span class="metric-label">Completados</span>
          <strong>{{ completedCount }}</strong>
          <small>procesos finalizados</small>
          <div class="metric-progress green"></div>
        </article>
      </section>

      <section class="workspace-grid">
        <div class="canvas-panel">
          <div class="panel-head">
            <div>
              <span class="eyebrow">Editor Visual</span>
              <h2>Flujos Disponibles</h2>
            </div>
            <span class="pill">{{ policies.length }} workflows</span>
          </div>

          <div class="workflow-canvas" [class.empty]="policies.length === 0">
            <ng-container *ngIf="policies.length; else emptyState">
              <article *ngFor="let p of policies; let i = index" class="workflow-node animate-pop">
                <div class="node-port input"></div>
                <div class="node-header">
                  <span class="node-icon">{{ i + 1 }}</span>
                  <div>
                    <h3>{{ p.nombre }}</h3>
                    <p>{{ p.nodos?.length || 0 }} etapas definidas</p>
                  </div>
                </div>
                <div class="node-meta">
                  <span class="meta-tag">Trigger manual</span>
                  <span class="meta-tag active">Activo</span>
                </div>
                <div class="node-actions">
                  <button type="button" class="run-btn" (click)="iniciar(p)">Iniciar</button>
                  <button type="button" class="ghost-btn" *ngIf="auth.isAdmin()" (click)="editar(p)">Editar</button>
                </div>
                <div class="node-port output"></div>
              </article>
            </ng-container>

            <ng-template #emptyState>
              <div class="empty-state">
                <div class="empty-icon">📂</div>
                <h3>No hay políticas creadas</h3>
                <p>Abre el panel de diseño para construir el primer flujo de trabajo operativo.</p>
                <button type="button" class="primary-action" *ngIf="auth.isAdmin()" (click)="crearPolitica()">Diseñar Flujo</button>
              </div>
            </ng-template>
          </div>
        </div>

        <aside class="runs-panel">
          <div class="panel-head compact">
            <div>
              <span class="eyebrow">En ejecución</span>
              <h2>{{ auth.isAdmin() ? 'Trámites Activos' : 'Tareas Pendientes' }}</h2>
            </div>
            <button type="button" class="ghost-btn" (click)="abrirMonitor()">Ver monitor</button>
          </div>

          <div class="run-list">
            <article *ngFor="let t of visibleTramites" class="run-item animate-pop" (click)="abrirMonitor()">
              <div class="run-status-indicator">
                <span class="dot-pulse-green"></span>
              </div>
              <div class="run-copy">
                <strong>{{ t.cliente }}</strong>
                <span class="run-number">#{{ getTramiteNumber(t) }}</span>
                <em class="run-details">{{ getCurrentNodeName(t) }} · {{ getAssignmentLabel(t) }}</em>
              </div>
              <span class="status-badge">{{ t.estado }}</span>
            </article>

            <div *ngIf="visibleTramites.length === 0" class="empty-runs">
              {{ auth.isAdmin() ? 'Sin trámites activos en el sistema.' : 'No tienes tareas asignadas en este momento.' }}
            </div>
          </div>
        </aside>
      </section>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
      min-height: 0;
      color: #e4e4e7;
      background: transparent;
    }

    .dashboard-shell {
      height: 100%;
      overflow-y: auto;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .topbar {
      padding: 20px 24px;
      background: #1e293b;
      border: 1px solid #2d3748;
      border-radius: 6px;
      display: flex;
      justify-content: space-between;
      gap: 24px;
      align-items: center;
    }

    .topbar-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .eyebrow {
      display: block;
      color: #6366f1;
      font-size: 0.7rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-bottom: 2px;
    }

    h1 {
      color: #ffffff;
      font-size: 1.5rem;
      line-height: 1.2;
      letter-spacing: -0.02em;
    }

    h2 {
      color: #ffffff;
      font-size: 1.1rem;
      letter-spacing: -0.02em;
    }

    .topbar-desc {
      color: #9ca3af;
      font-size: 0.875rem;
      max-width: 780px;
      line-height: 1.45;
      margin: 4px 0 0 0;
    }

    .username-highlight {
      color: #ffffff;
      font-weight: 700;
    }

    .top-actions {
      display: flex;
      gap: 10px;
      align-items: center;
      flex-shrink: 0;
    }

    .icon-btn, .primary-action, .run-btn, .ghost-btn {
      border-radius: 6px;
      min-height: 38px;
      border: 1px solid #334155;
      font-weight: 600;
      transition: all 0.15s ease;
    }

    .icon-btn {
      width: 38px;
      background: #1e293b;
      color: #e4e4e7;
    }

    .icon-btn:hover {
      background: #2d3748;
      border-color: #475569;
      color: #ffffff;
    }

    .refresh-icon {
      font-size: 1.1rem;
      line-height: 1;
      display: inline-block;
      transition: transform 0.3s;
    }

    .icon-btn:hover .refresh-icon {
      transform: rotate(90deg);
    }

    .primary-action {
      padding: 0 18px;
      color: #ffffff;
      background: #6366f1;
      border: none;
      font-weight: 700;
    }

    .primary-action:hover {
      background: #4f46e5;
    }

    .metrics {
      display: grid;
      grid-template-columns: repeat(3, minmax(150px, 1fr));
      gap: 16px;
    }

    .metric-card {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      position: relative;
      overflow: hidden;
      background: #161e2e;
      border: 1px solid #2d3748;
      border-radius: 6px;
    }

    .metric-card strong {
      color: #ffffff;
      font-size: 2.2rem;
      font-weight: 800;
      line-height: 1.1;
      letter-spacing: -0.04em;
      margin: 4px 0;
    }

    .metric-label {
      color: #9ca3af;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .metric-card small {
      color: #9ca3af;
      font-size: 0.78rem;
    }

    .metric-progress {
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 4px;
      background: transparent;
    }

    .metric-progress.orange {
      background: #fb923c;
    }

    .metric-progress.blue {
      background: #3b82f6;
    }

    .metric-progress.green {
      background: #10b981;
    }

    .metric-progress.active {
      background: #22c55e;
    }

    .metric-card.accent {
      border-color: #22c55e;
    }

    .api-status {
      display: flex;
      align-items: center;
      gap: 10px;
      margin: 4px 0;
    }

    .api-status strong {
      margin: 0;
      font-size: 1.8rem;
    }

    .dot-pulse-green {
      width: 8px;
      height: 8px;
      background-color: #10b981;
      border-radius: 50%;
    }

    .workspace-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 360px;
      gap: 20px;
      min-height: 0;
      flex: 1;
      align-items: start;
    }

    .canvas-panel, .runs-panel {
      min-height: 0;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      background: #161e2e;
      border: 1px solid #2d3748;
      border-radius: 6px;
    }

    .runs-panel {
      height: clamp(360px, calc(100vh - 350px), 720px);
    }

    .panel-head {
      min-height: 72px;
      border-bottom: 1px solid #2d3748;
      padding: 16px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }

    .pill {
      border: 1px solid #2d3748;
      background: #1e293b;
      color: #f3f4f6;
      border-radius: 999px;
      padding: 4px 12px;
      font-size: 0.75rem;
      font-weight: 600;
      white-space: nowrap;
    }

    .workflow-canvas {
      min-height: 0;
      max-height: calc(100vh - 350px);
      overflow-y: auto;
      padding: 24px;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      align-content: start;
      gap: 20px;
      position: relative;
    }

    .workflow-node {
      position: relative;
      z-index: 1;
      background: #1e293b;
      border: 1px solid #2d3748;
      border-radius: 6px;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      min-height: 180px;
      transition: all 0.15s ease;
    }

    .workflow-node:hover {
      border-color: #6366f1;
      background: #2d3748;
    }

    .node-header {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .node-icon {
      width: 36px;
      height: 36px;
      border-radius: 6px;
      display: grid;
      place-items: center;
      color: #ffffff;
      background: #6366f1;
      font-weight: 800;
      font-size: 0.95rem;
      flex: 0 0 auto;
    }

    .node-header h3 {
      color: #ffffff;
      font-size: 0.95rem;
      font-weight: 700;
      line-height: 1.25;
    }

    .node-header p {
      color: #9ca3af;
      font-size: 0.78rem;
      margin-top: 2px;
    }

    .node-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      border-top: 1px solid #2d3748;
      border-bottom: 1px solid #2d3748;
      padding: 10px 0;
    }

    .meta-tag {
      color: #9ca3af;
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }

    .meta-tag.active {
      color: #10b981;
    }

    .node-actions {
      display: grid;
      grid-template-columns: 1.2fr 0.8fr;
      gap: 8px;
      margin-top: auto;
    }

    .run-btn {
      background: #6366f1;
      color: #ffffff;
      border: none;
      font-weight: 700;
    }

    .run-btn:hover {
      background: #4f46e5;
    }

    .ghost-btn {
      background: #1e293b;
      border: 1px solid #334155;
      color: #e4e4e7;
    }

    .ghost-btn:hover {
      background: #2d3748;
      color: #ffffff;
      border-color: #475569;
    }

    .node-port {
      position: absolute;
      top: calc(50% - 5px);
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #0b0f19;
      border: 2px solid #6366f1;
    }

    .node-port.input {
      left: -6px;
    }

    .node-port.output {
      right: -6px;
    }

    .run-list {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      min-height: 0;
      flex: 1;
      overflow-y: auto;
    }

    .run-item {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      align-items: center;
      gap: 14px;
      padding: 14px;
      border-radius: 6px;
      border: 1px solid #2d3748;
      background: #1e293b;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .run-item:hover {
      background: #2d3748;
      border-color: #334155;
    }

    .run-status-indicator {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .run-copy {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .run-copy strong {
      color: #ffffff;
      font-size: 0.875rem;
      font-weight: 700;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .run-number {
      color: #818cf8;
      font-size: 0.72rem;
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      font-weight: 700;
    }

    .run-details {
      color: #9ca3af;
      font-size: 0.78rem;
      font-style: normal;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      margin-top: 1px;
    }

    .status-badge {
      color: #fbbf24;
      background: #2d2a1b;
      border: 1px solid #453b1b;
      border-radius: 999px;
      padding: 2px 10px;
      font-size: 0.72rem;
      font-weight: 700;
      max-width: 112px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }

    .empty-state {
      grid-column: 1 / -1;
      align-self: center;
      justify-self: center;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      max-width: 380px;
      padding: 40px 24px;
      border: 2px dashed #334155;
      border-radius: 6px;
      background: #1e293b;
    }

    .empty-icon {
      font-size: 2rem;
      margin-bottom: 4px;
    }

    .empty-state h3 {
      color: #ffffff;
      font-size: 1.1rem;
    }

    .empty-state p {
      color: #9ca3af;
      font-size: 0.82rem;
      line-height: 1.4;
      margin-bottom: 8px;
    }

    .empty-runs {
      padding: 24px 16px;
      border: 1px dashed #2d3748;
      border-radius: 6px;
      text-align: center;
      color: #9ca3af;
      font-size: 0.8rem;
    }

    @media (max-width: 1100px) {
      .metrics {
        grid-template-columns: repeat(2, minmax(150px, 1fr));
      }

      .workspace-grid {
        grid-template-columns: 1fr;
      }

      .runs-panel {
        height: auto;
        max-height: none;
      }

      .run-list {
        max-height: 400px;
      }
    }

    @media (max-width: 720px) {
      .dashboard-shell {
        padding: 16px;
      }

      .topbar {
        align-items: flex-start;
        flex-direction: column;
        gap: 16px;
        padding: 16px 20px;
      }

      .metrics {
        grid-template-columns: 1fr;
      }

      .workflow-canvas {
        grid-template-columns: 1fr;
        padding: 16px;
        max-height: none;
      }

      .workflow-node::after {
        display: none;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  public auth = inject(AuthService);
  private workflowService = inject(WorkflowService);
  private router = inject(Router);

  policies: any[] = [];
  tramites: any[] = [];

  get visibleTramites(): any[] {
    if (this.auth.isAdmin()) {
      return this.tramites;
    }

    return this.tramites.filter(t => this.canCurrentUserWorkTramite(t));
  }

  get completedCount(): number {
    return this.tramites.filter(t => t.estado === 'FINALIZADO').length;
  }

  getTramiteNumber(tramite: any): string {
    if (!tramite) return '';
    if (tramite.numeroTramite) return tramite.numeroTramite;
    if (tramite.id) return String(tramite.id).substring(0, 8).toUpperCase();
    return 'SIN-NUMERO';
  }

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.workflowService.getPolicies().subscribe(data => this.policies = data);
    this.workflowService.getTramites().subscribe(data => this.tramites = data);
  }

  iniciar(policy: any) {
    const cliente = prompt('Nombre del cliente para el tramite:');
    if (cliente) {
      this.workflowService.iniciarTramite(policy.id, cliente).subscribe(() => {
        alert('Tramite iniciado con exito.');
        this.loadData();
      });
    }
  }

  editar(policy: any) {
    this.router.navigate(['/designer', policy.id]);
  }

  abrirMonitor() {
    this.router.navigate(['/monitor']);
  }

  crearPolitica() {
    this.router.navigate(['/designer']);
  }

  getCurrentNodeName(tramite: any): string {
    const node = this.getCurrentNode(tramite);
    return node?.nombre || 'Sin etapa asignada';
  }

  getAssignmentLabel(tramite: any): string {
    const policy = this.getPolicy(tramite);
    const node = this.getCurrentNode(tramite);
    const assignees = this.getAssigneesForNode(node, policy);
    if (assignees.length === 0) return 'Sin responsable';
    return assignees.join(', ');
  }

  canCurrentUserWorkTramite(tramite: any): boolean {
    if (tramite.estado === 'FINALIZADO') return false;

    const policy = this.getPolicy(tramite);
    const node = this.getCurrentNode(tramite);
    if (!node) return false;

    const assignees = this.getAssigneesForNode(node, policy);
    if (assignees.length === 0) return false;

    return assignees.includes(this.auth.currentUser()?.username || '');
  }

  private getPolicy(tramite: any): any {
    return this.policies.find(policy => policy.id === tramite.politicaId);
  }

  private getCurrentNode(tramite: any): any {
    const policy = this.getPolicy(tramite);
    return policy?.nodos?.find((node: any) => node.id === tramite.nodoActualId);
  }

  private getAssigneesForNode(node: any, policy?: any): string[] {
    if (!node) return [];
    if (node.funcionariosAsignados?.length) return node.funcionariosAsignados;

    const dept = policy?.departamentos?.find((item: any) => item.id === node.departamentoId);
    return dept?.funcionariosAsignados || [];
  }

}
