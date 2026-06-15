import { GitHubProfile, GitHubRepo } from '../../types/github';
import { RawGitHubUser, RawGitHubRepo } from './githubTypes';

export function normalizeProfile(raw: RawGitHubUser): GitHubProfile {
  return {
    id: raw.id,
    username: raw.login,
    displayName: raw.name,
    avatar: raw.avatar_url,
    bio: raw.bio,
    followers: raw.followers,
    following: raw.following,
    publicRepos: raw.public_repos,
    location: raw.location,
    company: raw.company,
    blog: raw.blog,
    createdAt: raw.created_at,
    profileUrl: raw.html_url,
  };
}

export function normalizeRepo(raw: RawGitHubRepo): GitHubRepo {
  return {
    id: raw.id,
    name: raw.name,
    description: raw.description,
    stars: raw.stargazers_count,
    forks: raw.forks_count,
    language: raw.language,
    updatedAt: raw.updated_at,
    repoUrl: raw.html_url,
    isFork: raw.fork,
  };
}
