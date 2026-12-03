import { clearAccessToken, getAccessToken } from '../authToken'
import { API_BASE_URL } from './threadsApi'

export const THREADS_SCRAPER_BASE_URL = `${API_BASE_URL}/api/threads-scraper`

export interface ThreadsScraperAuthor {
  id?: string
  username: string
  full_name: string
  link?: string
  is_verified: boolean
  profile_picture?: string
  profile_pic_url?: string
  biography?: string
  bio?: string
  follower_count?: number
}

export interface ThreadsScraperStats {
  like_count: number | null
  reply_count: number | null
  repost_count: number | null
  quote_count: number | null
  share_count: number | null
}

export interface ThreadsScraperMediaItem {
  type: 'image' | 'video' | 'carousel' | string
  width?: number
  height?: number
  image?: string
  video_url?: string
  thumbnail_url?: string
  items?: ThreadsScraperMediaItem[]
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
  id?: string
  posts: ThreadsScraperPost[]
}

export interface ThreadsScraperTagInfo {
  id?: string | null
  name: string
  link?: string
  thread_count: number | null
  recent_thread_count?: number | null
}

export interface ThreadsScraperResult {
  user?: ThreadsScraperAuthor
  tag?: ThreadsScraperTagInfo
  thread_count?: number
  threads: ThreadsScraperThreadItem[]
  users?: ThreadsScraperAuthor[]
  tags?: ThreadsScraperTagInfo[]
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

async function getScraperEndpoint(
  path: string,
  params: Record<string, string | number | undefined | null>,
  signal?: AbortSignal,
): Promise<unknown> {
  const accessToken = getAccessToken()
  if (!accessToken) {
    throw new Error('Phiên đăng nhập Vox đã hết hạn. Vui lòng đăng nhập lại.')
  }

  const searchParams = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value))
    }
  }

  const queryString = searchParams.toString()
  const url = `${THREADS_SCRAPER_BASE_URL}${path}${queryString ? `?${queryString}` : ''}`

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    signal,
  })

  const data = await parseJsonSafely(response)

  if (response.status === 401) {
    clearAccessToken()
  }

  if (!response.ok) {
    const errMsg =
      typeof data === 'object' && data !== null && 'error' in data
        ? typeof (data as { error?: unknown }).error === 'string'
          ? (data as { error: string }).error
          : typeof (data as { error?: { message?: unknown } }).error?.message === 'string'
            ? (data as { error: { message: string } }).error.message
            : `Yêu cầu thất bại (${response.status}).`
        : `Yêu cầu thất bại (${response.status}).`
    throw new Error(errMsg)
  }

  return data
}

export function normalizeScraperResult(raw: unknown): ThreadsScraperResult {
  if (typeof raw !== 'object' || raw === null) {
    throw new Error('Dữ liệu JSON không hợp lệ.')
  }

  const record = raw as Record<string, unknown>

  const tagInfo =
    record.tag && typeof record.tag === 'object' && !Array.isArray(record.tag)
      ? (() => {
          const rawTag = record.tag as Record<string, unknown>
          return {
            ...rawTag,
            name: typeof rawTag.name === 'string' ? rawTag.name : '',
            thread_count:
              typeof rawTag.thread_count === 'number'
                ? rawTag.thread_count
                : typeof record.thread_count === 'number'
                  ? record.thread_count
                  : null,
            recent_thread_count:
              typeof rawTag.recent_thread_count === 'number'
                ? rawTag.recent_thread_count
                : null,
          } as ThreadsScraperTagInfo
        })()
      : undefined

  if (Array.isArray(record.threads)) {
    return {
      user: (record.user as ThreadsScraperAuthor | undefined) ?? undefined,
      tag: tagInfo,
      thread_count:
        typeof record.thread_count === 'number' ? record.thread_count : record.threads.length,
      threads: record.threads as ThreadsScraperThreadItem[],
      users: Array.isArray(record.users) ? (record.users as ThreadsScraperAuthor[]) : undefined,
      tags: Array.isArray(record.tags)
        ? (record.tags as ThreadsScraperTagInfo[])
        : tagInfo
          ? [tagInfo]
          : undefined,
      next_cursor: typeof record.next_cursor === 'string' ? record.next_cursor : null,
      has_more: Boolean(record.has_more),
    }
  }

  if (Array.isArray(record.posts)) {
    return {
      user: (record.user as ThreadsScraperAuthor | undefined) ?? undefined,
      tag: tagInfo,
      thread_count: 1,
      threads: [{ posts: record.posts as ThreadsScraperPost[] }],
      next_cursor: typeof record.next_cursor === 'string' ? record.next_cursor : null,
      has_more: Boolean(record.has_more),
    }
  }

  if ('post' in record && typeof record.post === 'object' && record.post !== null) {
    const rootPost = record.post as ThreadsScraperPost
    const rawReplies = Array.isArray(record.replies)
      ? record.replies
      : Array.isArray(record.items)
        ? record.items
        : []
    const replyThreads = rawReplies.map((reply) =>
      typeof reply === 'object' && reply !== null && 'posts' in reply && Array.isArray(reply.posts)
        ? (reply as ThreadsScraperThreadItem)
        : { posts: [reply as ThreadsScraperPost] },
    )
    const rootWithReplies = {
      ...rootPost,
      replies: replyThreads.flatMap((thread) => thread.posts),
    }
    return {
      thread_count: 1 + replyThreads.length,
      threads: [{ posts: [rootWithReplies] }, ...replyThreads],
      next_cursor: typeof record.next_cursor === 'string' ? record.next_cursor : null,
      has_more: Boolean(record.has_more),
    }
  }

  if ('id' in record && ('text' in record || 'code' in record)) {
    return {
      thread_count: 1,
      threads: [{ posts: [record as unknown as ThreadsScraperPost] }],
      has_more: false,
      next_cursor: null,
    }
  }

  return {
    user: (record.user as ThreadsScraperAuthor | undefined) ?? undefined,
    tag: tagInfo,
    thread_count: typeof record.thread_count === 'number' ? record.thread_count : 0,
    threads: [],
    users: Array.isArray(record.users) ? (record.users as ThreadsScraperAuthor[]) : undefined,
    tags: Array.isArray(record.tags)
      ? (record.tags as ThreadsScraperTagInfo[])
      : tagInfo
        ? [tagInfo]
        : undefined,
    next_cursor: typeof record.next_cursor === 'string' ? record.next_cursor : null,
    has_more: Boolean(record.has_more),
  }
}

