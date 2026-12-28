import { configureStore, combineReducers } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import requestsReducer from './slices/requestsSlice';

const appReducer = combineReducers({
  auth: authReducer,
  requests: requestsReducer,
});

const rootReducer = (state, action) => {
  // Clear all state when user logs out
  if (action.type === 'auth/logoutUser/fulfilled') {
    return appReducer(undefined, action);
  }
  return appReducer(state, action);
};

const store = configureStore({
  reducer: rootReducer,
});

export default store; 