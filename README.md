# TVG The Great App

A Vue 3 app built with [Vite](https://vite.dev). It is deployed on [Vercel](https://vercel.com):
every push to `main` goes live automatically.

## Run it on your computer

You need [Node.js](https://nodejs.org) version 22 or newer.

```bash
npm install     # first time only: downloads the packages
npm run dev     # starts the app at http://localhost:5173 and reloads when you save
```

Other commands:

```bash
npm run build   # makes the production version in dist/
npm run preview # runs the production version locally
npm run lint    # checks the code for mistakes
```

## Where things are

| Path | What it is |
|---|---|
| `index.html` | The page shell. The tab title lives here. |
| `src/main.js` | Starts the app. |
| `src/App.vue` | The outer frame, plus styles for the whole site. |
| `src/router/index.js` | Which URL shows which page. Add new pages here. |
| `src/views/` | One file per page (Home, Students, Parents, Teachers). |
| `src/components/` | Reusable pieces, such as `LoginForm.vue`. |
| `src/assets/` | Images used in the pages. |
| `public/` | Files copied as-is, such as `favicon.png`. |
| `vercel.json` | Hosting settings: makes every URL load the app, and adds security headers. |

## Adding a page

1. Create `src/views/MyPageView.vue`.
2. Add it to the `routes` list in `src/router/index.js`.
3. Link to it with `<RouterLink to="/my-page">` or `router.push('/my-page')`.

## Status

The buttons and login forms are placeholders: nothing is saved or sent anywhere yet.
Real logins need a backend (for example Supabase) and should wait until we decide what the app is for.
