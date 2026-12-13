# Wusul website

Bilingual (English / Arabic, RTL) company site. React 19 + Vite, Motion for React for animation, Lenis for smooth scrolling.

    npm install
    npm run dev      # local dev server
    npx vite build   # static build in dist/, deploy anywhere static (e.g. Azure Static Web Apps)

- All copy lives in `src/i18n.js` (both languages, same keys). Fill `CONTACT` (email, WhatsApp) before launch.
- Routes are hash-based: `#services`, `#solutions`, `#approach`, `#about`, `#contact`.
- The contact form validates and shows a confirmation, but is not connected to any inbox yet. Wire it to a backend (e.g. an Azure Function or a form service) before launch.
- Logo mark is traced to vector in `src/markpaths.js`.
- Reduced-motion users get no smooth scroll and near-instant transitions.
