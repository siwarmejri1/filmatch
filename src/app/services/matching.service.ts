import { Injectable, inject } from '@angular/core';
import { Firestore, collection, collectionData } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Movie, UserProfile } from '../models';
import { diceFilms, jaccard } from './similarity';


// Poids mte3 koll critère selon l'importance mte3ou fel score final
export const WEIGHTS = {
  films: 0.35,
  genres: 0.3,
  acteurs: 0.2,
  epoques: 0.15,
};

// Seuil min mte3 compatibilité
export const THRESHOLD = 75;

// houni 7atin nb min de films favoris bch ykoun 3ana assez de données w maysirech faux match 
export const MIN_FAVORITES = 3;

//interface feha structure de l objet mte3 les parties de la comparaison (films, genres, acteurs, epoques)
export interface MatchParts {
  films: number;
  genres: number;
  acteurs: number;
  epoques: number;
}

//interface feha structure de l objet mte3 le résultat de la comparaison (user, score, parts)
export interface MatchResult {
  user: UserProfile;
  score: number; // score global mte3 la comparaison en %
  parts: MatchParts; //detail par critère (films, genres, acteurs, epoques)
}

//interface feha structure de l objet mte3 les caractéristiques d un profil (films, genres, acteurs, epoques)
interface ProfileFeatures {
  films: number[]; //tableau mte3 les id mte3 les films

  // bch nesta3mlou les ensembles (Set) pour les genres, acteurs et époques bch nevitiw les doublons
  genres: Set<string>; //ensemble mte3 les genres
  acteurs: Set<string>; //ensemble mte3 les acteurs
  epoques: Set<number>; //ensemble mte3 les années (décennies)
}

//service dispo fel app koll
@Injectable({
  providedIn: 'root',
})
export class MatchingService {
  private fs = inject(Firestore); //instance mte3 Firestore bch nesta3mlouha fel service

  // Récupération des profils publics
  // 3ana flux de données mte3 les utilisateurs (Observable) bch nesta3mlouha fel component
  // kenou fama changement fel collection mte3 les utilisateurs raw l Observable yeb3ath les données jdida automatiquement
  users$(): Observable<UserProfile[]> {
    return collectionData(
      collection(this.fs, 'users'), // accès à la collection mte3 les utilisateurs fel Firestore
      { idField: 'uid' }, // bch nesta3mlou idField ka propriété mte3 l'utilisateur (uid)
    ) as Observable<UserProfile[]>;
  }

  // Extraction lel caractéristiques mte3 l user selon les films favoris mte3ou (Id) w le catalogue mte3 les films
  private profile(favIds: number[], catalog: Map<number, Movie>): ProfileFeatures {
    const movies = favIds
      .filter((id) => catalog.has(id)) // Récupérer ken les films id mawjoudin fl catalogue
      .map((id) => catalog.get(id)!); //transformer les ids mte3 les films en objet (Movie)

    return {
      films: movies.map((m) => m.id),

      // Genres uniques
      genres: new Set(movies.flatMap((m) => m.genres ?? [])),

      // Acteurs uniques
      acteurs: new Set(movies.flatMap((m) => m.actors ?? [])),

      // Décennies uniques w ignoriw les années nulles ou invalides
      epoques: new Set(
        movies
          .map((m) => m.year)
          .filter((year) => typeof year === 'number' && Number.isFinite(year) && year > 0)
          .map((year) => Math.floor(year / 10) * 10),
      ),
    };
  }
  // Comparaison entre deux utilisateurs
  compare(a: UserProfile, b: UserProfile, catalog: Map<number, Movie>): Omit<MatchResult, 'user'> | null {
    const pa = this.profile(a.favorites ?? [], catalog);
    const pb = this.profile(b.favorites ?? [], catalog);

    // nverifiw nb min de favoris valides
    if (pa.films.length < MIN_FAVORITES || pb.films.length < MIN_FAVORITES) {
      return null;
    }

    // Calcul similarité des films favoris
    const parts: MatchParts = {
      // Comparaison des IDs des films avec Dice
      films: diceFilms(pa.films, pb.films),

      // Comparaison des caractéristiques avec Jaccard
      genres: jaccard(pa.genres, pb.genres),
      acteurs: jaccard(pa.acteurs, pb.acteurs),
      epoques: jaccard(pa.epoques, pb.epoques),
    };

    // Calcul du score global pondéré
    const score =
      WEIGHTS.films * parts.films +
      WEIGHTS.genres * parts.genres +
      WEIGHTS.acteurs * parts.acteurs +
      WEIGHTS.epoques * parts.epoques;

    const pct = (value: number) => Math.round(value * 100);
    console.log(a.prenom, b.prenom, parts, score);

    return {
      score: pct(score),
      parts: {
        films: pct(parts.films),
        genres: pct(parts.genres),
        acteurs: pct(parts.acteurs),
        epoques: pct(parts.epoques),
      },
    };
    
  }

  // Classement users bel compatibilité
  rank(me: UserProfile, users: UserProfile[], movies: Movie[]): MatchResult[] {
    // nasn3ou catalogue des films
    const catalog = new Map<number, Movie>(movies.map((m) => [m.id, m]));

    return (
      users
        // na7iwles admins
        .filter((u) => u.uid !== me.uid && u.active && (u as UserProfile & { role?: string }).role !== 'admin')
         // Comparer les profils
        .map((user) => {
          const result = this.compare(me, user, catalog);

          return result ? { user, ...result } : null;
        })

        // w Éliminew les profils manjmouch na3mlou match m3ahom (null) w score < 75%
        .filter((result): result is MatchResult => result !== null && result.score > THRESHOLD )

        // Tri mel score le plus élevé lel plus faible
        .sort((a, b) => b.score - a.score)
    );
  }
}
