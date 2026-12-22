import { useState } from 'react';
import { Award, ShieldCheck } from 'lucide-react';
import type { SuccessStory } from '../types/kuzavane';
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
      <div className="relative w-full overflow-hidden aspect-[16/10]" style={{ background: 'var(--surface-2)' }}>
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
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/85 via-black/55 to-transparent"
          aria-hidden="true"
        />
        <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-medium text-white/85">
              <PlatformIcon platform={story.platform} className="h-3.5 w-3.5" />
              <span>{story.platform}</span>
              <span aria-hidden="true">·</span>
              <span>{story.countryName}</span>
            </div>
            <h3 className="mt-0.5 font-display text-base sm:text-lg font-bold text-white truncate">
              {story.name}
            </h3>
          </div>
          <span
            className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
            style={{
              background: isVerified ? 'var(--accent-soft)' : 'var(--warning-soft)',
              color: isVerified ? 'var(--primary)' : 'var(--warning)',
            }}
          >
            {isVerified ? <ShieldCheck className="h-3 w-3" /> : <Award className="h-3 w-3" />}
            <span>{isVerified ? 'Verified Public' : 'Illustrative'}</span>
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full overflow-hidden border-b px-5 ${compact ? 'py-4' : 'py-5'}`}
      style={{ background: 'var(--surface-2)', borderColor: 'var(--line)' }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--muted)' }}>
            <PlatformIcon platform={story.platform} className="h-4 w-4 shrink-0" />
            <span>{story.platform}</span>
            <span aria-hidden="true">·</span>
            <span>{story.countryName}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{story.category}</span>
          </div>
          <h3 className="mt-1.5 font-display text-base sm:text-lg font-bold leading-snug">
            {story.name}
          </h3>
        </div>

        <span
          className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
          style={{
            background: isVerified ? 'var(--success-soft)' : 'var(--warning-soft)',
            color: isVerified ? 'var(--success)' : 'var(--warning)',
          }}
        >
          {isVerified ? <ShieldCheck className="h-3 w-3" /> : <Award className="h-3 w-3" />}
          <span>{isVerified ? 'Verified Public' : 'Illustrative'}</span>
        </span>
      </div>
    </div>
  );
}
