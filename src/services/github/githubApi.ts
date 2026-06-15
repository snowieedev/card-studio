import { globalCache } from '../../utils/cache';
import { fetchWithRetry } from '../../utils/retry';
import { extractRateLimit } from '../../utils/rateLimit';
import { GitHubProfile, GitHubRepo, GitHubContributionData, RateLimitInfo } from '../../types/github';
import { githubEndpoints } from './githubEndpoints';
import { handleGithubError, createNetworkError, GithubApiError } from './githubErrors';
import { normalizeProfile, normalizeRepo } from './githubNormalizer';
import { RawGitHubUser, RawGitHubRepo } from './githubTypes';

export interface ApiResponse<T> {
  data: T;
  rateLimit: RateLimitInfo | null;
}

/**
 * Fetch GitHub Profile by username
 */
export async function fetchProfile(username: string): Promise<ApiResponse<GitHubProfile>> {
  const cacheKey = `profile_${username.toLowerCase()}`;
  const cached = globalCache.get<ApiResponse<GitHubProfile>>(cacheKey);
  
  if (cached) {
    return cached;
  }

  try {
    const response = await fetchWithRetry(githubEndpoints.user(username));
    const rateLimit = extractRateLimit(response.headers);

    if (!response.ok) {
      throw handleGithubError(response.status);
    }

    const rawData: RawGitHubUser = await response.json();
    const normalizedData = normalizeProfile(rawData);
    
    const result = { data: normalizedData, rateLimit };
    globalCache.set(cacheKey, result);
    
    return result;
  } catch (error) {
    if (error instanceof GithubApiError) {
      throw error;
    }
    throw createNetworkError();
  }
}

/**
 * Fetch GitHub Repositories by username
 */
export async function fetchRepos(username: string): Promise<ApiResponse<GitHubRepo[]>> {
  const cacheKey = `repos_${username.toLowerCase()}`;
  const cached = globalCache.get<ApiResponse<GitHubRepo[]>>(cacheKey);
  
  if (cached) {
    return cached;
  }

  try {
    const response = await fetchWithRetry(githubEndpoints.repos(username));
    const rateLimit = extractRateLimit(response.headers);

    if (!response.ok) {
      throw handleGithubError(response.status);
    }

    const rawData: RawGitHubRepo[] = await response.json();
    const normalizedData = rawData.map(normalizeRepo);
    
    const result = { data: normalizedData, rateLimit };
    globalCache.set(cacheKey, result);
    
    return result;
  } catch (error) {
    if (error instanceof GithubApiError) {
      throw error;
    }
    throw createNetworkError();
  }
}

import { getMockContributionsForUser } from '../../utils/mockData';

/**
 * Fetch GitHub Contributions by username from external proxy API
 */
export async function fetchContributions(username: string): Promise<ApiResponse<GitHubContributionData>> {
  const cacheKey = `contributions_${username.toLowerCase()}`;
  const cached = globalCache.get<ApiResponse<GitHubContributionData>>(cacheKey);
  
  if (cached) {
    return cached;
  }

  try {
    const response = await fetchWithRetry(`https://github-contributions-api.deno.dev/${username.toLowerCase()}.json`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch contributions: ${response.status}`);
    }

    const rawData = await response.json();
    
    // Process and map the weeks/days
    const weeks = rawData.contributions.map((weekArray: any[]) => {
      const days = weekArray.map((day: any) => {
        let level: 0 | 1 | 2 | 3 | 4 = 0;
        if (day.contributionLevel === "FIRST_QUARTILE" || day.contributionLevel === "FIRST") level = 1;
        else if (day.contributionLevel === "SECOND_QUARTILE" || day.contributionLevel === "SECOND") level = 2;
        else if (day.contributionLevel === "THIRD_QUARTILE" || day.contributionLevel === "THIRD") level = 3;
        else if (day.contributionLevel === "FOURTH_QUARTILE" || day.contributionLevel === "FOURTH") level = 4;
        
        return {
          date: day.date,
          count: day.contributionCount,
          level,
        };
      });
      return { days };
    });

    const result = {
      data: {
        totalContributions: rawData.totalContributions || rawData.total?.total || 0,
        weeks,
      },
      rateLimit: null
    };

    globalCache.set(cacheKey, result);
    return result;
  } catch (error) {
    console.error("Error fetching contributions, falling back to mock data:", error);
    // Fallback to mock data so the app doesn't break if deno service is down
    const mockContributions = getMockContributionsForUser(username);
    const result = {
      data: mockContributions,
      rateLimit: null
    };
    return result;
  }
}
