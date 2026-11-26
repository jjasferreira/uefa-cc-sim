export class Match {
  id;
  home;
  away;
  round;
  played;
  homeGoals;
  awayGoals;
  //homeOdds;
  //drawOdds;
  //awayOdds;

  constructor(id, home, away, round = null) {
    this.id = id;
    this.home = home;
    this.away = away;
    this.round = round;
    this.played = false;
  }

  setRound(round) {
    this.round = round;
  }

  setResult(homeGoals, awayGoals) {
    this.homeGoals = homeGoals;
    this.awayGoals = awayGoals;
    this.played = true;
  }
}