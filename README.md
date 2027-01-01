# Sujal Salunkhe — Personal Portfolio

An interactive, editorial mountain-climb portfolio crafted with **Obsidian & Alpenglow Copper** aesthetics, scroll-driven procedural mountain terrain, animated SVG system diagrams, and a custom **zero-dependency 2D capsule rigid-body physics engine** for skills.

## Features

- **Custom Motion Physics Skills Chamber** (`js/physics.js`)
  - Drag, fling, and bounce all 19 skill pills with real velocity momentum and rotational torque
  - Exact capsule-to-capsule and capsule-to-wall collision detection
  - **3 Physics Modes**: `Gravity`, `Zero-G`, and `Cluster` (domain grouping)
  - **Shake** & **Reset** controls
  - Click/tap any skill to physically highlight matching stack chips and open related projects
  - Accessible keyboard navigation and `prefers-reduced-motion` static fallback
- **Obsidian & Alpenglow Copper Palette** (`css/styles.css`)
  - Warm volcanic basalt (`#0A0B0D`), alpine ivory (`#F4EFE6`), alpenglow copper (`#F06D2F`), sunrise gold (`#E8B17A`), and glacial slate (`#76A9BD`)
  - Harmonized directly with the portrait's warm amber rim lighting
  - Editorial typography pairing `Instrument Serif`, `Instrument Sans`, and `JetBrains Mono`
- **Scroll-Linked Mountain Journey** (`js/mountain.js`)
  - Procedural alpenglow rock & snow peak ascent from Base Camp (2025) to Summit (2029) with live altitude HUD
- **Project Showcase & Case Study Modal** (`js/data.js`, `js/main.js`)
  - Alternating editorial showcase with custom animated SVG workflow diagrams
  - Interactive `<dialog>` modal with Previous/Next navigation

## Folder Structure

```text
portfolio/
├── index.html          # Semantic HTML5 markup
├── css/
│   └── styles.css      # Design system, layout, responsive styles & animations
├── js/
│   ├── data.js         # Easy-to-edit links, projects, skills & SVG diagrams
│   ├── physics.js      # Custom 2D capsule rigid-body physics engine
│   ├── mountain.js     # Procedural mountain climb & scroll animation
│   └── main.js         # App controller (hero, nav, dots, projects, modal)
├── assets/
│   ├── portrait.jpg
│   ├── krishimitra.jpg
│   ├── aurion.jpg
│   ├── aegisvision.jpg
│   ├── question-bank.jpg
│   └── civisense.jpg
├── .gitignore
└── README.md
```

## Customization

Open `js/data.js` to easily update:
- **Contact links**: Fill in `email`, `linkedin`, `instagram`, or `github` inside `PROFILE.links` (empty values automatically stay hidden).
- **Projects**: Add, remove, or edit entries in `PROJECTS`.
- **Skills**: Update `SKILLS` (categories: `lang`, `ai`, `web`, `backend`, `tools`).

## Uploading to GitHub & Deploying on GitHub Pages

1. Create a new public repository on GitHub (e.g., `portfolio` or `sujalsalunkhe158.github.io`).
2. Upload all files & folders inside this directory (keeping `css/`, `js/`, and `assets/` intact), or push with Git:

```bash
git init
git add .
git commit -m "Initial portfolio with Alpenglow theme and physics skills"
git branch -M main
git remote add origin https://github.com/sujalsalunkhe158/<your-repo-name>.git
git push -u origin main
```

3. Go to **Settings → Pages** in your GitHub repository.
4. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, then click **Save**.
5. Your live portfolio will be published at `https://sujalsalunkhe158.github.io/<your-repo-name>/` (or the root domain if you named the repo `sujalsalunkhe158.github.io`).

## Local Preview

Simply double-click `index.html` to open it in any browser — no build step or server required! (Or run `python3 -m http.server 8000` if you prefer serving over HTTP.)
