# Portfolio (Zero-Build Web App)

A clean, dependency-free HTML + CSS + ES Modules portfolio with no Node.js or build step required. Organized into three routes:

- **Resume / About** (`#/`) — Bio, contact links, printable resume, experience timeline, education, and technical skills.
- **GitHub Projects** (`#/projects`) — Filterable and searchable repository showcase with optional live GitHub API hydration.
- **Code / Results** (`#/results`) — Technical experiments, benchmarks, quantitative comparisons, copyable code snippets, and output logs.

## Running Locally (No Node.js Required)

Serve the directory with Python's built-in HTTP server:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Customizing Content

Edit the data modules in `src/data/`:

- `src/data/profile.js` — Name, role, bio, GitHub username, experience, education, and skills.
- `src/data/projects.js` — Curated GitHub projects, tags, links, and fallback stats.
- `src/data/results.js` — Code snippets, benchmark tables, and execution outputs.

## Deploying

Because there is no build step, you can deploy this repository directly to **GitHub Pages**, **Cloudflare Pages**, or **Netlify** as-is.
