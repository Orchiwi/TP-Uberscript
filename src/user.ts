import { Order, Meal } from './meals.js';

export class TropPauvreErreur extends Error {
  constructor(message: string, public restant: number, public total: number) {
    super(message);
    this.name = 'TropPauvreErreur';
  }
}

export class User {
  id: number;
  name: string;
  wallet: number;
  orders: Order[];

  constructor(id: number, name: string, wallet: number) {
    this.id = id;
    this.name = name;
    this.wallet = wallet;
    this.orders = [];
  }

  orderMeal(meal: Meal) {
    if (this.wallet < meal.price) {
      throw new TropPauvreErreur(
        `Fonds insuffisants pour ${meal.name}`,
        this.wallet,
        meal.price
      );
    }
    
    this.wallet -= meal.price;

    const newOrder: Order = {
      id: Date.now(),
      meals: [meal],
      total: meal.price
    };
    this.orders.push(newOrder);

    console.log(`Paiement effectué pour ${meal.name}. Nouveau solde : ${this.wallet}€`);
    this.saveToLocalStorage();
  }

  // => JSON LocalStorage
  saveToLocalStorage(): void {
    const userData: { wallet: number; orders: Order[] } = {
      wallet: this.wallet,
      orders: this.orders
    };
    localStorage.setItem(`user_${this.id}_data`, JSON.stringify(userData));
  }

  // extract JSON
  loadFromLocalStorage(): void {
    const savedData: string | null = localStorage.getItem(`user_${this.id}_data`);
    if (savedData) {
      const parsed: { wallet: number; orders: Order[] } = JSON.parse(savedData);
      this.wallet = parsed.wallet;
      this.orders = parsed.orders;
    }
  }

  // total dépensé
  getTotalSpent(): number {
    return this.orders.reduce((total: number, order: Order) => total + order.total, 0);
  }

  // supprimer commande
  deleteOrder(orderId: number): void {
    const orderIndex: number = this.orders.findIndex((o: Order) => o.id === orderId);
    if (orderIndex !== -1) {
      const orderToDelete: Order = this.orders[orderIndex];
      
      // remboursement
      this.wallet += orderToDelete.total;
      
      // suppression de l'historique
      this.orders.splice(orderIndex, 1);
      
      this.saveToLocalStorage();
      console.log(`Commande #${orderId} supprimée et remboursée.`);
    }
  }
}
