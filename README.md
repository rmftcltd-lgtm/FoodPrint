# Foodprint

Track the carbon footprint of your diet.

A web clone of the [Foodprint](https://foodprint.orth.uk/) concept (Imperial College MSc Computing project): log unpackaged foods, look up barcodes, estimate recipes, and watch your weekly/monthly foodprint.

## Features

- **Dashboard** — foodprint score gauge plus weekly/monthly category breakdown (plant-based, eggs & dairy, fish, meat)
- **Log food** — search a carbon-intensity library based on Poore & Nemecek / Our World in Data factors
- **Scan barcode** — Open Food Facts product lookup with estimated footprint
- **Recipes** — name or ingredient-list estimates with per-ingredient CO₂e
- **Local storage** — meal history stays in the browser (demo data available)

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Notes

- “Foodprints” match the original app’s unit: kg CO₂e per kg of food.
- Barcode lookup requires network access to Open Food Facts.
- This is an educational product clone, not affiliated with the original Foodprint mobile apps.
