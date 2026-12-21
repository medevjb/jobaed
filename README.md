# Jobaed portfolio

[Import this repository into Vercel](https://vercel.com/new/import?s=https%3A%2F%2Fgithub.com%2Fmedevjb%2Fjobaed)

Standalone React and Vite copy of the public portfolio. No PHP, MySQL, credentials or API server are required. Use Node 22.12+ and npm.

- Run `npm ci` on a new checkout, then `npm run dev` for development.
- Run `npm run build` to generate static HTML and assets in `dist/`. Run `npm run preview` to check that build.
- For Vercel, import this folder as its own repository or select it as the project root. Use Vite, build command `npm run build`, output `dist`. No environment variables are needed.

Edit `src/content.json` and rebuild to update the portfolio. To add a project screenshot, place it in `public/images/` and change that project's `image` from null to a path such as `"/images/nimorai.webp"`. Tall screenshots pan on hover. Without a screenshot, each project displays its own icon.

Replace `public/Jobaed_Bhuiyan_Resume.pdf` to update the résumé download. This file and the listed contact information are public when deployed. The form opens an email draft in the visitor's mail app.
