export interface LeagueStanding {
  id: number;
  league: {
    id: number;
    name: string;
  };
  user: {
    id: number;
    username: string;
    profilePhoto?: string;
  };
  totalPoints: number;
  matchdaysPlayed: number;
  correctScores: number;
  correctOutcomes: number;
  lastMatchdayPoints: number;
}
