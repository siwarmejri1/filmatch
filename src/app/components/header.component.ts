import { Component } from '@angular/core';
import { IonHeader, IonToolbar, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { film } from 'ionicons/icons';

/*Header mtaa l app : logo Filmatch + esm l app, barka.*/
@Component({
  selector: 'app-header',
  imports: [IonHeader, IonToolbar, IonIcon],
  template: `
    <ion-header [translucent]='true'>
      <ion-toolbar>
        <div class='brand'>
          <span class='logo'><ion-icon name='film' aria-hidden='true'></ion-icon></span>
          <span class='brand-name'>Filmatch</span>
        </div>
      </ion-toolbar>
    </ion-header>`,
  styles: [`
    .brand { min-height: 56px; display: flex; align-items: center; gap: 10px; padding: 0 16px; }
    .logo { width: 32px; height: 32px; border-radius: 8px; background: var(--ion-color-primary); color: #fff; font-size: 20px; display: flex; align-items: center; justify-content: center; }
    .brand-name { font-size: 18px; font-weight: 700; }
  `]
})
export class AppHeaderComponent {
  constructor() {
    // nsajlou l icône eli nesta3mlouha fel template
    addIcons({ film });
  }
}