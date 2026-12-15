import type { ProfileData } from '../types/portfolio'

export interface GithubAccount {
  handle: string
  url: string
}

/** Primary GitHub account first, then the optional secondary one. */
export function githubAccounts(p: ProfileData): GithubAccount[] {
  const list: GithubAccount[] = []
  if (p.githubUrl) list.push({ handle: p.githubHandle, url: p.githubUrl })
  if (p.githubUrl2) list.push({ handle: p.githubHandle2 || p.githubUrl2.split('/').filter(Boolean).pop() || 'GitHub', url: p.githubUrl2 })
  return list
}
