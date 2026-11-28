import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {IonContent, IonHeader, IonToolbar, IonTitle, IonList, IonItem, IonInput,
  IonButton, IonAvatar, IonText, IonIcon} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {personOutline, calendarOutline, mailOutline, lockClosedOutline, cameraOutline, personAddOutline, alertCircleOutline} from 'ionicons/icons';
import { AuthService } from '../../services/auth.service';
import { PhotoService } from '../../services/photo.service';

// page l sign up 
@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  // importina les composants ly fel page html 
    imports: [
    FormsModule, RouterLink, IonContent, IonHeader, IonToolbar, IonTitle, IonList,
    IonItem, IonInput, IonButton, IonAvatar, IonText, IonIcon
  ]
})
export class RegisterPage {
  private auth = inject(AuthService);
  private photoSvc = inject(PhotoService);
  private router = inject(Router);

  // données mtaa l formulaire ely liés bel ngModel
  f = { nom: '', prenom: '', age: 18, email: '', password: '', photo: '' };
  error = '';   // message mtaa erreur

  constructor() {
    // tsavi les icônes ly staamelnehom fel  HTML mtaa l page hedhy 
        addIcons({ personOutline, calendarOutline, mailOutline, lockClosedOutline, cameraOutline, personAddOutline, alertCircleOutline });
  }
  //thel l caméra o tkhalilna l image fel formulaire 
  async takePhoto() {
    try {
      this.f.photo = await this.photoSvc.takePhoto();
    } catch {
      this.error = 'Photo annulée ou caméra indisponible.';
    }
  }
  // tvérifi l form , tassn3elna l compte , tsavi l image fel locale baaed thel l catalogue 
  async submit() {
    this.error = '';
    if (!this.f.nom || !this.f.prenom || !this.f.email || !this.f.password || !this.f.photo) {
      this.error = 'Tous les champs, y compris la photo, sont obligatoires.';
      return;
    }
    try {
      const uid = await this.auth.register({ ...this.f, age: Number(this.f.age) });  // nrodou l age number 
      await this.photoSvc.saveLocal(uid, this.f.photo);   // l copie locale mtaa  photo (Preferences)
      this.router.navigateByUrl('/movies');
    } catch (e: any) {
      // Messaget mtaa erreurs Firebase  
      this.error = e.code === 'auth/email-already-in-use' ? 'Cet e-mail est déjà utilisé.'
        : e.code === 'auth/weak-password' ? 'Mot de passe trop court (6 caractères minimum).'
        : e.code === 'auth/invalid-email' ? 'Adresse e-mail invalide.'
        : e.message;
    }
  }
 }