// src/pages/LawyerDetail.tsx - REDESIGNED
// Professional, minimal design - no gradients, consistent spacing, clean layout
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MapPin, Phone, Mail, ChevronLeft, Calendar, ShieldCheck, Clock, Star, AlertCircle } from 'lucide-react';
import api from '../services/api';
import BookingModal from '../components/BookingModal';
import { resolveStorageUrl } from '../config/api.config';
import { getMapboxToken } from '../services/mapbox';

interface Review {
  id: number;
  rating: number;
  comment: string;
  created_at: string;
  user: {
    name: string;
  };
}

interface ReviewStats {
  total_reviews: number;
  average_rating: number;
  rating_distribution: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

interface Lawyer {
  id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  bio: string;
  profile_photo?: string | null;
  profile_photo_url?: string | null;
  experience_years: number;
  hourly_rate: number;
  reservation_fee?: number;
  is_available?: boolean;
  office_address: string;
  office_phone: string;
  office_latitude?: string;
  office_longitude?: string;
  license_number: string;
  years_experience: string;
  is_approved: boolean;
  user: {
    name: string;
    email: string;
    phone?: string;
  };
  specializations: Array<{
    id: number;
    name: string;
  }>;
}

const LawyerDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [lawyer, setLawyer] = useState<Lawyer | null>(null);
  const [photoError, setPhotoError] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewStats, setReviewStats] = useState<ReviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  const handleBack = () => {
    navigate(-1);
  };

  useEffect(() => {
    const fetchLawyer = async () => {
      if (!id) return;
      setLoading(true);
      setError('');
      try {
        const response = await api.get(`/lawyers/${id}`);
        const lawyerData = response.data.lawyer || response.data;
        setLawyer(lawyerData);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load lawyer details');
      } finally {
        setLoading(false);
      }
    };

    const fetchReviews = async () => {
      if (!id) return;
      setReviewsLoading(true);
      try {
        const response = await api.get(`/lawyers/${id}/reviews`);
        setReviews(response.data.reviews || []);
        setReviewStats(response.data.stats || null);
      } catch (err: any) {
        console.error('Failed to load reviews:', err);
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchLawyer();
    fetchReviews();
  }, [id]);

  const handleGetDirections = () => {
    let destinationParam = '';
    if (lawyer?.office_latitude && lawyer?.office_longitude) {
      destinationParam = `${lawyer.office_latitude},${lawyer.office_longitude}`;
    } else if (lawyer?.office_address) {
      destinationParam = encodeURIComponent(lawyer.office_address);
    }

    if (!destinationParam) return;

    if (user?.latitude && user?.longitude) {
      const url = `https://www.google.com/maps/dir/?api=1&origin=${user.latitude},${user.longitude}&destination=${destinationParam}`;
      window.open(url, '_blank');
    } else {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            const url = `https://www.google.com/maps/dir/?api=1&origin=${latitude},${longitude}&destination=${destinationParam}`;
            window.open(url, '_blank');
          },
          (error) => {
            console.warn('Could not get current location:', error);
            const url = `https://www.google.com/maps/dir/?api=1&destination=${destinationParam}`;
            window.open(url, '_blank');
          },
          {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 60000,
          }
        );
      } else {
        const url = `https://www.google.com/maps/dir/?api=1&destination=${destinationParam}`;
        window.open(url, '_blank');
      }
    }
  };

  const handleBookAppointment = () => {
    setIsBookingModalOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] bg-canvas flex items-center justify-center">
        <div className="text-center">
          <div className="w-7 h-7 border-2 border-slate-300 border-t-chambers-800 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-600">Loading attorney profile...</p>
        </div>
      </div>
    );
  }

  if (error || !lawyer) {
    return (
      <div className="min-h-[70vh] bg-canvas flex items-center justify-center p-4">
        <div className="text-center bg-white rounded-xl p-8 border border-line max-w-md w-full">
          <AlertCircle className="w-8 h-8 text-rose-600 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-slate-900 mb-1.5">Profile unavailable</h3>
          <p className="text-sm text-slate-600 mb-5">{error || 'Attorney profile not found.'}</p>
          <button
            type="button"
            onClick={handleBack}
            className="px-5 py-2.5 bg-chambers-800 text-white rounded-lg text-sm font-semibold hover:bg-chambers-900 transition-colors"
          >
            Back to Directory
          </button>
        </div>
      </div>
    );
  }

  const fullName = `${lawyer.first_name} ${lawyer.last_name}`;
  const photoUrl = resolveStorageUrl(lawyer.profile_photo_url) || resolveStorageUrl(lawyer.profile_photo);
  const initials = `${lawyer.first_name?.charAt(0) || ''}${lawyer.last_name?.charAt(0) || ''}`.toUpperCase();

  return (
    <div className="min-h-screen bg-canvas animate-fade-in">
      <div className="border-b border-line bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center text-sm text-slate-600 hover:text-slate-900 transition-colors font-medium"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Directory
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white border border-line rounded-xl p-6 sm:p-7">
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <div className="w-24 h-24 rounded-xl border border-line overflow-hidden bg-chambers-800 text-white flex items-center justify-center shrink-0">
                  {photoUrl && !photoError ? (
                    <img
                      src={photoUrl}
                      alt={fullName}
                      className="w-full h-full object-cover"
                      onError={() => setPhotoError(true)}
                    />
                  ) : (
                    <span className="font-display text-3xl font-medium">{initials || 'A'}</span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5 mb-2">
                    <h1 className="font-display text-2xl sm:text-3xl font-medium text-slate-900">
                      Atty. {fullName}
                    </h1>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {lawyer.specializations.map((spec) => (
                      <span
                        key={spec.id}
                        className="px-2.5 py-1 bg-canvas text-slate-700 rounded-md text-xs font-medium border border-line"
                      >
                        {spec.name}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-slate-400" />
                      License: <strong className="text-slate-900">{lawyer.license_number}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <strong className="text-slate-900 tabular-nums">{lawyer.years_experience}</strong> years experience
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-line rounded-xl p-6 sm:p-7">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3">
                About Counsel
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                {lawyer.bio}
              </p>
            </div>

            {reviewStats && reviewStats.total_reviews > 0 && (
              <div className="bg-white border border-line rounded-xl p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                    Client Reviews
                  </h2>
                  <div className="flex items-center gap-2 text-sm">
                    <Star className="w-4 h-4 text-brass-500 fill-brass-500" />
                    <span className="font-semibold text-ink tabular-nums">
                      {reviewStats.average_rating.toFixed(1)}
                    </span>
                    <span className="text-ink-subtle tabular-nums">
                      ({reviewStats.total_reviews} {reviewStats.total_reviews === 1 ? 'review' : 'reviews'})
                    </span>
                  </div>
                </div>

                {reviewStats.rating_distribution && (
                  <div className="mb-6 p-4 rounded-lg bg-canvas border border-line/80 space-y-1.5">
                    {([5, 4, 3, 2, 1] as const).map((stars) => {
                      const count = reviewStats.rating_distribution[stars] || 0;
                      const pct =
                        reviewStats.total_reviews > 0
                          ? Math.round((count / reviewStats.total_reviews) * 100)
                          : 0;
                      return (
                        <div key={stars} className="flex items-center gap-3 text-xs">
                          <span className="w-10 font-medium text-ink-muted tabular-nums flex items-center gap-1">
                            {stars} <Star className="w-3 h-3 text-brass-500 fill-brass-500" />
                          </span>
                          <div className="flex-1 h-1.5 bg-white rounded-full overflow-hidden">
                            <div
                              className="h-full bg-brass-500 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="w-9 text-right text-ink-subtle tabular-nums">{pct}%</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="divide-y divide-line">
                  {reviews.slice(0, 5).map((review) => (
                    <div key={review.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-slate-900">{review.user.name}</p>
                          <div className="flex items-center">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3.5 h-3.5 ${
                                  star <= review.rating ? 'text-brass-500 fill-brass-500' : 'text-slate-200'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <span className="text-xs text-slate-400 tabular-nums">
                          {new Date(review.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700">{review.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5 lg:sticky lg:top-24 self-start">
            <div className="bg-white border border-line rounded-xl p-6 shadow-soft">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                  Consultation Rate
                </p>
                {lawyer.is_available !== false && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-chambers-800">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                    Open
                  </span>
                )}
              </div>
              <p className="text-3xl font-bold text-ink tabular-nums tracking-tight">
                ₱{parseFloat(lawyer.hourly_rate.toString()).toLocaleString()}
                <span className="text-sm font-normal text-ink-subtle"> / session</span>
              </p>
              {lawyer.reservation_fee !== undefined && Number(lawyer.reservation_fee) > 0 && (
                <p className="text-xs text-ink-muted mt-1.5 tabular-nums">
                  Upfront slot reservation: <strong className="text-ink font-semibold">₱{Number(lawyer.reservation_fee).toLocaleString()}</strong>
                </p>
              )}

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={handleBookAppointment}
                  className="w-full px-4 py-2.5 text-sm bg-chambers-800 text-white rounded-lg hover:bg-chambers-900 transition-colors font-semibold flex items-center justify-center gap-2"
                >
                  <Calendar className="w-4 h-4 text-brass-300" />
                  Book Consultation
                </button>
                <button
                  type="button"
                  onClick={handleGetDirections}
                  className="w-full px-4 py-2.5 text-sm bg-white text-ink rounded-lg hover:bg-canvas transition-colors font-semibold flex items-center justify-center gap-2 border border-line"
                >
                  <MapPin className="w-4 h-4 text-brass-600" />
                  Get Directions
                </button>
              </div>
            </div>

            <div className="bg-white border border-line rounded-xl p-6">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-subtle mb-4">
                Office &amp; Contact
              </h3>
              {getMapboxToken() && lawyer.office_latitude && lawyer.office_longitude && (
                <div className="mb-4 rounded-lg overflow-hidden border border-line bg-canvas">
                  <img
                    src={`https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/pin-s+133a29(${lawyer.office_longitude},${lawyer.office_latitude})/${lawyer.office_longitude},${lawyer.office_latitude},15,0/600x260@2x?access_token=${encodeURIComponent(getMapboxToken())}`}
                    alt={`Map of ${lawyer.office_address}`}
                    className="w-full h-36 object-cover"
                    loading="lazy"
                  />
                </div>
              )}
              <div className="space-y-3 text-sm text-ink-muted">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <span className="break-words">{lawyer.office_address}</span>
                </div>
                {lawyer.office_phone && (
                  <div className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{lawyer.office_phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="break-all text-xs sm:text-sm">{lawyer.user.email}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {lawyer && (
        <BookingModal
          isOpen={isBookingModalOpen}
          onClose={() => setIsBookingModalOpen(false)}
          lawyer={lawyer}
        />
      )}
    </div>
  );
};

export default LawyerDetail;
