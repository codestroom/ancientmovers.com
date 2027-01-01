export const NEW_YEAR = 2027;
// Seasonal content hides itself from February 1 (visitor's local time; months are 0-based).
const ENDS_AT = new Date(NEW_YEAR, 1, 1);

export const isNewYearSeason = () => new Date() < ENDS_AT;
