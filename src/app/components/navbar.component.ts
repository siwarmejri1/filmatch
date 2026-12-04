import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { filmOutline, heartOutline, peopleOutline, shieldCheckmarkOutline, logOutOutline } from 'ionicons/icons';
import { filter } from 'rxjs';
import { AuthService } from '../services/auth.service';


// l barre ly fyh les onglets  fel footer mtaa les pages ki tabda connecté  o l onglet admin mayben ken lel les admins 
@Component({
  selector: 'app-tab-bar',
  imports: [IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tab-bar slot='bottom' [selectedTab]='current'>
      @if (isAdmin) {
        <!-- Onglet Admin : yrah ken l'admin -->
        <ion-tab-button tab="admin" (click)="go('admin')">
          <ion-icon name="shield-checkmark-outline"></ion-icon>
          <ion-label>Admin</ion-label>
        </ion-tab-button>
      } @else {
        <!-- Onglets yrawhou ken l users  -->
        <ion-tab-button tab="movies" (click)="go('movies')">
          <ion-icon name="film-outline"></ion-icon>
          <ion-label>Films</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="playlist" (click)="go('playlist')">
          <ion-icon name="heart-outline"></ion-icon>
          <ion-label>Playlist</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="matches" (click)="go('matches')">
          <ion-icon name="people-outline"></ion-icon>
          <ion-label>Matchs</ion-label>
        </ion-tab-button>
      }

      <!-- Logout lel zouz admin w user -->
      <ion-tab-button tab="logout" (click)="logout()">
        <ion-icon name="log-out-outline"></ion-icon>
        <ion-label>Sortir</ion-label>
      </ion-tab-button>

    </ion-tab-bar>
  `
})
export class TabBarComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);   // yrafraichi l page baaed l await 

  isAdmin = false;                            // true ki yabda l user admin
  current = this.getCurrent();                // l onglet lmahloul aana 

  constructor() {
    // ysavi les icons lmesstaamlin fel template
    addIcons({ filmOutline, heartOutline, peopleOutline, shieldCheckmarkOutline, logOutOutline });

    
    // yaamel mise a jour lel l onglet lmahloul aana ki ybadal l page
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => {
        this.current = this.getCurrent();
        this.cdr.markForCheck();
      });
  }

  // fel chargement l page ychouf ken l user admin w yaffichi l onglet admin
  async ngOnInit() {
    this.isAdmin = (await this.auth.currentProfile())?.role === 'admin';
    this.cdr.markForCheck();
  }

  // yaamel split lel url w yakhou l segment louwel
  private getCurrent(): string {
    return this.router.url.split('/')[1] ?? '';
  }

  // yaamel navigation lel page lmahloul aana
  go(page: string) {
    this.router.navigateByUrl('/' + page);
  }
  // yaamel logout lel user w yredirigih lel login
  async logout() {
    await this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}