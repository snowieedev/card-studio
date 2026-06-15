import { ContributionLevel, GitHubProfile, GitHubRepo, GitHubContributionData } from '../types/github';

export const mockProfile: GitHubProfile = {
  id: 1,
  username: "octocat",
  displayName: "The Octocat",
  avatar: "https://avatars.githubusercontent.com/u/583231?v=4",
  bio: "Building the future of software development.",
  followers: 10400,
  following: 24,
  publicRepos: 8,
  location: "San Francisco",
  company: "@github",
  blog: "github.blog",
  createdAt: "2011-01-25T18:44:36Z",
  profileUrl: "https://github.com/octocat",
};

export const mockRepo: GitHubRepo = {
  id: 1,
  name: "Hello-World",
  description: "My first repository on GitHub!",
  stars: 2450,
  forks: 1800,
  language: "TypeScript",
  updatedAt: "2023-10-15T10:00:00Z",
  repoUrl: "https://github.com/octocat/Hello-World",
  isFork: false,
};

// Helper to generate a seed number from a username string
function getUsernameSeed(username: string): number {
  let seed = 0;
  for (let i = 0; i < username.length; i++) {
    seed += username.charCodeAt(i);
  }
  return seed || 42;
}

// Generate dynamic contribution data seeded by the username
export function getMockContributionsForUser(username: string): GitHubContributionData {
  const seed = getUsernameSeed(username);
  
  // Total contributions ranging from 120 to 1950 based on seed
  const totalContributions = 120 + ((seed * 17) % 1830);

  return {
    totalContributions,
    weeks: Array.from({ length: 26 }).map((_, w) => ({
      days: Array.from({ length: 7 }).map((_, d) => {
        const date = new Date();
        date.setDate(date.getDate() - ((25 - w) * 7 + (6 - d)));
        
        // Pseudo-random counts based on sine wave logic using seed and indexes
        const score = Math.sin(seed + w * 12.3 + d * 45.6) * 1000;
        const rawCount = Math.abs(Math.floor(score)) % 10;
        
        // 40% empty cells for natural looking grid
        const count = rawCount < 4 ? 0 : rawCount - 3;
        
        let level: ContributionLevel = 0;
        if (count > 0) level = 1;
        if (count > 2) level = 2;
        if (count > 4) level = 3;
        if (count > 5) level = 4;
        
        return {
          date: date.toISOString(),
          count,
          level,
        };
      })
    }))
  };
}

// Generate dynamic streak data seeded by the username
export function getMockStreakForUser(username: string, totalContributions: number = 500) {
  const seed = getUsernameSeed(username);
  
  // Current streak (1 to 65 days)
  const currentStreak = 1 + (seed % 65);
  // Longest streak (currentStreak to currentStreak + 120 days)
  const longestStreak = currentStreak + (seed % 120);

  return {
    currentStreak,
    longestStreak,
    totalContributions,
    streakStart: new Date(Date.now() - currentStreak * 24 * 60 * 60 * 1000).toISOString(),
    streakEnd: new Date().toISOString(),
  };
}

// Default static fallbacks for compatibility
export const mockContributions: GitHubContributionData = getMockContributionsForUser("octocat");
export const mockStreak = getMockStreakForUser("octocat", mockContributions.totalContributions);
