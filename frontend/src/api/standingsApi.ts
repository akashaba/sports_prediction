import axiosInstance from './axiosConfig';
import { LeagueStanding } from '../types/standings.types';

export const standingsApi = {
  getLeagueStandings: async (leagueId: number): Promise<LeagueStanding[]> => {
    const response = await axiosInstance.get(`/api/leagues/${leagueId}/standings`);
    return response.data;
  },
};
