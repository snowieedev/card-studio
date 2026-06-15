export interface GitHubProfile {
  id: number;
  username: string;
  displayName: string | null;
  avatar: string;
  bio: string | null;
  followers: number;
  following: number;
  publicRepos: number;
  location: string | null;
  company: string | null;
  blog: string | null;
  createdAt: string;
  profileUrl: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  stars: number;
  forks: number;
  language: string | null;
  updatedAt: string;
  repoUrl: string;
  isFork: boolean;
}

export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export interface ContributionDay {
  date: string;
  count: number;
  level: ContributionLevel;
}

export interface ContributionWeek {
  days: ContributionDay[];
}

export interface GitHubContributionData {
  totalContributions: number;
  weeks: ContributionWeek[];
}

export interface GitHubStreakData {
  currentStreak: number;
  longestStreak: number;
  totalContributions: number;
  streakStart: string;
  streakEnd: string;
}

export interface GithubError {
  code: number;
  title: string;
  message: string;
}

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number; // Timestamp in seconds
}
