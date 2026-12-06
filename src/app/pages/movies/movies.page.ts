import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  IonContent, IonHeader, IonToolbar, IonTitle, IonFooter, IonSearchbar,
  IonList, IonItem, IonThumbnail, IonLabel, IonButton,  IonChip, IonIcon
} from '@ionic/angular';

import { TabBarComponent } from '../../components/navbar.component';
import { AuthService } from '../../services/auth.service';
import { MovieService } from '../../services/movie.service';
import { Movie } from '../../models';
import {AppHeaderComponent} from '../../components/header.component';

// page l catalogue : liste des films, recherche, bouton favori
@Component({
  selector: 'app-movies',
  templateUrl: './movies.page.html',
  styleUrls: ['./movies.page.scss'],
  imports: [
    TabBarComponent, IonContent, IonHeader, IonToolbar, IonTitle, IonFooter, IonSearchbar,
    IonList, IonItem, IonThumbnail, IonLabel, IonButton, IonChip, IonIcon,AppHeaderComponent
  ]
})
export class MoviesPage implements OnInit {
  private auth = inject(AuthService);
  private svc = inject(MovieService);
  private cdr = inject(ChangeDetectorRef);   // yrafraichi l ecran baaed ma ywaslou les données
  private destroyRef = inject(DestroyRef);   // yaaref waqteh tetna77a l page besh nwa9fou l subscriptions

  uid = '';
  isAdmin = false;
  q = '';                                    // l texte mtaa l recherche
  pageSize = 10;                             // nb de films par page
  visible = 10;                              // nb de films bech yetaffichiw tawa
  genre = '';                                // l genre  ('' = tous les films)
  message = '';
  img = 'https://image.tmdb.org/t/p/w185';   // préfixe mtaa les affiches TMDB
  movies: Movie[] = [];
  favs: number[] = [];

  async ngOnInit() {
    const p = await this.auth.currentProfile();
    if (!p) return;
    this.uid = p.uid;
    this.svc.movies$().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(m => {
      this.movies = m;
      this.cdr.markForCheck();
    });
    this.svc.favorites$(p.uid).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(f => {
      this.favs = f;
      this.cdr.markForCheck();
    });
  }

  // la liste des genres mawjouda fel catalogue (sans doublon, triée)
  get genres(): string[] {
    return [...new Set(this.movies.flatMap(m => m.genres))].sort();
  }

  // kif tenzel 3al genre tsir deselection (yarja3 lel tous), 
  setGenre(g: string) {
    this.genre = this.genre === g ? '' : g;
    this.visible = this.pageSize;
  }

  // filtre par genre (chips) ET par titre, genre ou acteur ( fl barre de recherche)
  get filtered(): Movie[] {
    const q = this.q.toLowerCase().trim();
    return this.movies.filter(m =>
      (!this.genre || m.genres.includes(this.genre)) &&
      (!q ||
        m.title.toLowerCase().includes(q) ||
        m.genres.some(g => g.toLowerCase().includes(q)) ||
        m.actors.some(a => a.toLowerCase().includes(q))));
  }

  // les films eli yetaffichiw (par 10, w kol clic 3la "Voir plus" yzid 10)
  get shown(): Movie[] { return this.filtered.slice(0, this.visible); }
  get hasMore(): boolean { return this.filtered.length > this.visible; }
  showMore() { this.visible += this.pageSize; }

  onQuery(ev: any) {
    this.q = ev.detail.value ?? '';
    this.visible = this.pageSize;         
  }
  isFav(id: number) { return this.favs.includes(id); }

  // ken l film fel favoris yna77ih sinon yzidou
  toggleFav(m: Movie) {
    return this.isFav(m.id) ? this.svc.removeFavorite(this.uid, m.id) : this.svc.addFavorite(this.uid, m.id);
  }

}