export const NUMBER_TEAMS = 36;
export const NUMBER_POTS = 4;
export const NUMBER_WEEKS = 8;
export const FIXTURES_PER_POT = NUMBER_WEEKS / NUMBER_POTS;
export const FIXTURES_PER_WEEK = NUMBER_TEAMS / 2;
export const LOCATIONS = ["Home", "Away"];

export const DEBUG = false;

export const getRandom = (array) => {
  false && console.log("getRandom(array): array =", array);
  const index = Math.floor(Math.random() * array.length);
  const random = array[index];
  false && console.log("getRandom(array): random =", random);
  return random;
};

export const getRandomBetween = (min, max) => {
  false && console.log("getRandomBetween(min, max): min =", min, "max =", max);
  const random = Math.floor(Math.random() * (max - min + 1)) + min;
  false && console.log("getRandomBetween(min, max): random =", random);
  return random;
};