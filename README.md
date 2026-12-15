# KrilLAion

Daily LA trivia: 7 "Name a…" prompts, 25 seconds each, rarer answers drive you farther down Sunset Blvd.

- `index.html` is the whole site (static, no build needed to deploy).
- `schema.sql` creates the Supabase leaderboard table. Put the project URL and anon key in `index.html` (`SB_URL`, `SB_KEY`).
- `src/` holds the source: `page.html` template, `engine.js` answer matcher, `data.js` answer keys (generated), `hand.js` hand-built school/Persian keys and aliases.
- `tools/` re-syncs answer keys from the prompt doc (`flat.py`, `parse.py`) and rebuilds the site (`build_site.py .`).
