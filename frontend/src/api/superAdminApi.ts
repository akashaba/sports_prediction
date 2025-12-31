import axiosInstance from './axiosConfig';

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  profilePhoto?: string;
  role: string;
}

export interface UpdateUserRoleRequest {
  role: string;
}

export const superAdminApi = {
  getAllUsers: async (): Promise<UserProfile[]> => {
    const response = await axiosInstance.get('/api/super-admin/users');
    return response.data;
  },

  getUserById: async (userId: number): Promise<UserProfile> => {
    const response = await axiosInstance.get(`/api/super-admin/users/${userId}`);
    return response.data;
  },

  updateUserRole: async (userId: number, role: string): Promise<UserProfile> => {
    const response = await axiosInstance.put(`/api/super-admin/users/${userId}/role`, { role });
    return response.data;
  },
};
