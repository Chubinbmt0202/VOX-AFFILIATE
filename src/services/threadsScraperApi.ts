import { getAccessToken } from '../authToken'
import { API_BASE_URL } from './threadsApi'

export interface ThreadsScraperAuthor {
  username: string
  full_name: string
  is_verified: boolean
  profile_pic_url?: string
  bio?: string
  follower_count?: number
}

export interface ThreadsScraperStats {
  like_count: number
  reply_count: number
  repost_count: number
  quote_count: number
  share_count: number
}

export interface ThreadsScraperMediaItem {
  type: 'image' | 'video' | 'carousel' | string
  width?: number
  height?: number
  image?: string
  video_url?: string
  thumbnail_url?: string
}

export interface ThreadsScraperPost {
  id: string
  code: string
  link: string
  type: 'text' | 'image' | 'video' | 'carousel' | string
  text: string
  published_at: string
  stats: ThreadsScraperStats
  author: ThreadsScraperAuthor
  media?: ThreadsScraperMediaItem | ThreadsScraperMediaItem[] | null
  carousel_media?: ThreadsScraperMediaItem[]
  replies?: ThreadsScraperPost[]
}

export interface ThreadsScraperThreadItem {
  posts: ThreadsScraperPost[]
}

export interface ThreadsScraperResult {
  user?: ThreadsScraperAuthor
  thread_count?: number
  threads: ThreadsScraperThreadItem[]
  users?: ThreadsScraperAuthor[]
  tags?: Array<{ name: string; thread_count: number }>
  next_cursor?: string | null
  has_more?: boolean
}

export type SearchMode = 'posts' | 'users' | 'tags'
export type SearchSort = 'top' | 'recent'

async function parseJsonSafely(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return null
  }
}

async function postScraperEndpoint<TBody extends object>(
  path: string,
  body: TBody,
  signal?: AbortSignal,
): Promise<ThreadsScraperResult> {
  const accessToken = getAccessToken()
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: JSON.stringify(body),
    signal,
  })

  const data = await parseJsonSafely(response)

  if (!response.ok) {
    const errMsg =
      typeof data === 'object' &&
      data !== null &&
      'error' in data &&
      typeof (data as { error?: { message?: unknown } }).error?.message === 'string'
        ? (data as { error: { message: string } }).error.message
        : `Yêu cầu phân tích thất bại (${response.status}).`
    throw new Error(errMsg)
  }

  return normalizeScraperResult(data)
}

export function normalizeScraperResult(raw: unknown): ThreadsScraperResult {
  if (typeof raw !== 'object' || raw === null) {
    throw new Error('Dữ liệu JSON không hợp lệ.')
  }

  const record = raw as Record<string, unknown>

  if (Array.isArray(record.threads)) {
    return {
      user: (record.user as ThreadsScraperAuthor | undefined) ?? undefined,
      thread_count: typeof record.thread_count === 'number' ? record.thread_count : record.threads.length,
      threads: record.threads as ThreadsScraperThreadItem[],
      users: Array.isArray(record.users) ? (record.users as ThreadsScraperAuthor[]) : undefined,
      tags: Array.isArray(record.tags)
        ? (record.tags as Array<{ name: string; thread_count: number }>)
        : undefined,
      next_cursor: typeof record.next_cursor === 'string' ? record.next_cursor : null,
      has_more: Boolean(record.has_more),
    }
  }

  if (Array.isArray(record.posts)) {
    return {
      user: (record.user as ThreadsScraperAuthor | undefined) ?? undefined,
      thread_count: 1,
      threads: [{ posts: record.posts as ThreadsScraperPost[] }],
      next_cursor: typeof record.next_cursor === 'string' ? record.next_cursor : null,
      has_more: Boolean(record.has_more),
    }
  }

  if ('id' in record && 'text' in record) {
    return {
      thread_count: 1,
      threads: [{ posts: [record as unknown as ThreadsScraperPost] }],
      has_more: false,
      next_cursor: null,
    }
  }

  return {
    user: (record.user as ThreadsScraperAuthor | undefined) ?? undefined,
    thread_count: typeof record.thread_count === 'number' ? record.thread_count : 0,
    threads: [],
    users: Array.isArray(record.users) ? (record.users as ThreadsScraperAuthor[]) : undefined,
    tags: Array.isArray(record.tags)
      ? (record.tags as Array<{ name: string; thread_count: number }>)
      : undefined,
    next_cursor: typeof record.next_cursor === 'string' ? record.next_cursor : null,
    has_more: Boolean(record.has_more),
  }
}

export function scrapeThreadsPost(urlOrId: string, signal?: AbortSignal): Promise<ThreadsScraperResult> {
  return postScraperEndpoint('/api/threads-scraper/post', { urlOrId: urlOrId.trim() }, signal)
}

export function scrapeThreadsProfile(
  username: string,
  cursor?: string | null,
  signal?: AbortSignal,
): Promise<ThreadsScraperResult> {
  const cleanUsername = username
    .trim()
    .replace(/^https?:\/\/(www\.)?threads\.(net|com)\/@?/i, '')
    .replace(/^@/, '')
    .split('/')[0]

  return postScraperEndpoint(
    '/api/threads-scraper/profile',
    { username: cleanUsername, ...(cursor ? { cursor } : {}) },
    signal,
  )
}

export function searchThreadsData(
  params: {
    query: string
    mode: SearchMode
    sort: SearchSort
    limit: number
    cursor?: string | null
  },
  signal?: AbortSignal,
): Promise<ThreadsScraperResult> {
  return postScraperEndpoint('/api/threads-scraper/search', params, signal)
}

export function extractMediaList(post: ThreadsScraperPost): ThreadsScraperMediaItem[] {
  if (Array.isArray(post.carousel_media) && post.carousel_media.length > 0) {
    return post.carousel_media
  }
  if (Array.isArray(post.media)) {
    return post.media
  }
  if (post.media && typeof post.media === 'object') {
    return [post.media]
  }
  return []
}
