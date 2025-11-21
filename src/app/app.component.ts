// src/app/app.component.ts
import { Component } from '@angular/core';
import {
  IonApp,
  IonRouterOutlet,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
} from '@ionic/angular/standalone';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    IonApp,
    IonRouterOutlet,
    IonContent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    NgIf,
    FormsModule,
  ],
  template: `
    <ion-app>
      <ng-container *ngIf="authenticated; else pinScreen">
        <ion-router-outlet></ion-router-outlet>
      </ng-container>

      <ng-template #pinScreen>
        <ion-content class="ion-padding">
          <ion-header>
            <ion-toolbar>
              <ion-title>Acceso a la aplicación</ion-title>
            </ion-toolbar>
          </ion-header>

          <div style="margin-top: 4rem; text-align: center;">
            <h2>Introduce tu PIN</h2>
            <p style="margin-bottom: 1.5rem;">
              Esta pantalla protege tus tareas de accesos no deseados en este dispositivo.
            </p>

            <ion-item style="max-width: 320px; margin: 0 auto 1rem;">
              <ion-label position="stacked">PIN</ion-label>
              <ion-input
                type="password"
                maxlength="6"
                [(ngModel)]="pin">
              </ion-input>
            </ion-item>

            <ion-button (click)="checkPin()" color="primary">
              Entrar
            </ion-button>
          </div>
        </ion-content>
      </ng-template>
    </ion-app>
  `,
})
export class AppComponent {
  pin = '';
  authenticated = false;

  // PIN "duro" para el examen (podrías ponerlo en env, storage, etc.)
  private readonly correctPin = '1234';

  checkPin() {
    if (this.pin === this.correctPin) {
      this.authenticated = true;
    } else {
      alert('PIN incorrecto. Intenta de nuevo.');
      this.pin = '';
    }
  }
}
