import axiosInstance from './axiosConfig';
import { Prediction } from '../types/prediction.types';

export interface PredictionInput {
  fixtureId: number;
  predictedHomeScore: number;
  predictedAwayScore: number;
}

export const predictionApi = {
  submitPrediction: async (leagueId: number, input: PredictionInput): Promise<Prediction> => {
    const response = await axiosInstance.post('/api/predictions', {
      fixtureId: input.fixtureId,
      leagueId: leagueId,
      predictedHomeScore: input.predictedHomeScore,
      predictedAwayScore: input.predictedAwayScore,
    });
    return response.data;
  },

  getPredictionsByMatchday: async (leagueId: number, matchdayId: number): Promise<Prediction[]> => {
    const response = await axiosInstance.get(
      `/api/predictions/matchday/${matchdayId}/league/${leagueId}`
    );
    return response.data;
  },

  getUserPredictionsForMatchday: async (
    matchdayId: number,
    leagueId: number
  ): Promise<Prediction[]> => {
    const response = await axiosInstance.get(
      `/api/predictions/matchday/${matchdayId}/league/${leagueId}`
    );
    return response.data;
  },

  getAllPredictionsForMatchday: async (
    matchdayId: number,
    leagueId: number
  ): Promise<Prediction[]> => {
    const response = await axiosInstance.get(
      `/api/predictions/matchday/${matchdayId}/league/${leagueId}/all`
    );
    return response.data;
  },

  getPredictionStatusForMatchdays: async (
    leagueId: number,
    matchdayIds: number[]
  ): Promise<Record<number, boolean>> => {
    const response = await axiosInstance.get(
      `/api/predictions/league/${leagueId}/status`,
      { params: { matchdayIds: matchdayIds.join(',') } }
    );
    return response.data;
  },
};
