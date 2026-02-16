Top-level workspace README

This workspace contains two invoice builders:

- A simple static version (`index.html`, `style.css`, `app.js`) — quick and works without build tools.
- A more professional React + Vite app under `react-app/` with PDF export, QR, logo upload, and an optional SMS server.

To run the static quick version:

1. Open `index.html` in your browser (double-click or use a local server).
2. Fill company, billing, items and bank/terms details on the left.
3. Add items with "Add Item". Edit quantity, price, discount, tax.
4. Click "Generate Invoice" to render the printable invoice on the right.
5. Click "Print Invoice" to open the print dialog (or use browser Print).

To run the React app:

```bash
cd react-app
npm install
npm run dev
```

To enable SMS sending from the React UI, run the optional SMS server (see `react-app/README.md`).

Notes:
- The static app uses `window.print()` and print-specific CSS to hide the form and show the invoice when printing.
- The React app provides QR generation, PDF export, and company profiles stored in `localStorage`.

Security note: These are local/demo implementations. For production use, add a proper backend, authentication, and secure storage for credentials.
