export interface Fixture {
  id: number;
  matchdayId: number;
  homeTeam: {
    id: number;
    name: string;
  };
  awayTeam: {
    id: number;
    name: string;
  };
  homeScore?: number;
  awayScore?: number;
  status: 'SCHEDULED' | 'COMPLETED';
}

export interface CreateFixtureRequest {
  matchdayId: number;
  homeTeamId: number;
  awayTeamId: number;
}

export interface UpdateResultRequest {
  homeScore: number;
  awayScore: number;
}
