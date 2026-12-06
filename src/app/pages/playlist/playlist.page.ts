
import { ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  IonContent, IonHeader, IonToolbar, IonTitle, IonFooter,
  IonButton, IonIcon
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { heartCircle, filmOutline } from 'ionicons/icons';

import { TabBarComponent } from '../../components/navbar.component';
import { AuthService } from '../../services/auth.service';
import { MovieService } from '../../services/movie.service';
import { Movie } from '../../models';
import {AppHeaderComponent} from '../../components/header.component';

// Page "Ma playlist" : les films favoris de l'utilisateur
@Component({
  selector: 'app-playlist',
  templateUrl: './playlist.page.html',
  styleUrls: ['./playlist.page.scss'],
  imports: [
    TabBarComponent,
    IonContent, IonHeader, IonToolbar, IonTitle, IonFooter,
    IonButton, IonIcon,AppHeaderComponent
  ]
})
export class PlaylistPage implements OnInit {
  private auth = inject(AuthService);
  private svc = inject(MovieService);
  private cdr = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);

  uid = '';
  img = 'https://image.tmdb.org/t/p/w185';
  movies: Movie[] = [];
  favs: number[] = [];

 constructor() {
  addIcons({ heartCircle, filmOutline });
}

  async ngOnInit() {
    const p = await this.auth.currentProfile();
    if (!p) return;

    this.uid = p.uid;

    this.svc.movies$()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(m => {
        this.movies = m;
        this.cdr.markForCheck();
      });

    this.svc.favorites$(p.uid)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(f => {
        this.favs = f;
        this.cdr.markForCheck();
      });
  }

  // Les films elii  l'id mte3hom fel favoris
  get playlist(): Movie[] {
    return this.movies.filter(m => this.favs.includes(m.id));
  }

  // bech na7iw  film des favoris (clique 3all coeur)
  remove(m: Movie) {
    return this.svc.removeFavorite(this.uid, m.id);
  }
}
