import { useMemo } from "react";

interface ActivityImageProps {
  title: string;
  category: string;
  subCategory?: string;
  className?: string;
}

const PLACEHOLDER_MAP: Record<string, string> = {
  trekking:
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=800",
  running:
    "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&q=80&w=800",
  cricket:
    "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&q=80&w=800",
  badminton:
    "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&q=80&w=800",
  football:
    "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=800",
  basketball:
    "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&q=80&w=800",
  tennis:
    "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&q=80&w=800",
  study:
    "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=800",
  meetup:
    "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&q=80&w=800",
  indoor:
    "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=800",
  outdoor:
    "https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&q=80&w=800",
  travel:
    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&q=80&w=800",
  sports:
    "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&q=80&w=800",
  social:
    "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&q=80&w=800",
  party:
    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=800",
  entertainment:
    "https://images.unsplash.com/photo-1603190287605-e6ade32fa852?auto=format&fit=crop&q=80&w=800",
  lifestyle:
    "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&q=80&w=800",
};

const KEYWORD_MAPPINGS = [
  { keywords: ["cricket"], image: PLACEHOLDER_MAP.cricket },
  { keywords: ["football", "soccer"], image: PLACEHOLDER_MAP.football },
  { keywords: ["basketball"], image: PLACEHOLDER_MAP.basketball },
  { keywords: ["tennis"], image: PLACEHOLDER_MAP.tennis },
  { keywords: ["badminton"], image: PLACEHOLDER_MAP.badminton },
  { keywords: ["trek", "hike"], image: PLACEHOLDER_MAP.trekking },
  { keywords: ["run", "jog"], image: PLACEHOLDER_MAP.running },
  { keywords: ["party"], image: PLACEHOLDER_MAP.party },
  { keywords: ["meetup", "talk", "startup"], image: PLACEHOLDER_MAP.meetup },
  { keywords: ["travel", "trip"], image: PLACEHOLDER_MAP.travel },
  { keywords: ["study", "work", "code"], image: PLACEHOLDER_MAP.study },
];

export default function ActivityImage({
  title,
  category,
  subCategory,
  className,
}: ActivityImageProps) {
  const imageUrl = useMemo(() => {
    const lowerTitle = title.toLowerCase();

    if (lowerTitle.includes("broken test"))
      return "https://this-image-does-not-exist.com/404.jpg";

    const findImage = (text: string) => {
      const lowerText = text.toLowerCase();
      const match = KEYWORD_MAPPINGS.find((m) =>
        m.keywords.some((k) => lowerText.includes(k)),
      );
      return match?.image;
    };

    // 1. Explicit Sub-Category Match (Highest Priority)
    if (subCategory) {
      const subMatch = findImage(subCategory);
      if (subMatch) return subMatch;
    }

    // 2. Title Match (Fallback if sub-category is "Other" or missing)
    const titleMatch = findImage(title);
    if (titleMatch) return titleMatch;

    // 3. Category Match (Lowest Priority)
    const catKey = category.toLowerCase();
    return PLACEHOLDER_MAP[catKey] || PLACEHOLDER_MAP.outdoor;
  }, [title, category, subCategory]);

  return (
    <div className={`relative overflow-hidden bg-gray-100 ${className}`}>
      <img
        src={imageUrl}
        alt={title}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        onError={(e) => {
          // source.unsplash.com is dead. Hide the broken image so the beautiful CSS background gradient shows instead.
          (e.target as HTMLImageElement).style.display = "none";
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-60" />
    </div>
  );
}
