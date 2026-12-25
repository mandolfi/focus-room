/** Tre piante, poi tre gattini, poi tre macchinine, e si ricomincia. */
export const prizeKind = (index: number) => (['plant', 'cat', 'car'] as const)[Math.floor(index / 3) % 3]
