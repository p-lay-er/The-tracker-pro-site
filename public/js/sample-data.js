// Invented data. Every number on the sample phone is worked out from this list.
window.TT_SAMPLE = {
  budget: 15000,
  daysLeft: 10,
  milestoneTarget: 10000,
  categories: {
    food: { name: 'Food & Dining', color: '#C2410C', icon: 'food' },
    groceries: { name: 'Groceries', color: '#15803D', icon: 'groceries' },
    transport: { name: 'Transport & Fuel', color: '#1D4ED8', icon: 'transport' },
    bills: { name: 'Bills & Recharge', color: '#A16207', icon: 'bills' },
    shopping: { name: 'Shopping', color: '#BE185D', icon: 'shopping' },
    subscriptions: { name: 'Subscriptions', color: '#6D28D9', icon: 'subscriptions' },
    transfer: { name: 'Transfer', color: '#0369A1', icon: 'transfer' }
  },
  accounts: { card: 'Card', bank: 'Savings' },
  transactions: [
    { title: 'Swiggy', category: 'food', account: 'card', amount: 480, kind: 'expense' },
    { title: 'Refund · Blinkit', category: 'groceries', account: 'card', amount: 220, kind: 'refund' },
    { title: 'Savings to Card', category: 'transfer', account: 'bank', amount: 12500, kind: 'transfer' },
    { title: 'Flipkart', category: 'shopping', account: 'card', amount: 3499, kind: 'expense' },
    { title: 'Blinkit', category: 'groceries', account: 'card', amount: 1260, kind: 'expense' },
    { title: 'UPI Savings', category: 'transport', account: 'bank', amount: 342, kind: 'expense' },
    { title: 'Airtel', category: 'bills', account: 'bank', amount: 799, kind: 'expense' },
    { title: 'Netflix', category: 'subscriptions', account: 'card', amount: 649, kind: 'expense' }
  ],
  pending: { title: 'Zomato', category: 'food', account: 'card', amount: 620, kind: 'expense',
    sender: 'alerts@zomato-pay.example', mail: ['Rs. ', '620.00', ' spent at ZOMATO on your card XX0000.'] },
  blocked: { title: 'IPO application', amount: 14820 }
};
