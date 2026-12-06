import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import {
  IonContent, IonHeader, IonToolbar, IonTitle, IonFooter, IonList, IonItem,
  IonAvatar, IonLabel, IonBadge, IonIcon, IonText
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { personCircleOutline } from 'ionicons/icons';
import { combineLatest, filter, from, map, switchMap } from 'rxjs';
import { TabBarComponent } from '../../components/navbar.component';
import { AuthService } from '../../services/auth.service';
import { MovieService } from '../../services/movie.service';
import { MatchingService, THRESHOLD } from '../../services/matching.service';
import { UserProfile } from '../../models';
import {AppHeaderComponent} from '../../components/header.component';

// Page « Mes matchs » : utilisateurs dont les goûts correspondent aux miens
@Component({
  selector: 'app-matches',
  templateUrl: './matches.page.html',
  styleUrls: ['./matches.page.scss'],
  imports: [
    AsyncPipe, TabBarComponent, IonContent, IonHeader, IonToolbar, IonTitle, IonFooter,
    IonList, IonItem, IonAvatar, IonLabel, IonBadge, IonIcon, IonText, AppHeaderComponent,
  ],
})
export class MatchesPage {
  private auth = inject(AuthService);
  private movieSvc = inject(MovieService);
  private matching = inject(MatchingService);

  threshold = THRESHOLD;

  // bch n3awdou nehsbou automatiquement dès que l users, l films wela l profile mte3i yetbeddlou
  shown$ = from(this.auth.currentProfile()).pipe(
    filter((p): p is UserProfile => !!p),
    switchMap(me =>
      combineLatest([
        this.matching.users$(),
        this.movieSvc.movies$(),
        this.movieSvc.profile$(me.uid)
      ]).pipe(
        map(([users, movies, myProfile]) => this.matching.rank(myProfile, users, movies))
      )
    )
  );

  constructor() {
    addIcons({ personCircleOutline });
  }
}