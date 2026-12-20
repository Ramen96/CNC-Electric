# CNC Electrical website (Frontend)

This is the frontend code for a business website built for a local electrical company. It is a statically generated site built with **Astro**, **React**, **TypeScript**, and **Tailwind CSS v4**, designed with smooth styling, responsive layout, and functional form handling.

The site includes two routes: `/` (home page) and `/careers`. The home page is structured as a single scrolling page with hash-based section navigation (e.g., `/#services`, `/#contact`). Interactive components such as the job application form are built as React islands using Astro's partial hydration.

Form submissions (contact and job applications) are handled by **Cloudflare Pages Functions** in `functions/api/`, which email them to the company through the **Twilio SendGrid API**. The site and API deploy together as one Cloudflare Pages project. (This replaces the old Express backend, [Electric-Server](https://github.com/Ramen96/Electric-Server).)

---

## Tech Stack

- **TypeScript**
- **Astro** – static site generation and routing (`/`, `/careers`)
- **React** – interactive UI components (hydrated as Astro islands)
- **Tailwind CSS v4** – utility-first styling via `@tailwindcss/vite`
- **Cloudflare Pages + Pages Functions** – hosting and the `/api/*` form endpoints
- **SendGrid (Twilio)** – email delivery

---

## Features

- Two routes: `/` and `/careers`
- Home page supports smooth scrolling via URL hashes (e.g., `/#section`)
- Responsive design across devices
- Contact and job application forms
- Forms submit to same-origin `/api/contact` and `/api/job-application` endpoints
- Custom 404 page

---

## Getting Started

Clone the repo and install dependencies:

```bash
git clone https://github.com/Ramen96/Electric.git
cd Electric
npm install
npm run dev
```

---

## Project Layout

```
src/               Astro pages and React components (the site)
functions/api/     Pages Functions: contact.ts, job-application.ts
server/            Shared backend code: SendGrid client, HTML escaping, email templates
public/_headers    Security and cache headers applied by Cloudflare
wrangler.toml      Cloudflare Pages config
```

---

## Running Locally

`npm run dev` runs the Astro dev server only; the `/api/*` routes are not available there.

To run the site and API together the way Cloudflare does:

```bash
cp .dev.vars.example .dev.vars   # fill in the values
npm run preview:cf               # builds, then serves on http://localhost:8788
```

---

## Environment Variables

The Functions read these from Cloudflare (Pages project > Settings > Variables and Secrets), or from `.dev.vars` locally:

| Name | Purpose |
|---|---|
| `SENDGRID_API_KEY` | SendGrid API key (add as a **secret**) |
| `SENDGRID_SENDER_EMAIL` | Verified SendGrid sender address |
| `CONTACT_EMAIL` | Where contact form messages go |
| `HR_EMAIL` | Where job applications go |

`PUBLIC_API_URL` is optional and only needed if the API is hosted on a different domain from the site.

---

## Deploying to Cloudflare Pages

**Git integration (recommended):** in the Cloudflare dashboard, create a Pages project connected to this repo with:

- Build command: `npm run build`
- Build output directory: `dist`

Cloudflare picks up `functions/` and `public/_headers` automatically. Add the environment variables above, then deploy.

**From your machine:** `npx wrangler login`, then `npm run deploy`.

**Rate limiting:** the old Express server limited each IP to 5 submissions per 15 minutes. Pages Functions don't include that, so add a rate limiting rule in the Cloudflare dashboard (Security > WAF > Rate limiting rules) for paths starting with `/api/`.
