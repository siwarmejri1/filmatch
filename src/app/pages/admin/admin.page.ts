import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, Subject, catchError, of, switchMap } from 'rxjs';
import { IonContent, IonHeader, IonToolbar, IonTitle, IonFooter, IonSegment, IonSegmentButton,
  IonLabel, IonIcon, IonSearchbar, IonList, IonListHeader, IonItem, IonThumbnail,
  IonAvatar, IonButton, IonBadge, IonToggle, IonText
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { filmOutline, peopleOutline, checkmarkCircleOutline, alertCircleOutline } from 'ionicons/icons';
import { TabBarComponent } from '../../components/navbar.component';
import { AdminService } from '../../services/admin.service';
import { Movie, UserProfile } from '../../models';
/**
* Page d'administration (protégée par authGuard et adminGuard).
* Deux onglets : « Films » (recherche TMDB et ajout) et « Utilisateurs »
(activation).
*/
// l page mtaa l administration 
@Component({
selector: 'app-admin',
standalone: true,
templateUrl: './admin.page.html',
styleUrls: ['./admin.page.scss'],
imports: [
    AsyncPipe, TabBarComponent, IonContent, IonHeader, IonToolbar, IonTitle, IonFooter,
    IonSegment, IonSegmentButton, IonLabel, IonIcon, IonSearchbar, IonList, IonListHeader,
    IonItem, IonThumbnail, IonAvatar, IonButton, IonBadge, IonToggle, IonText
  ]
})
export class AdminPage {
private admin = inject(AdminService);
private cdr = inject(ChangeDetectorRef); // trefraichi  l écran
tab = 'films'; // l onglet lmahloul aana (films / users)
query = ''; // l texte lmahloul aana fel barre de recherche
results: any[] = []; //résultats mtaa l recherche TMDB
movies: Movie[] = []; // l aflem ly maoujoudin déjà fel base mtaa l firestore
img = 'https://image.tmdb.org/t/p/w92'; // prefixe mtaa l url mtaa l poster mtaa l film fel TMDB

// lmsg mtaa l barre de recherche
  message = '';
  messageType: 'success' | 'warning' | 'danger' = 'success';

// l flux mtaa l users eli fel base mtaa l firestore
users$: Observable<UserProfile[]> = this.admin.users$();

 //kol recherche tetaada bel flux hedha : switchMap ykhalih ydesactivi l recherche l9dima ki tji recherche jdida
  private queries = new Subject<string>();
  private baseIds = new Set<number>();        // ids mtaa l aflem ly maoujoudin déjà fel base mtaa l firestore

  constructor() {
    // ysavi l icons ly staamelnehom fel html 
    addIcons({ filmOutline, peopleOutline, checkmarkCircleOutline, alertCircleOutline });

    // yrecherchi l TMDB ki l texte mtaa l barre de recherche yetbadel
    this.queries.pipe(
      switchMap(q => q.length < 2
        ? of({ results: [] })
        : this.admin.searchTmdb(q).pipe(catchError(() => of({ results: [] })))),
      takeUntilDestroyed()
    ).subscribe(r => {
      this.results = r.results;
      this.cdr.markForCheck();
    });

    // yrecherchi l base mtaa l firestore yaffichi l liste mtaa l films o ydetecti l doublons
    this.admin.movies$().pipe(takeUntilDestroyed()).subscribe(list => {
      this.movies = list;
      this.baseIds = new Set(list.map(m => m.id));
      this.cdr.markForCheck();
    });
  }

// ychargi l onglet lmahloul aana ki ybadal l page
onTab(ev: any) { this.tab = ev.detail.value; }
//naaytoulha fy kol saisie tlanci rehcerche 
onQuery(ev: any) { this.query = (ev.detail.value ?? '').trim();
    this.queries.next(this.query); }
//ylanci l recherche TMDB ki l texte mtaa l barre de recherche mahoush  feragh
 search() { this.queries.next(this.query); }
   // l croix mtaa l barre de recherche yvidi byha champs 
  clear() {
    this.query = '';
    this.queries.next('');
  }
 // true ken lfilm maoujoud déjà fel base 
  inBase(id: number) { return this.baseIds.has(id); }
//yajouti l film ly khtarneh aana fel base mtaa l firestore
  async add(m: any) {
    if (this.inBase(m.id)) {
      this.show('warning', '« ' + m.title + ' » est déjà dans la base.');
      return;
    }
    try {
      await this.admin.addMovie(m.id);
      this.show('success', '« ' + m.title + ' » a été ajouté à la base.');
    } catch {
      this.show('danger', 'Impossible d\'ajouter ce film (droits ou connexion).');
    }
  }
    // l icone mtaa l message mtaa l barre de recherche (checkmark / alert)
  get messageIcon() {
    return this.messageType === 'success' ? 'checkmark-circle-outline' : 'alert-circle-outline';
  }

  // yaffichi l message o ytrefraichi l écran (markForCheck) ki yetbadel l etat mtaa l message
  private show(type: 'success' | 'warning' | 'danger', text: string) {
    this.messageType = type;
    this.message = text;
    this.cdr.markForCheck();
  }
//l admin maynjmesh ydesactivi rouhou 
isAdmin(u: UserProfile) { return u.role === 'admin'; }
//yactivi o ydesactivi l compte mtaa l user selon l etat mtaa l interrupteur (toggle)
toggle(u: UserProfile, ev: any) { return this.admin.setActive(u.uid,
ev.detail.checked); }
}
