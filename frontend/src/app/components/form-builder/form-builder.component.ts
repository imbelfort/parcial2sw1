import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

type FieldType = 'TEXTO' | 'NUMERO' | 'SELECCION' | 'MULTIPLE' | 'FOTO' | 'ARCHIVO' | 'TABLA' | 'LABEL';

interface ColumnaTabla {
  nombre: string;
  etiqueta: string;
  tipo: 'TEXTO' | 'NUMERO' | 'SELECCION';
  opciones?: string[];
}

interface CampoFormulario {
  nombre: string;
  etiqueta: string;
  tipo: FieldType;
  opciones?: string[];
  tempOpcion?: string;
  requerido?: boolean;
  minLen?: number;
  maxLen?: number;
  minVal?: number;
  maxVal?: number;
  renderType?: 'checkbox' | 'radio';
  columnas?: ColumnaTabla[];
  placeholder?: string;
  ayudaText?: string;
}

@Component({
  selector: 'app-form-builder',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fb-modal-overlay" (click)="onCancel()">
      <div class="fb-modal-container" (click)="$event.stopPropagation()">
        <header class="fb-modal-header">
          <div class="fb-header-title">
            <h2 style="margin: 0; font-size: 1.25rem; color: #ffffff;">🛠️ Constructor Visual de Formulario</h2>
            <p style="margin: 4px 0 0 0; font-size: 0.82rem; color: #9ca3af;">
              Diseña el formulario para la actividad: <strong style="color: #6366f1;">{{ nodeName }}</strong>
            </p>
          </div>
          <div class="fb-header-actions" style="display: flex; gap: 10px;">
            <button class="fb-btn fb-btn-secondary" type="button" (click)="onCancel()">Cancelar</button>
            <button class="fb-btn fb-btn-primary" type="button" (click)="onSave()">Guardar Formulario</button>
          </div>
        </header>

        <div class="fb-modal-body">
          <!-- Panel Izquierdo: Elementos Disponibles -->
          <aside class="fb-toolbox">
            <h3 class="fb-panel-heading">Elementos del Formulario</h3>
            <p class="fb-help">Haz click en un componente para agregarlo a tu diseño.</p>
            
            <div class="fb-toolbox-list">
              <button class="fb-tool-btn" type="button" (click)="addBuilderField('TEXTO')">
                <span class="fb-tool-icon">📝</span>
                <span class="fb-tool-text">
                  <strong>Texto Corto</strong>
                  <small>Textbox estándar</small>
                </span>
              </button>

              <button class="fb-tool-btn" type="button" (click)="addBuilderField('NUMERO')">
                <span class="fb-tool-icon">🔢</span>
                <span class="fb-tool-text">
                  <strong>Número</strong>
                  <small>Input numérico</small>
                </span>
              </button>

              <button class="fb-tool-btn" type="button" (click)="addBuilderField('SELECCION')">
                <span class="fb-tool-icon">🗂️</span>
                <span class="fb-tool-text">
                  <strong>Combo Box (Lista)</strong>
                  <small>Selector de opción única</small>
                </span>
              </button>

              <button class="fb-tool-btn" type="button" (click)="addBuilderField('MULTIPLE')">
                <span class="fb-tool-icon">🔘</span>
                <span class="fb-tool-text">
                  <strong>Opciones Múltiples</strong>
                  <small>Checkboxes o Radios</small>
                </span>
              </button>

              <button class="fb-tool-btn" type="button" (click)="addBuilderField('FOTO')">
                <span class="fb-tool-icon">📷</span>
                <span class="fb-tool-text">
                  <strong>Foto / Imagen</strong>
                  <small>Subir captura o foto</small>
                </span>
              </button>

              <button class="fb-tool-btn" type="button" (click)="addBuilderField('ARCHIVO')">
                <span class="fb-tool-icon">📁</span>
                <span class="fb-tool-text">
                  <strong>Documento / Archivo</strong>
                  <small>Subir PDF o archivo</small>
                </span>
              </button>

              <button class="fb-tool-btn" type="button" (click)="addBuilderField('TABLA')">
                <span class="fb-tool-icon">📊</span>
                <span class="fb-tool-text">
                  <strong>Tabla Dinámica</strong>
                  <small>Tabla de filas ingresables</small>
                </span>
              </button>

              <button class="fb-tool-btn" type="button" (click)="addBuilderField('LABEL')">
                <span class="fb-tool-icon">ℹ️</span>
                <span class="fb-tool-text">
                  <strong>Texto Informativo</strong>
                  <small>Etiqueta o descripción visual</small>
                </span>
              </button>
            </div>
          </aside>

          <!-- Panel Central: Vista Previa Interactiva del Formulario -->
          <main class="fb-canvas">
            <div class="fb-canvas-header">
              <span>VISTA PREVIA DEL FORMULARIO</span>
              <span class="fb-canvas-count">{{ builderFieldsDraft.length }} campos</span>
            </div>

            <div class="fb-canvas-scroll">
              <div *ngIf="builderFieldsDraft.length === 0" class="fb-canvas-empty">
                <span class="fb-empty-icon">🎨</span>
                <h3>El formulario está vacío</h3>
                <p>Selecciona un elemento de la izquierda para agregarlo y comenzar a diseñar.</p>
              </div>

              <div 
                *ngFor="let field of builderFieldsDraft; let idx = index; trackBy: builderFieldTrackBy" 
                [class.selected]="selectedBuilderField === field"
                (click)="selectBuilderField(field)"
                class="fb-field-card"
              >
                <div class="fb-field-header">
                  <span class="fb-field-badge" [class]="field.tipo.toLowerCase()">{{ getFieldTypeBadge(field.tipo) }}</span>
                  <div class="fb-field-actions" (click)="$event.stopPropagation()">
                    <button class="fb-action-btn" type="button" [disabled]="idx === 0" (click)="moveBuilderField(idx, -1)" title="Subir">▲</button>
                    <button class="fb-action-btn" type="button" [disabled]="idx === builderFieldsDraft.length - 1" (click)="moveBuilderField(idx, 1)" title="Bajar">▼</button>
                    <button class="fb-action-btn delete" type="button" (click)="removeBuilderField(field)" title="Eliminar">×</button>
                  </div>
                </div>

                <div class="fb-field-preview-content">
                  <label class="fb-preview-label">
                    {{ field.etiqueta || 'Sin etiqueta' }}
                    <span *ngIf="field.requerido" class="required-star">*</span>
                  </label>
                  <p class="fb-preview-help" *ngIf="field.ayudaText && field.tipo !== 'LABEL'">{{ field.ayudaText }}</p>

                  <!-- Render mock inputs -->
                  <ng-container [ngSwitch]="field.tipo">
                    <input *ngSwitchCase="'TEXTO'" type="text" class="fb-preview-input" [placeholder]="field.placeholder || 'Escribe aquí...'" disabled>
                    <input *ngSwitchCase="'NUMERO'" type="number" class="fb-preview-input" [placeholder]="field.placeholder || '0'" disabled>
                    
                    <select *ngSwitchCase="'SELECCION'" class="fb-preview-input" disabled>
                      <option value="" selected>{{ field.placeholder || 'Selecciona una opción...' }}</option>
                      <option *ngFor="let opt of field.opciones || []">{{ opt }}</option>
                    </select>

                    <div *ngSwitchCase="'MULTIPLE'" class="fb-preview-options">
                      <div *ngIf="(field.opciones || []).length === 0" class="fb-no-options-warning">⚠️ Sin opciones configuradas. Agrega opciones en el inspector derecho.</div>
                      <div *ngFor="let opt of field.opciones || []" class="fb-preview-option-item">
                        <input [type]="field.renderType === 'radio' ? 'radio' : 'checkbox'" disabled>
                        <span>{{ opt }}</span>
                      </div>
                    </div>

                    <div *ngSwitchCase="'FOTO'" class="fb-preview-upload">
                      <span class="upload-icon">📷</span>
                      <span>Seleccionar foto o imagen (Visual)</span>
                    </div>

                    <div *ngSwitchCase="'ARCHIVO'" class="fb-preview-upload">
                      <span class="upload-icon">📄</span>
                      <span>Seleccionar archivo o documento</span>
                    </div>

                    <div *ngSwitchCase="'TABLA'" class="fb-preview-table-container">
                      <table class="fb-preview-table">
                        <thead>
                          <tr>
                            <th *ngFor="let col of field.columnas || []">{{ col.etiqueta }}</th>
                            <th *ngIf="(field.columnas || []).length === 0">Sin columnas configuradas</th>
                            <th class="actions-col"></th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td *ngFor="let col of field.columnas || []">
                              <input *ngIf="col.tipo !== 'SELECCION'" [type]="col.tipo === 'NUMERO' ? 'number' : 'text'" class="fb-preview-input grid-input" placeholder="..." disabled>
                              <select *ngIf="col.tipo === 'SELECCION'" class="fb-preview-input grid-input" disabled>
                                <option>...</option>
                              </select>
                            </td>
                            <td *ngIf="(field.columnas || []).length === 0">
                              <em>Agrega columnas en el inspector derecho.</em>
                            </td>
                            <td><button type="button" class="fb-preview-table-del" disabled>×</button></td>
                          </tr>
                        </tbody>
                      </table>
                      <button type="button" class="fb-preview-table-add" disabled>+ Agregar Fila</button>
                    </div>

                    <div *ngSwitchCase="'LABEL'" class="fb-preview-info-label">
                      {{ field.ayudaText || 'Texto descriptivo o informativo para guiar al usuario.' }}
                    </div>
                  </ng-container>
                </div>
              </div>
            </div>
          </main>

          <!-- Panel Derecho: Inspector de Propiedades -->
          <aside class="fb-inspector">
            <h3 class="fb-panel-heading">Propiedades del Campo</h3>

            <div *ngIf="!selectedBuilderField" class="fb-inspector-empty">
              <span class="fb-empty-hand">👈</span>
              <p>Selecciona un campo en el lienzo central para ver y editar sus propiedades.</p>
            </div>

            <div *ngIf="selectedBuilderField as field" class="fb-inspector-content">


              <div class="fb-property-group">
                <label class="fb-prop-label" for="field-label">Etiqueta / Título</label>
                <input id="field-label" type="text" [(ngModel)]="field.etiqueta" class="fb-prop-input">
              </div>

              <div class="fb-property-group" *ngIf="field.tipo !== 'LABEL' && field.tipo !== 'TABLA' && field.tipo !== 'MULTIPLE' && field.tipo !== 'FOTO' && field.tipo !== 'ARCHIVO'">
                <label class="fb-prop-label" for="field-placeholder">Texto placeholder (interno)</label>
                <input id="field-placeholder" type="text" [(ngModel)]="field.placeholder" class="fb-prop-input">
              </div>

              <div class="fb-property-group">
                <label class="fb-prop-label" for="field-help">{{ field.tipo === 'LABEL' ? 'Texto a mostrar' : 'Instrucciones / Ayuda para el usuario' }}</label>
                <textarea id="field-help" [(ngModel)]="field.ayudaText" class="fb-prop-input fb-textarea"></textarea>
              </div>

              <!-- VALIDACIONES -->
              <div class="fb-property-group section-divider" *ngIf="field.tipo !== 'LABEL'">
                <h4>Validaciones</h4>
                
                <label class="fb-checkbox-label">
                  <input type="checkbox" [(ngModel)]="field.requerido">
                  <span>Requerido (Obligatorio)</span>
                </label>

                <div *ngIf="field.tipo === 'TEXTO'" class="fb-sub-properties">
                  <div class="fb-grid-2">
                    <label>
                      <span>Mín. caract.</span>
                      <input type="number" [(ngModel)]="field.minLen" class="fb-prop-input compact">
                    </label>
                    <label>
                      <span>Máx. caract.</span>
                      <input type="number" [(ngModel)]="field.maxLen" class="fb-prop-input compact">
                    </label>
                  </div>
                </div>

                <div *ngIf="field.tipo === 'NUMERO'" class="fb-sub-properties">
                  <div class="fb-grid-2">
                    <label>
                      <span>Mín. valor</span>
                      <input type="number" [(ngModel)]="field.minVal" class="fb-prop-input compact">
                    </label>
                    <label>
                      <span>Máx. valor</span>
                      <input type="number" [(ngModel)]="field.maxVal" class="fb-prop-input compact">
                    </label>
                  </div>
                </div>
              </div>

              <!-- MULTIPLE CHOICE SPECIFIC (Radio / Checkbox options) -->
              <div class="fb-property-group section-divider" *ngIf="field.tipo === 'MULTIPLE'">
                <h4>Configuración de Opciones</h4>
                
                <label class="fb-prop-label">Visualizar como:</label>
                <select [(ngModel)]="field.renderType" class="fb-prop-input">
                  <option value="checkbox">Casillas de Selección (Checkboxes)</option>
                  <option value="radio">Botones de Opción (Radio buttons)</option>
                </select>

                <div class="fb-options-editor-box">
                  <label class="fb-prop-label">Opciones de Selección</label>
                  <div class="fb-options-add-row">
                    <input type="text" placeholder="Nueva opción..." #newOptInput class="fb-prop-input" (keyup.enter)="addBuilderOption(field, newOptInput.value); newOptInput.value = ''">
                    <button class="fb-btn-add-opt" type="button" (click)="addBuilderOption(field, newOptInput.value); newOptInput.value = ''">+</button>
                  </div>
                  <div class="fb-options-list">
                    <div *ngFor="let opt of field.opciones || []; let optIdx = index" class="fb-option-item-row">
                      <span>{{ opt }}</span>
                      <button class="fb-btn-del-opt" type="button" (click)="removeBuilderOption(field, optIdx)">×</button>
                    </div>
                    <div *ngIf="(field.opciones || []).length === 0" class="fb-no-options-info">No hay opciones registradas.</div>
                  </div>
                </div>
              </div>

              <!-- COMBO BOX / SELECT OPTIONS -->
              <div class="fb-property-group section-divider" *ngIf="field.tipo === 'SELECCION'">
                <h4>Opciones del Combo Box</h4>
                <div class="fb-options-editor-box">
                  <div class="fb-options-add-row">
                    <input type="text" placeholder="Nueva opción..." #newSelInput class="fb-prop-input" (keyup.enter)="addBuilderOption(field, newSelInput.value); newSelInput.value = ''">
                    <button class="fb-btn-add-opt" type="button" (click)="addBuilderOption(field, newSelInput.value); newSelInput.value = ''">+</button>
                  </div>
                  <div class="fb-options-list">
                    <div *ngFor="let opt of field.opciones || []; let optIdx = index" class="fb-option-item-row">
                      <span>{{ opt }}</span>
                      <button class="fb-btn-del-opt" type="button" (click)="removeBuilderOption(field, optIdx)">×</button>
                    </div>
                    <div *ngIf="(field.opciones || []).length === 0" class="fb-no-options-info">No hay opciones registradas.</div>
                  </div>
                </div>
              </div>

              <!-- TABLE COLUMNS CONFIGURATION -->
              <div class="fb-property-group section-divider" *ngIf="field.tipo === 'TABLA'">
                <h4>Columnas de la Tabla</h4>
                
                <div class="fb-table-cols-box">
                  <div class="fb-col-add-form">
                    <input type="text" placeholder="Título col..." #colLabelInput class="fb-prop-input">
                    <select #colTypeSelect class="fb-prop-input" style="margin-top: 4px;">
                      <option value="TEXTO">Texto</option>
                      <option value="NUMERO">Número</option>
                      <option value="SELECCION">Combo Box</option>
                    </select>
                    <button type="button" class="fb-btn-add-col" (click)="addBuilderTableCol(field, colLabelInput.value, colTypeSelect.value); colLabelInput.value = ''">Añadir Columna</button>
                  </div>

                  <div class="fb-cols-list">
                    <div *ngFor="let col of field.columnas || []; let colIdx = index" class="fb-col-item-row">
                      <div class="fb-col-item-header">
                        <div class="fb-col-item-details">
                          <strong>{{ col.etiqueta }}</strong>
                          <span class="fb-col-type-tag">{{ col.tipo }}</span>
                        </div>
                        <button type="button" class="fb-col-del-btn" (click)="removeBuilderTableCol(field, colIdx)" title="Eliminar columna">×</button>
                      </div>
                      
                      <!-- If select column, allow options editing -->
                      <div *ngIf="col.tipo === 'SELECCION'" class="fb-col-select-options">
                        <div class="fb-col-opt-add">
                          <input type="text" placeholder="Nueva opc..." #colOptInp class="fb-prop-input" (keyup.enter)="addBuilderTableColOpt(col, colOptInp.value); colOptInp.value = ''">
                          <button type="button" (click)="addBuilderTableColOpt(col, colOptInp.value); colOptInp.value = ''">+</button>
                        </div>
                        <div class="fb-col-opt-tags">
                          <span *ngFor="let o of col.opciones || []; let oIdx = index" class="fb-col-opt-tag">
                            {{ o }}
                            <button type="button" (click)="removeBuilderTableColOpt(col, oIdx)">×</button>
                          </span>
                        </div>
                      </div>
                    </div>
                    <div *ngIf="(field.columnas || []).length === 0" class="fb-no-options-info">No hay columnas configuradas.</div>
                  </div>
                </div>
              </div>

            </div>
          </aside>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .fb-modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(15, 23, 42, 0.75);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2000;
    }

    .fb-modal-container {
      background: #1e293b;
      width: 92vw;
      height: 90vh;
      border-radius: 12px;
      border: 1px solid #334155;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      color: #e2e8f0;
    }

    .fb-modal-header {
      height: 70px;
      border-bottom: 1px solid #334155;
      padding: 0 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: #0f172a;
      flex-shrink: 0;
    }

    .fb-modal-body {
      flex: 1;
      display: grid;
      grid-template-columns: 280px 1fr 340px;
      min-height: 0; /* Extremely critical: forces the columns to stay inside the flex limits instead of pushing container down */
      background: #0f172a;
    }

    .fb-toolbox {
      border-right: 1px solid #1e293b;
      background: #1e293b;
      padding: 16px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
      height: 100%;
    }

    .fb-canvas {
      flex: 1;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      background: #0b0f19;
      height: 100%;
      min-height: 0; /* Limits children */
    }

    .fb-canvas-scroll {
      flex: 1;
      overflow-y: auto; /* Correctly scrolls center preview fields list! */
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding-right: 4px;
    }

    .fb-inspector {
      border-left: 1px solid #1e293b;
      background: #1e293b;
      padding: 16px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
      height: 100%;
    }

    .fb-panel-heading {
      margin: 0; 
      font-size: 0.78rem; 
      text-transform: uppercase; 
      color: #ffffff; 
      font-weight: 800; 
      letter-spacing: 0.05em;
    }

    .fb-help {
      margin: 0 0 8px 0; 
      font-size: 0.75rem; 
      color: #9ca3af;
    }

    .fb-toolbox-list {
      display: flex; 
      flex-direction: column; 
      gap: 8px;
    }

    .fb-tool-btn {
      display: flex; 
      align-items: center; 
      gap: 10px; 
      width: 100%; 
      border: 1px solid #334155; 
      border-radius: 8px; 
      padding: 10px; 
      background: #0f172a; 
      text-align: left; 
      cursor: pointer; 
      color: #e5e7eb;
      transition: all 0.2s;
    }

    .fb-tool-btn:hover {
      border-color: #6366f1;
      background: #161e2e;
    }

    .fb-canvas-header {
      display: flex; 
      justify-content: space-between; 
      align-items: center; 
      border-bottom: 2px solid #1e293b; 
      padding-bottom: 10px;
      flex-shrink: 0;
    }

    .fb-canvas-empty {
      text-align: center; 
      margin: auto; 
      padding: 40px; 
      color: #9ca3af;
    }

    .fb-field-card {
      border: 2px solid #1e293b; 
      border-radius: 8px; 
      padding: 16px; 
      background: #0f172a; 
      cursor: pointer; 
      position: relative; 
      transition: all 0.2s;
    }

    .fb-field-card:hover {
      border-color: #475569;
    }

    .fb-field-card.selected {
      border-color: #6366f1;
      background: rgba(99, 102, 241, 0.04);
    }

    .fb-field-badge {
      font-size: 0.68rem; 
      text-transform: uppercase; 
      font-weight: 800; 
      padding: 2px 8px; 
      border-radius: 4px;
      background: #334155;
      color: #ffffff;
    }

    .fb-field-badge.tabla { background: #0369a1; }
    .fb-field-badge.multiple { background: #854d0e; }
    .fb-field-badge.label { background: #1e293b; color: #a1a1aa; }

    .fb-preview-input {
      width: 100%; 
      border: 1px solid #334155; 
      background: #1e293b; 
      padding: 8px; 
      border-radius: 6px; 
      font-size: 0.85rem; 
      color: #e5e7eb;
    }

    .fb-preview-options {
      display: flex; 
      flex-direction: column; 
      gap: 6px; 
      padding: 4px 0;
    }

    .fb-preview-option-item {
      display: flex; 
      align-items: center; 
      gap: 8px; 
      font-size: 0.84rem; 
      color: #cbd5e1;
    }

    .fb-preview-upload {
      border: 1px dashed #475569; 
      border-radius: 8px; 
      padding: 14px; 
      text-align: center; 
      font-size: 0.78rem; 
      color: #9ca3af; 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      gap: 6px; 
      background: rgba(30, 41, 59, 0.4);
    }

    .fb-preview-table-container {
      width: 100%; 
      overflow-x: auto; 
      background: #0f172a; 
      border: 1px solid #1e293b; 
      border-radius: 6px;
    }

    .fb-preview-table {
      width: 100%; 
      border-collapse: collapse; 
      text-align: left; 
      font-size: 0.78rem;
    }

    .fb-preview-table th {
      padding: 8px; 
      border-bottom: 1px solid #334155;
      background: #1e293b; 
      color: #e2e8f0;
    }

    .fb-preview-table td {
      padding: 6px;
    }

    .fb-preview-table-add {
      margin: 8px; 
      border: 1px solid #334155; 
      background: #1e293b; 
      color: #cbd5e1; 
      padding: 4px 10px; 
      border-radius: 4px; 
      font-size: 0.72rem; 
      font-weight: 700;
    }

    .fb-preview-table-del {
      background: transparent; 
      border: 0; 
      color: #f87171; 
      font-weight: bold;
    }

    .fb-preview-info-label {
      padding: 10px; 
      background: rgba(30, 41, 59, 0.4); 
      border-left: 3px solid #6366f1; 
      border-radius: 0 6px 6px 0; 
      font-size: 0.8rem; 
      color: #e2e8f0; 
      line-height: 1.4; 
      font-style: italic;
    }

    .fb-prop-label {
      font-size: 0.74rem; 
      text-transform: uppercase; 
      font-weight: 800; 
      color: #9ca3af;
      display: block;
      margin-bottom: 4px;
    }

    .fb-prop-readonly-type {
      border: 1px solid #334155; 
      background: #0f172a; 
      padding: 8px; 
      border-radius: 6px; 
      font-size: 0.85rem; 
      font-weight: 700; 
      color: #6366f1;
    }

    .fb-prop-input {
      width: 100%; 
      border: 1px solid #334155; 
      background: #0f172a; 
      padding: 8px; 
      border-radius: 6px; 
      font-size: 0.85rem; 
      color: #e5e7eb; 
      outline: none;
    }

    .fb-prop-input:focus {
      border-color: #6366f1;
    }

    .fb-textarea {
      height: 70px; 
      resize: none;
    }

    .fb-prop-help {
      font-size: 0.68rem; 
      color: #9ca3af;
    }

    .fb-checkbox-label {
      display: flex; 
      align-items: center; 
      gap: 8px; 
      font-size: 0.84rem; 
      color: #e5e7eb; 
      cursor: pointer;
    }

    .fb-checkbox-label input {
      cursor: pointer;
    }

    .fb-grid-2 {
      display: grid; 
      grid-template-columns: 1fr 1fr; 
      gap: 8px;
    }

    .fb-property-group {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .section-divider {
      border-top: 1px solid #334155; 
      padding-top: 12px;
    }

    .section-divider h4 {
      margin: 0; 
      font-size: 0.78rem; 
      text-transform: uppercase; 
      color: #ffffff; 
      font-weight: 800; 
      letter-spacing: 0.05em;
      margin-bottom: 6px;
    }

    .fb-options-editor-box,
    .fb-table-cols-box {
      display: flex; 
      flex-direction: column; 
      gap: 6px; 
      margin-top: 6px;
    }

    .fb-options-add-row {
      display: grid; 
      grid-template-columns: 1fr auto; 
      gap: 6px;
    }

    .fb-btn-add-opt {
      border: 1px solid #334155; 
      background: #6366f1; 
      color: #ffffff; 
      padding: 0 10px; 
      border-radius: 4px; 
      cursor: pointer; 
      font-weight: bold;
    }

    .fb-options-list {
      display: flex; 
      flex-direction: column; 
      gap: 4px; 
      max-height: 120px; 
      overflow-y: auto; 
      background: #0f172a; 
      border: 1px solid #334155; 
      border-radius: 6px; 
      padding: 6px;
    }

    .fb-option-item-row {
      display: flex; 
      justify-content: space-between; 
      align-items: center; 
      font-size: 0.8rem; 
      color: #e5e7eb; 
      padding: 2px 4px;
    }

    .fb-btn-del-opt {
      background: transparent; 
      border: 0; 
      color: #f87171; 
      font-weight: bold; 
      cursor: pointer;
    }

    .fb-no-options-info {
      font-size: 0.72rem; 
      color: #9ca3af; 
      text-align: center; 
      padding: 6px 0;
    }

    .fb-col-add-form {
      display: flex; 
      flex-direction: column; 
      gap: 4px; 
      background: #0f172a; 
      padding: 8px; 
      border: 1px solid #334155; 
      border-radius: 6px;
    }

    .fb-btn-add-col {
      width: 100%; 
      border: 1px solid #6366f1; 
      background: #6366f1; 
      color: #ffffff; 
      padding: 4px; 
      border-radius: 4px; 
      font-size: 0.76rem; 
      font-weight: bold; 
      cursor: pointer;
      margin-top: 4px;
    }

    .fb-cols-list {
      display: flex; 
      flex-direction: column; 
      gap: 6px; 
      max-height: 200px; 
      overflow-y: auto;
    }

    .fb-col-item-row {
      background: #0f172a; 
      border: 1px solid #334155; 
      border-radius: 6px; 
      padding: 8px; 
      display: flex; 
      flex-direction: column; 
      gap: 4px;
    }

    .fb-col-item-header {
      display: flex; 
      justify-content: space-between; 
      align-items: center;
    }

    .fb-col-item-details {
      display: flex; 
      flex-direction: column;
    }

    .fb-col-type-tag {
      font-size: 0.65rem; 
      color: #9ca3af; 
      text-transform: uppercase;
    }

    .fb-col-del-btn {
      background: transparent; 
      border: 0; 
      color: #f87171; 
      font-weight: bold; 
      cursor: pointer; 
      font-size: 1rem;
    }

    .fb-col-select-options {
      margin-top: 4px; 
      border-top: 1px dashed #334155; 
      padding-top: 4px;
    }

    .fb-col-opt-add {
      display: grid; 
      grid-template-columns: 1fr auto; 
      gap: 4px;
    }

    .fb-col-opt-add button {
      border: 0; 
      background: #6366f1; 
      color: #ffffff; 
      padding: 0 6px; 
      border-radius: 4px; 
      cursor: pointer; 
      font-size: 0.75rem;
    }

    .fb-col-opt-tags {
      display: flex; 
      flex-wrap: wrap; 
      gap: 4px; 
      margin-top: 4px;
    }

    .fb-col-opt-tag {
      background: #1e293b; 
      border: 1px solid #334155; 
      border-radius: 4px; 
      padding: 1px 6px; 
      font-size: 0.68rem; 
      color: #e5e7eb; 
      display: inline-flex; 
      align-items: center; 
      gap: 3px;
    }

    .fb-col-opt-tag button {
      background: transparent; 
      border: 0; 
      color: #f87171; 
      font-size: 0.7rem; 
      font-weight: bold; 
      cursor: pointer; 
      padding: 0;
    }

    .fb-btn {
      border: 1px solid #334155; 
      border-radius: 6px; 
      min-height: 34px; 
      padding: 0 14px; 
      font-weight: 700; 
      cursor: pointer;
      transition: all 0.2s;
    }

    .fb-btn-secondary {
      background: #334155; 
      border-color: #475569; 
      color: #e5e7eb;
    }

    .fb-btn-secondary:hover {
      background: #475569;
    }

    .fb-btn-primary {
      background: #6366f1; 
      border-color: #6366f1; 
      color: #ffffff;
    }

    .fb-btn-primary:hover {
      background: #4f46e5;
      border-color: #4f46e5;
    }

    .required-star {
      color: #ef4444;
    }

    .fb-preview-label {
      font-size: 0.875rem; 
      font-weight: 700; 
      color: #e2e8f0; 
      display: block; 
      margin-bottom: 4px;
    }

    .fb-preview-help {
      margin: 0 0 8px 0; 
      font-size: 0.75rem; 
      color: #9ca3af; 
      line-height: 1.35;
    }

    .fb-preview-option-item input {
      accent-color: #6366f1;
    }

    .fb-empty-icon {
      font-size: 3rem; 
      display: block; 
      margin-bottom: 12px;
    }

    .fb-empty-hand {
      font-size: 2rem; 
      display: block; 
      margin-bottom: 8px;
    }

    .fb-inspector-empty {
      text-align: center; 
      margin: auto; 
      padding: 20px; 
      color: #9ca3af;
    }

    .fb-prop-help {
      font-size: 0.68rem; 
      color: #9ca3af;
    }
  `]
})
export class FormBuilderComponent implements OnInit {
  @Input() node: any = null;
  @Input() campos: CampoFormulario[] = [];
  
  @Output() save = new EventEmitter<CampoFormulario[]>();
  @Output() close = new EventEmitter<void>();

  builderFieldsDraft: CampoFormulario[] = [];
  selectedBuilderField: CampoFormulario | null = null;

  ngOnInit(): void {
    // Deep copy of fields on load
    this.builderFieldsDraft = JSON.parse(JSON.stringify(this.campos || []));
    this.selectedBuilderField = this.builderFieldsDraft.length > 0 ? this.builderFieldsDraft[0] : null;
  }

  get nodeName(): string {
    return this.node ? this.node.nombre : 'Actividad';
  }

  onCancel(): void {
    this.close.emit();
  }

  onSave(): void {
    const names = new Set<string>();
    for (const field of this.builderFieldsDraft) {
      if (!field.nombre || field.nombre.trim() === '') {
        alert('Todos los campos deben tener un identificador único.');
        return;
      }
      if (names.has(field.nombre)) {
        alert(`El identificador de campo "${field.nombre}" está duplicado. Debe ser único.`);
        return;
      }
      names.add(field.nombre);
    }
    this.save.emit(this.builderFieldsDraft);
  }

  addBuilderField(tipo: FieldType): void {
    const timestamp = Date.now();
    const newField: CampoFormulario = {
      nombre: `campo_${tipo.toLowerCase()}_${timestamp}`,
      etiqueta: `Nuevo Campo de ${this.getFieldTypeLabel(tipo)}`,
      tipo: tipo,
      requerido: false
    };

    if (tipo === 'SELECCION' || tipo === 'MULTIPLE') {
      newField.opciones = ['Opción A', 'Opción B', 'Opción C'];
      newField.renderType = tipo === 'MULTIPLE' ? 'checkbox' : undefined;
    } else if (tipo === 'TABLA') {
      newField.columnas = [
        { nombre: 'col_1', etiqueta: 'Columna 1', tipo: 'TEXTO' },
        { nombre: 'col_2', etiqueta: 'Columna 2', tipo: 'NUMERO' }
      ];
    } else if (tipo === 'LABEL') {
      newField.etiqueta = 'Información Importante';
      newField.ayudaText = 'Escribe aquí el texto informativo que verán los usuarios.';
    }

    this.builderFieldsDraft.push(newField);
    this.selectedBuilderField = newField;
  }

  selectBuilderField(field: CampoFormulario): void {
    this.selectedBuilderField = field;
  }

  removeBuilderField(field: CampoFormulario): void {
    this.builderFieldsDraft = this.builderFieldsDraft.filter(f => f !== field);
    if (this.selectedBuilderField === field) {
      this.selectedBuilderField = this.builderFieldsDraft.length > 0 ? this.builderFieldsDraft[0] : null;
    }
  }

  moveBuilderField(idx: number, dir: number): void {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= this.builderFieldsDraft.length) return;
    const temp = this.builderFieldsDraft[idx];
    this.builderFieldsDraft[idx] = this.builderFieldsDraft[targetIdx];
    this.builderFieldsDraft[targetIdx] = temp;
  }

  addBuilderOption(field: CampoFormulario, value: string): void {
    const val = value ? value.trim() : '';
    if (!val) return;
    if (!field.opciones) field.opciones = [];
    if (field.opciones.includes(val)) {
      alert('Esta opción ya existe.');
      return;
    }
    field.opciones.push(val);
  }

  removeBuilderOption(field: CampoFormulario, idx: number): void {
    if (field.opciones) {
      field.opciones.splice(idx, 1);
    }
  }

  addBuilderTableCol(field: CampoFormulario, label: string, tipo: string): void {
    const lbl = label ? label.trim() : '';
    if (!lbl) {
      alert('La columna debe tener un título.');
      return;
    }
    if (!field.columnas) field.columnas = [];
    
    const timestamp = Date.now();
    const colTipo = (tipo === 'NUMERO' || tipo === 'SELECCION') ? tipo : 'TEXTO';
    field.columnas.push({
      nombre: `col_${timestamp}`,
      etiqueta: lbl,
      tipo: colTipo,
      opciones: colTipo === 'SELECCION' ? ['Opción 1', 'Opción 2'] : undefined
    });
  }

  removeBuilderTableCol(field: CampoFormulario, idx: number): void {
    if (field.columnas) {
      field.columnas.splice(idx, 1);
    }
  }

  addBuilderTableColOpt(col: ColumnaTabla, value: string): void {
    const val = value ? value.trim() : '';
    if (!val) return;
    if (!col.opciones) col.opciones = [];
    col.opciones.push(val);
  }

  removeBuilderTableColOpt(col: ColumnaTabla, idx: number): void {
    if (col.opciones) {
      col.opciones.splice(idx, 1);
    }
  }

  sanitizeFieldName(field: CampoFormulario): void {
    if (field.nombre) {
      field.nombre = field.nombre
        .toLowerCase()
        .replace(/[^a-z0-9_]/g, '')
        .trim();
    }
  }

  builderFieldTrackBy(index: number, item: CampoFormulario): string {
    return item.nombre + '_' + index;
  }

  getFieldTypeBadge(tipo: FieldType): string {
    switch(tipo) {
      case 'TEXTO': return 'Texto';
      case 'NUMERO': return 'Número';
      case 'SELECCION': return 'Combo';
      case 'MULTIPLE': return 'Opc. Múltiple';
      case 'FOTO': return 'Foto';
      case 'ARCHIVO': return 'Archivo';
      case 'TABLA': return 'Tabla';
      case 'LABEL': return 'Etiqueta';
      default: return tipo;
    }
  }

  getFieldTypeLabel(tipo: FieldType): string {
    switch(tipo) {
      case 'TEXTO': return 'Texto Corto (Textbox)';
      case 'NUMERO': return 'Valor Numérico';
      case 'SELECCION': return 'Combo Box (Opción única)';
      case 'MULTIPLE': return 'Opciones Múltiples (Radios / Checkboxes)';
      case 'FOTO': return 'Subida de Foto / Imagen';
      case 'ARCHIVO': return 'Subida de Documento / Archivo';
      case 'TABLA': return 'Tabla Dinámica';
      case 'LABEL': return 'Texto Informativo / Separador';
      default: return tipo;
    }
  }
}
