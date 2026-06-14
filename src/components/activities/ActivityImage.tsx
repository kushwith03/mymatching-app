import { useMemo } from 'react';

interface ActivityImageProps {
  title: string;
  category: string;
  className?: string;
}

const PLACEHOLDER_MAP: Record<string, string> = {
  trekking: '/assets/placeholders/trekking.jpg',
  running: '/assets/placeholders/running.jpg',
  cricket: '/assets/placeholders/cricket.jpg',
  study: '/assets/placeholders/study-group.jpg',
  meetup: '/assets/placeholders/meetup.jpg',
  indoor: '/assets/placeholders/indoor.jpg',
  outdoor: '/assets/placeholders/outdoor.jpg',
  travel: '/assets/placeholders/travel.jpg',
};

export default function ActivityImage({ title, category, className }: ActivityImageProps) {
  const imageUrl = useMemo(() => {
    const lowerTitle = title.toLowerCase();
    
    if (lowerTitle.includes('trek') || lowerTitle.includes('hike')) return PLACEHOLDER_MAP.trekking;
    if (lowerTitle.includes('run') || lowerTitle.includes('jog')) return PLACEHOLDER_MAP.running;
    if (lowerTitle.includes('cricket')) return PLACEHOLDER_MAP.cricket;
    if (lowerTitle.includes('study') || lowerTitle.includes('work') || lowerTitle.includes('code')) return PLACEHOLDER_MAP.study;
    if (lowerTitle.includes('meetup') || lowerTitle.includes('talk') || lowerTitle.includes('startup')) return PLACEHOLDER_MAP.meetup;
    
    const catKey = category.toLowerCase();
    return PLACEHOLDER_MAP[catKey] || PLACEHOLDER_MAP.outdoor;
  }, [title, category]);

  return (
    <div className={`relative overflow-hidden bg-gray-100 ${className}`}>
      <img 
        src={imageUrl} 
        alt={title}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        onError={(e) => {
          // Fallback if local image doesn't exist yet
          (e.target as HTMLImageElement).src = `https://placehold.co/600x400/064E3B/FFFFFF?text=${encodeURIComponent(title)}`;
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
    </div>
  );
}
