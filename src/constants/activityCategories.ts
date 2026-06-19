export const CATEGORIES = [
  { id: 'SPORTS', label: 'Sports', icon: '🏃‍♂️' },
  { id: 'SOCIAL', label: 'Social', icon: '🤝' },
  { id: 'PARTY', label: 'Party', icon: '🎉' },
  { id: 'ENTERTAINMENT', label: 'Entertainment', icon: '🎬' },
  { id: 'TRAVEL', label: 'Travel', icon: '✈️' },
  { id: 'LIFESTYLE', label: 'Lifestyle', icon: '🎨' },
  { id: 'INDOOR', label: 'Indoor', icon: '🏠' },
  { id: 'OUTDOOR', label: 'Outdoor', icon: '🌳' },
];

export const SUBCATEGORIES: Record<string, string[]> = {
  SPORTS: ['Cricket', 'Football', 'Badminton', 'Tennis', 'Running', 'Yoga', 'Other'],
  SOCIAL: ['Meetup', 'Networking', 'Coffee', 'Dining', 'Other'],
  PARTY: ['House Party', 'Clubbing', 'Pub Hopping', 'Other'],
  ENTERTAINMENT: ['Movie', 'Concert', 'Standup Comedy', 'Gaming', 'Other'],
  TRAVEL: ['Weekend Getaway', 'Trekking', 'Road Trip', 'Other'],
  LIFESTYLE: ['Photography', 'Reading', 'Art & Craft', 'Volunteering', 'Other'],
  INDOOR: ['Board Games', 'Cooking', 'Other'],
  OUTDOOR: ['Cycling', 'Hiking', 'Other'],
};

