import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  Firestore, collection, collectionData, doc, docData, setDoc, updateDoc,
  arrayUnion, arrayRemove
} from '@angular/fire/firestore';
import { Observable, map } from 'rxjs';
import { Movie, UserProfile } from '../models';

const BASE = 'https://api.themoviedb.org/3';

// service mtaa les films : yjib les films mel Firestore, yzidl favoris w yimporti des films mel TMDB 
@Injectable({ providedIn: 'root' })
export class MovieService {
  private http = inject(HttpClient);
  private fs = inject(Firestore);

  // tous les films mta3 l base ( collection movies )
  movies$(): Observable<Movie[]> {
    return collectionData(collection(this.fs, 'movies')) as Observable<Movie[]>;
  }

  // profil mtaa user wehed en temps réel ( l uid yetzed menn l id mtaa l document )
  profile$(uid: string): Observable<UserProfile> {
    return docData(doc(this.fs, 'users', uid), { idField: 'uid' }) as Observable<UserProfile>;
  }

  // les id mtaa les films favoris mtaa user
  favorites$(uid: string): Observable<number[]> {
    return this.profile$(uid).pipe(map(u => u?.favorites ?? []));
  }

  // arrayUnion yzid l id ken mahouch mawjoud ( pas de doublon )
  addFavorite(uid: string, movieId: number) {
    return updateDoc(doc(this.fs, 'users', uid), { favorites: arrayUnion(movieId) });
  }

  // arrayRemove yna7i l id mel tableau
  removeFavorite(uid: string, movieId: number) {
    return updateDoc(doc(this.fs, 'users', uid), { favorites: arrayRemove(movieId) });
  }

}