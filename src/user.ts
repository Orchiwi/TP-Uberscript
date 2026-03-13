import { Order } from './meals.js';

export class User {
  id: number;
  name: string;
  wallet: number | Record<string, number>; // Conformément à l'étape 4 (nombre ou objet)
  orders: Order[];

  constructor(id: number, name: string, wallet: number | Record<string, number>) {
    this.id = id;
    this.name = name;
    this.wallet = wallet;
    this.orders = [];
  }
}
