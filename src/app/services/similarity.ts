
// bch ne7sbou nbr d'éléments communs entre deux ensembles
export const inter = <T>(a: Set<T>, b: Set<T>): number => {
  let count = 0;

  for (const item of a) {
    if (b.has(item)) {
      count++;
    }
  }

  return count;
};

// Similarité de Jaccard
// bch ne7sbou le rapport entre les éléments communs et l'union des deux ensembles
export const jaccard = <T>(a: Set<T>, b: Set<T>): number => {
  //kenou les 2 ensembles vides raw famech similarité
  if (a.size === 0 || b.size === 0) {
    return 0;
  }
  //sinon
  //ne7sbou le nombre d'éléments communs
  const common = inter(a, b);
  // w ne7sbou l'union mte3hom

  const union = a.size + b.size - common; // houni 3mallna -common bch nevitiw les doublons

  return common / union;
};

// Similarité de Dice pour les films
// bch ne7sbou le rapport entre les éléments communs et la somme des tailles des deux ensembles
export const diceFilms = (a: number[], b: number[]): number => {
  //kenou users ma3andouch films favoris raw famech similarité
  if (a.length === 0 || b.length === 0) {
    return 0;
  }
  //sinon
  //na3mlou parcourt mte3 films fel a w ncheckiw kenou fel b bl include ne7sbou le nombre d'éléments communs
  const common = a.filter((id) => b.includes(id)).length;

  return (2 * common) / (a.length + b.length);
};