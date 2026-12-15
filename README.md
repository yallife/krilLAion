# KrilLAion

Daily LA trivia: 7 "Name a…" prompts, 25 seconds each, rarer answers drive you farther down Sunset Blvd.

- `index.html` is the whole site (static, no build needed to deploy).
- `schema.sql` creates the Supabase leaderboard table. Put the project URL and anon key in `index.html` (`SB_URL`, `SB_KEY`).
- `src/` holds the source: `page.html` template, `engine.js` answer matcher, `data.js` answer keys (generated), `hand.js` hand-built school/Persian keys and aliases.
- `tools/` re-syncs answer keys from the prompt doc (`flat.py`, `parse.py`) and rebuilds the site (`build_site.py .`).

## Quick sync (Dec 15)
Read the prompt doc with the Claude Docs tool, then run `tools/sync.sh <saved-read-output-file> "<commit message>"` from /root/work (copy src/, tools/, pw.js there from this repo first if the container is new). It rebuilds data.js, both page builds, smoke-tests, copies to /mnt/project-files/krillaion/ and pushes. Then republish the artifact from /mnt/project-files/krillaion/index.html.
Extra accepted answers (all LA County streets, coffee and boba lists) live in src/extras.js and score Local unless the doc tiers them.
New Daily Drive starts at 11:59 PM LA time.

## Wrong-guess log
The website saves each wrong guess (once per player per prompt+text) to Supabase `public.misses` (anon insert only, nobody can read it from the browser). To review, run in Supabase:
`select prompt, lower(guess) g, count(*) n from misses group by 1,2 order by n desc;`
