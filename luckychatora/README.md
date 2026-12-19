# Luckychatora

A small personal photo website (plain HTML/CSS/JS).

- **Profile photo:** add `photos/profile.jpg`. Until then a round "L" is shown.
- **Gallery:** log in on the site and use **Add photo**. You can also put files in `photos/` and list them in the `photos` array in `script.js`.
- Click a photo to view it large. The site follows the visitor's light/dark setting.

## Login and saved photos (optional, Supabase)

With login set up, you can log in on the site and add or delete photos from the browser; they are saved in Supabase and everyone visiting sees them.

1. In your Supabase project, open the SQL editor and run `supabase-setup.sql`.
2. Put your project URL and publishable key in `config.js` (Project Settings → API).
3. Open the site, click **Login → Sign up**, and confirm your email if asked.
4. Then turn off new sign-ups (Authentication → Sign In / Providers → "Allow new users to sign up") so only you can add photos.

With `config.js` left empty, the login is hidden and only the photos listed in `script.js` show.

## Putting it online (Netlify)

`netlify.toml` at the repo root tells Netlify to publish this folder with no build step.
In Netlify: **Add new site → Import an existing project → GitHub → marvel-uiux1 → Deploy**.
Every push to `main` then updates the site.

## Login and saved photos (optional, Supabase)

With login set up, you can log in on the site and add or delete photos from the browser; they are saved in Supabase and everyone visiting sees them.

1. In your Supabase project, open the SQL editor and run `supabase-setup.sql`.
2. Put your project URL and publishable key in `config.js` (Project Settings → API).
3. Open the site, click **Login → Sign up**, and confirm your email if asked.
4. Then turn off new sign-ups (Authentication → Sign In / Providers → "Allow new users to sign up") so only you can add photos.

With `config.js` left empty, the login is hidden and only the photos listed in `script.js` show.

## Putting it online (GitHub Pages)

`.github/workflows/luckychatora-pages.yml` publishes this folder whenever it changes on `main`.
One-time setup: repo **Settings → Pages → Source: GitHub Actions**.
The site will be at https://aryan-aggarwal990.github.io/marvel-uiux1/
