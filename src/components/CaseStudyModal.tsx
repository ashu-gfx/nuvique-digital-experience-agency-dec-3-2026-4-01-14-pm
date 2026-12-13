import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { CaseStudy } from '../data/agencyData';
import { ResilientImage } from './ResilientImage';

interface CaseStudyModalProps {
  study: CaseStudy | null;
  onClose: () => void;
  onInquireSimilar: (studyTitle: string) => void;
}

export function CaseStudyModal({
  study,
  onClose,
  onInquireSimilar,
}: CaseStudyModalProps) {
  useEffect(() => {
    if (!study) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [study, onClose]);

  if (!study) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-8 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl rounded-xl bg-[#111115] border border-white/12 overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between gap-4 px-6 sm:px-8 py-5 border-b border-white/10">
          <div className="flex items-center gap-3 text-xs font-mono text-[#9C9A95] tabular-nums">
            <span>Case {study.index}</span>
            <span aria-hidden="true">·</span>
            <span>{study.client}</span>
            <span aria-hidden="true">·</span>
            <span>{study.year}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study details"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/12 text-[#F3F1EC] hover:border-[#E09F3E] hover:text-[#E09F3E] transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Visual Showcase */}
        <div className="relative aspect-[16/9] w-full bg-[#0A0A0D] overflow-hidden border-b border-white/10">
          <ResilientImage
            src={study.image}
            alt={study.imageAlt}
            title={study.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111115] via-black/25 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 sm:left-8 sm:right-8">
            <p className="text-xs text-[#E09F3E] font-medium mb-2">
              {study.disciplines.join(' · ')}
            </p>
            <h2
              id="case-study-modal-title"
              className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F3F1EC]"
            >
              {study.title}
            </h2>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 sm:p-8 space-y-8">
          {/* Quantified Outcomes Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-8 border-b border-white/10">
            {study.metrics.map((metric) => (
              <div key={metric.label} className="space-y-1">
                <p className="font-display text-3xl font-semibold text-[#F3F1EC] tabular-nums">
                  {metric.value}
                </p>
                <p className="text-xs text-[#9C9A95]">{metric.label}</p>
              </div>
            ))}
          </div>

          {/* Challenge & Solution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <h3 className="font-display text-base font-semibold text-[#F3F1EC]">
                The Challenge
              </h3>
              <p className="text-sm leading-relaxed text-[#9C9A95]">
                {study.challenge}
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="font-display text-base font-semibold text-[#F3F1EC]">
                The Architecture
              </h3>
              <p className="text-sm leading-relaxed text-[#9C9A95]">
                {study.solution}
              </p>
            </div>
          </div>

          {/* Deliverables */}
          <div className="pt-2 space-y-3">
            <h3 className="font-display text-sm font-semibold text-[#F3F1EC]">
              Scope Delivered
            </h3>
            <p className="text-sm text-[#9C9A95]">
              {study.deliverables.join(' · ')}
            </p>
          </div>

          {/* Actions */}
          <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs text-[#9C9A95]">
              Outcome: {study.outcomeHeadline}
            </span>
            <button
              type="button"
              onClick={() => {
                onInquireSimilar(study.title);
                onClose();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#08080A] bg-[#E09F3E] hover:bg-[#F3F1EC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Request Similar Scope</span>
              <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
