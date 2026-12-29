import { FIXTURES_PER_POT, MAX_OPPONENTS_PER_COUNTRY, VENUES, getRandom } from "./constants.js";

export class Team {
  matches = []; // Array [ mid1, mid2, ... ]
  matchesPlayed = 0;
  wins = 0;
  draws = 0;
  losses = 0;
  goalsFor = 0;
  goalsAgainst = 0;
  points = 0;
  position = 0;

  constructor(id, { name, ground, design, country, primary, secondary, coefficient }, pot) {
    this.id = id;
    this.name = name;
    this.ground = ground;
    this.design = design;
    this.country = country;
    this.primary = primary;
    this.secondary = secondary;
    this.coefficient = coefficient;
    this.pot = pot;
  }

  get goalDifference() {
    return this.goalsFor - this.goalsAgainst;
  }

  getMatches(league) {
    return this.matches.map((id) => league.matches.get(id));
  }

  getOpponents(league) {
    return this.getMatches(league).map((m) => league.teams.get(m.opponentOf(this.id)));
  }

  // Get the venues of the fixtures already drawn against teams from a pot
  getVenuesAgainstPot(pot, league) {
    return this.getMatches(league)
      .filter((m) => league.teams.get(m.opponentOf(this.id)).pot === pot)
      .map((m) => m.venueOf(this.id));
  }

  hasReachedCountryLimit(country, league) {
    return this.getOpponents(league).filter((t) => t.country === country).length >= MAX_OPPONENTS_PER_COUNTRY;
  }

  isDrawableTo(other, league) {
    // Not if both teams are from the same country (or are the same team)
    if (this.country === other.country) return false;
    // Not if either team already has the most opponents allowed from the other's country
    if (this.hasReachedCountryLimit(other.country, league)) return false;
    if (other.hasReachedCountryLimit(this.country, league)) return false;
    // Not if there is already a fixture between these two teams
    if (this.getOpponents(league).includes(other)) return false;

    // Not if this team already has 2 fixtures against teams in other's pot
    const venues = this.getVenuesAgainstPot(other.pot, league);
    if (venues.length === FIXTURES_PER_POT) return false;
    // Not if both teams have a fixture in each other's pot at the exact same venue
    const otherVenues = other.getVenuesAgainstPot(this.pot, league);
    return !venues.some((venue) => otherVenues.includes(venue));
  }

  // Get the venue where this team would play the other
  getVenueAgainst(other, league) {
    // If this team already plays a team in other's pot, pick the opposite venue
    const [venue] = this.getVenuesAgainstPot(other.pot, league);
    if (venue) return venue === "Home" ? "Away" : "Home";
    // If the other team already plays a team in this team's pot, it needs the opposite venue, so take the same one
    const [otherVenue] = other.getVenuesAgainstPot(this.pot, league);
    return otherVenue ?? getRandom(VENUES);
  }

  addResult(goalsFor, goalsAgainst) {
    this.matchesPlayed++;
    this.goalsFor += goalsFor;
    this.goalsAgainst += goalsAgainst;
    if (goalsFor > goalsAgainst) {
      this.wins++;
      this.points += 3;
    } else if (goalsFor === goalsAgainst) {
      this.draws++;
      this.points++;
    } else {
      this.losses++;
    }
  }
}
