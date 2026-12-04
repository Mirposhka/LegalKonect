import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Calendar,
  CreditCard,
  Smartphone,
  Landmark,
  Upload,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Clock,
  ArrowLeft,
} from 'lucide-react';
import api from '../services/api';
import { resolveStorageUrl } from '../config/api.config';

interface PaymentMethod {
  gcash?: {
    number: string;
    account_name: string;
    qr_code: string | null;
  };
  bank?: {
    bank_name: string;
    account_number: string;
    account_name: string;
  };
}

interface Appointment {
  id: number;
  appointment_date: string;
  appointment_time: string;
  consultation_fee: number;
  status: string;
  payment_status: string;
  payment_proof?: string;
  lawyer: {
    id: number;
    first_name: string;
    last_name: string;
    reservation_fee?: number;
    payment_methods?: PaymentMethod;
  };
}

const ManualPaymentPage: React.FC = () => {
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<'gcash' | 'bank'>('gcash');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const appointmentRes = await api.get(`/appointments/${appointmentId}`);
        const apt = appointmentRes.data.appointment;
        setAppointment(apt);

        const paymentInfoRes = await api.get(`/lawyers/${apt.lawyer.id}/payment-info`);
        const methods: PaymentMethod = paymentInfoRes.data.payment_methods || {};
        setPaymentMethods(methods);

        if (methods.gcash) {
          setSelectedMethod('gcash');
        } else if (methods.bank) {
          setSelectedMethod('bank');
        }
      } catch {
        setError('Failed to load appointment payment details.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [appointmentId]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB.');
      return;
    }
    setProofFile(file);
    setProofPreview(URL.createObjectURL(file));
    setError('');
  };

  const handleUploadProof = async () => {
    if (!proofFile) {
      setError('Please select a payment receipt image.');
      return;
    }

    try {
      setUploading(true);
      setError('');

      const formData = new FormData();
      formData.append('payment_proof', proofFile);
      formData.append('payment_method_used', selectedMethod);

      await api.post(`/appointments/${appointmentId}/upload-payment-proof`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSuccess(true);
      setTimeout(() => {
        navigate('/appointments', {
          state: { message: 'Payment proof uploaded. Waiting for lawyer confirmation.' },
        });
      }, 1800);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to upload payment proof.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-7 h-7 border-2 border-slate-300 border-t-chambers-800 rounded-full animate-spin mx-auto" />
          <p className="mt-3 text-sm text-slate-600">Loading payment details...</p>
        </div>
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12">
        <div className="bg-white border border-rose-200 rounded-xl p-6 text-center">
          <AlertCircle className="w-8 h-8 text-rose-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-900">{error || 'Appointment not found.'}</p>
          <button
            type="button"
            onClick={() => navigate('/appointments')}
            className="mt-4 px-4 py-2 bg-chambers-800 text-white rounded-lg text-sm font-medium hover:bg-chambers-900"
          >
            Back to Appointments
          </button>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="bg-white border border-line rounded-xl shadow-soft p-8 max-w-md w-full text-center">
          <div className="w-12 h-12 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-6 h-6 text-emerald-700" />
          </div>
          <h2 className="font-display text-2xl font-medium text-slate-900 mb-2">
            Receipt Submitted
          </h2>
          <p className="text-sm text-slate-600 mb-4">
            Your payment proof has been sent to the attorney for confirmation. You&apos;ll be notified once verified.
          </p>
          <p className="text-xs text-slate-400">Redirecting to your appointments...</p>
        </div>
      </div>
    );
  }

  const hasGcash = !!paymentMethods?.gcash;
  const hasBank = !!paymentMethods?.bank;
  const noPaymentMethods = !hasGcash && !hasBank;
  const reservationFee = appointment.lawyer.reservation_fee || 100;
  const balanceDue = Math.max(0, appointment.consultation_fee - reservationFee);

  const AppointmentCard = (
    <div className="bg-white border border-line rounded-xl p-6">
      <h2 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
        <Calendar className="w-4 h-4 text-slate-500" />
        Appointment Summary
      </h2>
      <div className="space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-slate-500">Attorney</span>
          <span className="font-semibold text-slate-900">
            Atty. {appointment.lawyer.first_name} {appointment.lawyer.last_name}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-500">Date &amp; Time</span>
          <span className="font-medium text-slate-900 tabular-nums">
            {new Date(appointment.appointment_date).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}{' '}
            · {appointment.appointment_time}
          </span>
        </div>
        <div className="pt-3 border-t border-slate-100 flex justify-between">
          <span className="text-slate-500">Total Consultation Fee</span>
          <span className="font-semibold text-slate-900 tabular-nums">
            ₱{appointment.consultation_fee.toLocaleString()}
          </span>
        </div>
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-3.5 flex items-center justify-between">
          <div>
            <p className="font-semibold text-slate-900 text-sm">Reservation Fee Due</p>
            <p className="text-xs text-slate-600 tabular-nums">
              ₱{balanceDue.toLocaleString()} balance due at consultation
            </p>
          </div>
          <span className="text-lg font-bold text-emerald-700 tabular-nums">
            ₱{reservationFee.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        type="button"
        onClick={() => navigate('/appointments')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-5"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Appointments
      </button>

      <div className="mb-7">
        <h1 className="font-display text-3xl font-medium text-slate-900">
          Complete Reservation Payment
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Transfer the reservation fee directly to your attorney and upload your receipt for verification.
        </p>
      </div>

      {noPaymentMethods ? (
        <div className="max-w-xl space-y-5">
          {AppointmentCard}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-center">
            <AlertTriangle className="w-7 h-7 text-amber-700 mx-auto mb-2.5" />
            <h3 className="text-base font-semibold text-slate-900 mb-1">
              Payment Account Not Yet Configured
            </h3>
            <p className="text-sm text-slate-700 mb-4">
              This attorney hasn&apos;t added GCash or bank details yet. Please check back or contact them directly.
            </p>
            <button
              type="button"
              onClick={() => navigate('/appointments')}
              className="px-5 py-2 bg-chambers-800 text-white rounded-lg text-sm font-semibold hover:bg-chambers-900"
            >
              Return to Appointments
            </button>
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-5">
            {AppointmentCard}

            <div className="bg-white border border-line rounded-xl p-6">
              <h2 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-slate-500" />
                Payment Channel
              </h2>

              <div className="grid grid-cols-2 gap-3 mb-4">
                {hasGcash && (
                  <button
                    type="button"
                    onClick={() => setSelectedMethod('gcash')}
                    className={`p-3 rounded-lg border text-sm font-semibold transition-colors flex items-center justify-center gap-2 ${
                      selectedMethod === 'gcash'
                        ? 'border-chambers-800 bg-chambers-800 text-white'
                        : 'border-line bg-white text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                    GCash
                  </button>
                )}
                {hasBank && (
                  <button
                    type="button"
                    onClick={() => setSelectedMethod('bank')}
                    className={`p-3 rounded-lg border text-sm font-semibold transition-colors flex items-center justify-center gap-2 ${
                      selectedMethod === 'bank'
                        ? 'border-chambers-800 bg-chambers-800 text-white'
                        : 'border-line bg-white text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <Landmark className="w-4 h-4" />
                    Bank Transfer
                  </button>
                )}
              </div>

              <div className="bg-canvas border border-line rounded-lg p-4 space-y-2.5 text-sm">
                {selectedMethod === 'gcash' && paymentMethods?.gcash && (
                  <>
                    {paymentMethods.gcash.qr_code && (
                      <div className="mb-3 text-center">
                        <img
                          src={resolveStorageUrl(paymentMethods.gcash.qr_code) || ''}
                          alt="GCash QR Code"
                          className="w-44 h-44 mx-auto rounded-lg border border-line bg-white object-contain"
                        />
                        <p className="text-xs text-slate-500 mt-1.5">Scan with GCash app</p>
                      </div>
                    )}
                    <div className="flex justify-between p-2.5 bg-white rounded-md border border-line/70">
                      <span className="text-slate-500">GCash Number</span>
                      <span className="font-mono font-semibold text-slate-900">{paymentMethods.gcash.number}</span>
                    </div>
                    <div className="flex justify-between p-2.5 bg-white rounded-md border border-line/70">
                      <span className="text-slate-500">Account Name</span>
                      <span className="font-semibold text-slate-900">{paymentMethods.gcash.account_name}</span>
                    </div>
                  </>
                )}

                {selectedMethod === 'bank' && paymentMethods?.bank && (
                  <>
                    <div className="flex justify-between p-2.5 bg-white rounded-md border border-line/70">
                      <span className="text-slate-500">Bank</span>
                      <span className="font-semibold text-slate-900">{paymentMethods.bank.bank_name}</span>
                    </div>
                    <div className="flex justify-between p-2.5 bg-white rounded-md border border-line/70">
                      <span className="text-slate-500">Account Number</span>
                      <span className="font-mono font-semibold text-slate-900">{paymentMethods.bank.account_number}</span>
                    </div>
                    <div className="flex justify-between p-2.5 bg-white rounded-md border border-line/70">
                      <span className="text-slate-500">Account Name</span>
                      <span className="font-semibold text-slate-900">{paymentMethods.bank.account_name}</span>
                    </div>
                  </>
                )}

                <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-900">
                  <strong>Exact amount to send:</strong> ₱{reservationFee.toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-line rounded-xl p-6 h-fit">
            <h2 className="text-sm font-semibold text-slate-900 mb-1 flex items-center gap-2">
              <Upload className="w-4 h-4 text-slate-500" />
              Upload Payment Proof
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Attach a clear screenshot or photo of your completed transfer receipt.
            </p>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`w-full border border-dashed rounded-xl p-6 text-center transition-colors ${
                proofPreview
                  ? 'border-emerald-300 bg-emerald-50/40'
                  : 'border-slate-300 hover:border-slate-500 bg-canvas'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              {proofPreview ? (
                <div>
                  <img
                    src={proofPreview}
                    alt="Selected payment receipt preview"
                    className="max-h-52 mx-auto rounded-lg border border-line mb-3"
                  />
                  <p className="text-xs font-semibold text-emerald-700">
                    Receipt selected — click Submit Payment Proof below
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Click to choose a different image</p>
                </div>
              ) : (
                <div>
                  <Upload className="w-7 h-7 text-slate-400 mx-auto mb-2.5" />
                  <p className="text-sm font-medium text-slate-800">Choose receipt image</p>
                  <p className="text-xs text-slate-500 mt-0.5">PNG or JPG, up to 5MB</p>
                </div>
              )}
            </button>

            {error && (
              <div role="alert" className="mt-4 bg-rose-50 border border-rose-200 rounded-lg p-3 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                {error}
              </div>
            )}

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={handleUploadProof}
                disabled={!proofFile || uploading}
                className="w-full py-2.5 px-4 bg-chambers-800 text-white rounded-lg text-sm font-semibold hover:bg-chambers-900 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
              >
                {uploading ? 'Submitting Receipt...' : 'Submit Payment Proof'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/appointments')}
                className="w-full py-2.5 px-4 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <Clock className="w-4 h-4" />
                Pay Later
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManualPaymentPage;
