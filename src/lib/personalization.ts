const STORAGE_KEY = "maasara_interests";

export type InterestMap = Record<string, number>;

export function getInterests(): InterestMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as InterestMap) : {};
  } catch {
    return {};
  }
}

export function trackInterest(topic: string, weight = 1) {
  if (typeof window === "undefined") return;
  const clean = topic.trim();
  if (!clean || clean === "الكل" || clean === "عام") return;
  try {
    const map = getInterests();
    map[clean] = (map[clean] || 0) + weight;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function getTopInterests(limit = 3): string[] {
  const map = getInterests();
  return Object.entries(map)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([k]) => k);
}

export function scorePostForUser(
  post: {
    crop: string;
    author: string;
    likes?: number;
    replies: unknown[];
    timestamp?: number;
  },
  interests: InterestMap,
  following: string[]
): number {
  let score = 0;

  // 1. Interest match
  if (post.crop && interests[post.crop]) {
    score += Math.min(20, interests[post.crop] * 2);
  }

  // 2. Following boost
  if (following.includes(post.author)) {
    score += 8;
  }

  // 3. Engagement score
  score += (post.likes || 0) * 1.5 + post.replies.length * 2;

  // 4. Recency boost (newer posts get up to +10)
  if (post.timestamp) {
    const ageHours = Math.max(0, (Date.now() - post.timestamp) / 3600000);
    score += Math.max(0, 10 - ageHours * 0.5);
  }

  return score;
}
