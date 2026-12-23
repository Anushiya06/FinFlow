export const inr = (n: number) => '₹' + (n / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });
export const limitColor = (r: number) => (r >= 1 ? 'red' : r >= 0.8 ? 'amber' : 'green') as 'red' | 'amber' | 'green';
export const lifeHours = (amount: number, income: number) => (income ? amount / (income / 176) : 0);
export const daysLeft = (d = new Date()) => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() + 1;
