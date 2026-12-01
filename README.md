# Dino Dash

An endless-runner browser game with four difficulties, selectable animated characters, rotating worlds, power-ups and a shared leaderboard.

## Play

[Play Dino Dash](https://dino-site-2615a8de.netlify.app/)

- **Game:** a canvas-based browser game in `public/index.html`, with no framework; character artwork is in `public/characters/`.
- **Characters:** choose the Sloth, Dino, Fox, Turtle or Officer Sloth before playing. Each has distinct running, jumping and ducking animations, with character-specific collision boxes. Officer Sloth also has a unique crash sound when sound is enabled.
- **Worlds:** Desert, Jungle and Arctic environments rotate about every 300 points, with matching obstacle designs and smooth color transitions.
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

## License

MIT License

Copyright (c) 2026 Shashwat Mishra

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
