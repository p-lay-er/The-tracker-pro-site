// Invented data. Every number on the sample phone is worked out from this list.
window.TT_SAMPLE = {
  budget: 15000,
  daysLeft: 10,
  milestoneTarget: 10000,
  categories: {
    food: { name: 'Food & Dining', color: '#F97316', letter: 'F' },
    groceries: { name: 'Groceries', color: '#22C55E', letter: 'G' },
    transport: { name: 'Transport & Fuel', color: '#3B82F6', letter: 'T' },
    bills: { name: 'Bills & Recharge', color: '#EAB308', letter: 'B' },
    shopping: { name: 'Shopping', color: '#EC4899', letter: 'S' },
    subscriptions: { name: 'Subscriptions', color: '#8B5CF6', letter: 'S' },
    transfer: { name: 'Internal Transfer', color: '#0EA5E9', letter: '⇄' }
  },
  accounts: { card: 'Rewards Card', bank: 'Savings' },
  transactions: [
    { title: 'Swiggy', category: 'food', account: 'card', amount: 480, kind: 'expense' },
    { title: 'Refund · Blinkit', category: 'groceries', account: 'card', amount: 220, kind: 'refund' },
    { title: 'Savings → Rewards Card', category: 'transfer', account: 'bank', amount: 12500, kind: 'transfer' },
    { title: 'Flipkart', category: 'shopping', account: 'card', amount: 3499, kind: 'expense' },
    { title: 'Blinkit', category: 'groceries', account: 'card', amount: 1260, kind: 'expense' },
    { title: 'UPI Savings', category: 'transport', account: 'bank', amount: 342, kind: 'expense' },
    { title: 'Airtel', category: 'bills', account: 'bank', amount: 799, kind: 'expense' },
    { title: 'Netflix', category: 'subscriptions', account: 'card', amount: 649, kind: 'expense' }
  ],
  pending: { title: 'Zomato', category: 'food', account: 'card', amount: 620, kind: 'expense' },
  blocked: { title: 'IPO application', amount: 14820 }
};
