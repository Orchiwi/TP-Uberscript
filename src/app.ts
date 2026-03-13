import { fetchMeals, Meal } from './meals.js';

const mealListElement = document.getElementById('mealList') as HTMLUListElement;

function displayMeals(meals: Meal[]) {
  if (!mealListElement) return;

  mealListElement.innerHTML = '';

  meals.forEach(meal => {
    const li = document.createElement('li');
    li.className = 'list-group-item d-flex justify-content-between align-items-center';
    li.innerHTML = `
      <span>${meal.name} - ${meal.price}€</span>
      <button class="btn btn-sm btn-outline-primary" data-id="${meal.id}">Commander</button>
    `;

    const btn = li.querySelector('button');
    btn?.addEventListener('click', () => {
      console.log(`Commande du repas : ${meal.name}`);
    });

    mealListElement.appendChild(li);
  });
}

async function init() {
  try {
    const meals = await fetchMeals();
    console.log('Repas chargés :', meals);
    displayMeals(meals);
  } catch (error) {
  }
}

init();
