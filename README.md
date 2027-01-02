# Rao Muhammad Hamza

[Portfolio](https://team-2k21-327.github.io/hamza-portfolio/) · React, Vite and Tailwind CSS

Use Node.js 24. Run `npm ci`, then `npm run dev`. Edit projects.json to change the public project list. Before pushing, run `npm test`, `npm audit` and `npm run build`. Review changes and commit the regenerated docs directory with the source. GitHub Pages serves main /docs. Dependabot checks npm packages weekly. Review patches and rebuild before merging.

## Optional MERN mode

The default site loads local project data without an API. For a database-backed deployment, import projects.json as a JSON array into portfolio.projects in MongoDB, add published=true to approved documents, and use a read-only database account. Set MONGODB_URI only on the server. Never put credentials in a VITE variable. The repository names in projects.json form the allowlist.

Run `VITE_PROJECTS_API=true npm run build` then `npm run api` to serve the UI and read-only API together at http://127.0.0.1:3000. Use a TLS reverse proxy for external hosting. Restore the default build before publishing to Pages. The static list is the fallback for unavailable or empty responses.

## Contact form

Set serviceId, templateId and publicKey in public/emailjs.json and rebuild. Only public browser settings belong here. The footer loads the deployed emailjs.json at runtime. Without all three values it offers a public GitHub contact option and copies a draft locally.

Use a fixed recipient in the EmailJS template. Set Reply-To to {{reply_to}} and include {{name}}, {{email}} and {{message}} in the body. Keep account passwords and private keys out of the repository. Restrict submissions to the portfolio origin in EmailJS where available. The browser cooldown only prevents accidental repeats.

In EmailJS, Hamza Portfolio Contact links to Hamza Portfolio Confirmation under Auto-Reply. The confirmation goes to {{email}} and uses a fixed Reply-To address. Keep the visitor message out of the confirmation. The browser sends one request and EmailJS handles the second email, which counts against the request quota.

## Appearance

The logo and loading animation use the same angled bracket mark. The theme control offers System, Light and Dark. System follows the OS preference, including live changes. A manual choice is saved locally and selecting System restores automatic switching. The boot screen follows the saved preference on first paint. Cards reveal as they enter the viewport and use hover effects on devices with a fine pointer. Reduced-motion preferences disable those animation effects.

The technology section uses nine matching cinematic glass cards with Simple Icons SVG paths (CC0-1.0, subject to the respective brand owners' trademark rights), sharing the hero’s dawn and dusk palette. A theme-aware fixed progress line follows actual scroll position, including during smooth hash navigation. Fine-pointer devices receive the matching custom cursor, while touch and reduced-motion devices retain their normal pointer behavior. Compact screens use a lower canvas pixel budget and a reduced mesh density. The animation pauses without rebuilding the scene and preserves the current scene time when resumed.