export async function scrapeThreadsPost(
  urlOrId: string,
  signal?: AbortSignal,
): Promise<ThreadsScraperResult> {
  const postParam = urlOrId.trim()
  const [detailsResult, repliesResult] = await Promise.allSettled([
    getScraperEndpoint('/posts/details', { post: postParam }, signal),
    getScraperEndpoint('/posts/replies', { post: postParam }, signal),
  ])

  if (repliesResult.status === 'fulfilled') {
    const normalized = normalizeScraperResult(repliesResult.value)
    if (detailsResult.status === 'fulfilled') {
      const detailsPost = normalizeScraperResult(detailsResult.value).threads[0]?.posts[0]
      if (detailsPost && normalized.threads.length === 0) {
        return { ...normalized, threads: [{ posts: [detailsPost] }], thread_count: 1 }
      }
    }
    return normalized
  }

  if (detailsResult.status === 'fulfilled') {
    return normalizeScraperResult(detailsResult.value)
  }

  throw detailsResult.reason instanceof Error
    ? detailsResult.reason
    : new Error('Không thể lấy dữ liệu bài đăng Threads.')
}

export async function scrapeThreadsProfile(
  username: string,
  cursor?: string | null,
  signal?: AbortSignal,
): Promise<ThreadsScraperResult> {
  const cleanUsername = username
    .trim()
    .replace(/^https?:\/\/(www\.)?threads\.(net|com)\/@?/i, '')
    .replace(/^@/, '')
    .split('/')[0]

  const requests: [Promise<unknown>, Promise<unknown | null>] = [
    getScraperEndpoint('/users/threads', { user: cleanUsername, cursor }, signal),
    cursor ? Promise.resolve(null) : getScraperEndpoint('/users/profile', { user: cleanUsername }, signal),
  ]
  const [threadsRaw, profileRaw] = await Promise.all(requests)

  const normalized = normalizeScraperResult(threadsRaw)
  if (profileRaw && typeof profileRaw === 'object') {
    const profileUser = profileRaw as ThreadsScraperAuthor
    normalized.user = {
      ...normalized.user,
      ...profileUser,
    }
  }

  return normalized
}

export async function searchThreadsData(
  params: {
    query: string
    mode: SearchMode
    sort: SearchSort
    limit: number
    cursor?: string | null
  },
  signal?: AbortSignal,
): Promise<ThreadsScraperResult> {
  const trimmed = params.query.trim()

  if (params.mode === 'users') {
    const raw = await getScraperEndpoint('/search/users', { query: trimmed }, signal)
    return normalizeScraperResult(raw)
  }

  if (params.mode === 'tags') {
    const raw = await getScraperEndpoint(
      '/search/tags',
      { tag: trimmed.replace(/^#/, ''), cursor: params.cursor },
      signal,
    )
    return normalizeScraperResult(raw)
  }

  const raw = await getScraperEndpoint(
    '/search/posts',
    { query: trimmed, sort: params.sort, cursor: params.cursor },
    signal,
  )
  return normalizeScraperResult(raw)
}

export function extractMediaList(post: ThreadsScraperPost): ThreadsScraperMediaItem[] {
  if (Array.isArray(post.carousel_media) && post.carousel_media.length > 0) {
    return post.carousel_media
  }
  if (Array.isArray(post.media)) {
    return post.media
  }
  if (post.media && typeof post.media === 'object') {
    if (Array.isArray(post.media.items) && post.media.items.length > 0) {
      return post.media.items
    }
    return [post.media]
  }
  return []
}
