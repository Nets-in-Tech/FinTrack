import React, { createContext, useContext, useReducer, useCallback } from 'react';
import type { ToastMessage } from '../types';

export interface UIState {
  isQuickAddOpen: boolean;
  searchQuery: string;
  selectedCategoryFilter: string;
  selectedTypeFilter: string;
  selectedPaymentFilter: string;
  toasts: ToastMessage[];
}

export type UIAction =
  | { type: 'SET_QUICK_ADD_OPEN'; payload: boolean }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'SET_CATEGORY_FILTER'; payload: string }
  | { type: 'SET_TYPE_FILTER'; payload: string }
  | { type: 'SET_PAYMENT_FILTER'; payload: string }
  | { type: 'ADD_TOAST'; payload: ToastMessage }
  | { type: 'REMOVE_TOAST'; payload: string }
  | { type: 'RESET_FILTERS' };

const initialUIState: UIState = {
  isQuickAddOpen: false,
  searchQuery: '',
  selectedCategoryFilter: 'ALL',
  selectedTypeFilter: 'ALL',
  selectedPaymentFilter: 'ALL',
  toasts: [],
};

export function uiReducer(state: UIState, action: UIAction): UIState {
  switch (action.type) {
    case 'SET_QUICK_ADD_OPEN':
      return { ...state, isQuickAddOpen: action.payload };

    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };

    case 'SET_CATEGORY_FILTER':
      return { ...state, selectedCategoryFilter: action.payload };

    case 'SET_TYPE_FILTER':
      return { ...state, selectedTypeFilter: action.payload };

    case 'SET_PAYMENT_FILTER':
      return { ...state, selectedPaymentFilter: action.payload };

    case 'ADD_TOAST':
      return { ...state, toasts: [...state.toasts, action.payload] };

    case 'REMOVE_TOAST':
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.payload),
      };

    case 'RESET_FILTERS':
      return {
        ...state,
        searchQuery: '',
        selectedCategoryFilter: 'ALL',
        selectedTypeFilter: 'ALL',
        selectedPaymentFilter: 'ALL',
      };

    default:
      return state;
  }
}

export interface UIContextType extends UIState {
  dispatch: React.Dispatch<UIAction>;
  setQuickAddOpen: (open: boolean) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategoryFilter: (category: string) => void;
  setSelectedTypeFilter: (type: string) => void;
  setSelectedPaymentFilter: (payment: string) => void;
  resetFilters: () => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export const UIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(uiReducer, initialUIState);

  const setQuickAddOpen = useCallback((open: boolean) => {
    dispatch({ type: 'SET_QUICK_ADD_OPEN', payload: open });
  }, []);

  const setSearchQuery = useCallback((query: string) => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: query });
  }, []);

  const setSelectedCategoryFilter = useCallback((category: string) => {
    dispatch({ type: 'SET_CATEGORY_FILTER', payload: category });
  }, []);

  const setSelectedTypeFilter = useCallback((type: string) => {
    dispatch({ type: 'SET_TYPE_FILTER', payload: type });
  }, []);

  const setSelectedPaymentFilter = useCallback((payment: string) => {
    dispatch({ type: 'SET_PAYMENT_FILTER', payload: payment });
  }, []);

  const resetFilters = useCallback(() => {
    dispatch({ type: 'RESET_FILTERS' });
  }, []);

  const removeToast = useCallback((id: string) => {
    dispatch({ type: 'REMOVE_TOAST', payload: id });
  }, []);

  const addToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = 'toast-' + Math.random().toString(36).substring(2, 9);
      dispatch({ type: 'ADD_TOAST', payload: { ...toast, id } });
      setTimeout(() => {
        dispatch({ type: 'REMOVE_TOAST', payload: id });
      }, 4500);
    },
    []
  );

  const value: UIContextType = {
    ...state,
    dispatch,
    setQuickAddOpen,
    setSearchQuery,
    setSelectedCategoryFilter,
    setSelectedTypeFilter,
    setSelectedPaymentFilter,
    resetFilters,
    addToast,
    removeToast,
  };

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
};

export function useUI(): UIContextType {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
}
