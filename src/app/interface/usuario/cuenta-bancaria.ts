export interface BankAccount {
  id: number;
  accountHolderName: string;
  balance: number;
  currency: string;
  transactions: Transaction[];
}

export interface Transaction {
  id: number;
  type: string;  // e.g., 'deposit', 'withdrawal', 'payment'
  amount: number;
  date: Date;
  description: string;
}
