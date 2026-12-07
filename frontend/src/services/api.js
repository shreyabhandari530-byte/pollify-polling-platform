import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Extract a clean, user-friendly error message from Axios error responses.
 */
export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please check if the server is running.';
  }
  if (error?.message === 'Network Error') {
    return 'Unable to connect to the Pollify backend server.';
  }
  return error?.message || fallback;
}

export const POLL_CATEGORIES = [
  'Technology',
  'Education',
  'Entertainment',
  'Sports',
  'Lifestyle',
  'Business',
  'Design',
  'Product',
  'Community',
  'Other',
];

// Health check
export async function checkHealth() {
  const { data } = await apiClient.get('/health');
  return data;
}

// Dashboard APIs
export async function fetchDashboardStats() {
  const { data } = await apiClient.get('/dashboard/stats');
  return data.data;
}

export async function fetchRecentActivity(voterId) {
  const { data } = await apiClient.get('/dashboard/recent', {
    params: { voter_id: voterId },
  });
  return data.data;
}

export async function fetchDashboardAnalytics() {
  const { data } = await apiClient.get('/dashboard/analytics');
  return data.data;
}

// Poll APIs
export async function fetchPolls(params = {}) {
  const { data } = await apiClient.get('/polls', { params });
  return data.data;
}

export async function fetchPollById(id, voterId) {
  const { data } = await apiClient.get(`/polls/${id}`, {
    params: { voter_id: voterId },
  });
  return data.data;
}

export async function createPoll(payload) {
  const { data } = await apiClient.post('/polls', payload);
  return data.data;
}

export async function updatePoll(id, payload) {
  const { data } = await apiClient.put(`/polls/${id}`, payload);
  return data.data;
}

export async function deletePoll(id, userId) {
  const { data } = await apiClient.delete(`/polls/${id}`, {
    params: { created_by: userId },
  });
  return data;
}

export async function togglePollStatus(id, payload) {
  const { data } = await apiClient.patch(`/polls/${id}/close`, payload);
  return data.data;
}

// Voting & Results APIs
export async function submitVote(pollId, payload) {
  const { data } = await apiClient.post(`/polls/${pollId}/vote`, payload);
  return data;
}

export async function fetchPollResults(pollId, voterId) {
  const { data } = await apiClient.get(`/polls/${pollId}/results`, {
    params: { voter_id: voterId },
  });
  return data.data;
}

export default apiClient;
