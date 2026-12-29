import {
  NUMBER_POTS, NUMBER_WEEKS, TEAMS_PER_POT, FIXTURES_PER_POT,
  MAX_DRAW_STEPS, MAX_WEEK_TRIES,
  ROUND_KOPO_DRAWN, ROUND_RO16_DRAWN,
  DEBUG, getRandom, getRandomBetween, getRandomLowest,
} from "./constants.js";
import { Team } from "./Team.js";
import { Match } from "./Match.js";

// Initial brackets, as table positions. Each league gets its own copy.
const KOPO_BRACKET = [
  [[17, 18], [15, 16]],
  [[23, 24], [9, 10]],
  [[21, 22], [11, 12]],
  [[19, 20], [13, 14]],
  [[18, 17], [16, 15]],
  [[24, 23], [10, 9]],
  [[22, 21], [12, 11]],
  [[20, 19], [14, 13]],
];

const RO16_BRACKET = [
  [[], [1, 2]],
  [[], [7, 8]],
  [[], [5, 6]],
  [[], [3, 4]],
  [[], [2, 1]],
  [[], [8, 7]],
  [[], [6, 5]],
  [[], [4, 3]],
];

// Calculate the odds of a draw and of a home win from the teams' coefficients
const getOdds = (home, away) => {
  const homeBoost = 0.05,
    drawFactor = 0.03,
    drawLimit = 0.5;
  const homeProb = home.coefficient / (home.coefficient + away.coefficient) + homeBoost;
  const drawOdds = Math.min(drawFactor / Math.abs(2 * homeProb - 1), drawLimit);
  const homeOdds = homeProb * (1 - drawOdds);
  return { drawOdds, homeOdds };
};

// Generate a random score that fits the odds
const getScore = ({ drawOdds, homeOdds }) => {
  // Difference between the teams' chances, from 0 (evenly matched) to 1
  const diff = Math.min(Math.abs(2 * homeOdds + drawOdds - 1), 1);
  const roll = Math.random();
  if (roll < drawOdds) {
    // Draw - likely more goals if teams are evenly matched
    const maxGoals = Math.floor(7 * (1 - diff));
    const goals = Math.floor(Math.pow(Math.random(), 2) * (maxGoals + 1));
    return [goals, goals];
  }
  // Win - difference of goals is bigger the bigger the difference of chances are
  const homeWins = roll < drawOdds + homeOdds;
  const maxGoals = 1 + Math.floor((homeWins ? 10 : 7) * diff);
  const winnerGoals = getRandomBetween(1, maxGoals);
  const loserGoals = getRandomBetween(0, winnerGoals * (1 - diff) - 1);
  return homeWins ? [winnerGoals, loserGoals] : [loserGoals, winnerGoals];
};

export class League {
  teams; // Map { tid: Team, ... }
  pots; // Array [ [tid1, tid2, ...], [tid3, ...], ... ]
  table; // Array [ tid1, tid2, ... ]
  matches = new Map(); // Map { mid: Match, ... }
  rounds = []; // Array [ [mid1, mid2, ...], [mid3, ...], ... ]
  round = 0; // Last matchweek played, or knockout round drawn
  kopo = structuredClone(KOPO_BRACKET); // Array [ [[pos, ...], [pos, ...]], ... ]
  ro16 = structuredClone(RO16_BRACKET); // Array [ [[pos, ...], [pos, ...]], ... ]

  constructor(ids, teams) {
    this.pots = Array.from({ length: NUMBER_POTS }, (_, i) => ids.slice(i * TEAMS_PER_POT, (i + 1) * TEAMS_PER_POT));
    this.teams = new Map(this.pots.flatMap((pot, i) => pot.map((id) => [id, new Team(id, teams[id], i + 1)])));
    this.table = [...ids].sort((a, b) => teams[a].name.localeCompare(teams[b].name));
    DEBUG && console.log("league", this);
  }

  // Get the team with the fewest possible opponents left, in the first pair of pots still to be drawn
  getNextDraw() {
    for (let i = 0; i < NUMBER_POTS; i++) {
      for (let j = i; j < NUMBER_POTS; j++) {
        const ids = i === j ? this.pots[i] : [...this.pots[i], ...this.pots[j]];
        const options = [];
        for (const team of ids.map((id) => this.teams.get(id))) {
          const other = team.pot === i + 1 ? j : i;
          if (team.getVenuesAgainstPot(other + 1, this).length === FIXTURES_PER_POT) continue;
          const opponents = this.pots[other].map((id) => this.teams.get(id)).filter((t) => t.isDrawableTo(team, this));
          options.push({ team, opponents });
        }
        if (options.length > 0) return getRandomLowest(options, (option) => option.opponents.length);
      }
    }
    // Every fixture has been drawn
    return null;
  }

