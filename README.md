# Mémoire Create

Web app for designing and ordering personalised printed magazines at
[memoirecreate.co.za](https://memoirecreate.co.za). Customers pick a template,
add their photos and text, pay with Paystack, and receive a printed copy
(optionally with an NFC tag linking to a video).

> **Proprietary software. All rights reserved.** See [LICENSE](LICENSE).
> No permission is given to copy, reuse or redistribute any part of this code.

## Author

Designed, coded, reviewed and tested by **kop** ([@kopano92-afk](https://github.com/kopano92-afk)), with help from AI tools.

## Tech stack

- React 19 + Vite (front end)
- Firebase: Auth, Firestore, Storage, Hosting, Cloud Functions (Node 22)
- Paystack (payments), The Courier Guy and Pargo (delivery), Groq/Gemini (AI text),
  AWS Rekognition (image moderation)

## Project structure

```
.
├── src/
│   ├── components/   Shared UI (editor pieces, nav bars, chat widget, loaders)
│   ├── constants/    Theme constants
│   ├── design/       The look of the site: colours, menu, covers, 3D magazine, cover rack
│   ├── data/         Template catalogue, pricing, availability
│   ├── firebase/     Firebase client setup (reads values from .env)
│   ├── hooks/        Custom React hooks
│   ├── magazine/     One-minute magazine maker: photo sorting, layouts, words, colours
│   ├── pages/        Customer-facing pages (landing, auth, checkout, dashboard...)
│   │   └── admin/    Admin and staff pages
│   ├── templates/    Magazine template components (+ their CSS) and the registry in index.js
│   ├── utils/        Helpers (cost calculator, bookkeeping, file picking...)
│   ├── App.jsx       Routes
│   └── main.jsx      Entry point
├── public/           Static files served as-is (icons, share picture, NFC video player)
├── functions/        Firebase Cloud Functions (orders, email, payments, moderation, NFC redirect)
├── practice/         Practice copy (npm run practice)
├── firebase.json     Firebase hosting/functions/storage config
├── storage.rules     Cloud Storage security rules
└── .env.example      Environment variables the front end needs
```

## One-minute magazine maker

Photos are sorted in the customer's browser with
[face-api](https://github.com/vladmandic/face-api) (MIT licence, includes
TensorFlow.js, Apache 2.0). No photo is sent to an AI service, so it costs nothing
per customer. A customer's version of a template is saved in `textStyles._design`,
which orders already copy, so the print view always matches.

## Running the site from the admin pages

`/admin` opens on what needs doing today, with a search over every admin page.
`src/data/adminPages.js` lists those pages; the menu and the search follow it.

- **Edit the website** (`/admin/website`): words, pictures, film, announcement,
  questions, and which parts of the homepage show. Everything is saved in one
  document, `template_defaults/homepage` (`src/data/site.js`), which visitors may
  already read. A word that was never changed keeps coming from
  `src/data/siteWords.js`.
- **Tap to unlock** (`/admin/homepage`): the magazine or film on the phone.
- **Design studio** (`/admin/designs`): makes new designs in the browser from the
  existing templates, colour sets, fonts and drawn decoration
  (`src/magazine/studio.js`, `decor.js`). No AI service is used. A saved design is
  `templates/{id}` with `kind: "studio"`; an order for one carries the number of
  the template its cover comes from, so prices, stock and printing work as usual.

## Getting started

```bash
npm install
cp .env.example .env      # then fill in the values
npm run dev
```

### Practice copy

```bash
npm install
npm run practice
```

Opens the whole website at http://localhost:5180 with a pretend database, pretend
payments and no real emails. It needs no `.env` and never touches the live site.
You are signed in as a practice customer who can also open the admin panel. The
label in the corner shows the orders, the print view and the emails. Everything is
kept in `.practice/`; delete that folder to start again.

Cloud Functions:

```bash
cd functions
npm install
```

Function secrets (Paystack secret key, Courier Guy, Google Places, Groq, Gemini,
AWS, mail app password) are stored with Firebase Secret Manager, never in code:

```bash
firebase functions:secrets:set PAYSTACK_SECRET_KEY
```

## Make it together

Customers can share a `/join/...` link so friends add photos and messages to a
draft without an account. Friends only ever talk to the Cloud Functions in
`functions/friends.js`, so no Firestore or Storage rule needs to change. Never
add a Firestore rule that lets clients read `magazineInvites`: the document ids
are the secret part of the links. Deploy the functions before the website:

```bash
firebase deploy --only functions
npm run deploy
```

Deploying the website always builds it first (`predeploy` in `firebase.json`).

## Scripts

| Command           | What it does                              |
| ----------------- | ----------------------------------------- |
| `npm run dev`     | Start the local dev server                |
| `npm run practice` | Practice copy with pretend payments       |
| `npm run build`   | Production build into `dist/`             |
| `npm run lint`    | Run ESLint                                |
| `npm test`        | Check the gift date rules                 |
| `npm run preview` | Preview the production build              |
| `npm run deploy`  | Build and deploy hosting to Firebase      |
