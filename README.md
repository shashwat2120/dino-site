# Dino Dash

An endless-runner browser game with four difficulties, power-ups and a shared leaderboard.

- **Game:** one self-contained file, `public/index.html` (canvas, no framework).
- **Leaderboard:** a Netlify Function (`netlify/functions/scores.mjs`) that stores each player's best score per difficulty in Netlify Blobs.
- **Rules:** one entry per name and difficulty (personal best only); names are cleaned to letters, numbers, space, `_ . -`; impossible scores are rejected.

## Run the tests
```bash
npm install
npm test
```

## Deploy
1. Push this folder to a GitHub repository.
2. In Netlify: **Add new site, Import an existing project**, pick the repo. Leave the build command empty; `netlify.toml` already sets the publish folder and functions folder.
3. Open the site URL and share it. Scores from everyone appear in the same leaderboard.

## Note
Names are not passwords: anyone can type any name. That is fine for a friends-only game.
