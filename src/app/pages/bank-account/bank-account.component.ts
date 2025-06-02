import { Component, OnInit } from '@angular/core';
import { BankAccount } from 'src/app/interface/usuario/cuenta-bancaria';

@Component({
  selector: 'app-bank-account',
  templateUrl: './bank-account.component.html',
  styleUrl: './bank-account.component.scss'
})
export class BankAccountComponent implements OnInit {
  bankAccount: BankAccount = {
    id: 1,
    accountHolderName: 'Jane Doe',
    balance: 1500.75,
    currency: 'GTQ',
    transactions: [
      { id: 1, type: 'deposit', amount: 1000, date: new Date('2024-01-01'), description: 'Initial deposit' },
      { id: 2, type: 'payment', amount: -100, date: new Date('2024-01-10'), description: 'Utility bill' },
      { id: 3, type: 'withdrawal', amount: -300, date: new Date('2024-01-20'), description: 'ATM withdrawal' }
    ]
  };

  constructor() { }

  ngOnInit(): void {
  }
}
