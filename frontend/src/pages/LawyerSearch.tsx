// src/pages/LawyerSearch.tsx - REDESIGNED
// Professional, minimal design - clean layout, no gradients, consistent spacing
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLawyers } from '../context/LawyersContext';
import LawyerCard from '../components/LawyerCard';
import api from '../services/api';
import { Lawyer, Specialization } from '../types/lawyer';
import { Search, AlertCircle } from 'lucide-react';

// Skeleton Loading Component
const LawyerCardSkeleton: React.FC = () => (
  <div className="bg-white border border-line rounded-xl p-5 animate-pulse">
    <div className="flex items-start gap-3.5 mb-4">
      <div className="w-14 h-14 bg-line rounded-lg"></div>
      <div className="flex-1">
        <div className="h-5 bg-line rounded-md w-3/4 mb-2"></div>
        <div className="flex gap-1.5">
          <div className="h-5 bg-canvas rounded w-20"></div>
          <div className="h-5 bg-canvas rounded w-24"></div>
        </div>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-2.5 mb-4 pb-4 border-b border-line">
      <div className="bg-canvas rounded-lg p-2.5">
        <div className="h-3 bg-line/70 rounded w-16 mb-1.5"></div>
        <div className="h-4 bg-line rounded w-12"></div>
      </div>
      <div className="bg-canvas rounded-lg p-2.5">
        <div className="h-3 bg-line/70 rounded w-16 mb-1.5"></div>
        <div className="h-4 bg-line rounded w-20"></div>
      </div>
    </div>
    <div className="h-4 bg-canvas rounded w-full mb-4"></div>
    <div className="h-10 bg-line rounded-lg"></div>
  </div>
);

