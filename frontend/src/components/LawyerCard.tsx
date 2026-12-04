import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lawyer } from '../types/lawyer';
import { MapPin, Briefcase, Star, ShieldCheck, ArrowRight } from 'lucide-react';
import { resolveStorageUrl } from '../config/api.config';

interface LawyerCardProps {
  lawyer: Lawyer;
}

const LawyerCard: React.FC<LawyerCardProps> = ({ lawyer }) => {
  const [imgError, setImgError] = useState(false);

  const lawyerName =
    lawyer.user?.name || `${lawyer.first_name || ''} ${lawyer.last_name || ''}`.trim();
  const experience = lawyer.years_experience || lawyer.experience_years || 0;
  const rate = Number(lawyer.consultation_fee || lawyer.hourly_rate || 0);
  const specs = lawyer.specializations || [];

  const profilePhotoUrl =
    resolveStorageUrl(lawyer.profile_photo_url) || resolveStorageUrl(lawyer.profile_photo);

  const initials = lawyerName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const locationLabel = lawyer.office_address
    ? lawyer.office_address
    : lawyer.user?.city
      ? `${lawyer.user.city}${lawyer.user.province ? `, ${lawyer.user.province}` : ''}`
      : '';

  return (
    <article className="group bg-white border border-line rounded-xl p-5 h-full flex flex-col hover:border-slate-400 hover:shadow-card transition-all duration-200">
      {/* Header: Avatar + Name + Availability */}
      <div className="flex items-start gap-3.5 mb-4">
        <div className="relative shrink-0">
          <div className="w-14 h-14 rounded-lg border border-line overflow-hidden bg-slate-100 flex items-center justify-center">
            {profilePhotoUrl && !imgError ? (
              <img
                src={profilePhotoUrl}
                alt={lawyerName}
                className="w-full h-full object-cover"
                onError={() => setImgError(true)}
              />
            ) : (
              <span className="text-base font-semibold text-slate-700 font-display">
                {initials || 'L'}
              </span>
            )}
          </div>
          <span
            title="Verified Counsel"
            className="absolute -bottom-1 -right-1 w-5 h-5 bg-chambers-800 text-white rounded-full flex items-center justify-center ring-2 ring-white"
          >
            <ShieldCheck className="w-3 h-3" />
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900 truncate group-hover:text-primary-700 transition-colors">
              {lawyerName}
            </h3>
            {lawyer.is_available && (
              <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-[11px] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                Available
              </span>
            )}
          </div>

          {/* Specializations */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            {specs.slice(0, 2).map((spec) => (
              <span
                key={spec.id}
                className="inline-block px-2 py-0.5 bg-canvas text-slate-700 text-xs font-medium rounded border border-line"
              >
                {spec.name}
              </span>
            ))}
            {specs.length > 2 && (
              <span className="inline-block px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-medium rounded">
                +{specs.length - 2}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-2.5 mb-4 pb-4 border-b border-slate-100">
        <div className="p-2.5 rounded-lg bg-canvas border border-line/70">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
            <span>Experience</span>
          </div>
          <p className="text-sm font-semibold text-slate-900 mt-0.5 tabular-nums">
            {experience} {experience === 1 ? 'year' : 'years'}
          </p>
        </div>

        <div className="p-2.5 rounded-lg bg-canvas border border-line/70">
          <p className="text-[11px] text-slate-500">Consultation Rate</p>
          <p className="text-sm font-semibold text-slate-900 mt-0.5 tabular-nums">
            ₱{rate.toLocaleString()}/hr
          </p>
        </div>
      </div>

      {/* Location */}
      {locationLabel && (
        <div className="flex items-start gap-2 mb-4 text-xs text-slate-600">
          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
          <span className="flex-1 line-clamp-2">{locationLabel}</span>
          {lawyer.distance !== undefined && (
            <span className="shrink-0 font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded tabular-nums">
              {lawyer.distance.toFixed(1)} km
            </span>
          )}
        </div>
      )}

      {/* Rating */}
      <div className="flex items-center gap-1.5 mb-5 text-xs">
        <Star className="w-4 h-4 text-brass-500 fill-brass-500" />
        <span className="font-semibold text-slate-900 tabular-nums">
          {lawyer.rating ? Number(lawyer.rating).toFixed(1) : '0.0'}
        </span>
        <span className="text-slate-500">
          ({lawyer.total_reviews || 0}{' '}
          {(lawyer.total_reviews || 0) === 1 ? 'review' : 'reviews'})
        </span>
      </div>

      {/* CTA */}
      <div className="mt-auto">
        <Link
          to={`/lawyers/${lawyer.id}`}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-chambers-800 text-white rounded-lg text-sm font-semibold hover:bg-chambers-900 transition-colors"
        >
          View Profile
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </article>
  );
};

export default LawyerCard;
