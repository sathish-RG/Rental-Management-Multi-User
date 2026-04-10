import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import instance from '../services/instance';
import { selectToken } from '../redux/features/auth/loginSlice';

const FeaturesContext = createContext();

export const useFeatures = () => useContext(FeaturesContext) || { enabledModules: [], loading: false, refetch: () => {} };

export const useHasFeature = (module) => {
  const { enabledModules, loading } = useFeatures();
  if (loading) return false;
  return enabledModules.includes(module);
};

export const FeaturesProvider = ({ children }) => {
  const [enabledModules, setEnabledModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const reduxToken = useSelector(selectToken);

  const fetchFeatures = useCallback(async () => {
    // Skip for owner pages
    if (window.location.pathname.startsWith('/owner')) {
      setEnabledModules([]);
      setLoading(false);
      return;
    }

    // Read token directly from localStorage for reliability on page reload
    const token = localStorage.getItem('token');
    const tenantId = localStorage.getItem('tenantId');

    if (!token || !tenantId) {
      setEnabledModules([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await instance.get('/auth/features', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'x-tenant-id': tenantId
        }
      });

      if (res.data.success) {
        const modules = res.data.enabledModules;
        console.log('[FeaturesContext] Loaded modules:', modules);
        setEnabledModules(Array.isArray(modules) ? modules : []);
      }
    } catch (err) {
      console.error('[FeaturesContext] Failed to load feature flags:', err?.response?.data || err.message);
      setEnabledModules([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Re-fetch whenever Redux token changes (covers login/logout)
  useEffect(() => {
    fetchFeatures();
  }, [reduxToken, fetchFeatures]);

  // Also fetch on initial mount from localStorage (covers page reload before Redux hydrates)
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchFeatures();
    } else {
      setLoading(false);
    }
  }, []);

  return (
    <FeaturesContext.Provider value={{ enabledModules, loading, refetch: fetchFeatures }}>
      {children}
    </FeaturesContext.Provider>
  );
};
