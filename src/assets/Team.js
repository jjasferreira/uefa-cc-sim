import { FIXTURES_PER_POT, LOCATIONS, getRandom } from "./constants.js";

export class Team {
  id;
  name;
  ground;
  country;
  color;
  coefficient;
  pot;

  matches;
  matchesPlayed;
  wins;
  draws;
  losses;
  goalsFor;
  goalsAgainst;
  points;
  position;

  constructor(id, name, ground, design, country, primary, secondary, coefficient, pot) {
    this.id = id;
    this.name = name;
    this.ground = ground;
    this.design = design;
    this.country = country;
    this.primary = primary;
    this.secondary = secondary;
    this.coefficient = coefficient;
    this.pot = pot;

    this.matches = [];
    this.matchesPlayed = 0;
    this.wins = 0;
    this.draws = 0;
    this.losses = 0;
    this.goalsFor = 0;
    this.goalsAgainst = 0;
    this.points = 0;
    this.position = 0;
  }

  isDrawableTo(other, league) {
    // Not if this team is the same as the other
    if (this === other) return false;
    // Not if this team is from the same country as the other
    if (this.country === other.country) return false;

    const thisMatches = this.matches.map((id) => league.matches.get(id));
    const otherMatches = other.matches.map((id) => league.matches.get(id));

    // Not if there is already a fixture between these two teams
    if (thisMatches.some((m) => m.home === other.id || m.away === other.id)) return false;

    // Helper to get opponent info from a match relative to a team
    const getOpp = (m, team) => league.teams.get(m.home === team.id ? m.away : m.home);
    const getLoc = (m, team) => (m.home === team.id ? "Home" : "Away");

    // Not if this team already has 2 fixtures against teams in other's pot
    const thisPotMatches = thisMatches.filter((m) => getOpp(m, this).pot === other.pot);
    if (thisPotMatches.length === FIXTURES_PER_POT) return false;

    // Not if both teams have a fixture in each other's pot at the exact same location
    const otherPotMatches = otherMatches.filter((m) => getOpp(m, other).pot === this.pot);
    if (
      thisPotMatches.some((m1) =>
        otherPotMatches.some((m2) => getLoc(m1, this) === getLoc(m2, other))
      )
    ) return false;

    return true;
  }

  getLocationForFixture(other, league) {
    const thisMatches = this.matches.map((id) => league.matches.get(id));
    const otherMatches = other.matches.map((id) => league.matches.get(id));

    const getOpp = (m, team) => league.teams.get(m.home === team.id ? m.away : m.home);
    const getLoc = (m, team) => (m.home === team.id ? "Home" : "Away");

    // If this team already played a team in other's pot, pick the opposite location
    const thisPotMatch = thisMatches.find((m) => getOpp(m, this).pot === other.pot);
    if (thisPotMatch) {
      return getLoc(thisPotMatch, this) === "Home" ? "Away" : "Home";
    }

    // If the other team already played a team in this team's pot, match their required opposite
    const otherPotMatch = otherMatches.find((m) => getOpp(m, other).pot === this.pot);
    if (otherPotMatch) {
      return getLoc(otherPotMatch, other) === "Home" ? "Home" : "Away";
    }

    return getRandom(LOCATIONS);
  }
}