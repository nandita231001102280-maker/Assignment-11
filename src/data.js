// Sample orders
const customers = ["Aarav", "Priya", "Rohan", "Sneha", "Kabir", "Meera", "Arjun"];
const categories = ["Electronics", "Clothing", "Books"];
export const statuses = ["Completed", "Processing", "Pending", "Cancelled"];
const pattern = [0, 0, 1, 0, 2, 0, 3, 1];

export const orders = Array.from({ length: 48 }, (_, i) => ({
  id: `ORD${1001 + i}`,
  date: new Date(Date.UTC(2026, 6, 1 + i * 3)).toISOString().slice(0, 10),
  customer: customers[(i * 3) % customers.length],
  category: categories[(i * 2 + Math.floor(i / 5)) % categories.length],
  status: statuses[pattern[i % pattern.length]],
  quantity: 1 + (i % 4),
  amount: (1 + (i % 4)) * (300 + ((i * 137) % 900)),
}));

export { categories };
