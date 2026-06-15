import { create } from 'zustand';
import { GitHubProfile, GitHubRepo, GithubError, RateLimitInfo, GitHubContributionData, GitHubStreakData } from '../types/github';
import { fetchProfile, fetchRepos, fetchContributions } from '../services/github/githubApi';
import { GithubApiError } from '../services/github/githubErrors';
import { globalCache } from '../utils/cache';
import { toast } from "sonner";
import { getMockContributionsForUser, getMockStreakForUser } from '../utils/mockData';

interface GithubState {
  username: string;
  profile: GitHubProfile | null;
  repos: GitHubRepo[];
  contributions: GitHubContributionData | null;
  streak: GitHubStreakData | null;
  isLoadingProfile: boolean;
  isLoadingRepos: boolean;
  isLoadingContributions: boolean;
  error: GithubError | null;
  rateLimit: RateLimitInfo | null;
  
  // Actions
  fetchUserData: (username: string) => Promise<void>;
  clearData: () => void;
}

const isValidGithubUsername = (username: string): boolean => {
  // 1-39 chars, alphanumeric and single hyphens, no consecutive hyphens, no leading/trailing hyphens
  const regex = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
  return regex.test(username);
};

export function calculateRealStreak(data: GitHubContributionData): GitHubStreakData {
  const allDays = data.weeks
    .flatMap((w) => w.days)
    .sort((a, b) => a.date.localeCompare(b.date));

  let longestStreak = 0;
  let longestStart = "";
  let longestEnd = "";

  let currentStreak = 0;
  let currentStart = "";
  let currentEnd = "";

  let tempStreak = 0;
  let tempStart = "";

  for (let i = 0; i < allDays.length; i++) {
    const day = allDays[i];
    if (day.count > 0) {
      if (tempStreak === 0) {
        tempStart = day.date;
      }
      tempStreak++;
      if (tempStreak > longestStreak) {
        longestStreak = tempStreak;
        longestStart = tempStart;
        longestEnd = day.date;
      }
    } else {
      tempStreak = 0;
    }
  }

  // Calculate current streak
  let lastActiveIndex = -1;
  for (let i = allDays.length - 1; i >= 0; i--) {
    if (allDays[i].count > 0) {
      lastActiveIndex = i;
      break;
    }
  }

  if (lastActiveIndex !== -1) {
    const lastActiveDay = allDays[lastActiveIndex];
    const lastDayInCalendar = allDays[allDays.length - 1];

    const lastActiveDate = new Date(lastActiveDay.date);
    const calendarEndDate = new Date(lastDayInCalendar.date);
    
    // Normalize dates to midnight UTC to compare day difference accurately
    const d1 = Date.UTC(lastActiveDate.getUTCFullYear(), lastActiveDate.getUTCMonth(), lastActiveDate.getUTCDate());
    const d2 = Date.UTC(calendarEndDate.getUTCFullYear(), calendarEndDate.getUTCMonth(), calendarEndDate.getUTCDate());
    const diffDays = Math.floor((d2 - d1) / (1000 * 60 * 60 * 24));

    // If last contribution is today (0 days diff) or yesterday (1 day diff), the streak is active
    if (diffDays <= 1) {
      currentEnd = lastActiveDay.date;
      let count = 0;
      for (let i = lastActiveIndex; i >= 0; i--) {
        if (allDays[i].count > 0) {
          count++;
          currentStart = allDays[i].date;
        } else {
          break;
        }
      }
      currentStreak = count;
    }
  }

  return {
    currentStreak,
    longestStreak,
    totalContributions: data.totalContributions,
    streakStart: currentStreak > 0 ? currentStart : (longestStreak > 0 ? longestStart : ""),
    streakEnd: currentStreak > 0 ? currentEnd : (longestStreak > 0 ? longestEnd : ""),
  };
}

