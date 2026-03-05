/**
 * Mock Dataset Generator
 * ----------------------
 * Generates 10,000+ realistic product records for performance testing.
 *
 * WHY THIS EXISTS:
 * In production, data comes from APIs. For development and performance
 * testing, we generate synthetic data that mirrors real-world structure.
 * This lets us stress-test rendering, filtering, sorting, and
 * virtualization without needing a live backend.
 *
 * PERFORMANCE NOTE:
 * This generator runs once and its output is cached.
 * We use deterministic seeding patterns so data is reproducible.
 */

const CATEGORIES = [
  'Electronics',
  'Clothing',
  'Home & Garden',
  'Sports',
  'Books',
  'Toys',
  'Automotive',
  'Health',
  'Food & Beverage',
  'Office Supplies',
];

const REGIONS = [
  'North America',
  'Europe',
  'Asia Pacific',
  'Latin America',
  'Middle East',
  'Africa',
];

const PRODUCT_ADJECTIVES = [
  'Premium', 'Ultra', 'Pro', 'Elite', 'Classic',
  'Advanced', 'Smart', 'Eco', 'Compact', 'Deluxe',
  'Essential', 'Max', 'Lite', 'Plus', 'Standard',
];

const PRODUCT_NOUNS = [
  'Widget', 'Gadget', 'Device', 'Tool', 'Kit',
  'System', 'Module', 'Unit', 'Pack', 'Set',
  'Station', 'Hub', 'Controller', 'Sensor', 'Monitor',
  'Adapter', 'Connector', 'Panel', 'Board', 'Drive',
];

/**
 * Seeded pseudo-random number generator for reproducible datasets.
 * Uses a simple LCG (Linear Congruential Generator).
 */
function createRNG(seed = 42) {
  let state = seed;
  return function () {
    state = (state * 1664525 + 1013904223) & 0xffffffff;
    return (state >>> 0) / 0xffffffff;
  };
}

/**
 * Generates a random date string between two dates.
 */
function randomDate(rng, start, end) {
  const startTime = start.getTime();
  const endTime = end.getTime();
  const timestamp = startTime + rng() * (endTime - startTime);
  return new Date(timestamp).toISOString().split('T')[0];
}

/**
 * Generates a single product record.
 */
function generateRecord(id, rng) {
  const adjective = PRODUCT_ADJECTIVES[Math.floor(rng() * PRODUCT_ADJECTIVES.length)];
  const noun = PRODUCT_NOUNS[Math.floor(rng() * PRODUCT_NOUNS.length)];
  const category = CATEGORIES[Math.floor(rng() * CATEGORIES.length)];
  const region = REGIONS[Math.floor(rng() * REGIONS.length)];

  return {
    id,
    name: `${adjective} ${noun} ${id}`,
    category,
    price: Math.round((rng() * 990 + 10) * 100) / 100, // $10.00 – $1000.00
    sales: Math.floor(rng() * 5000),                     // 0 – 4999
    region,
    date: randomDate(rng, new Date('2024-01-01'), new Date('2025-12-31')),
    rating: Math.round((rng() * 4 + 1) * 10) / 10,      // 1.0 – 5.0
    stock: Math.floor(rng() * 1000),                      // 0 – 999
  };
}

/**
 * Generates the full dataset.
 * @param {number} count — Number of records to generate (default: 12,000)
 * @returns {Array} Array of product record objects
 */
export function generateDataset(count = 12000) {
  const rng = createRNG(42);
  const data = [];

  for (let i = 1; i <= count; i++) {
    data.push(generateRecord(i, rng));
  }

  return data;
}

/**
 * Pre-generated dataset for immediate use.
 * Cached so the generator only runs once per module import.
 */
export const MOCK_DATASET = generateDataset();

export { CATEGORIES, REGIONS };
