import { Injectable, inject , Injector , runInInjectionContext } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Firestore, collection, collectionData, doc, setDoc, updateDoc } from
'@angular/fire/firestore';
import { Observable, firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Movie, UserProfile } from '../models';
// Adresse de base de l'API TMDB (version 3)
const BASE = 'https://api.themoviedb.org/3';
// service mtaa l admin : yaamel recherche aala films fel TMDB o yzyydhom fel base , ygeri les comptes mtaa l users 
@Injectable({ providedIn: 'root' })
export class AdminService {
private http = inject(HttpClient);
private fs = inject(Firestore);
private injector = inject(Injector); // l'injection mtaa l'injecteur Angular 

  // yexecute l fonction fel contexte mtaa l'injecteur Angular (besoin ki yest3ml les services mtaa l'Angular fel fonction)
  private run<T>(fn: () => T): T {
    return runInInjectionContext(this.injector, fn);
  }

// ylawej aal aflem bel essem fel TMDB
searchTmdb(query: string) {
return this.http.get<any>(`${BASE}/search/movie`, {
params: { api_key: environment.tmdbKey, query, language: 'fr-FR' }
});
}
//yrécuperi les détails mtaa l film (genres, acteurs) o y7otou fel collection " movies "
async addMovie(tmdbId: number) {// l id mtaa l film fel TMDB
const d: any = await firstValueFrom(this.http.get(`${BASE}/movie/${tmdbId}`, { 
params: { api_key: environment.tmdbKey, language: 'fr-FR', append_to_response: 'credits' }
}));
const movie: Movie = {
    id: d.id,
title: d.title,
poster: d.poster_path,
year: +(d.release_date || '0').slice(0, 4), // mankhaliou ken l year
genres: d.genres.map((g: any) => g.name),
actors: d.credits.cast.slice(0, 5).map((c: any) => c.name), // l 5 acteurs lmaaroufin
overview: d.overview
};
await this.run(() => setDoc(doc(this.fs, 'movies', String(d.id)), movie));
}
//l flux mtaa l aflem eli fel base mtaa l firestore
movies$(): Observable< Movie[]> {
 return collectionData(collection(this.fs, 'movies')) as unknown as Observable<Movie[]>;
}
// l flux mtaa l users eli fel base mtaa l firestore
  users$(): Observable<UserProfile[]> {
    return collectionData(collection(this.fs, 'users'), { idField: 'uid' }) as unknown as Observable<UserProfile[]>;
  }
//yactivi o ydesactivi l compte mtaa l user (active = true / false) 
setActive(uid: string, active: boolean) {
return updateDoc(doc(this.fs, 'users', uid), { active });
}
}