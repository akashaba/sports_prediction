import axiosInstance from './axiosConfig';
import { Matchday } from '../types/matchday.types';
import { Fixture } from '../types/fixture.types';
import { Division, Team, Sport } from '../types/league.types';

export interface CreateMatchdayRequest {
  name: string;
  number: number;
  divisionId: number;
  startDate: string;
  endDate?: string;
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

export interface CreateDivisionRequest {
  name: string;
  code: string;
  sportId: number;
}

export interface CreateTeamRequest {
  name: string;
  code: string;
  divisionId: number;
}

export const adminApi = {
  // Sports
  getAllSports: async (): Promise<Sport[]> => {
    const response = await axiosInstance.get('/api/sports');
    return response.data;
  },

  // Divisions
  getAllDivisions: async (): Promise<Division[]> => {
    const response = await axiosInstance.get('/api/divisions');
    return response.data;
  },

  createDivision: async (request: CreateDivisionRequest): Promise<Division> => {
    const response = await axiosInstance.post('/api/admin/divisions', request);
    return response.data;
  },

  updateDivision: async (divisionId: number, request: Partial<CreateDivisionRequest>): Promise<Division> => {
    const response = await axiosInstance.put(`/api/admin/divisions/${divisionId}`, request);
    return response.data;
  },

  deleteDivision: async (divisionId: number): Promise<void> => {
    await axiosInstance.delete(`/api/admin/divisions/${divisionId}`);
  },

  // Teams
  getTeamsByDivision: async (divisionId: number): Promise<Team[]> => {
    const response = await axiosInstance.get(`/api/divisions/${divisionId}/teams`);
    return response.data;
  },

  createTeam: async (request: CreateTeamRequest): Promise<Team> => {
    const response = await axiosInstance.post('/api/admin/teams', request);
    return response.data;
  },

  updateTeam: async (teamId: number, request: Partial<CreateTeamRequest>): Promise<Team> => {
    const response = await axiosInstance.put(`/api/admin/teams/${teamId}`, request);
    return response.data;
  },

  deleteTeam: async (teamId: number): Promise<void> => {
    await axiosInstance.delete(`/api/admin/teams/${teamId}`);
  },

  // Matchdays
  createMatchday: async (request: CreateMatchdayRequest): Promise<Matchday> => {
    const response = await axiosInstance.post('/api/admin/matchdays', request);
    return response.data;
  },

  updateMatchdayStatus: async (matchdayId: number, status: string): Promise<Matchday> => {
    const response = await axiosInstance.put(`/api/admin/matchdays/${matchdayId}/status?status=${status}`);
    return response.data;
  },

  // Fixtures
  createFixture: async (request: CreateFixtureRequest): Promise<Fixture> => {
    const response = await axiosInstance.post('/api/admin/fixtures', request);
    return response.data;
  },

  updateFixtureResult: async (fixtureId: number, request: UpdateResultRequest): Promise<Fixture> => {
    const response = await axiosInstance.put(`/api/admin/fixtures/${fixtureId}/result`, request);
    return response.data;
  },
};
