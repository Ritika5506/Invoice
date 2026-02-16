React Invoice Builder

Quick start:

1. Open a terminal in `react-app` and install dependencies:

```bash
cd react-app
npm install
```

2. Run the dev server:

```bash
npm run dev
```

3. Open the browser at the URL Vite prints (usually http://localhost:5173)

Features:
- Create and save company profiles (logo stored as data URL in `localStorage`).
- Build invoices with items, taxes, discounts.
- Generate a printable preview, export to PDF.
- Generate a QR for the invoice payload.
- Send SMS to customer via an optional local SMS server connected to Twilio.

SMS server setup (optional):

1. Install server dependencies (in the project root):

```bash
npm install express twilio body-parser
```

2. Set environment variables:

- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_FROM` (Twilio phone number)

3. Start server:

```bash
node server/sendSmsServer.js
```

The React UI will POST to `http://localhost:3000/send-sms` when you click "Send SMS". Keep the server running locally and provide valid Twilio credentials.

Security note: This implementation stores companies in `localStorage` and is intended for single-user local usage. For production, use a proper backend and authentication.