  attemptGenerateFixtures() {
    this.matches.clear();
    this.teams.forEach((team) => (team.matches = []));
    let steps = 0;
    // Draw one fixture, then the rest. If the rest can't be drawn, undo it and try another opponent
    const draw = () => {
      const next = this.getNextDraw();
      if (!next) return true;
      const { team: t1, opponents } = next;
      while (opponents.length > 0 && steps < MAX_DRAW_STEPS) {
        steps++;
        const t2 = getRandom(opponents);
        opponents.splice(opponents.indexOf(t2), 1);
        const [home, away] = t1.getVenueAgainst(t2, this) === "Home" ? [t1, t2] : [t2, t1];
        const match = new Match(this.matches.size, home.id, away.id);
        this.matches.set(match.id, match);
        t1.matches.push(match.id);
        t2.matches.push(match.id);
        DEBUG && console.log("generateFixtures(): drawn fixture =", home.id, away.id);
        if (draw()) return true;
        this.matches.delete(match.id);
        t1.matches.pop();
        t2.matches.pop();
      }
      return false;
    };
    return draw();
  }

  generateFixtures() {
    let tries = 1;
    while (!this.attemptGenerateFixtures()) tries++;
    DEBUG && console.log("generateFixtures(): number of tries =", tries);
  }

  // Pick matches so that every team plays once, or return null if some team is left without one
  attemptFillWeek(matches) {
    const week = [];
    let waiting = [...this.teams.keys()];
    while (waiting.length > 0) {
      // Start with the team with the fewest matches to choose from
      const options = waiting.map((id) => matches.filter((m) => m.hasTeam(id)));
      const match = getRandom(getRandomLowest(options, (option) => option.length));
      if (!match) return null;
      week.push(match);
      waiting = waiting.filter((id) => !match.hasTeam(id));
      matches = matches.filter((m) => !m.hasTeam(match.home) && !m.hasTeam(match.away));
    }
    return week;
  }

  attemptScheduleFixtures() {
    const weeks = [];
    let matches = [...this.matches.values()];
    while (weeks.length < NUMBER_WEEKS) {
      let week = null;
      for (let tries = 0; !week && tries < MAX_WEEK_TRIES; tries++) week = this.attemptFillWeek(matches);
      // The matches left can't fill a week
      if (!week) return null;
      weeks.push(week);
      matches = matches.filter((m) => !week.includes(m));
    }
    return weeks;
  }

  scheduleFixtures() {
    let tries = 1;
    let weeks;
    while (!(weeks = this.attemptScheduleFixtures())) tries++;
    DEBUG && console.log("scheduleFixtures(): number of tries =", tries);

    weeks.forEach((week, i) => week.forEach((match) => (match.round = i + 1)));
    this.rounds = weeks.map((week) => week.map((match) => match.id));
  }

  playMatchweek(week) {
    this.rounds[week - 1].forEach((id) => this.playMatch(this.matches.get(id)));
    this.round = week;
    this.updateTable();
  }

  playMatch(match) {
    const home = this.teams.get(match.home);
    const away = this.teams.get(match.away);
    const [homeGoals, awayGoals] = getScore(getOdds(home, away));
    match.setResult(homeGoals, awayGoals);
    home.addResult(homeGoals, awayGoals);
    away.addResult(awayGoals, homeGoals);
  }

  updateTable() {
    // Sort teams by points, goal difference and goals scored
    const teams = [...this.teams.values()].sort(
      (a, b) => b.points - a.points || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor
    );
    teams.forEach((team, i) => (team.position = i + 1));
    this.table = teams.map((team) => team.id);
    DEBUG && console.log("updateTable(): table =", this.table);
  }

  // Get the teams in each tie of a bracket. A side has two teams before its draw, and none if still unknown
  getPairings(bracket) {
    const getTeams = (positions) => positions.map((pos) => this.teams.get(this.table[pos - 1]));
    return bracket.map(([side1, side2]) => ({ team1: getTeams(side1), team2: getTeams(side2) }));
  }

  // Randomly split each pair of positions between the two halves of a bracket
  drawBracket(bracket) {
    const half = bracket.length / 2;
    for (let i = 0; i < half; i++) {
      for (const side of [0, 1]) {
        const pair = bracket[i][side];
        if (pair.length !== 2) continue;
        const drawn = getRandom(pair);
        bracket[i][side] = [drawn];
        bracket[i + half][side] = pair.filter((pos) => pos !== drawn);
      }
    }
  }

  // Draw the next knockout round
  drawKnockout() {
    if (this.round === NUMBER_WEEKS) {
      this.drawBracket(this.kopo);
      this.round = ROUND_KOPO_DRAWN;
    } else if (this.round === ROUND_KOPO_DRAWN) {
      this.drawBracket(this.ro16);
      this.round = ROUND_RO16_DRAWN;
    }
  }
}
