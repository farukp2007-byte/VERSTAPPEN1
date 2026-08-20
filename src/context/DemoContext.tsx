import React, { createContext, useContext, useState, useCallback } from 'react';
import { api } from '../services/api';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface DemoContextType {
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
  removeToast: (id: string) => void;
  refreshKey: number;
  triggerRefresh: () => void;
  resetDemoData: () => Promise<void>;
  simulateTime: (timeStr: string) => Promise<void>;
  createTestRequest: () => Promise<void>;
  fastForwardTimer: () => Promise<void>;
}

const DemoContext = createContext<DemoContextType | undefined>(undefined);

export const DemoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const triggerRefresh = useCallback(() => {
    setRefreshKey(prev => prev + 1);
  }, []);

  const resetDemoData = async () => {
    try {
      const res = await api.resetDemoData();
      showToast(res.message, 'success');
      triggerRefresh();
    } catch (err: any) {
      showToast(err.message || 'Failed to reset demo data', 'error');
    }
  };

  const simulateTime = async (timeStr: string) => {
    try {
      const res = await api.simulateTime(timeStr);
      showToast(`Simulated time changed to ${timeStr}`, 'info');
      triggerRefresh();
    } catch (err: any) {
      showToast(err.message || 'Failed to set simulated time', 'error');
    }
  };

  const createTestRequest = async () => {
    try {
      const res = await api.createTestPermissionRequest();
      showToast('Test permission request created for Fortnite!', 'success');
      triggerRefresh();
    } catch (err: any) {
      showToast(err.message || 'Failed to create test request', 'error');
    }
  };

  const fastForwardTimer = async () => {
    try {
      const res = await api.fastForwardTimer();
      showToast('⏱ Extra gaming time expired! Fortnite locked automatically.', 'warning');
      triggerRefresh();
    } catch (err: any) {
      showToast(err.message || 'Failed to fast forward timer', 'error');
    }
  };

  return (
    <DemoContext.Provider
      value={{
        toasts,
        showToast,
        removeToast,
        refreshKey,
        triggerRefresh,
        resetDemoData,
        simulateTime,
        createTestRequest,
        fastForwardTimer,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
};

export const useDemo = () => {
  const context = useContext(DemoContext);
  if (!context) {
    throw new Error('useDemo must be used within a DemoProvider');
  }
  return context;
};
