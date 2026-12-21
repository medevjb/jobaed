# Jobaed portfolio

[Import this repository into Vercel](https://vercel.com/new/import?s=https%3A%2F%2Fgithub.com%2Fmedevjb%2Fjobaed)

Standalone React and Vite copy of the public portfolio. No PHP, MySQL, credentials or API server are required. Use Node 22.12+ and npm.

- Run `npm ci` on a new checkout, then `npm run dev` for development.
- Run `npm run build` to generate static HTML and assets in `dist/`. Run `npm run preview` to check that build.
- For Vercel, import this folder as its own repository or select it as the project root. Use Vite, build command `npm run build`, output `dist`. No environment variables are needed.

Edit `src/content.json` and rebuild to change the portfolio. The starting data is a snapshot of the locally seeded homepage. Replace the sample projects, testimonials, social links and placeholder images before publishing. The Download CV link currently points to contact. To supply a CV, add a PDF under public and set heroSettings.cta_secondary_href to its root-relative URL.

The contact form opens the visitor's mail app with a draft. It does not send email on a server. Styles, icons and portraits live under public. Google Fonts, Font Awesome and sample project and testimonial images use external services.

The public components originate from portfolio2025 revision a92798f. Laravel admin, authentication, database access and repository startup scripts are excluded.
