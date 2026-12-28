import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { requestsAPI, authAPI } from '../../services/api';

// Async thunks
export const fetchAllRequests = createAsyncThunk(
  'requests/fetchAllRequests',
  async (_, { rejectWithValue }) => {
    try {
      const response = await requestsAPI.getAllRequests();
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchRequestById = createAsyncThunk(
  'requests/fetchRequestById',
  async (requestId, { rejectWithValue }) => {
    try {
      const response = await requestsAPI.getRequestById(requestId);
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createRequest = createAsyncThunk(
  'requests/createRequest',
  async (requestData, { rejectWithValue }) => {
    try {
      const response = await requestsAPI.createRequest(requestData);
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateRequest = createAsyncThunk(
  'requests/updateRequest',
  async ({ requestId, requestData }, { rejectWithValue }) => {
    try {
      const response = await requestsAPI.updateRequest(requestId, requestData);
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteRequest = createAsyncThunk(
  'requests/deleteRequest',
  async (requestId, { rejectWithValue }) => {
    try {
      await requestsAPI.deleteRequest(requestId);
      return requestId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const acceptRequest = createAsyncThunk(
  'requests/acceptRequest',
  async ({ requestId, helperId }, { rejectWithValue }) => {
    try {
      const response = await requestsAPI.acceptRequest(requestId, helperId);
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const completeRequest = createAsyncThunk(
  'requests/completeRequest',
  async ({ requestId, credits }, { rejectWithValue, dispatch }) => {
    try {
      const response = await requestsAPI.completeRequest(requestId, credits);
      
      // Refresh user data to get updated credits
      try {
        const userData = await authAPI.getCurrentUser();
        dispatch({ type: 'auth/refreshUser/fulfilled', payload: userData });
      } catch (userError) {
        console.error('Failed to refresh user data:', userError);
      }
      
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchRequestsByUser = createAsyncThunk(
  'requests/fetchRequestsByUser',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await requestsAPI.getRequestsByUser(userId);
      return response;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  requests: [],
  currentRequest: null,
  userRequests: [],
  loading: false,
  error: null,
  success: null,
};

const requestsSlice = createSlice({
  name: 'requests',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSuccess: (state) => {
      state.success = null;
    },
    setCurrentRequest: (state, action) => {
      state.currentRequest = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all requests
      .addCase(fetchAllRequests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllRequests.fulfilled, (state, action) => {
        state.loading = false;
        state.requests = action.payload;
        state.error = null;
      })
      .addCase(fetchAllRequests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch request by ID
      .addCase(fetchRequestById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRequestById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentRequest = action.payload;
        state.error = null;
      })
      .addCase(fetchRequestById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create request
      .addCase(createRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createRequest.fulfilled, (state, action) => {
        state.loading = false;
        state.requests.unshift(action.payload);
        state.success = 'Request created successfully';
        state.error = null;
      })
      .addCase(createRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update request
      .addCase(updateRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateRequest.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.requests.findIndex(req => req._id === action.payload._id);
        if (index !== -1) {
          state.requests[index] = action.payload;
        }
        if (state.currentRequest && state.currentRequest._id === action.payload._id) {
          state.currentRequest = action.payload;
        }
        state.success = 'Request updated successfully';
        state.error = null;
      })
      .addCase(updateRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete request
      .addCase(deleteRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteRequest.fulfilled, (state, action) => {
        state.loading = false;
        state.requests = state.requests.filter(req => req._id !== action.payload);
        if (state.currentRequest && state.currentRequest._id === action.payload) {
          state.currentRequest = null;
        }
        state.success = 'Request deleted successfully';
        state.error = null;
      })
      .addCase(deleteRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Accept request
      .addCase(acceptRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(acceptRequest.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.requests.findIndex(req => req._id === action.payload._id);
        if (index !== -1) {
          state.requests[index] = action.payload;
        }
        if (state.currentRequest && state.currentRequest._id === action.payload._id) {
          state.currentRequest = action.payload;
        }
        state.success = 'Request accepted successfully';
        state.error = null;
      })
      .addCase(acceptRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Complete request
      .addCase(completeRequest.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(completeRequest.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.requests.findIndex(req => req._id === action.payload.request._id);
        if (index !== -1) {
          state.requests[index] = action.payload.request;
        }
        if (state.currentRequest && state.currentRequest._id === action.payload.request._id) {
          state.currentRequest = action.payload.request;
        }
        state.success = 'Request completed successfully';
        state.error = null;
      })
      .addCase(completeRequest.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch requests by user
      .addCase(fetchRequestsByUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRequestsByUser.fulfilled, (state, action) => {
        state.loading = false;
        state.userRequests = action.payload;
        state.error = null;
      })
      .addCase(fetchRequestsByUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearSuccess, setCurrentRequest } = requestsSlice.actions;
export default requestsSlice.reducer;
