// Simple example: generate monthly revenue with trend and seasonality
function generateRevenueData(months = 24) {
  return Array.from({length: months}, (_, i) => ({
    month: i,
    revenue: 100000 * (1 - 0.02 * i) + 20000 * Math.sin(i * Math.PI / 6) + Math.random() * 5000,
    target: 100000 * (1 - 0.01 * i)
  }));
}