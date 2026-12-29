import React, { useEffect } from 'react';
import { X, Award, CheckCircle2, Calendar, ExternalLink, ShieldCheck, Sparkles } from 'lucide-react';
import { Internship, CertificationItem } from '../types';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  internship?: Internship | null;
  certification?: CertificationItem | null;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  onClose,
  internship,
  certification,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || (!internship && !certification)) return null;

  const title = internship
    ? internship.certificateDetails.title
    : certification?.title;
  const issuer = internship
    ? internship.certificateDetails.issuer
    : certification?.issuer;
  const period = internship
    ? internship.certificateDetails.period
    : 'Verified Credential';
  const description = internship
    ? internship.certificateDetails.description
    : certification?.description;
  const skills = internship
    ? internship.certificateDetails.skillsLearned
    : certification?.skills || [];
  const category = internship ? 'Internship Credential' : certification?.category;
  const certificateImage = internship
    ? internship.certificateImage
    : certification?.image;
  const recordCode = internship
    ? internship.certificateKey.toUpperCase()
    : (certification?.id || 'VERIFIED').toUpperCase();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xl animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label={title ? `Certificate: ${title}` : 'Certificate Viewer'}
    >
      {/* Backdrop click to close */}
      <div className="absolute inset-0" onClick={onClose} />

      <div
        className={`relative w-full ${
          certificateImage ? 'max-w-3xl' : 'max-w-2xl'
        } max-h-[92vh] overflow-y-auto bg-gradient-to-b from-[#14142b] via-[#0d0d1e] to-[#080812] border border-lavender-500/30 rounded-3xl p-4 sm:p-8 shadow-2xl shadow-purple-950/60 z-10`}
      >
        {/* Ambient background glows */}
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-accentPink-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close certificate modal"
          className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 rounded-full bg-black/60 hover:bg-white/15 text-slate-300 hover:text-white border border-white/15 transition-colors z-20"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Certificate Frame Content */}
        <div className="relative border border-lavender-500/20 rounded-2xl p-4 sm:p-7 bg-black/40 backdrop-blur-md">
          {/* Top Emblem */}
          <div className="flex items-start justify-between border-b border-white/10 pb-4 mb-5 pr-10">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-2xl bg-gradient-to-tr from-lavender-600 to-accentPink-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/30">
                <Award className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <span className="text-[10px] sm:text-[11px] font-mono tracking-widest uppercase text-lavender-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Verified Credential • {category}</span>
                </span>
                <h3 className="text-base sm:text-xl font-bold text-white font-display mt-0.5 leading-snug">
                  {issuer}
                </h3>
              </div>
            </div>
          </div>

          {/* Real Certificate Image Preview */}
          {certificateImage && (
            <div className="mb-6">
              <div className="relative rounded-xl overflow-hidden border border-lavender-500/30 bg-black/70 shadow-xl flex items-center justify-center">
                <img
                  src={certificateImage}
                  alt={`${issuer} — ${title}`}
                  className="w-full h-auto max-h-[58vh] object-contain"
                />
              </div>
              <div className="flex justify-end mt-2.5">
                <a
                  href={certificateImage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600/35 border border-lavender-500/30 text-lavender-200 hover:text-white text-[11px] font-mono font-semibold transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Full Size</span>
                </a>
              </div>
            </div>
          )}

          {/* Certificate Title */}
          <div className="mb-5">
            <div className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-1">
              Presented to:
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-lavender-200 to-accentPink-200 font-display">
              AMEENA SHERIN
            </div>
            <div className="text-xs sm:text-sm text-lavender-300 font-mono mt-1">
              B.Tech Computer Science Engineering • Creative UI/UX Designer
            </div>
          </div>

          {/* Awarded Subject */}
          <div className="p-4 rounded-xl bg-purple-950/30 border border-purple-500/20 mb-5">
            <div className="text-xs font-mono text-lavender-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-accentPink-400" />
              Course / Program Title:
            </div>
            <div className="text-base sm:text-lg font-bold text-white font-display">
              {title}
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
              {description}
            </p>
          </div>

          {/* Timeline & Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5 text-xs font-mono text-slate-300">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/5">
              <Calendar className="w-4 h-4 text-lavender-400 shrink-0" />
              <span>Timeline: {period}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Status: Authenticated &amp; Completed</span>
            </div>
          </div>

          {/* Skills Acquired */}
          {skills && skills.length > 0 && (
            <div>
              <div className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2.5">
                Key Competencies &amp; Modules:
              </div>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-full text-xs font-mono bg-purple-500/10 border border-purple-500/30 text-lavender-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Footer Validation */}
          <div className="mt-7 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-slate-400">
            <div className="flex items-center gap-1.5 text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Ref: AS-{recordCode}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
