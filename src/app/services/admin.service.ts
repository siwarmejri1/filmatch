import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Firestore, collection, collectionData, doc, setDoc } from
'@angular/fire/firestore';
import { Observable, firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Movie } from '../models';
// Adresse de base de l'API TMDB (version 3)
const BASE = 'https://api.themoviedb.org/3';
// service mtaa l admin : yaamel recherche aala films fel TMDB o yzyydhom fel base , ygeri les comptes mtaa l users 
@Injectable({ providedIn: 'root' })
export class AdminService {
private http = inject(HttpClient);
private fs = inject(Firestore);
// ylawej aal aflem bel essem fel TMDB
searchTmdb(query: string) {
return this.http.get<any>(`${BASE}/search/movie`, {
params: { api_key: environment.tmdbKey, query, language: 'fr-FR' }
});
}
//yrécuperi les détails mtaa l film (genres, acteurs) o y7otou fel collection " movies "
async addMovie(tmdbId: number) {// l id mtaa l film fel TMDB
const d: any = await
firstValueFrom(this.http.get(`${BASE}/movie/${tmdbId}`, { 
params: { api_key: environment.tmdbKey, language: 'fr-FR',
append_to_response: 'credits' }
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
await setDoc(doc(this.fs, 'movies', String(d.id)), movie);
}
//l flux mtaa l aflem eli fel base mtaa l firestore
movies$(): Observable< Movie[]> {
return collectionData(collection(this.fs, 'movies')) as
Observable<Movie[]>;
}
}