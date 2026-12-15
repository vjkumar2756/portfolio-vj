# Vijay Fulwariya — Portfolio

Personal developer portfolio built with Astro 7 (static output), strict TypeScript, and plain CSS.

## Local Development

Requirements: Node.js >= 22.

```bash
npm install
npm run dev
```

Run type-checking and build:

```bash
npm run check
npm run build
npm run preview
```

## Deploying to Vercel

1. Push this repository to GitHub and import it in Vercel.
2. Framework preset: **Astro** (build command `npm run build`, output directory `dist`).
3. Set the `SITE_URL` environment variable to your production URL (for example `https://vijay-fulwariya.vercel.app`) so canonical links, Open Graph URLs, `robots.txt`, and `sitemap-index.xml` use the right domain.

## Updating Content

All site content lives in `src/data/` and `src/content/writing/`. Pages do not hard-code personal data.

- **Profile, links, education, coursework (`src/data/profile.ts`)**: Update `headline`, `intro`, `aboutParagraphs`, `currentFocus`, `email`, `resumePath`, `education`, `coursework`, `interests`, and `codeCard`.
- **Add a profile photo**: Place your image in `src/assets/vijay-fulwariya.jpg`, import it in `src/data/profile.ts`, and set `photo: { src: vijayPhoto, alt: 'Vijay Fulwariya' }`.
- **Replace the resume**: Replace `public/resume/Vijay_Fulwariya_Resume_VJ.pdf` (or set `resumePath` in `src/data/profile.ts` to a full Google Drive / external URL).
- **Add a project (`src/data/projects.ts`)**: Append a new `Project` object with a unique `slug`. A card on `/projects` and a detail page at `/projects/<slug>` are generated automatically. Place optional screenshots in `public/images/projects/`.
- **Add an open-source PR (`src/data/openSource.ts`)**: Add a verified `Contribution` entry under the matching organization (`status: 'merged'` with `mergedOn: 'YYYY-MM-DD'`, or `status: 'in-review'`). Any entry with `hidden: true` is omitted from the build.
- **Update skills (`src/data/skills.ts`)**: Edit `skillGroups`. Use `usedIn` with project slugs or organization IDs to link skills to where they were applied.
- **Update achievements & certifications (`src/data/achievements.ts`, `src/data/certifications.ts`)**: Add verified items or set `hidden: false` once proof/details are ready.
- **Add an article (`src/content/writing/`)**: Copy `src/content/writing/_template.md` to a new `.md` file (not starting with `_`), set `draft: false`, and add any cover images or SVG diagrams under `public/images/writing/`. Once at least one article has `draft: false`, Technical Writing appears in the navigation automatically.
