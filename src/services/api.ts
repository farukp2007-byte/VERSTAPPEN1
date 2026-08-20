import { DashboardData, Game, Schedule, PermissionRequest, Alert, InsightsData, HealthScoreData, GamingSession } from '../types';

const API_BASE = '/api';

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('familyguard_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...(options.headers || {}),
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'API Request failed');
  }

  return data as T;
}

export const api = {
  // Auth APIs
  login: (email: string, password: string) =>
    request<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getMe: () => request<{ user: any }>('/auth/me'),

  logout: () => request<{ message: string }>('/auth/logout', { method: 'POST' }),

  // Dashboard API
  getDashboard: () => request<DashboardData>('/dashboard'),

  // Gaming Sessions API
  getGamingSessions: () => request<GamingSession[]>('/gaming-sessions'),

  recordSession: (sessionData: Partial<GamingSession>) =>
    request<GamingSession>('/gaming-sessions', {
      method: 'POST',
      body: JSON.stringify(sessionData),
    }),

  // Schedule APIs
  getSchedules: () => request<Schedule[]>('/schedules'),

  createSchedule: (scheduleData: Partial<Schedule>) =>
    request<Schedule>('/schedules', {
      method: 'POST',
      body: JSON.stringify(scheduleData),
    }),

  updateSchedule: (id: string, updateData: Partial<Schedule>) =>
    request<Schedule>(`/schedules/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    }),

  deleteSchedule: (id: string) =>
    request<{ message: string; id: string }>(`/schedules/${id}`, {
      method: 'DELETE',
    }),

  // Game Control APIs
  getGames: () => request<Game[]>('/games'),

  getGameStatus: (id: string) => request<Game>(`/games/${id}/status`),

  lockGame: (id: string) =>
    request<Game>(`/games/${id}/lock`, { method: 'POST' }),

  unlockGame: (id: string) =>
    request<Game>(`/games/${id}/unlock`, { method: 'POST' }),

  // Permission Requests APIs
  getPermissionRequests: () => request<PermissionRequest[]>('/permission-requests'),

  createPermissionRequest: (gameId: string, gameTitle: string, requestedDurationMins: number) =>
    request<PermissionRequest>('/permission-requests', {
      method: 'POST',
      body: JSON.stringify({ gameId, gameTitle, requestedDurationMins }),
    }),

  approvePermissionRequest: (id: string, durationMins: number) =>
    request<{ message: string; request: PermissionRequest; extraTimeSession: any }>(
      `/permission-requests/${id}/approve`,
      {
        method: 'POST',
        body: JSON.stringify({ durationMins }),
      }
    ),

  denyPermissionRequest: (id: string) =>
    request<{ message: string; request: PermissionRequest }>(
      `/permission-requests/${id}/deny`,
      { method: 'POST' }
    ),

  // Alerts APIs
  getAlerts: () => request<Alert[]>('/alerts'),

  resolveAlert: (id: string) =>
    request<Alert>(`/alerts/${id}/resolve`, { method: 'POST' }),

  deleteAlert: (id: string) =>
    request<{ message: string; id: string }>(`/alerts/${id}`, { method: 'DELETE' }),

  // Insights & Guardian APIs
  getInsights: () => request<InsightsData>('/insights'),

  getHealthScore: () => request<HealthScoreData>('/health-score'),

  // Demo Control APIs (Parent Only)
  resetDemoData: () => request<{ message: string }>('/demo/reset', { method: 'POST' }),

  simulateTime: (timeStr: string) =>
    request<{ message: string; simulatedTime: string }>('/demo/simulate-time', {
      method: 'POST',
      body: JSON.stringify({ timeStr }),
    }),

  createTestPermissionRequest: () =>
    request<{ message: string; request: PermissionRequest }>('/demo/create-test-request', {
      method: 'POST',
    }),

  fastForwardTimer: () =>
    request<{ message: string }>('/demo/fast-forward-timer', { method: 'POST' }),
};
