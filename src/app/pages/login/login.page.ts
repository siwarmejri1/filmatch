import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {IonContent, IonHeader, IonToolbar, IonTitle, IonList, IonItem, IonInput, IonButton, IonText, IonIcon} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { filmOutline, mailOutline, lockClosedOutline, logInOutline, alertCircleOutline } from 'ionicons/icons';
import { AuthService } from '../../services/auth.service';

// l page mtaa l cnx mteena bel email o l password 
@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [ FormsModule, RouterLink, IonContent, IonHeader, IonToolbar, IonTitle, IonList,
    IonItem, IonInput, IonButton, IonText, IonIcon
  ]
})
export class LoginPage {
  private auth = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);   // yrafraichili l ecran baaed l await 

  email = '';
  password = '';
  error = '';

  constructor() {
    // tsavi les icônes ly staamelnehom fel  HTML mtaa l page hedhy 
    addIcons({ filmOutline, mailOutline, lockClosedOutline, logInOutline, alertCircleOutline });
  }

  // l cnx mteena bel email o l password , ki ykounou correct ynavigui lel page mtaa l movies
  async submit() {
    this.error = '';
    if (!this.email || !this.password) {
      this.error = 'Saisissez votre e-mail et votre mot de passe.';
      return;
    }
    try {
      await this.auth.login(this.email, this.password);
      this.router.navigateByUrl('/movies');
    } catch (e: any) {
      // l erreurs mtaa l firebase(auth/) 
      this.error = e.code?.startsWith('auth/') ? 'E-mail ou mot de passe incorrect.' : e.message;
    } finally {
      this.cdr.markForCheck();   // yaffichi l message d'erreur
    }
  }
}