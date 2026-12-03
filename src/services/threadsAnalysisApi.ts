import { clearAccessToken, getAccessToken } from '../authToken'
import { API_BASE_URL } from './threadsApi'
import type {
  ThreadsScraperAuthor,
  ThreadsScraperPost,
} from './threadsScraperApi'

export interface ThreadsPostAnalysisResponse {
  post: ThreadsScraperPost
  author?: ThreadsScraperAuthor | null
  replies?: {
    reply_count?: number
    items?: Array<
      | ThreadsScraperPost
      | {
          id?: string
          posts?: ThreadsScraperPost[]
        }
    >
    sentiment?: {
      total?: number
      sentiment?: Record<string, number>
      percentages?: Record<string, number>
      intents?: Record<string, number>
      method?: string
    }
  }
  analytics?: {
    metrics?: {
      likeCount?: number | null
      replyCount?: number | null
      repostCount?: number | null
      quoteCount?: number | null
      totalInteractions?: number | null
      weightedEngagementScore?: number | null
      engagementRate?: number | null
    }
    velocity?: {
      weightedEngagementPerHour?: number | null
      reason?: string
    }
    content?: {
      hook?: { type?: string; opening?: string; method?: string }
      format?: string
      length?: { characterCount?: number; wordCount?: number }
      topics?: Array<{ term: string; count: number }>
      sentiment?: { label?: string; positive?: number; negative?: number; method?: string }
      method?: string
    }
    methodology?: Record<string, string>
  }
}

export interface ThreadsUserAnalyticsResponse {
  profile: ThreadsScraperAuthor
  posts: ThreadsScraperPost[]
  analytics?: {
    totals?: {
      likeCount?: number | null
      replyCount?: number | null
      repostCount?: number | null
      quoteCount?: number | null
      weightedEngagementScore?: number | null
      analyzedPostCount?: number | null
      averageEngagementRate?: number | null
      engagementRate?: number | null
    }
    hooks?: Record<string, number>
    formats?: Record<string, unknown>
    topics?: Array<{ term: string; count: number }>
    sentiment?: Record<string, unknown>
    posting?: {
      averageIntervalHours?: number | null
      postsPerDay?: number | null
      heatmap?: Array<Record<string, number>>
    }
    topPosts?: ThreadsScraperPost[]
    velocity?: Array<Record<string, unknown>>
    [key: string]: unknown
  }
  [key: string]: unknown
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

async function parseJsonSafely(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return null
  }
}

function errorMessage(data: unknown, status: number): string {
  if (isRecord(data) && isRecord(data.error) && typeof data.error.message === 'string') {
    return data.error.message
  }
  if (isRecord(data) && typeof data.message === 'string') {
    return data.message
  }
  return `Yêu cầu thất bại (${status}).`
}

async function request<T>(
  path: string,
  options: { method?: 'GET' | 'POST'; body?: unknown } = {},
): Promise<T> {
  const accessToken = getAccessToken()
  if (!accessToken) {
    throw new Error('Phiên đăng nhập Vox đã hết hạn. Vui lòng đăng nhập lại.')
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(options.body === undefined ? {} : { 'Content-Type': 'application/json' }),
    },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  })
  const data = await parseJsonSafely(response)

  if (response.status === 401) {
    clearAccessToken()
  }
  if (!response.ok) {
    throw new Error(errorMessage(data, response.status))
  }
  if (data === null) {
    throw new Error('Backend trả về JSON không hợp lệ.')
  }

  return data as T
}

export function analyzeThreadsPost(
  post: string,
  timezone = 'Asia/Ho_Chi_Minh',
): Promise<ThreadsPostAnalysisResponse> {
  return request('/api/threads-analysis/posts/analyze', {
    method: 'POST',
    body: { post, timezone },
  })
}

export function fetchThreadsUserAnalytics(
  username: string,
  cursor?: string | null,
  timezone = 'Asia/Ho_Chi_Minh',
): Promise<ThreadsUserAnalyticsResponse> {
  const cleanUsername = username
    .trim()
    .replace(/^https?:\/\/(www\.)?threads\.(net|com)\/@?/i, '')
    .replace(/^@/, '')
    .split('/')[0]
  if (!cleanUsername) {
    throw new Error('Vui lòng nhập username Threads hợp lệ.')
  }

  const searchParams = new URLSearchParams({ user: cleanUsername, timezone })
  if (cursor) {
    searchParams.set('cursor', cursor)
  }
  return request(`/api/threads-analysis/users/analytics?${searchParams.toString()}`)
}