export const useGithubStore = create<GithubState>((set) => ({
  username: '',
  profile: null,
  repos: [],
  contributions: null,
  streak: null,
  isLoadingProfile: false,
  isLoadingRepos: false,
  isLoadingContributions: false,
  error: null,
  rateLimit: null,

  clearData: () => {
    set({
      username: '',
      profile: null,
      repos: [],
      contributions: null,
      streak: null,
      error: null,
      isLoadingProfile: false,
      isLoadingRepos: false,
      isLoadingContributions: false,
    });
  },

  fetchUserData: async (username: string) => {
    if (!username.trim()) {
      set({ error: { code: 0, title: 'Validation Error', message: 'Username cannot be empty.' } });
      return;
    }

    if (!isValidGithubUsername(username)) {
      set({ error: { code: 0, title: 'Validation Error', message: 'Invalid GitHub username format.' } });
      return;
    }

    // Performance Caching Strategy: Check if data is already in cache to load instantly
    const profileKey = `profile_${username.toLowerCase()}`;
    const reposKey = `repos_${username.toLowerCase()}`;
    const contributionsKey = `contributions_${username.toLowerCase()}`;
    
    const cachedProfile = globalCache.get<any>(profileKey);
    const cachedRepos = globalCache.get<any>(reposKey);
    const cachedContributions = globalCache.get<any>(contributionsKey);

    if (cachedProfile && cachedRepos && cachedContributions) {
      const realStreak = calculateRealStreak(cachedContributions.data);
      set({
        username,
        error: null,
        profile: cachedProfile.data,
        repos: cachedRepos.data,
        contributions: cachedContributions.data,
        streak: realStreak,
        isLoadingProfile: false,
        isLoadingRepos: false,
        isLoadingContributions: false,
        rateLimit: cachedProfile.rateLimit || cachedRepos.rateLimit || null,
      });
      toast.success("Profile loaded");
      toast.success("Card generated successfully");
      return;
    }

    // Reset state before fetching, and set loading to true
    set({
      username,
      error: null,
      isLoadingProfile: true,
      isLoadingRepos: true,
      isLoadingContributions: true,
      profile: null,
      repos: [],
      contributions: null,
      streak: null,
    });

    try {
      // Fetch profile, repos, and contributions in parallel
      const [profileResult, reposResult, contributionsResult] = await Promise.all([
        fetchProfile(username),
        fetchRepos(username),
        fetchContributions(username)
      ]);
      
      const realContributions = contributionsResult.data;
      const realStreak = calculateRealStreak(realContributions);

      set((state) => ({
        profile: profileResult.data,
        repos: reposResult.data,
        contributions: realContributions,
        streak: realStreak,
        isLoadingProfile: false,
        isLoadingRepos: false,
        isLoadingContributions: false,
        rateLimit: profileResult.rateLimit || reposResult.rateLimit || state.rateLimit,
      }));

      toast.success("Profile loaded");
      toast.success("Card generated successfully");

    } catch (err) {
      // Handle known api errors, network errors, or unexpected errors
      let uiError: GithubError;
      if (err instanceof GithubApiError) {
        uiError = err.toUIError();
      } else {
        uiError = {
          code: 500,
          title: 'Unexpected Error',
          message: 'An unexpected error occurred while fetching GitHub data.',
        };
      }

      // Fallback contribution data if error happened during some step
      const mockContribs = getMockContributionsForUser(username);
      const mockStreakData = getMockStreakForUser(username, mockContribs.totalContributions);

      set({
        error: uiError,
        isLoadingProfile: false,
        isLoadingRepos: false,
        isLoadingContributions: false,
        contributions: mockContribs,
        streak: mockStreakData,
      });

      if (uiError.code === 404) {
        toast.error("User not found");
      } else if (uiError.code === 403) {
        toast.error("GitHub API rate limit reached");
      } else {
        toast.error("Failed to fetch profile data");
        toast.error("Failed to generate card");
      }
    }
  },
}));
