import Cookies from 'js-cookie';

const API_BASE_URL = '/api';

// Token management
const getAuthToken = () => {
  return Cookies.get('authToken');
};

const setAuthToken = (token) => {
  Cookies.set('authToken', token, { expires: 7, secure: false, sameSite: 'strict' });
};

const removeAuthToken = () => {
  Cookies.remove('authToken');
};

// Generic API request function
const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  console.log('API Request:', {
    url: `${API_BASE_URL}${endpoint}`,
    method: config.method || 'GET',
    headers: config.headers,
    body: config.body
  });

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    console.log('API Response:', {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('API Error Response:', errorData);
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('API Success Response:', data);
    return data;
  } catch (error) {
    console.error('API Request Error:', error);
    throw error;
  }
};

// Auth API
export const authAPI = {
  register: async (userData) => {
    const response = await apiRequest('/users/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    // Store the token immediately after successful registration
    if (response.token) {
      setAuthToken(response.token);
    }
    
    return response;
  },

  login: async (credentials) => {
    const response = await apiRequest('/users/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    // Store the token immediately after successful login
    if (response.token) {
      setAuthToken(response.token);
    }
    
    return response;
  },

  getCurrentUser: async () => {
    return await apiRequest('/users/me');
  },

  logout: async () => {
    // Remove token from cookies
    removeAuthToken();
    return { success: true };
  },
};

// Users API
export const usersAPI = {
  getAllUsers: async () => {
    return await apiRequest('/users');
  },

  getUserById: async (userId) => {
    return await apiRequest(`/users/${userId}`);
  },

  updateUser: async (userId, userData) => {
    return await apiRequest(`/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },
};

// Help Requests API
export const requestsAPI = {
  getAllRequests: async () => {
    return await apiRequest('/requests');
  },

  getRequestById: async (requestId) => {
    return await apiRequest(`/requests/${requestId}`);
  },

  createRequest: async (requestData) => {
    return await apiRequest('/requests', {
      method: 'POST',
      body: JSON.stringify(requestData),
    });
  },

  updateRequest: async (requestId, requestData) => {
    return await apiRequest(`/requests/${requestId}`, {
      method: 'PUT',
      body: JSON.stringify(requestData),
    });
  },

  deleteRequest: async (requestId) => {
    return await apiRequest(`/requests/${requestId}`, {
      method: 'DELETE',
    });
  },

  acceptRequest: async (requestId, helperId) => {
    return await apiRequest(`/requests/${requestId}/accept`, {
      method: 'POST',
      body: JSON.stringify({ helper_id: helperId }),
    });
  },

  completeRequest: async (requestId, credits) => {
    return await apiRequest(`/requests/${requestId}/complete`, {
      method: 'POST',
      body: JSON.stringify({ credits }),
    });
  },

  getRequestsByUser: async (userId) => {
    return await apiRequest(`/requests/user/${userId}`);
  },
};

// Messages API
export const messagesAPI = {
  sendMessage: async (messageData) => {
    return await apiRequest('/messages', {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  },

  getMessagesByRequest: async (requestId) => {
    return await apiRequest(`/messages/request/${requestId}`);
  },

  getMessagesBetweenUsers: async (requestId, otherUserId) => {
    return await apiRequest(`/messages/request/${requestId}/user/${otherUserId}`);
  },

  getAllMessagesWithUser: async (otherUserId) => {
    return await apiRequest(`/messages/user/${otherUserId}`);
  },

  getUserConversations: async () => {
    return await apiRequest('/messages/conversations');
  },
};

// Transactions API
export const transactionsAPI = {
  getAllTransactions: async () => {
    return await apiRequest('/transactions');
  },

  getTransactionById: async (transactionId) => {
    return await apiRequest(`/transactions/${transactionId}`);
  },

  getTransactionsByUser: async (userId) => {
    return await apiRequest(`/transactions/user/${userId}`);
  },

  getUserCredits: async (userId) => {
    return await apiRequest(`/transactions/credits/${userId}`);
  },

  getTransactionStats: async () => {
    return await apiRequest('/transactions/stats/overview');
  },
};

// Health check
export const healthAPI = {
  checkHealth: async () => {
    return await fetch(`${API_BASE_URL.replace('/api', '')}/health`).then(res => res.json());
  },
};

export { getAuthToken, setAuthToken, removeAuthToken }; 