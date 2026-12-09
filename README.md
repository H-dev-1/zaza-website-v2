# Aya Restaurant website

The single-page website for Aya, a Turkish restaurant at 80 Kirkgate, Wakefield.

Built with React, TypeScript, Vite and Tailwind CSS.

## Run it locally

```
npm install
npm run dev
```

## Build

```
npm run build
```

The site is built into `dist/`. DigitalOcean uses `npm run build:digitalocean`.

## Common edits

- Menus: replace `public/aya-main-menu-updated.pdf` and `public/aya-desert-menu-updated.pdf` (keep the same file names).
- Opening hours, address, phone and email: `src/components/footer.tsx`.
- Phone and email on the reservations cards: `src/components/reservations.tsx`.
- Page text (About, Menu, Reservations): `src/App.tsx`.
- Page title and search description: `index.html`.
