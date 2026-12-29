# UEFA Club Competitions Simulator

The [UEFA Club Competitions Simulator](https://jjasferreira.github.io/uefa-cc-sim/) is a browser-based simulator for the UEFA Champions League and Europa League under the 36-team format introduced in 2024. It draws the fixtures, schedules them over 8 matchweeks, plays them and builds the league table. The knockout phase is still in progress.

## Contents

- [Getting started](#getting-started)
- [Using the simulator](#using-the-simulator)
- [Competition rules](#competition-rules)
  - [Qualification and seeding](#qualification-and-seeding)
  - [League phase](#league-phase)
  - [Knockout phase](#knockout-phase)
- [How it works](#how-it-works)
  - [Project structure](#project-structure)
  - [Simulation](#simulation)
  - [State and reactivity](#state-and-reactivity)
- [Adding or changing teams](#adding-or-changing-teams)

## Getting started

You need Node.js 22.12 or later.

```sh
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the static site into `dist/` |
| `npm run preview` | Serves the built site locally |

Every push to `main` deploys the site to GitHub Pages through [astro.yml](.github/workflows/astro.yml).

## Using the simulator

1. Browse the teams in **About** and the seeding in **Pots**.
2. In **Fixtures**, generate the draw.
3. In **Matches**, schedule the fixtures, then play the matchweeks in order.
4. Follow the standings in **Table**.
5. After matchweek 8, **Knockout** opens.

The last button in the navigation bar switches between the two competitions. Switching starts a new league, and nothing is saved between visits.

## Competition rules

The Champions League and the Europa League use the same format. In each competition, 36 teams play a single league phase, and the best 24 advance to a knockout phase that ends in a one-match final.

### Qualification and seeding

Qualification is based on sporting merit. Except for the titleholders, all clubs qualify every year through their domestic competitions. The winners of either competition earn a place in the following season's Champions League league phase.

The two competitions differ only in how titleholders are treated:

| | Champions League | Europa League |
|---|---|---|
| Seeding | The titleholders go into Pot 1; all other teams are ranked by club coefficient | All teams are ranked by club coefficient, as the titleholders move up to the Champions League |
| Place reserved for a titleholder | Winners of the previous Champions League and Europa League | Winners of the previous Conference League, if not qualified for the Champions League |

### League phase

Each team plays 8 matches against 8 different opponents, 4 at home and 4 away. To keep the fixtures balanced, the teams are ranked by their 5-year UEFA club coefficient and split into 4 seeding pots of 9.

Opponents are then drawn under these rules:

- Each team plays 2 opponents from each pot, one at home and one away.
- A team can't face an opponent from its own country.
- A team can face at most 2 opponents from any one other country.

A win is worth 3 points and a draw 1 point. All 36 teams are ranked in one table, and the final position decides what happens next:

| Position | Outcome |
|---|---|
| 1st to 8th | Qualify directly for the round of 16 |
| 9th to 24th | Play a two-legged play-off for a place in the round of 16 |
| 25th to 36th | Eliminated from all European competitions |

### Knockout phase

The league phase ranking determines the pairings and each team's path from the knockout play-offs to the final.

#### Seeding table

Teams are paired in consecutive order (1st and 2nd, 3rd and 4th, and so on), and a draw places the two teams of each pair in opposite halves of the bracket. For example, if the 1st-placed team is drawn into one half, the 2nd-placed team goes into the other, so they can't meet until the final.

#### Knockout play-offs

Teams that finish 9th to 16th are seeded and play those that finish 17th to 24th. The seeded teams play the second leg at home.

#### Round of 16

Teams that finish 1st to 8th are seeded and play the winners of the knockout play-offs. The seeded teams play the second leg at home.

#### Road to the final

The round of 16, quarter-finals and semi-finals are two-legged ties. The final is a single match at a neutral venue, and its winner is crowned champion of the competition.

## How it works

The site is built with Astro 7, Svelte 5 and Tailwind CSS 4, and runs entirely in the browser. The only page, [index.astro](src/pages/index.astro), renders [Simulator.svelte](src/components/Simulator.svelte), which holds the current `League`, the active tab and the selected competition.

### Project structure

| Path | Contents |
|---|---|
| [src/content/](src/content/) | `competition.json` lists each competition's teams in seeding order; `teams.json` holds names, grounds, colours and coefficients |
| [src/assets/](src/assets/) | The simulation (`League.js`, `Team.js`, `Match.js`, `constants.js`), plus fonts and icons |
| [src/components/](src/components/) | Roughly one Svelte component per tab, plus shared ones such as the team pop-up |
| [src/styles/global.css](src/styles/global.css) | Fonts, colours and the `ucl:` and `uel:` Tailwind variants that theme each competition |
| [public/](public/) | Team crests, country flags and player images |

### Simulation

1. **Pots:** the team list is split, in order, into 4 pots of 9.
2. **Draw:** each team gets two opponents from each pot, one at home and one away, never from its own country, and at most two from any other country. The team with the fewest possible opponents left is always drawn next. If the draw reaches a dead end, it undoes the latest fixtures and tries others, and starts again if that takes too long.
3. **Schedule:** the 144 matches are placed at random into 8 matchweeks of 18, with each team playing once a week. The team with the fewest matches left to choose from goes first, and it retries when it gets stuck.
4. **Results:** the odds of a win, draw or loss come from the two teams' coefficients plus a small home advantage. A random score is then generated to fit the result.
5. **Table:** teams are sorted by points, then goal difference, then goals scored. The top 8 go to the round of 16, 9th to 24th go to the play-offs, and the rest are eliminated.

### State and reactivity

The simulation classes are plain JavaScript and don't depend on Svelte, so they can also run in Node. As Svelte can't see them change, [Simulator.svelte](src/components/Simulator.svelte) increments a `version` counter after each action, which refreshes the round and the knockout pairings. Changes to other fields appear when `round` changes or a tab is reopened.

To see what the draw and scheduling are doing, set `DEBUG` to `true` in [constants.js](src/assets/constants.js).

## Adding or changing teams

Add the team to `teams.json` under a three-letter ID, then use that ID in `competition.json`. Position in the list determines the pot. Each competition needs exactly 36 teams.

Add a crest at `public/teams/<ID>.svg` and, if the country is new, a flag at `public/countries/<COUNTRY>.svg`. The team pop-up also looks for an image at `public/players/<ID>.webp`.
