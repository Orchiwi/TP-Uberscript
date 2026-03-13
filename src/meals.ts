export type Meal = {
  id: number;
  name: string;
  calories: number;
  price: number;
};

export type Order = {
  id: number;
  meals: Meal[];
  total: number;
};

const MEALS_API_URL = 'https://keligmartin.github.io/api/meals.json';

export async function fetchMeals(): Promise<Meal[]> {
  try {
    const response = await fetch(MEALS_API_URL);
    if (!response.ok) {
      throw new Error('Erreur lors du chargement des repas');
    }
    return await response.json();
  } catch (error) {
    console.error('Erreur lors du chargement des repas');
    throw error;
  }
}
