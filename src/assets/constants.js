export const NUMBER_TEAMS = 36;
export const NUMBER_POTS = 4;
export const NUMBER_WEEKS = 8;
export const TEAMS_PER_POT = NUMBER_TEAMS / NUMBER_POTS;
export const FIXTURES_PER_POT = NUMBER_WEEKS / NUMBER_POTS;
export const MAX_OPPONENTS_PER_COUNTRY = 2;
export const MAX_DRAW_STEPS = 1000; // Draw steps before starting over
export const MAX_WEEK_TRIES = 50; // Tries to fill a matchweek before starting over
export const VENUES = ["Home", "Away"];

// Values of league.round after the 8 matchweeks
export const ROUND_KOPO_DRAWN = NUMBER_WEEKS + 1;
export const ROUND_RO16_DRAWN = NUMBER_WEEKS + 2;

export const DEBUG = false;

export const getRandom = (array) => array[Math.floor(Math.random() * array.length)];

export const getRandomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Get a random item among those with the lowest value
export const getRandomLowest = (array, getValue) => {
  const lowest = Math.min(...array.map(getValue));
  return getRandom(array.filter((item) => getValue(item) === lowest));
};
