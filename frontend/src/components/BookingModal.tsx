import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  CreditCard,
  Building2,
  Video,
  FileText,
  Briefcase,
  X,
  Info,
  AlertCircle,
  Check,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import api from '../services/api';
import CustomCalendar from './CustomCalendar';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  lawyer: {
    id: number;
    first_name: string;
    last_name: string;
    hourly_rate: number;
    reservation_fee?: number;
    specializations?: Array<{ id: number; name: string }>;
  };
}

interface TimeSlot {
  time: string;
  formatted_time: string;
  available: boolean;
}

const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, lawyer }) => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [selectedTime, setSelectedTime] = useState('');
  const [clientNotes, setClientNotes] = useState('');
  const [meetingType, setMeetingType] = useState('in-person');
  const [selectedSpecialization, setSelectedSpecialization] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [showRedirectScreen, setShowRedirectScreen] = useState(false);
  const [bookedAppointmentId, setBookedAppointmentId] = useState<number | null>(null);
  const [countdown, setCountdown] = useState(3);
  const [limitReached, setLimitReached] = useState(false);
  const [dailyLimitInfo, setDailyLimitInfo] = useState<{ limit: number; booked: number } | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const day = String(tomorrow.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 3);
    const year = maxDate.getFullYear();
    const month = String(maxDate.getMonth() + 1).padStart(2, '0');
    const day = String(maxDate.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const resetForm = () => {
    setSelectedDate('');
    setSelectedTime('');
    setClientNotes('');
    setMeetingType('in-person');
    setSelectedSpecialization(null);
    setError('');
    setAvailableSlots([]);
    setLimitReached(false);
    setDailyLimitInfo(null);
    setShowRedirectScreen(false);
    setBookedAppointmentId(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !showRedirectScreen) {
        handleClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, showRedirectScreen]);

  const fetchAvailableSlots = async () => {
    if (!selectedDate) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    setAvailableSlots([]);
    setSelectedTime('');
    setLoadingSlots(true);
    setError('');

    try {
      const response = await api.get(`/lawyers/${lawyer.id}/available-slots`, {
        params: { date: selectedDate },
        signal: abortController.signal,
      });

      if (!abortController.signal.aborted) {
        if (response.data.available) {
          setAvailableSlots(response.data.slots);
          setLimitReached(false);
          setDailyLimitInfo(null);
        } else {
          setAvailableSlots([]);
          if (response.data.limit_reached) {
            setLimitReached(true);
            setDailyLimitInfo({
              limit: response.data.daily_limit,
              booked: response.data.booked_count,
            });
          } else {
            setLimitReached(false);
            setDailyLimitInfo(null);
          }
        }
      }
    } catch (err: any) {
      if (err.name === 'CanceledError' || err.message?.includes('cancel')) {
        return;
      }
      if (!abortController.signal.aborted) {
        setError('Failed to load available time slots');
        setAvailableSlots([]);
      }
    } finally {
      if (!abortController.signal.aborted) {
        setLoadingSlots(false);
      }
    }
  };

  useEffect(() => {
    setAvailableSlots([]);
    setSelectedTime('');
    setError('');

    if (selectedDate) {
      fetchAvailableSlots();
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  useEffect(() => {
    if (showRedirectScreen && countdown > 0) {
      const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
      return () => clearTimeout(timer);
    } else if (showRedirectScreen && countdown === 0 && bookedAppointmentId) {
      onClose();
      navigate(`/appointments/${bookedAppointmentId}/payment`);
    }
  }, [showRedirectScreen, countdown, bookedAppointmentId, onClose, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime) {
      setError('Please select both date and time.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await api.post('/appointments', {
        lawyer_id: lawyer.id,
        appointment_date: selectedDate,
        appointment_time: selectedTime,
        client_notes: clientNotes,
        meeting_type: meetingType,
        specialization_id: selectedSpecialization,
      });

      const appointmentId = response.data.id || response.data.appointment?.id;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      setBookedAppointmentId(appointmentId);
      setShowRedirectScreen(true);
      setCountdown(3);
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to book appointment';
      setError(errorMessage);
      if (errorMessage.includes('already been booked') || errorMessage.includes('no longer available')) {
        setSelectedTime('');
        fetchAvailableSlots();
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const reservationFee = lawyer.reservation_fee || 100;
  const remainingBalance = Math.max(0, lawyer.hourly_rate - reservationFee);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center z-50 p-3 sm:p-4 animate-fade-in"
    >
      <div className="bg-white rounded-xl max-w-5xl w-full max-h-[94vh] overflow-y-auto shadow-card-hover border border-line">
        {/* Header */}
        <div className="px-5 py-4 sm:px-6 sm:py-5 border-b border-line flex items-start justify-between gap-4 bg-white sticky top-0 z-10">
          <div>
            <h2 id="booking-modal-title" className="font-display text-xl sm:text-2xl font-medium text-slate-900">
              Schedule Consultation
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              with <span className="font-semibold text-slate-900">Atty. {lawyer.first_name} {lawyer.last_name}</span>
            </p>
            {lawyer.specializations && lawyer.specializations.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {lawyer.specializations.map((s) => (
                  <span
                    key={s.id}
                    className="px-2 py-0.5 bg-canvas border border-line text-slate-700 text-xs font-medium rounded"
                  >
                    {s.name}
                  </span>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close booking modal"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 bg-canvas">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column: Date & Fees */}
              <div className="space-y-5">
                <div className="bg-white rounded-xl border border-line p-5">
                  <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-slate-500" />
                    Select Date
                  </h3>
                  <CustomCalendar
                    selectedDate={selectedDate}
                    onDateSelect={setSelectedDate}
                    minDate={getMinDate()}
                    maxDate={getMaxDate()}
                    lawyerId={lawyer.id}
                  />
                  <div className="mt-4 p-3 bg-amber-50/80 border border-amber-200 rounded-lg flex items-center gap-2.5 text-xs text-amber-900">
                    <Info className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>Appointments must be booked at least <strong>24 hours</strong> in advance.</span>
                  </div>
                </div>

                {/* Fee Summary */}
                <div className="bg-white border border-line rounded-xl p-5">
                  <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-slate-500" />
                    Fee Summary
                  </h3>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                      <div>
                        <p className="text-sm font-medium text-slate-800">Total Consultation Fee</p>
                        <p className="text-xs text-slate-500">1-hour session</p>
                      </div>
                      <span className="text-base font-semibold text-slate-900 tabular-nums">
                        ₱{lawyer.hourly_rate.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex justify-between items-center bg-emerald-50/70 border border-emerald-200 rounded-lg p-3.5">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Reservation Fee (Due Now)</p>
                        <p className="text-xs text-slate-600 mt-0.5 tabular-nums">
                          Balance due at consultation: ₱{remainingBalance.toLocaleString()}
                        </p>
                      </div>
                      <span className="text-lg font-bold text-emerald-700 tabular-nums">
                        ₱{reservationFee.toLocaleString()}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 flex items-start gap-1.5 pt-1">
                      <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
                      <span>You&apos;ll upload your GCash or bank transfer receipt on the next screen.</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Matter, Type, Slots, Notes */}
              <div className="space-y-5">
                {lawyer.specializations && lawyer.specializations.length > 0 && (
                  <div className="bg-white rounded-xl border border-line p-5">
                    <label htmlFor="booking-spec" className="text-sm font-semibold text-slate-900 mb-3 flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-slate-500" />
                        Type of Legal Matter
                      </span>
                      <span className="text-xs font-normal text-slate-400">Optional</span>
                    </label>
                    <select
                      id="booking-spec"
                      value={selectedSpecialization || ''}
                      onChange={(e) => setSelectedSpecialization(e.target.value ? Number(e.target.value) : null)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-chambers-800/15 focus:border-chambers-800"
                    >
                      <option value="">General consultation / Not sure</option>
                      {lawyer.specializations.map((spec) => (
                        <option key={spec.id} value={spec.id}>
                          {spec.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="bg-white rounded-xl border border-line p-5">
                  <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-slate-500" />
                    Meeting Format
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setMeetingType('in-person')}
                      className={`p-3.5 rounded-lg border text-sm font-medium transition-colors flex flex-col items-center gap-1.5 ${
                        meetingType === 'in-person'
                          ? 'border-chambers-800 bg-chambers-800 text-white'
                          : 'border-line bg-white text-slate-700 hover:border-slate-400'
                      }`}
                    >
                      <Building2 className="w-5 h-5" />
                      <span>In-Person</span>
                    </button>
                    <button
                      type="button"
                      disabled
                      className="p-3.5 rounded-lg border border-line bg-slate-50 text-slate-400 text-sm font-medium flex flex-col items-center gap-1.5 cursor-not-allowed relative"
                    >
                      <Video className="w-5 h-5" />
                      <span>Video Call</span>
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        Coming Soon
                      </span>
                    </button>
                  </div>
                </div>

                {selectedDate && (
                  <div className="bg-white rounded-xl border border-line p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-500" />
                        Available Time Slots
                      </h3>
                      {selectedTime && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                          <Check className="w-3.5 h-3.5" />
                          Selected
                        </span>
                      )}
                    </div>

                    {loadingSlots ? (
                      <div className="text-center py-8">
                        <div className="w-6 h-6 border-2 border-line border-t-chambers-800 rounded-full animate-spin mx-auto" />
                        <p className="text-slate-500 mt-2.5 text-xs">Loading available slots...</p>
                      </div>
                    ) : availableSlots.length > 0 ? (
                      <div className="grid grid-cols-2 gap-2.5">
                        {availableSlots.map((slot) => (
                          <button
                            key={slot.time}
                            type="button"
                            onClick={() => slot.available && setSelectedTime(slot.time)}
                            disabled={!slot.available}
                            className={`px-3 py-2.5 rounded-lg border text-xs sm:text-sm font-medium transition-colors tabular-nums ${
                              !slot.available
                                ? 'border-line bg-slate-50 text-slate-400 cursor-not-allowed line-through'
                                : selectedTime === slot.time
                                ? 'border-chambers-800 bg-chambers-800 text-white'
                                : 'border-line bg-white text-slate-800 hover:border-slate-400'
                            }`}
                          >
                            {slot.formatted_time}
                            {!slot.available && <span className="block text-[11px] font-normal">Booked</span>}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-6 px-4 rounded-lg border border-dashed border-slate-300 bg-canvas">
                        {limitReached ? (
                          <>
                            <AlertTriangle className="w-6 h-6 text-amber-600 mx-auto mb-2" />
                            <p className="text-sm font-medium text-slate-900">Daily Limit Reached</p>
                            {dailyLimitInfo && (
                              <p className="text-xs text-slate-600 mt-1">
                                Maximum of {dailyLimitInfo.limit} appointment{dailyLimitInfo.limit > 1 ? 's' : ''} booked for this day.
                              </p>
                            )}
                          </>
                        ) : (
                          <>
                            <Clock className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                            <p className="text-sm font-medium text-slate-800">No open slots on this date</p>
                            <p className="text-xs text-slate-500 mt-0.5">Please select another date.</p>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="bg-white rounded-xl border border-line p-5">
                  <label htmlFor="booking-notes" className="text-sm font-semibold text-slate-900 mb-3 flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-slate-500" />
                      Brief Matter Summary
                    </span>
                    <span className="text-xs font-normal text-slate-400">Optional</span>
                  </label>
                  <textarea
                    id="booking-notes"
                    value={clientNotes}
                    onChange={(e) => setClientNotes(e.target.value)}
                    rows={3}
                    placeholder="Share brief context so counsel can prepare for your consultation..."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-chambers-800/15 focus:border-chambers-800 resize-none"
                    maxLength={1000}
                  />
                  <p className="text-right text-[11px] text-slate-400 mt-1 tabular-nums">
                    {clientNotes.length}/1000
                  </p>
                </div>
              </div>
            </div>

            {error && (
              <div role="alert" className="mt-5 bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-lg text-sm flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-line">
              <button
                type="button"
                onClick={handleClose}
                className="px-5 py-2.5 text-sm border border-slate-300 bg-white text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !selectedDate || !selectedTime}
                className="px-6 py-2.5 text-sm bg-chambers-800 text-white rounded-lg font-semibold hover:bg-chambers-900 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors inline-flex items-center gap-2"
              >
                {loading ? 'Confirming...' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Confirmation Redirect Overlay */}
      {showRedirectScreen && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center z-[60] p-4 animate-fade-in">
          <div className="bg-white border border-line rounded-xl p-8 max-w-sm w-full text-center shadow-card-hover">
            <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-display text-2xl font-medium text-slate-900 mb-1.5">
              Booking Confirmed
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              Redirecting to payment upload in <span className="font-semibold text-slate-900 tabular-nums">{countdown}s</span>...
            </p>
            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden mb-5">
              <div
                className="bg-chambers-800 h-full transition-all duration-1000 ease-linear"
                style={{ width: `${((3 - countdown) / 3) * 100}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => {
                if (bookedAppointmentId) {
                  onClose();
                  navigate(`/appointments/${bookedAppointmentId}/payment`);
                }
              }}
              className="w-full py-2.5 px-4 bg-chambers-800 text-white rounded-lg text-sm font-semibold hover:bg-chambers-900 transition-colors"
            >
              Continue to Payment Now
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingModal;
