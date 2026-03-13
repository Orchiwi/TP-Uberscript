import { fetchMeals } from './meals.js';

async function init() {
  try {
    const meals = await fetchMeals();
    console.log('Repas chargés :', meals);
  } catch (error) {
  }
}

init();