const LawyerSearch: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // Redirect admin users to admin dashboard
  useEffect(() => {
    if (user && (user.role === 'admin' || user.role === 'super_admin')) {
      navigate('/admin', { replace: true });
    }
  }, [user, navigate]);
  
  // Get cache from context
  const { 
    lawyers: cachedLawyers, 
    specializations: cachedSpecializations,
    setLawyers: setCachedLawyers,
    setSpecializations: setCachedSpecializations,
    isCached,
    invalidateCache,
  } = useLawyers();

  // Local state
  const [lawyers, setLawyers] = useState<Lawyer[]>(cachedLawyers);
  const [specializations, setSpecializations] = useState<Specialization[]>(cachedSpecializations);
  const [loading, setLoading] = useState(!isCached);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState('recommended');

  // Pre-select specialization from URL query param (?specialization=...)
  useEffect(() => {
    const specParam = searchParams.get('specialization');
    if (!specParam || specializations.length === 0) return;
    const match = specializations.find(
      (s) =>
        String(s.id) === specParam ||
        s.name.toLowerCase() === specParam.toLowerCase() ||
        s.name.toLowerCase().includes(specParam.toLowerCase())
    );
    if (match) {
      setSelectedSpecialization(String(match.id));
    }
  }, [searchParams, specializations]);

  // Calculate distance between two coordinates using Haversine formula
  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number => {
    const R = 6371; // Radius of Earth in kilometers
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const calculateWeightedScore = (lawyer: Lawyer): number => {
    const MAX_DISTANCE = 50;
    const MAX_EXPERIENCE = 30;
    const MAX_REVIEWS = 100;
    const MAX_PRICE = 5000;

    const hasUserLocation = user?.latitude && user?.longitude;

    const distanceScore = lawyer.distance !== undefined
      ? Math.max(0, ((MAX_DISTANCE - lawyer.distance) / MAX_DISTANCE) * 100)
      : 50;

    const rating = lawyer.rating || 0;
    const ratingScore = (rating / 5.0) * 100;

    const experience = lawyer.years_experience || 0;
    const experienceScore = Math.min(100, (experience / MAX_EXPERIENCE) * 100);

    const reviewCount = lawyer.total_reviews || 0;
    const reviewScore = Math.min(100, (reviewCount / MAX_REVIEWS) * 100);

    const availabilityScore = lawyer.is_available ? 100 : 0;

    const price = lawyer.consultation_fee || lawyer.hourly_rate || 0;
    const priceScore = Math.max(0, ((MAX_PRICE - price) / MAX_PRICE) * 100);

    let totalScore;

    if (hasUserLocation && lawyer.distance !== undefined) {
      totalScore =
        (distanceScore * 0.40) +
        (ratingScore * 0.30) +
        (experienceScore * 0.15) +
        (reviewScore * 0.08) +
        (availabilityScore * 0.05) +
        (priceScore * 0.02);
    } else {
      totalScore =
        (ratingScore * 0.40) +
        (experienceScore * 0.25) +
        (reviewScore * 0.15) +
        (distanceScore * 0.10) +
        (availabilityScore * 0.05) +
        (priceScore * 0.05);
    }

    return totalScore;
  };

  useEffect(() => {
    const handleOnline = () => {
      console.log('🟢 Network connection restored');
      setIsOnline(true);
      if (error && lawyers.length === 0) {
        handleRetry();
      }
    };
    
    const handleOffline = () => {
      console.log('🔴 Network connection lost');
      setIsOnline(false);
      setError('No internet connection. Please check your network.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [error, lawyers.length]);

  const handleRetry = async () => {
    setIsRetrying(true);
    setError('');
    await fetchData();
    setIsRetrying(false);
  };

  const fetchData = async (isBackgroundRefresh = false) => {
    if (!navigator.onLine) {
      console.log('Offline - using cached data if available');
      if (cachedLawyers.length > 0) {
        setLawyers(cachedLawyers);
        setSpecializations(cachedSpecializations);
        setLoading(false);
        return;
      }
      setError('No internet connection. Please check your network.');
      setLoading(false);
      return;
    }

    if (!isBackgroundRefresh && isCached && cachedLawyers.length > 0) {
      let lawyersData = cachedLawyers;

      if (user?.latitude && user?.longitude) {
        lawyersData = cachedLawyers.map((lawyer: Lawyer) => {
          if (lawyer.office_latitude && lawyer.office_longitude) {
            const distance = calculateDistance(
              user.latitude!,
              user.longitude!,
              parseFloat(lawyer.office_latitude),
              parseFloat(lawyer.office_longitude)
            );
            console.log(`📍 ${lawyer.first_name} ${lawyer.last_name}: ${distance.toFixed(2)} km from user`);
            return { ...lawyer, distance };
          }
          return lawyer;
        });
      }

      setLawyers(lawyersData);
      setSpecializations(cachedSpecializations);
      setLoading(false);
      return;
    }
    if (!isBackgroundRefresh) setLoading(true);
    setError('');

    const maxRetries = 3;
    let lastError: any = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const cacheBust = `t=${Date.now()}`;
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        const [lawyersResponse, specsResponse] = await Promise.all([
          api.get(`/lawyers?fresh=1&${cacheBust}`, { signal: controller.signal }),
          api.get('/specializations', { signal: controller.signal })
        ]);

        clearTimeout(timeoutId);

        let lawyersData = lawyersResponse.data.lawyers || lawyersResponse.data;
        if (user?.latitude && user?.longitude) {
          console.log(`👤 User location: ${user.latitude}, ${user.longitude}`);
          lawyersData = lawyersData.map((lawyer: Lawyer) => {
            if (lawyer.office_latitude && lawyer.office_longitude) {
              const distance = calculateDistance(
                user.latitude!,
                user.longitude!,
                parseFloat(lawyer.office_latitude),
                parseFloat(lawyer.office_longitude)
              );
              console.log(`📍 ${lawyer.first_name} ${lawyer.last_name} (${lawyer.office_latitude}, ${lawyer.office_longitude}): ${distance.toFixed(2)} km from user`);
              return { ...lawyer, distance };
            }
            console.log(`${lawyer.first_name} ${lawyer.last_name}: No coordinates`);
            return lawyer;
          });
        }

        setLawyers(lawyersData);
        setCachedLawyers(lawyersData);

        const specsData = specsResponse.data.specializations || specsResponse.data;
        const specsArray = Array.isArray(specsData) ? specsData : [];

        setSpecializations(specsArray);
        setCachedSpecializations(specsArray);

        console.log('✅ Data fetched and cached');
        setRetryCount(0);
        setLoading(false);
        return;

      } catch (err: any) {
        lastError = err;
        console.error(`Attempt ${attempt}/${maxRetries} failed:`, err?.message || err);

        const isNetworkError = 
          err.code === 'ERR_NETWORK' ||
          err.code === 'ECONNABORTED' ||
          err.message?.includes('Network Error') ||
          err.message?.includes('timeout') ||
          err.name === 'AbortError';

        if (attempt < maxRetries && (isNetworkError || err.response?.status >= 500)) {
          const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
          console.log(`⏳ Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
      }
    }

    console.error('All retry attempts failed:', lastError);
    if (cachedLawyers.length > 0) {
      console.log('📦 Using cached data due to fetch failure');
      setLawyers(cachedLawyers);
      setSpecializations(cachedSpecializations);
      setError('Using cached data. Some information may be outdated.');
    } else {
      const isNetworkError = 
        lastError?.code === 'ERR_NETWORK' ||
        lastError?.code === 'ECONNABORTED' ||
        lastError?.message?.includes('Network Error') ||
        lastError?.message?.includes('timeout') ||
        lastError?.name === 'AbortError';

      if (!navigator.onLine || isNetworkError) {
        setError('Network connection issue. Please check your internet and try again.');
      } else if (lastError?.response?.status === 500) {
        setError('Server error. Our team has been notified. Please try again in a moment.');
      } else if (lastError?.response?.status === 503) {
        setError('Service temporarily unavailable. Please try again in a moment.');
      } else {
        setError(lastError?.response?.data?.message || 'Unable to load lawyers. Please try again.');
      }
    }
    
    setRetryCount(prev => prev + 1);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [user?.latitude, user?.longitude]);
  useEffect(() => {
    if (!isCached) {
      fetchData(true);
    }
  }, [isCached]);

  useEffect(() => {
    const handler = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail === 'lawyers:refresh') {
        fetchData(true);
      }
    };
    window.addEventListener('lawyers:event', handler as EventListener);
    return () => window.removeEventListener('lawyers:event', handler as EventListener);
  }, []);

  useEffect(() => {
    const refreshInterval = setInterval(() => {
      fetchData(true);
    }, 10000);
    return () => clearInterval(refreshInterval);
  }, [user?.latitude, user?.longitude]);

  useEffect(() => {
    const onFocus = () => fetchData(true);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchData(true);
      }
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const filteredLawyers = (lawyers || [])
    .filter((lawyer) => {
      const lawyerName = lawyer.user?.name || `${lawyer.first_name || ''} ${lawyer.last_name || ''}`.trim();

      const matchesSearch = lawyerName
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      const matchesSpecialization =
        !selectedSpecialization ||
        (lawyer.specializations || []).some(
          (spec) => spec.id === parseInt(selectedSpecialization)
        );

      const matchesAvailability = !availableOnly || Boolean(lawyer.is_available);

      return matchesSearch && matchesSpecialization && matchesAvailability;
    })
    .sort((a, b) => {
      if (sortBy === 'recommended') {
        const scoreA = calculateWeightedScore(a);
        const scoreB = calculateWeightedScore(b);
        return scoreB - scoreA;
      }
      if (sortBy === 'distance' && a.distance !== undefined && b.distance !== undefined) {
        return a.distance - b.distance;
      }

      if (sortBy === 'price') {
        const priceA = a.consultation_fee || a.hourly_rate || 0;
        const priceB = b.consultation_fee || b.hourly_rate || 0;
        return priceA - priceB;
      }

      if (sortBy === 'experience') {
        const expA = a.years_experience || a.experience_years || 0;
        const expB = b.years_experience || b.experience_years || 0;
        return expB - expA;
      }

      if (sortBy === 'rating') {
        const ratingA = a.rating || 0;
        const ratingB = b.rating || 0;
        return ratingB - ratingA;
      }

      return 0;
    });

  return (
    <div className="min-h-screen bg-canvas animate-fade-in">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-5 border-b border-line">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="h-px w-6 bg-brass-500" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brass-600">
                Verified Counsel Directory
              </span>
            </div>
            <h1 className="font-display text-3xl font-medium text-ink tracking-tight">Find Legal Counsel</h1>
            <p className="text-sm text-ink-muted mt-1">
              Browse IBP-verified attorneys across the Davao Region by practice area, consultation rate, and proximity.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setAvailableOnly((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors self-start sm:self-auto ${
              availableOnly
                ? 'bg-chambers-800 text-white border-chambers-800'
                : 'bg-white text-ink border-line hover:border-chambers-700'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${availableOnly ? 'bg-brass-300' : 'bg-emerald-600'}`} />
            Available Now Only
          </button>
        </div>

        {/* Location Notice */}
        {!user?.latitude && (
          <div className="mb-6 bg-amber-50/80 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-900">
              Add your location in{' '}
              <a href="/profile" className="underline font-semibold hover:text-slate-900">
                Profile Settings
              </a>{' '}
              to sort counsel by distance.
            </p>
          </div>
        )}

        {/* Search and Filters */}
        <div className="bg-white border border-line rounded-xl p-5 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="search" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Search by name
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Attorney name..."
                  className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-chambers-800/15 focus:border-chambers-800 text-slate-900"
                />
              </div>
            </div>

            <div>
              <label htmlFor="specialization" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Practice area
              </label>
              <select
                id="specialization"
                value={selectedSpecialization}
                onChange={(e) => setSelectedSpecialization(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-chambers-800/15 focus:border-chambers-800 text-slate-900 bg-white"
              >
                <option value="">All Specializations</option>
                {specializations.map((spec) => (
                  <option key={spec.id} value={spec.id}>
                    {spec.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sortBy" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Sort by
              </label>
              <select
                id="sortBy"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-chambers-800/15 focus:border-chambers-800 text-slate-900 bg-white"
              >
                <option value="recommended">Recommended (Best Match)</option>
                <option value="rating">Rating (Highest First)</option>
                <option value="distance">Distance (Nearest First)</option>
                <option value="price">Rate (Lowest First)</option>
                <option value="experience">Experience (Most First)</option>
              </select>
            </div>
          </div>

          {(searchQuery || selectedSpecialization || availableOnly) && (
            <div className="mt-4 pt-4 border-t border-line flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-ink-subtle">Active:</span>
              {searchQuery && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-canvas border border-line text-ink text-xs font-medium rounded-md">
                  &ldquo;{searchQuery}&rdquo;
                  <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear search" className="hover:text-oxblood-700">
                    ×
                  </button>
                </span>
              )}
              {selectedSpecialization && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-canvas border border-line text-ink text-xs font-medium rounded-md">
                  {specializations.find((s) => s.id === parseInt(selectedSpecialization))?.name}
                  <button type="button" onClick={() => setSelectedSpecialization('')} aria-label="Clear specialization" className="hover:text-oxblood-700">
                    ×
                  </button>
                </span>
              )}
              {availableOnly && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-chambers-50 border border-chambers-200 text-chambers-900 text-xs font-medium rounded-md">
                  Available Now
                  <button type="button" onClick={() => setAvailableOnly(false)} aria-label="Clear availability filter" className="hover:text-oxblood-700">
                    ×
                  </button>
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSpecialization('');
                  setAvailableOnly(false);
                }}
                className="text-xs text-ink-subtle hover:text-oxblood-700 font-semibold ml-1"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((skeleton) => (
              <LawyerCardSkeleton key={skeleton} />
            ))}
          </div>
        ) : error && filteredLawyers.length === 0 ? (
          <div className="bg-white border border-rose-200 rounded-xl p-6 flex items-start gap-4">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-slate-900 mb-1">
                {!isOnline ? 'No Internet Connection' : 'Unable to Load Lawyers'}
              </h3>
              <p className="text-sm text-slate-600 mb-4">{error}</p>
              <button
                type="button"
                onClick={handleRetry}
                disabled={isRetrying || !isOnline}
                className="px-4 py-2 bg-chambers-800 text-white rounded-lg text-sm font-medium hover:bg-chambers-900 disabled:opacity-50"
              >
                {isRetrying ? 'Retrying...' : retryCount > 0 ? `Retry (${retryCount})` : 'Try again'}
              </button>
            </div>
          </div>
        ) : filteredLawyers.length === 0 ? (
          <div className="text-center py-16 px-6 bg-white border border-line rounded-xl">
            <Search className="h-8 w-8 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-900 mb-1">No matching attorneys</h3>
            <p className="text-sm text-slate-600 mb-5 max-w-md mx-auto">
              {searchQuery || selectedSpecialization
                ? 'Try adjusting your search or clearing the active filters.'
                : 'No verified attorneys are currently listed on the directory.'}
            </p>
            {(searchQuery || selectedSpecialization) && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSpecialization('');
                }}
                className="px-4 py-2 bg-chambers-800 text-white rounded-lg text-sm font-semibold hover:bg-chambers-900"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-sm text-amber-900">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>{error}</span>
                </div>
                <button
                  type="button"
                  onClick={handleRetry}
                  disabled={isRetrying}
                  className="text-xs px-3 py-1.5 bg-chambers-800 text-white rounded-md font-medium hover:bg-chambers-900 disabled:opacity-50 shrink-0"
                >
                  {isRetrying ? 'Refreshing...' : 'Refresh'}
                </button>
              </div>
            )}

            <div className="flex items-center justify-between mb-5 text-sm text-slate-600">
              <p>
                Showing <span className="font-semibold text-slate-900 tabular-nums">{filteredLawyers.length}</span>{' '}
                {filteredLawyers.length === 1 ? 'attorney' : 'attorneys'}
              </p>
              <p className="text-xs text-slate-500">Sorted by {sortBy}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredLawyers.map((lawyer) => (
                <LawyerCard key={lawyer.id} lawyer={lawyer} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default LawyerSearch;