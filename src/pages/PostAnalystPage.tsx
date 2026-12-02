import { useMemo, useState } from 'react'
import {
  Alert,
  App as AntdApp,
  Avatar,
  Button,
  Card,
  Empty,
  Input,
  InputNumber,
  Modal,
  Radio,
  Select,
  Space,
  Statistic,
  Tabs,
  Tag,
  Typography,
} from 'antd'
import {
  CheckCircleFilled,
  CodeOutlined,
  CommentOutlined,
  CopyOutlined,
  DownloadOutlined,
  FileTextOutlined,
  HeartOutlined,
  LinkOutlined,
  PictureOutlined,
  RetweetOutlined,
  SearchOutlined,
  SendOutlined,
  TagOutlined,
  UserOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons'
import {
  extractMediaList,
  normalizeScraperResult,
  scrapeThreadsPost,
  scrapeThreadsProfile,
  searchThreadsData,
  type SearchMode,
  type SearchSort,
  type ThreadsScraperPost,
  type ThreadsScraperResult,
} from '../services/threadsScraperApi'
import './PostAnalystPage.css'

const { Text, Title } = Typography
const { TextArea } = Input

type AnalystTab = 'post' | 'profile' | 'search' | 'json'

function formatDateTime(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value || 'Không rõ thời gian'
  }
  return date.toLocaleString('vi-VN')
}

