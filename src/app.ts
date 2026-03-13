import { fetchMeals, Meal } from './meals.js';
import { User, TropPauvreErreur } from './user.js';

const mealListElement = document.getElementById('mealList') as HTMLUListElement;

const currentUser = new User(1, 'Bob', 30);
currentUser.loadFromLocalStorage();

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
      try {
        currentUser.orderMeal(meal);
        alert(`Commande validée pour ${meal.name} ! Solde restant : ${currentUser.wallet}€`);
        console.log('Historique des commandes (user.orders) :', currentUser.orders);
      } catch (error) {
        if (error instanceof TropPauvreErreur) {
          alert(`Erreur : ${error.message}. Portefeuille : ${error.restant}€, Prix : ${error.total}€`);
        } else {
          console.error(error);
        }
      }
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
