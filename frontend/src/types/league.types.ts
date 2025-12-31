export interface League {
  id: number;
  name: string;
  code: string;
  division: {
    id: number;
    name: string;
    code: string;
  };
  createdBy: {
    id: number;
    username: string;
  };
  members: Array<{
    id: number;
    username: string;
  }>;
}

export interface CreateLeagueRequest {
  name: string;
  divisionId: number;
  code?: string;
}

export interface JoinLeagueRequest {
  code: string;
}

export interface Division {
  id: number;
  name: string;
  code: string;
}

export interface Sport {
  id: number;
  name: string;
  code: string;
}

export interface Team {
  id: number;
  name: string;
  code: string;
  division?: Division;
}
