import { fetchMeals, Meal } from './meals.js';
import { User, TropPauvreErreur } from './user.js';

const mealListElement = document.getElementById('mealList') as HTMLUListElement;

const currentUser = new User(1, 'Bob', 30);
currentUser.loadFromLocalStorage();

const walletDisplay = document.createElement('div');
walletDisplay.id = 'userWalletDisplay';
walletDisplay.className = 'alert alert-info mb-4';
document.querySelector('.col-md-4')?.prepend(walletDisplay);

const historyList = document.getElementById('menuList') as HTMLUListElement;
const historyTitle = document.querySelector('.card-title') as HTMLHeadingElement;

function updateUI() {
  // maj portefeuille
  if (walletDisplay) {
    walletDisplay.innerHTML = `<strong>Utilisateur :</strong> ${currentUser.name} | <strong>Solde :</strong> ${currentUser.wallet}€`;
  }

  // maj commandes
  if (historyList) {
    historyList.innerHTML = '';
    currentUser.orders.forEach(order => {
      const li = document.createElement('li');
      li.className = 'list-group-item';
      li.innerHTML = `Commande #${new Date(order.id).toLocaleTimeString()} : ${order.meals.map(m => m.name).join(', ')} - ${order.total}€`;
      historyList.appendChild(li);
    });
  }
}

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
        updateUI();
        alert(`Commande validée pour ${meal.name} !`);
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
    displayMeals(meals);
    updateUI();
  } catch (error) {
  }
}

init();
