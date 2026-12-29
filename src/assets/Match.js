export class Match {
  id;
  home; // tid
  away; // tid
  round = null; // Matchweek, once scheduled
  played = false;
  homeGoals;
  awayGoals;

  constructor(id, home, away) {
    this.id = id;
    this.home = home;
    this.away = away;
  }

  hasTeam(tid) {
    return this.home === tid || this.away === tid;
  }

  opponentOf(tid) {
    return this.home === tid ? this.away : this.home;
  }

  venueOf(tid) {
    return this.home === tid ? "Home" : "Away";
  }

  // "W", "D" or "L"
  resultOf(tid) {
    if (this.homeGoals === this.awayGoals) return "D";
    const winner = this.homeGoals > this.awayGoals ? this.home : this.away;
    return winner === tid ? "W" : "L";
  }

  setResult(homeGoals, awayGoals) {
    this.homeGoals = homeGoals;
    this.awayGoals = awayGoals;
    this.played = true;
  }
}
