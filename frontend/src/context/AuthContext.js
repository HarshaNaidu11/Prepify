import React, { createContext, useContext, useReducer, useEffect } from 'react';
import api from '../utils/axios';

const AuthContext = createContext();

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      localStorage.setItem('token', action.payload.token);
      return {
        ...state,
        isAuthenticated: true,
        token: action.payload.token,
        user: action.payload.user,
        loading: false,
        error: null,
      };
    case 'LOGIN_FAILURE':
      localStorage.removeItem('token');
      return {
        ...state,
        isAuthenticated: false,
        token: null,
        user: null,
        loading: false,
        error: action.payload,
      };
    case 'LOGOUT':
      localStorage.removeItem('token');
      return {
        ...state,
        isAuthenticated: false,
        token: null,
        user: null,
        loading: false,
        error: null,
      };
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload,
      };
    case 'UPDATE_USER':
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    default:
      return state;
  }
};

const initialState = {
  isAuthenticated: false,
  token: localStorage.getItem('token'),
  user: null,
  loading: true,
  error: null,
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Don't set defaults here, let the request interceptor handle it
      fetchUser();
    } else {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const fetchUser = async () => {
    const backoffMs = [0, 600, 1200, 2400];
    let lastError;

    for (let i = 0; i < backoffMs.length; i += 1) {
      if (backoffMs[i] > 0) {
        await new Promise((r) => setTimeout(r, backoffMs[i]));
      }
      try {
        const response = await api.get('/api/auth/me');
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: {
            token: localStorage.getItem('token'),
            user: response.data.user,
          },
        });
        return;
      } catch (error) {
        lastError = error;
        const status = error.response?.status;
        const svcCode = error.response?.data?.code;
        const retryable =
          status === 503 ||
          svcCode === 'DB_UNAVAILABLE' ||
          svcCode === 'AUTH_LOOKUP_FAILED' ||
          !error.response;

        if (retryable && i < backoffMs.length - 1) {
          continue;
        }
        break;
      }
    }

    const error = lastError;
    const status = error.response?.status;
    const svcCode = error.response?.data?.code;
    const isSessionEnded =
      status === 401 &&
      ['TOKEN_INVALID', 'USER_NOT_FOUND', 'NO_TOKEN'].includes(svcCode);

    // Keep the session if the API is warming up / DB blip (matches backend 503 + codes)
    if (
      status === 503 ||
      svcCode === 'DB_UNAVAILABLE' ||
      svcCode === 'AUTH_LOOKUP_FAILED' ||
      !isSessionEnded
    ) {
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          token: localStorage.getItem('token'),
          user: null,
        },
      });
      return;
    }

    dispatch({
      type: 'LOGIN_FAILURE',
      payload: error.response?.data?.message || 'Authentication failed',
    });
  };

  const login = async (email, password) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.post('/api/auth/login', { email, password });
      
      // Token is automatically handled by the request interceptor
      
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          token: response.data.token,
          user: response.data.user,
        },
      });
      
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Login failed';
      dispatch({
        type: 'LOGIN_FAILURE',
        payload: errorMessage,
      });
      return { success: false, error: errorMessage };
    }
  };

  const signup = async (userData) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      await api.post('/api/auth/signup', userData);
      
      // Don't auto-login after signup, redirect to login page
      dispatch({ type: 'SET_LOADING', payload: false });
      
      return { success: true, redirectToLogin: true };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Signup failed';
      dispatch({
        type: 'LOGIN_FAILURE',
        payload: errorMessage,
      });
      return { success: false, error: errorMessage };
    }
  };

  const loginWithGoogle = async (credential) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await api.post('/api/auth/google', { credential });

      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: {
          token: response.data.token,
          user: response.data.user,
        },
      });

      return {
        success: true,
        isNewUser: response.data.isNewUser,
        user: response.data.user,
      };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Google sign-in failed';
      dispatch({
        type: 'LOGIN_FAILURE',
        payload: errorMessage,
      });
      return { success: false, error: errorMessage };
    }
  };

  const logout = () => {
    delete api.defaults.headers.common['Authorization'];
    dispatch({ type: 'LOGOUT' });
  };

  const updateUser = (userData) => {
    dispatch({ type: 'UPDATE_USER', payload: userData });
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value = {
    ...state,
    login,
    loginWithGoogle,
    signup,
    logout,
    updateUser,
    clearError,
    fetchUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
