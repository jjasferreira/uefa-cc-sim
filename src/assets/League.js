import { 
  NUMBER_POTS, NUMBER_WEEKS, 
  FIXTURES_PER_WEEK, DEBUG, 
  getRandom, 
  getRandomBetween 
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

// Randomly split a pair of positions between the two halves of the bracket
const pick = (arr) => {
  const val = getRandom(arr);
  return [[val], [arr.find((n) => n !== val)]];
};

export class League {
  teams; // Map { tid: Team, ... }
  pots; // Array [ [tid1, tid2, ...], [tid3, ...], ... ]
  table; // Array [ tid1, tid2, ... ]
  matches; // Map { mid: Match, ... }
  rounds; // Array [ [mid1, mid2, ...], [mid3, ...], ... ]
  round; // int
  kopo; // Array [ [[pos, ...], [pos, ...]], ... ]
  ro16; // Array [ [[pos, ...], [pos, ...]], ... ]

  constructor(ids, teams) {
    this.teams = new Map();
    ids.forEach(id => this.teams.set(id, new Team(id, teams[id].name, teams[id].ground, teams[id].design, teams[id].country, teams[id].primary, teams[id].secondary, teams[id].coefficient)));
    DEBUG && console.log("league.teams", this.teams);

    this.pots = [...Array(NUMBER_POTS)].map(() => []);
    ids.forEach((id, idx) => { const pot = Math.floor(idx / (ids.length / NUMBER_POTS)) + 1; this.teams.get(id).pot = pot; this.pots[pot - 1].push(id); });
    DEBUG && console.log("league.pots", this.pots);

    this.table = [...ids];
    this.table.sort((a, b) => this.teams.get(a).name.localeCompare(this.teams.get(b).name));
    DEBUG && console.log("league.table", this.table);

    this.matches = new Map();
    this.rounds = Array.from({ length: NUMBER_WEEKS }, () => []);
    this.round = 0;
    this.kopo = structuredClone(KOPO_BRACKET);
    this.ro16 = structuredClone(RO16_BRACKET);
  }

  attemptGenerateFixtures() {
    let pots_ = structuredClone(this.pots);
    this.matches.clear();
    for (let team of this.teams.values()) {
      team.matches = [];
    }
    // For each pot i
    for (let i = 0; i < NUMBER_POTS; i++) {
      DEBUG && console.log("generateFixtures(): drawing pot =", i + 1);
      // While there are teams in pot i
      while (pots_[i].length > 0) {
        // Get a drawing team from pot i
        let t1 = this.teams.get(getRandom(pots_[i]));
        DEBUG && console.log("generateFixtures(): drawing team =", t1.id);
        // For each pot j after and including pot i
        for (let j = i; j < NUMBER_POTS; j++) {
          // Draw teams until number of fixtures of pot j is two
          while (t1.matches.filter(id => {let m = this.matches.get(id); return this.teams.get(m.home === t1.id ? m.away : m.home).pot === j + 1;}).length < 2) {
            let drawableTeams = pots_[j].map((id) => this.teams.get(id)).filter((t) => t.isDrawableTo(t1, this));
            if (drawableTeams.length === 0) {
              // No drawable teams available for drawing team in pot j
              return false;
            }
            DEBUG && console.log("generateFixtures(): drawable teams =", drawableTeams.map((t) => t.id));
            let t2 = getRandom(drawableTeams);
            let loc = t1.getLocationForFixture(t2, this);
            let home = loc === "Home" ? t1.id : t2.id;
            let away = loc === "Home" ? t2.id : t1.id;
            const matchid = this.matches.size;
            this.matches.set(matchid, new Match(matchid, home, away));
            t1.matches.push(matchid);
            t2.matches.push(matchid);

            DEBUG && console.log("generateFixtures(): drawn team =", t2.id, t2.pot, loc);
          }
        }
        // Remove drawing team from pot i
        pots_[i].splice(pots_[i].indexOf(t1.id), 1);
      }
    }
    // Fixtures generated successfully
    return true;
  }

  generateFixtures() {
    let tries = 1;
    while (!this.attemptGenerateFixtures()) {
      tries++;
    }
    // It is taking on average 55 tries (from 15 attempts)
    DEBUG && console.log("generateFixtures(): number of tries =", tries);
  }

  attemptScheduleFixtures() {
    let tries = 1;
    let weeks = Array.from({ length: NUMBER_WEEKS }, () => []);
    let matches_ = [...this.matches.values()];
    let week = 0;
    // For each matchweek
    while (week < NUMBER_WEEKS) {
      DEBUG && console.log("scheduleFixtures(): week =", week + 1);
      let weekTries = 0;
      let playingTeams = new Set();
      let match = 0;
      // For 18 fixtures
      while (match < FIXTURES_PER_WEEK) {
        // Choose a random fixture whose teams are not already playing in the current week
        let availableFixtures = matches_.filter(
          (f) => !playingTeams.has(f.home) && !playingTeams.has(f.away)
        );
        // If no available fixtures, reset the current matchweek and try again
        if (availableFixtures.length === 0) {
          if (weekTries > 1000) {
            weeks = Array.from({ length: NUMBER_WEEKS }, () => []);
            this.rounds = Array.from({ length: NUMBER_WEEKS }, () => []);
            matches_ = [...this.matches.values()];
            week = 0;
            DEBUG &&
              console.log("scheduleFixtures(): resetting week =", week + 1);
          }
          weeks[week] = [];
          this.rounds[week] = [];
          playingTeams.clear();
          match = 0;
          weekTries++;
          tries++;
          continue;
        }
        DEBUG &&
          console.log(
            "scheduleFixtures(): available fixtures =",
            availableFixtures
          );
        let fixture = getRandom(availableFixtures);
        DEBUG && console.log("scheduleFixtures(): chosen fixture =", fixture);
        weeks[week].push(fixture);
        this.rounds[week].push(fixture.id);
        playingTeams.add(fixture.home);
        playingTeams.add(fixture.away);
        match++;
      }
      // Remove extra fixtures from the copy
      matches_ = matches_.filter((f) => !weeks[week].includes(f));
      week++;
    }
    // Add matchweeks of fixtures to the teams
    for (let week = 0; week < NUMBER_WEEKS; week++) {
      for (let matchid of this.rounds[week]) {
        this.matches.get(matchid).setRound(week + 1);
      }
    }
    // Fixtures generated successfully
    return tries;
  }

  scheduleFixtures() {
    let tries = this.attemptScheduleFixtures();
    // It is taking on average 2042 tries (from 15 attempts)
    DEBUG && console.log("scheduleFixtures(): number of tries =", tries);
  }

  playMatchweek(week) {
    DEBUG && console.log("playMatchweek(week): week =", week);
    // Get the fixtures for the specific week
    let matchids = this.rounds[week - 1];
    // Simulate each match in the week
    for (let matchid of matchids) {
      // Play match and determine result
      this.playMatch(this.matches.get(matchid));
    }
    // Mark the matchweek as played
    this.round = week;
    this.updateTable();
  }

  playMatch(match) {
    const home = this.teams.get(match.home);
    const away = this.teams.get(match.away);

    // Calculate odds
    const homeBoost = 0.05,
      drawFactor = 0.02,
      drawLimit = 0.5;
    const homeProb =
      home.coefficient / (home.coefficient + away.coefficient) + homeBoost;
    const drawOdds = Math.min(
      drawFactor / Math.abs(2 * homeProb - 1),
      drawLimit
    );
    const homeOdds = homeProb * (1 - drawOdds);

    // Generate random number to determine winner
    const diff = Math.min(Math.abs(2 * homeOdds + drawOdds - 1), 1);
    const roll = Math.random();
    let homeGoals, awayGoals;
    if (roll < drawOdds) {
      // Draw - likely more goals if teams are evenly matched
      const maxGoals = Math.floor(7 * (1 - diff));
      homeGoals = awayGoals = Math.floor(
        Math.pow(Math.random(), 2) * (maxGoals + 1)
      );
      home.points++, away.points++;
      home.draws++, away.draws++;
    } else if (roll < drawOdds + homeOdds) {
      // Home win - difference of goals is bigger the bigger the difference of chances are
      const maxGoals = 1 + Math.floor(10 * diff);
      homeGoals = getRandomBetween(1, maxGoals);
      awayGoals = getRandomBetween(0, homeGoals * (1 - diff) - 1);
      home.points += 3;
      home.wins++, away.losses++;
    } else {
      // Away win
      const maxGoals = 1 + Math.floor(7 * diff);
      awayGoals = getRandomBetween(1, maxGoals);
      homeGoals = getRandomBetween(0, awayGoals * (1 - diff) - 1);
      away.points += 3;
      home.losses++, away.wins++;
    }
    match.setResult(homeGoals, awayGoals);
    home.matchesPlayed++, away.matchesPlayed++;
    (home.goalsFor += homeGoals), (away.goalsFor += awayGoals);
    (home.goalsAgainst += awayGoals), (away.goalsAgainst += homeGoals);
  }

  updateTable() {
    // Convert teams map to array and sort it by points, goal difference and goals scored
    let teamsArray = Array.from(this.teams.values());
    teamsArray.sort((a, b) => {
      if (a.points !== b.points) return b.points - a.points;
      if (a.goalsFor - a.goalsAgainst !== b.goalsFor - b.goalsAgainst)
        return b.goalsFor - b.goalsAgainst - (a.goalsFor - a.goalsAgainst);
      return b.goalsFor - a.goalsFor;
    });
    // Map to array of team IDs only
    this.table = teamsArray.map((team) => team.id);
    // Update each team.position accordingly
    this.table.forEach((tid, idx) => {
      this.teams.get(tid).position = idx + 1;
    });
    DEBUG && console.log("updateTable(): table =", this.table);
  }

  getKOPOPairings() {
    // return array of [team1Array, team2Array] instead of object
    return this.kopo.map(([team1, team2]) => [
      team1.map((pos) => this.teams.get(this.table[pos - 1])),
      team2.map((pos) => this.teams.get(this.table[pos - 1])),
    ]);
  }

  drawKOPO() {
    for (let i = 0; i < 4; i++) {
      [this.kopo[i][0], this.kopo[i + 4][0]] = pick(this.kopo[i][0]);
      [this.kopo[i][1], this.kopo[i + 4][1]] = pick(this.kopo[i][1]);
    }
    return this.kopo;
  }

  drawRO16() {
    for (let i = 0; i < 4; i++) {
      [this.ro16[i][1], this.ro16[i + 4][1]] = pick(this.ro16[i][1]);
    }
    return this.ro16;
  }

  getRO16Pairings() {
    return this.ro16.map(([_, pair2]) => ({
      team2: pair2.map((pos) => this.teams.get(this.table[pos - 1])),
    }));
  }
}
