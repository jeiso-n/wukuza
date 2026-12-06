import { useState } from 'react';
import { Award, ShieldCheck } from 'lucide-react';
import type { SuccessStory } from '../types/carbon';
import { PlatformIcon } from './PlatformIcon';

interface StoryMediaHeaderProps {
  story: SuccessStory;
  compact?: boolean;
}

export function StoryMediaHeader({ story, compact = false }: StoryMediaHeaderProps) {
  const [imageError, setImageError] = useState(false);
  const isVerified = story.verificationStatus === 'Verified Public Example';
  const showPhoto = Boolean(story.imageUrl) && !imageError;

  if (showPhoto && story.imageUrl) {
    return (
      <div
        className={`relative w-full overflow-hidden rounded-t-xl bg-[#0B0E11] ${
          compact ? 'aspect-[16/10]' : 'aspect-[16/10]'
        }`}
      >
        <img
          src={story.imageUrl}
          alt={`${story.name} — ${story.niche} (${story.countryName}, ${story.platform})`}
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          className={`h-full w-full object-cover ${
            story.imagePosition === 'top' ? 'object-top' : 'object-center'
          }`}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0B0E11] via-[#0B0E11]/75 to-transparent"
          aria-hidden="true"
        />
        <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#E2E8F0]">
              <PlatformIcon platform={story.platform} className="h-3.5 w-3.5 text-[#22D399]" />
              <span>{story.platform}</span>
              <span aria-hidden="true">·</span>
              <span>{story.countryName}</span>
            </div>
            <h3 className="mt-0.5 font-display text-lg font-bold text-[#F3F4F6] truncate">
              {story.name}
            </h3>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold ${
              isVerified ? 'text-[#22D399]' : 'text-[#F59E0B]'
            }`}
          >
            {isVerified ? (
              <ShieldCheck className="h-3.5 w-3.5" />
            ) : (
              <Award className="h-3.5 w-3.5" />
            )}
            <span>{isVerified ? 'Verified Public' : 'Illustrative'}</span>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden rounded-t-xl border-b border-[#232B36] bg-[#161C24] px-5 ${
        compact ? 'py-4' : 'py-5'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
            <PlatformIcon platform={story.platform} className="h-4 w-4 text-[#38BDF8] shrink-0" />
            <span>{story.platform}</span>
            <span aria-hidden="true">·</span>
            <span>{story.countryName}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{story.category}</span>
          </div>
          <h3 className="mt-1.5 font-display text-lg font-bold text-[#F3F4F6] leading-snug">
            {story.name}
          </h3>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold ${
            isVerified ? 'text-[#22D399]' : 'text-[#F59E0B]'
          }`}
        >
          {isVerified ? (
            <ShieldCheck className="h-3.5 w-3.5" />
          ) : (
            <Award className="h-3.5 w-3.5" />
          )}
          <span>{isVerified ? 'Verified Public' : 'Illustrative'}</span>
        </span>
      </div>
    </div>
  );
}
