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

const mealNameInput = document.getElementById('mealName') as HTMLInputElement;
const mealCaloriesInput = document.getElementById('mealCalories') as HTMLInputElement;
const mealPriceInput = document.getElementById('mealPrice') as HTMLInputElement;
const addMealBtn = document.getElementById('addMealBtn') as HTMLButtonElement;
const priceFilterInput = document.getElementById('priceFilter') as HTMLInputElement;
const calculateMenuBtn = document.getElementById('calculateMenuBtn') as HTMLButtonElement;
const menuTotalHT = document.getElementById('menuTotalHT') as HTMLSpanElement;
const menuTotalTTC = document.getElementById('menuTotalTTC') as HTMLSpanElement;

// liste repas (API + localstorage)
let allMeals: Meal[] = [];

// save localstorage
function saveCustomMeals(): void {
  const customMeals: Meal[] = allMeals.filter((m: Meal) => m.id > 1000);
  localStorage.setItem('custom_meals', JSON.stringify(customMeals));
}

// charger les repas personnalisés
function loadCustomMeals(): Meal[] {
  const saved: string | null = localStorage.getItem('custom_meals');
  return saved ? JSON.parse(saved) : [];
}

function updateUI(): void {
  // maj portefeuille
  if (walletDisplay) {
    walletDisplay.innerHTML = `<strong>Utilisateur :</strong> ${currentUser.name} | <strong>Solde :</strong> ${currentUser.wallet.toFixed(2)}€`;
  }

  // maj commandes
  if (historyList) {
    historyList.innerHTML = '';
    currentUser.orders.forEach((order: any) => {
      const li: HTMLLIElement = document.createElement('li');
      li.className = 'list-group-item d-flex justify-content-between align-items-center';
      li.innerHTML = `
        <div>
          <strong>#${new Date(order.id).toLocaleTimeString()}</strong> : 
          ${order.meals.map((m: Meal) => m.name).join(', ')} - ${order.total}€
        </div>
        <button class="btn btn-sm btn-danger delete-order-btn" data-id="${order.id}">×</button>
      `;

      // supprimer commandes
      const deleteBtn: HTMLButtonElement | null = li.querySelector('.delete-order-btn');
      deleteBtn?.addEventListener('click', () => {
        currentUser.deleteOrder(order.id);
        updateUI();
      });

      historyList.appendChild(li);
    });
  }
}

function displayMeals(meals: Meal[]): void {
  if (!mealListElement) return;

  mealListElement.innerHTML = '';

  meals.forEach((meal: Meal) => {
    const li: HTMLLIElement = document.createElement('li');
    li.className = 'list-group-item d-flex justify-content-between align-items-center';
    li.innerHTML = `
      <span>${meal.name} - ${meal.price}€</span>
      <button class="btn btn-sm btn-outline-primary" data-id="${meal.id}">Commander</button>
    `;

    const btn: HTMLButtonElement | null = li.querySelector('button');
    btn?.addEventListener('click', () => {
      try {
        currentUser.orderMeal(meal);
        updateUI();
        alert(`Commande validée pour ${meal.name} !`);
      } catch (error: unknown) {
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

async function init(): Promise<void> {
  try {
    const apiMeals: Meal[] = await fetchMeals();
    const customMeals: Meal[] = loadCustomMeals();
    allMeals = [...apiMeals, ...customMeals];
    
    displayMeals(allMeals);
    updateUI();

    // filtre par prix
    priceFilterInput?.addEventListener('input', () => {
      const maxPrice: number = parseFloat(priceFilterInput.value);
      if (isNaN(maxPrice)) {
        displayMeals(allMeals);
      } else {
        const filteredMeals: Meal[] = allMeals.filter((m: Meal) => m.price <= maxPrice);
        displayMeals(filteredMeals);
      }
    });

    // nouveau repas
    addMealBtn?.addEventListener('click', () => {
      const name: string = mealNameInput.value;
      const calories: number = parseInt(mealCaloriesInput.value);
      const price: number = parseInt(mealPriceInput.value);

      if (name && !isNaN(calories) && !isNaN(price)) {
        const newMeal: Meal = {
          id: Date.now(),
          name,
          calories,
          price
        };

        allMeals.push(newMeal);
        saveCustomMeals();
        
        displayMeals(allMeals);

        mealNameInput.value = '';
        mealCaloriesInput.value = '';
        mealPriceInput.value = '';
        
        alert(`Repas "${name}" ajouté à la liste !`);
      } else {
        alert('Veuillez remplir tous les champs!');
      }
    });

    // HT/TTC/TVA
    calculateMenuBtn?.addEventListener('click', () => {
      const totalTTC: number = currentUser.getTotalSpent();
      const totalHT: number = totalTTC / 1.20;

      if (menuTotalTTC) menuTotalTTC.innerText = totalTTC.toFixed(2);
      if (menuTotalHT) menuTotalHT.innerText = totalHT.toFixed(2);
    });

  } catch (error: unknown) {
  }
}

init();