function escapeCsvCell(value: string | number): string {
  const text = String(value)
  if (text.includes(',') || text.includes('"') || text.includes('\n')) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

function downloadBlob(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function PostMediaPreview({ post }: { post: ThreadsScraperPost }) {
  const mediaItems = extractMediaList(post)
  if (mediaItems.length === 0) {
    return null
  }

  return (
    <div className="analyst-media-grid">
      {mediaItems.map((item, idx) => {
        const previewSrc = item.image || item.thumbnail_url
        const downloadHref = item.video_url || item.image
        return (
          <div className="analyst-media-card" key={`${post.id}-media-${idx}`}>
            {previewSrc ? (
              <img src={previewSrc} alt={`${post.author.username} media ${idx + 1}`} />
            ) : (
              <div className="analyst-media-placeholder">
                <VideoCameraOutlined />
                <span>Video</span>
              </div>
            )}
            <div className="analyst-media-meta">
              <Tag color="default">{item.type || post.type}</Tag>
              {item.width && item.height ? (
                <Text type="secondary" style={{ fontSize: 11 }}>
                  {item.width}×{item.height}
                </Text>
              ) : null}
              {downloadHref && (
                <a href={downloadHref} target="_blank" rel="noopener noreferrer">
                  Mở gốc
                </a>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function PostCard({
  post,
  isReply = false,
  onInspectPost,
  onInspectProfile,
}: {
  post: ThreadsScraperPost
  isReply?: boolean
  onInspectPost: (linkOrId: string) => void
  onInspectProfile: (username: string) => void
}) {
  return (
    <article className={`analyst-post-card ${isReply ? 'is-reply' : ''}`}>
      <header className="analyst-post-header">
        <div className="analyst-post-author">
          <Avatar src={post.author.profile_pic_url} size={36}>
            {post.author.username.slice(0, 2).toUpperCase()}
          </Avatar>
          <div>
            <div className="analyst-author-line">
              <button
                type="button"
                className="analyst-author-btn"
                onClick={() => onInspectProfile(post.author.username)}
              >
                <Text strong>{post.author.full_name || post.author.username}</Text>
              </button>
              {post.author.is_verified && <CheckCircleFilled className="analyst-verified" />}
              <Text type="secondary">@{post.author.username}</Text>
            </div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {formatDateTime(post.published_at)} · ID: {post.id || post.code}
            </Text>
          </div>
        </div>
        <Space size={6}>
          <Tag color={post.type === 'carousel' ? 'purple' : post.type === 'video' ? 'magenta' : 'blue'}>
            {post.type || 'text'}
          </Tag>
          {post.link && (
            <Button
              size="small"
              icon={<LinkOutlined />}
              href={post.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              Threads
            </Button>
          )}
          <Button size="small" onClick={() => onInspectPost(post.link || post.id)}>
            Xem chuỗi
          </Button>
        </Space>
      </header>

      <div className="analyst-post-text">
        {post.text || <Text type="secondary">(Bài đăng chỉ có media)</Text>}
      </div>

      <PostMediaPreview post={post} />

      <footer className="analyst-post-stats">
        <span><HeartOutlined /> {post.stats.like_count.toLocaleString('vi-VN')} Thích</span>
        <span><CommentOutlined /> {post.stats.reply_count.toLocaleString('vi-VN')} Trả lời</span>
        <span><RetweetOutlined /> {post.stats.repost_count.toLocaleString('vi-VN')} Đăng lại</span>
        <span><FileTextOutlined /> {post.stats.quote_count.toLocaleString('vi-VN')} Trích dẫn</span>
        <span><SendOutlined /> {post.stats.share_count.toLocaleString('vi-VN')} Chia sẻ</span>
      </footer>
    </article>
  )
}

export function PostAnalystPage() {
  const { message } = AntdApp.useApp()
  const [activeTab, setActiveTab] = useState<AnalystTab>('post')
  const [postInput, setPostInput] = useState('')
  const [profileInput, setProfileInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchMode, setSearchMode] = useState<SearchMode>('posts')
  const [searchSort, setSearchSort] = useState<SearchSort>('top')
  const [searchLimit, setSearchLimit] = useState<number>(20)

  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [result, setResult] = useState<ThreadsScraperResult | null>(null)

  const [jsonModalOpen, setJsonModalOpen] = useState(false)
  const [rawJsonInput, setRawJsonInput] = useState('')

  const allPosts = useMemo(
    () => (result ? result.threads.flatMap((thread) => thread.posts) : []),
    [result],
  )

  const summary = useMemo(() => {
    return allPosts.reduce(
      (acc, post) => ({
        likes: acc.likes + (post.stats?.like_count ?? 0),
        replies: acc.replies + (post.stats?.reply_count ?? 0),
        repostsAndQuotes:
          acc.repostsAndQuotes + (post.stats?.repost_count ?? 0) + (post.stats?.quote_count ?? 0),
        shares: acc.shares + (post.stats?.share_count ?? 0),
      }),
      { likes: 0, replies: 0, repostsAndQuotes: 0, shares: 0 },
    )
  }, [allPosts])

  const handleAnalyzePost = async (overrideInput?: string) => {
    const target = (overrideInput ?? postInput).trim()
    if (!target) {
      message.warning('Vui lòng nhập URL bài viết Threads hoặc Post ID/Code.')
      return
    }
    if (overrideInput) {
      setPostInput(overrideInput)
      setActiveTab('post')
    }
    setIsLoading(true)
    setErrorMessage(null)
    try {
      const data = await scrapeThreadsPost(target)
      setResult(data)
      message.success('Đã thu thập dữ liệu bài đăng Threads.')
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Không thể phân tích bài đăng.'
      setErrorMessage(msg)
      message.error(msg)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAnalyzeProfile = async (overrideUsername?: string, appendCursor?: string | null) => {
    const target = (overrideUsername ?? profileInput).trim()
    if (!target) {
      message.warning('Vui lòng nhập @username hoặc URL hồ sơ Threads.')
      return
    }
    if (overrideUsername) {
      setProfileInput(overrideUsername)
      setActiveTab('profile')
    }

    if (appendCursor) {
      setIsLoadingMore(true)
    } else {
      setIsLoading(true)
    }
    setErrorMessage(null)

    try {
      const data = await scrapeThreadsProfile(target, appendCursor)
      if (appendCursor && result) {
        setResult({
          ...data,
          user: data.user ?? result.user,
          threads: [...result.threads, ...data.threads],
        })
      } else {
        setResult(data)
      }
      message.success('Đã tải dữ liệu hồ sơ & bài viết Threads.')
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Không thể tải hồ sơ Threads.'
      setErrorMessage(msg)
      message.error(msg)
    } finally {
      setIsLoading(false)
      setIsLoadingMore(false)
    }
  }

  const handleSearch = async (
    overrideQuery?: string,
    overrideMode?: SearchMode,
    appendCursor?: string | null,
  ) => {
    const query = (overrideQuery ?? searchQuery).trim()
    const mode = overrideMode ?? searchMode
    if (!query) {
      message.warning('Vui lòng nhập từ khóa, #hashtag hoặc tên người dùng.')
      return
    }
    if (overrideQuery) {
      setSearchQuery(overrideQuery)
      setActiveTab('search')
    }
    if (overrideMode) {
      setSearchMode(overrideMode)
    }

    if (appendCursor) {
      setIsLoadingMore(true)
    } else {
      setIsLoading(true)
    }
    setErrorMessage(null)

    try {
      const data = await searchThreadsData({
        query,
        mode,
        sort: searchSort,
        limit: searchLimit,
        cursor: appendCursor,
      })
      if (appendCursor && result) {
        setResult({
          ...data,
          threads: [...result.threads, ...data.threads],
          users: [...(result.users ?? []), ...(data.users ?? [])],
          tags: [...(result.tags ?? []), ...(data.tags ?? [])],
        })
      } else {
        setResult(data)
      }
      message.success('Đã hoàn tất tìm kiếm dữ liệu Threads.')
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Tìm kiếm Threads thất bại.'
      setErrorMessage(msg)
      message.error(msg)
    } finally {
      setIsLoading(false)
      setIsLoadingMore(false)
    }
  }

  const handleLoadMore = () => {
    if (!result?.next_cursor) return
    if (activeTab === 'profile') {
      void handleAnalyzeProfile(undefined, result.next_cursor)
    } else if (activeTab === 'search') {
      void handleSearch(undefined, undefined, result.next_cursor)
    }
  }

  const handleImportRawJson = () => {
    try {
      const parsed: unknown = JSON.parse(rawJsonInput)
      const normalized = normalizeScraperResult(parsed)
      setResult(normalized)
      setErrorMessage(null)
      setJsonModalOpen(false)
      setRawJsonInput('')
      message.success('Đã nạp dữ liệu JSON từ threads-scraper.')
    } catch (error) {
      message.error(error instanceof Error ? error.message : 'JSON không hợp lệ.')
    }
  }

  const handleCopyJson = async () => {
    if (!result) return
    try {
      await navigator.clipboard.writeText(JSON.stringify(result, null, 2))
      message.success('Đã sao chép JSON vào clipboard.')
    } catch {
      message.error('Không thể sao chép JSON.')
    }
  }

  const handleDownloadJson = () => {
    if (!result) return
    downloadBlob(
      `threads-analysis-${Date.now()}.json`,
      JSON.stringify(result, null, 2),
      'application/json;charset=utf-8',
    )
  }

  const handleExportCsv = () => {
    if (allPosts.length === 0) {
      message.warning('Không có bài viết nào để xuất CSV.')
      return
    }
    const headers = [
      'id',
      'code',
      'username',
      'full_name',
      'is_verified',
      'type',
      'published_at',
      'like_count',
      'reply_count',
      'repost_count',
      'quote_count',
      'share_count',
      'link',
      'text',
    ]
    const rows = allPosts.map((post) =>
      [
        post.id,
        post.code,
        post.author.username,
        post.author.full_name,
        post.author.is_verified ? 'true' : 'false',
        post.type,
        post.published_at,
        post.stats.like_count,
        post.stats.reply_count,
        post.stats.repost_count,
        post.stats.quote_count,
        post.stats.share_count,
        post.link,
        post.text,
      ]
        .map(escapeCsvCell)
        .join(','),
    )
    const csv = `\uFEFF${headers.join(',')}\n${rows.join('\n')}`
    downloadBlob(`threads-posts-${Date.now()}.csv`, csv, 'text/csv;charset=utf-8')
  }

  return (
    <main className="analyst-page">
      <header className="analyst-header">
        <div>
          <Title level={3}>Phân tích bài đăng &amp; Thu thập dữ liệu Threads</Title>
          <Text type="secondary">
            Trích xuất bài viết, chuỗi hội thoại, hồ sơ người dùng, tìm kiếm từ khóa/tag và xuất JSON/CSV theo chuẩn{' '}
            <code>omkarcloud/threads-scraper</code> (không cần API key hay proxy).
          </Text>
        </div>
        <Space wrap>
          <Button icon={<CodeOutlined />} onClick={() => setJsonModalOpen(true)}>
            Nạp JSON
          </Button>
          <Button icon={<DownloadOutlined />} disabled={!result} onClick={handleDownloadJson}>
            Tải JSON
          </Button>
          <Button
            type="primary"
            icon={<FileTextOutlined />}
            disabled={allPosts.length === 0}
            onClick={handleExportCsv}
          >
            Xuất CSV
          </Button>
        </Space>
      </header>

      <Card className="analyst-panel" bordered={false}>
        <Tabs
          activeKey={activeTab}
          onChange={(key) => setActiveTab(key as AnalystTab)}
          items={[
            {
              key: 'post',
              label: (
                <span>
                  <LinkOutlined /> Bài đăng &amp; Chuỗi hội thoại
                </span>
              ),
              children: (
                <div className="analyst-query-bar">
                  <Input
                    size="large"
                    placeholder="Nhập URL bài viết Threads (vd: https://www.threads.net/@username/post/...) hoặc Post ID/Code"
                    value={postInput}
                    onChange={(event) => setPostInput(event.target.value)}
                    onPressEnter={() => void handleAnalyzePost()}
                  />
                  <Button
                    type="primary"
                    size="large"
                    icon={<SearchOutlined />}
                    loading={isLoading}
                    onClick={() => void handleAnalyzePost()}
                  >
                    Phân tích bài đăng
                  </Button>
                </div>
              ),
            },
            {
              key: 'profile',
              label: (
                <span>
                  <UserOutlined /> Hồ sơ &amp; Bài viết User
                </span>
              ),
              children: (
                <div className="analyst-query-bar">
                  <Input
                    size="large"
                    placeholder="Nhập @username hoặc URL hồ sơ Threads (vd: @zuck)"
                    value={profileInput}
                    onChange={(event) => setProfileInput(event.target.value)}
                    onPressEnter={() => void handleAnalyzeProfile()}
                  />
                  <Button
                    type="primary"
                    size="large"
                    icon={<UserOutlined />}
                    loading={isLoading}
                    onClick={() => void handleAnalyzeProfile()}
                  >
                    Lấy hồ sơ &amp; bài viết
                  </Button>
                </div>
              ),
            },
            {
              key: 'search',
              label: (
                <span>
                  <TagOutlined /> Tìm kiếm Từ khóa &amp; Tag
                </span>
              ),
              children: (
                <div className="analyst-search-controls">
                  <div className="analyst-query-bar">
                    <Input
                      size="large"
                      placeholder="Nhập từ khóa, #hashtag hoặc tên người dùng cần tìm..."
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      onPressEnter={() => void handleSearch()}
                    />
                    <Button
                      type="primary"
                      size="large"
                      icon={<SearchOutlined />}
                      loading={isLoading}
                      onClick={() => void handleSearch()}
                    >
                      Tìm kiếm
                    </Button>
                  </div>
                  <div className="analyst-filter-row">
                    <Space wrap>
                      <Text type="secondary">Loại dữ liệu:</Text>
                      <Radio.Group
                        value={searchMode}
                        onChange={(event) => setSearchMode(event.target.value as SearchMode)}
                        optionType="button"
                        size="small"
                        options={[
                          { label: 'Bài viết', value: 'posts' },
                          { label: 'Thẻ #Tag', value: 'tags' },
                          { label: 'Người dùng', value: 'users' },
                        ]}
                      />
                    </Space>
                    <Space wrap>
                      <Text type="secondary">Sắp xếp:</Text>
                      <Select<SearchSort>
                        size="small"
                        value={searchSort}
                        onChange={setSearchSort}
                        style={{ width: 130 }}
                        options={[
                          { label: 'Nổi bật (Top)', value: 'top' },
                          { label: 'Mới nhất (Recent)', value: 'recent' },
                        ]}
                      />
                      <Text type="secondary">Số lượng:</Text>
                      <InputNumber
                        size="small"
                        min={5}
                        max={100}
                        step={5}
                        value={searchLimit}
                        onChange={(val) => setSearchLimit(val ?? 20)}
                      />
                    </Space>
                  </div>
                </div>
              ),
            },
            {
              key: 'json',
              label: (
                <span>
                  <CodeOutlined /> Dữ liệu JSON sạch
                </span>
              ),
              children: (
                <div className="analyst-json-tab">
                  <div className="analyst-json-actions">
                    <Text type="secondary">
                      Cấu trúc JSON chuẩn gồm <code>user</code>, <code>thread_count</code>, <code>threads[].posts[]</code>,{' '}
                      <code>stats</code>, <code>media</code>, <code>next_cursor</code>, <code>has_more</code>.
                    </Text>
                    <Button icon={<CopyOutlined />} disabled={!result} onClick={() => void handleCopyJson()}>
                      Sao chép JSON
                    </Button>
                  </div>
                  <pre className="analyst-json-pre">
                    {result ? JSON.stringify(result, null, 2) : '// Chưa có dữ liệu. Hãy chạy phân tích hoặc nhấn "Nạp JSON".'}
                  </pre>
                </div>
              ),
            },
          ]}
        />
      </Card>

      {errorMessage && (
        <Alert
          type="error"
          showIcon
          closable
          message="Không thể thu thập dữ liệu từ backend"
          description={errorMessage}
          onClose={() => setErrorMessage(null)}
        />
      )}

      {result && activeTab !== 'json' && (
        <>
          {result.user && (
            <Card className="analyst-panel analyst-profile-card" bordered={false}>
              <div className="analyst-profile-row">
                <Avatar src={result.user.profile_pic_url} size={56}>
                  {result.user.username.slice(0, 2).toUpperCase()}
                </Avatar>
                <div className="analyst-profile-info">
                  <div className="analyst-author-line">
                    <Title level={4} style={{ margin: 0 }}>
                      {result.user.full_name || result.user.username}
                    </Title>
                    {result.user.is_verified && <CheckCircleFilled className="analyst-verified" />}
                    <Tag>@{result.user.username}</Tag>
                  </div>
                  {result.user.bio && <Text type="secondary">{result.user.bio}</Text>}
                  <Space size={16} style={{ marginTop: 4 }}>
                    {typeof result.user.follower_count === 'number' && (
                      <Text strong>{result.user.follower_count.toLocaleString('vi-VN')} người theo dõi</Text>
                    )}
                    {typeof result.thread_count === 'number' && (
                      <Text type="secondary">{result.thread_count.toLocaleString('vi-VN')} bài viết</Text>
                    )}
                  </Space>
                </div>
              </div>
            </Card>
          )}

          {allPosts.length > 0 && (
            <div className="analyst-kpi-grid">
              <Card className="analyst-panel" bordered={false}>
                <Statistic title="Tổng bài viết / phản hồi" value={allPosts.length} prefix={<PictureOutlined />} />
              </Card>
              <Card className="analyst-panel" bordered={false}>
                <Statistic title="Tổng lượt thích" value={summary.likes} prefix={<HeartOutlined />} />
              </Card>
              <Card className="analyst-panel" bordered={false}>
                <Statistic title="Tổng bình luận" value={summary.replies} prefix={<CommentOutlined />} />
              </Card>
              <Card className="analyst-panel" bordered={false}>
                <Statistic
                  title="Đăng lại & Trích dẫn"
                  value={summary.repostsAndQuotes}
                  prefix={<RetweetOutlined />}
                />
              </Card>
              <Card className="analyst-panel" bordered={false}>
                <Statistic title="Tổng chia sẻ" value={summary.shares} prefix={<SendOutlined />} />
              </Card>
            </div>
          )}

          {result.users && result.users.length > 0 && (
            <Card className="analyst-panel" title="Người dùng tìm thấy" bordered={false}>
              <div className="analyst-list-grid">
                {result.users.map((user) => (
                  <div className="analyst-entity-item" key={user.username}>
                    <Space>
                      <Avatar src={user.profile_pic_url}>
                        {user.username.slice(0, 2).toUpperCase()}
                      </Avatar>
                      <div>
                        <div className="analyst-author-line">
                          <Text strong>{user.full_name || user.username}</Text>
                          {user.is_verified && <CheckCircleFilled className="analyst-verified" />}
                        </div>
                        <Text type="secondary">@{user.username}</Text>
                      </div>
                    </Space>
                    <Button size="small" onClick={() => void handleAnalyzeProfile(user.username)}>
                      Xem hồ sơ
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {result.tags && result.tags.length > 0 && (
            <Card className="analyst-panel" title="Thẻ #Tag liên quan" bordered={false}>
              <div className="analyst-list-grid">
                {result.tags.map((tag) => (
                  <div className="analyst-entity-item" key={tag.name}>
                    <div>
                      <Text strong>#{tag.name.replace(/^#/, '')}</Text>
                      <div>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {tag.thread_count.toLocaleString('vi-VN')} bài viết
                        </Text>
                      </div>
                    </div>
                    <Button size="small" onClick={() => void handleSearch(tag.name, 'posts')}>
                      Xem bài viết
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {result.threads.length > 0 ? (
            <div className="analyst-threads-list">
              {result.threads.map((thread, threadIdx) => (
                <Card className="analyst-panel analyst-thread-group" bordered={false} key={`thread-${threadIdx}`}>
                  {thread.posts.map((post, postIdx) => (
                    <div key={`${post.id}-${postIdx}`}>
                      <PostCard
                        post={post}
                        isReply={postIdx > 0}
                        onInspectPost={(target) => void handleAnalyzePost(target)}
                        onInspectProfile={(username) => void handleAnalyzeProfile(username)}
                      />
                      {post.replies && post.replies.length > 0 && (
                        <div className="analyst-nested-replies">
                          {post.replies.map((reply, replyIdx) => (
                            <PostCard
                              key={`${reply.id}-reply-${replyIdx}`}
                              post={reply}
                              isReply
                              onInspectPost={(target) => void handleAnalyzePost(target)}
                              onInspectProfile={(username) => void handleAnalyzeProfile(username)}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </Card>
              ))}
              {result.has_more && result.next_cursor && (
                <div className="analyst-load-more">
                  <Button loading={isLoadingMore} onClick={handleLoadMore}>
                    Tải thêm bài viết (next_cursor)
                  </Button>
                </div>
              )}
            </div>
          ) : (
            !result.users?.length &&
            !result.tags?.length && (
              <Card className="analyst-panel" bordered={false}>
                <Empty description="Không tìm thấy bài viết nào trong kết quả trả về." />
              </Card>
            )
          )}
        </>
      )}

      {!result && !isLoading && (
        <Card className="analyst-panel" bordered={false}>
          <Empty
            description={
              <span>
                Nhập URL bài đăng, <code>@username</code>, từ khóa tìm kiếm ở trên hoặc bấm{' '}
                <strong>Nạp JSON</strong> để phân tích dữ liệu từ <code>threads-scraper</code>.
              </span>
            }
          />
        </Card>
      )}

      <Modal
        title="Nạp dữ liệu JSON từ threads-scraper"
        open={jsonModalOpen}
        onCancel={() => setJsonModalOpen(false)}
        onOk={handleImportRawJson}
        okText="Phân tích JSON"
        cancelText="Hủy"
        width={680}
      >
        <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
          Dán trực tiếp JSON đầu ra từ <code>omkarcloud/threads-scraper</code> (chứa <code>threads</code>,{' '}
          <code>user</code>, <code>stats</code>, <code>media</code>...):
        </Text>
        <TextArea
          rows={12}
          placeholder='{ "user": { "username": "..." }, "threads": [ ... ] }'
          value={rawJsonInput}
          onChange={(event) => setRawJsonInput(event.target.value)}
        />
      </Modal>
    </main>
  )
}
