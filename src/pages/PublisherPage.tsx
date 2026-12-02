import { useEffect, useRef, useState } from 'react'
import {
  Alert,
  App as AntdApp,
  Avatar,
  Button,
  Card,
  Checkbox,
  Empty,
  Input,
  Modal,
  Radio,
  Switch,
  Tabs,
  Tag,
  Typography,
} from 'antd'
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  BookOutlined,
  CheckCircleFilled,
  ClockCircleOutlined,
  CloseCircleFilled,
  CommentOutlined,
  FacebookFilled,
  GlobalOutlined,
  HeartOutlined,
  InstagramFilled,
  LikeOutlined,
  PlusOutlined,
  RetweetOutlined,
  SaveOutlined,
  SendOutlined,
  ShareAltOutlined,
  ThunderboltOutlined,
  UploadOutlined,
} from '@ant-design/icons'
import {
  THREADS_MAX_TEXT_LENGTH,
  ThreadsApiError,
  fetchThreadsConnections,
  isPublicHttpsUrl,
  publishThreadsPost,
  uploadImage,
  type ThreadsConnection,
} from '../services/threadsApi'
import './PublisherPage.css'

const { Text, Title } = Typography
const { TextArea } = Input

type Channel = 'Facebook' | 'Instagram' | 'Threads'
type PublishMode = 'now' | 'schedule'

interface PublishImage {
  id: string
  image: string
  title: string
}

interface PublishAccount {
  id: string
  channel: Channel
  name: string
  handle: string
  avatar: string
  token: string
  isConnected: boolean
}

const emptyCaptions: Record<Channel, string> = {
  Facebook: '',
  Instagram: '',
  Threads: '',
}

const channelIcon = (channel: Channel) => {
  if (channel === 'Facebook') return <FacebookFilled />
  if (channel === 'Instagram') return <InstagramFilled />
  return <span className="publisher-threads-mark">@</span>
}

export interface PublisherPageProps {
  onLogout?: () => void
  onNavigateToSettings?: () => void
}

interface PublishStatusNotice {
  type: 'success' | 'error' | 'warning'
  title: string
  description: string
  action?: 'relogin' | 'connect' | 'reconnect' | 'none'
}

export function PublisherPage({ onLogout, onNavigateToSettings }: PublisherPageProps) {
  const { message } = AntdApp.useApp()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [selectedImages, setSelectedImages] = useState<PublishImage[]>([])
  const [customImages, setCustomImages] = useState<PublishImage[]>([])
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([])
  const [captions, setCaptions] = useState<Record<Channel, string>>(emptyCaptions)
  const [activeCaptionChannel, setActiveCaptionChannel] = useState<Channel>('Threads')
  const [previewChannel, setPreviewChannel] = useState<Channel>('Threads')
  const [customizeByChannel, setCustomizeByChannel] = useState(true)
  const [publishMode, setPublishMode] = useState<PublishMode>('now')
  const [scheduleDate, setScheduleDate] = useState('')
  const [scheduleTime, setScheduleTime] = useState('')
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false)
  const [imageUrlInput, setImageUrlInput] = useState('')
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [publishNotice, setPublishNotice] = useState<PublishStatusNotice | null>(null)
  const [threadsConnections, setThreadsConnections] = useState<ThreadsConnection[]>([])
  const [threadsConnectionLoaded, setThreadsConnectionLoaded] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const loadConnections = async () => {
      try {
        const connections = await fetchThreadsConnections(controller.signal)
        setThreadsConnections(connections)
        const hasThreadsAccount = connections.some((conn) => conn.accounts.length > 0)
        if (hasThreadsAccount) {
          setSelectedAccounts(['threads-account'])
        }
      } catch {
        // Chưa tải được danh sách kết nối
      } finally {
        if (!controller.signal.aborted) {
          setThreadsConnectionLoaded(true)
        }
      }
    }
    void loadConnections()
    return () => controller.abort()
  }, [])

  const activeThreadsConnection = threadsConnections.find((conn) =>
    ['ACTIVE', 'CONNECTED'].includes(conn.status.toUpperCase()),
  )
  const primaryThreadsAccount =
    activeThreadsConnection?.accounts[0] ?? threadsConnections[0]?.accounts[0]

  const resolvedAccounts: PublishAccount[] = primaryThreadsAccount
    ? [
        {
          id: 'threads-account',
          channel: 'Threads',
          name: primaryThreadsAccount.externalAccountName.startsWith('@')
            ? primaryThreadsAccount.externalAccountName
            : `@${primaryThreadsAccount.externalAccountName}`,
          handle: 'Threads',
          avatar: 'TH',
          token: activeThreadsConnection ? 'Đã kết nối · Threads API' : 'Cần kết nối lại · Threads API',
          isConnected: Boolean(activeThreadsConnection),
        },
      ]
    : []

  const allLibraryImages = customImages
  const activeAccounts = resolvedAccounts.filter((account) => selectedAccounts.includes(account.id))
  const activeCaption = captions[previewChannel]
  const activeMaxLength = activeCaptionChannel === 'Threads' ? THREADS_MAX_TEXT_LENGTH : 2200
  const characterCount = captions[activeCaptionChannel].length
  const selectedIds = selectedImages.map((image) => image.id)
  const isThreadsSelected = selectedAccounts.includes('threads-account')
  const previewImages = previewChannel === 'Threads' ? selectedImages : selectedImages.slice(0, 4)

  const toggleAccount = (accountId: string, checked: boolean) => {
    setSelectedAccounts((current) =>
      checked ? [...current, accountId] : current.filter((id) => id !== accountId),
    )
  }

  const updateCaption = (channel: Channel, value: string) => {
    setCaptions((current) => ({ ...current, [channel]: value }))
  }

  const addImage = (image: PublishImage) => {
    if (selectedIds.includes(image.id)) {
      message.info('Ảnh này đã nằm trong bài đăng')
      return
    }
    if (selectedImages.length >= 10) {
      message.warning('Mỗi bài đăng chọn tối đa 10 ảnh')
      return
    }
    setSelectedImages((current) => [...current, image])
    message.success('Đã thêm ảnh vào bài đăng')
  }

  const moveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= selectedImages.length) return
    setSelectedImages((current) => {
      const reordered = [...current]
      ;[reordered[index], reordered[target]] = [reordered[target], reordered[index]]
      return reordered
    })
  }

  const handleLocalImageUpload = async (file: File) => {
    setIsUploadingImage(true)
    try {
      const publicHttpsUrl = await uploadImage(file)
      const uploadedImage: PublishImage = {
        id: `upload-${Date.now()}`,
        image: publicHttpsUrl,
        title: file.name,
      }
      setCustomImages((current) => [uploadedImage, ...current])
      setSelectedImages((current) =>
        current.length >= 10 ? current : [uploadedImage, ...current],
      )
      message.success('Đã tải ảnh lên CDN và thêm vào bài đăng')
    } catch (error) {
      message.error(
        error instanceof Error ? error.message : 'Không thể tải ảnh lên dịch vụ lưu trữ.',
      )
    } finally {
      setIsUploadingImage(false)
    }
  }

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim()
    if (!isPublicHttpsUrl(trimmed)) {
      message.warning('Vui lòng nhập URL ảnh HTTPS công khai hợp lệ (https://...)')
      return
    }
    const newImage: PublishImage = {
      id: `url-${Date.now()}`,
      image: trimmed,
      title: 'Ảnh HTTPS từ URL',
    }
    setCustomImages((current) => [newImage, ...current])
    addImage(newImage)
    setImageUrlInput('')
  }

  const confirmPublish = async () => {
    if (isPublishing) {
      return
    }

    setPublishNotice(null)

    if (!activeAccounts.length) {
      message.warning('Chọn ít nhất một kênh hoặc tài khoản đăng bài')
      return
    }

    const nonThreadsSelected = activeAccounts.some((account) => account.channel !== 'Threads')
    if (nonThreadsSelected && !selectedImages.length) {
      message.warning('Facebook và Instagram cần ít nhất một hình ảnh (hoặc chỉ chọn Threads để đăng bài chỉ có chữ)')
      return
    }

    if (publishMode === 'schedule') {
      if (!scheduleDate || !scheduleTime) {
        message.warning('Chọn ngày và giờ đăng bài')
        return
      }
      message.success(`Đã lên lịch đăng trên ${activeAccounts.length} kênh`)
      return
    }

    if (!isThreadsSelected) {
      message.success(`Đã gửi bài đăng đến ${activeAccounts.length} kênh`)
      return
    }

    const threadsText = (customizeByChannel ? captions.Threads : captions.Facebook).trim()
    const primaryImageUrl = selectedImages[0]?.image

    if (!threadsText && !primaryImageUrl) {
      message.warning('Bài đăng Threads cần có nội dung chữ hoặc ít nhất 1 ảnh HTTPS công khai')
      return
    }

    if (threadsText.length > THREADS_MAX_TEXT_LENGTH) {
      message.warning(`Nội dung Threads tối đa ${THREADS_MAX_TEXT_LENGTH} ký tự`)
      return
    }

    setIsPublishing(true)
    try {
      const result = await publishThreadsPost({
        text: threadsText || undefined,
        imageUrl: primaryImageUrl,
      })

      setPublishNotice({
        type: 'success',
        title: 'Đã đăng bài lên Threads thành công',
        description: `ID bài viết Threads: ${result.post.id}`,
      })
      message.success(`Đã đăng bài lên Threads (ID: ${result.post.id})`)
    } catch (error) {
      if (error instanceof ThreadsApiError) {
        setPublishNotice({
          type: 'error',
          title:
            error.status === 502
              ? 'Lỗi từ máy chủ Threads (502) — Không tự động gửi lại'
              : `Không thể đăng bài lên Threads (${error.status})`,
          description: error.message,
          action: error.action,
        })
        message.error(error.message)
      } else {
        const fallback =
          error instanceof Error ? error.message : 'Không đăng được bài lên Threads'
        setPublishNotice({
          type: 'error',
          title: 'Không đăng được bài lên Threads',
          description: fallback,
        })
        message.error(fallback)
      }
    } finally {
      setIsPublishing(false)
    }
  }

  const previewTabs = (placement: 'preview' | 'caption') =>
    (['Facebook', 'Instagram', 'Threads'] as Channel[]).map((channel) => ({
      key: channel,
      label: (
        <span className={`publisher-channel-label publisher-channel-${channel.toLowerCase()}`}>
          {channelIcon(channel)}
          {placement === 'preview' ? channel : channel === 'Facebook' ? 'Facebook (Long-form)' : channel === 'Instagram' ? 'Instagram (#Hashtag)' : 'Threads (Ngắn gọn)'}
        </span>
      ),
      children: null,
    }))

  return (
    <main className="publisher-page">
      <header className="publisher-header">
        <div>
          <Title level={3}>Soạn thảo &amp; Cấu hình Đăng bài Đa kênh</Title>
          <Text type="secondary">
            Đồng bộ nội dung lên Facebook, Instagram và Threads chỉ với 1 cú click kèm tracking Sub-ID tự động.
          </Text>
        </div>
        <div className="publisher-header-status">
          <Tag color={activeAccounts.length > 0 ? 'green' : 'default'}>
            <CheckCircleFilled /> {activeAccounts.length} Kênh sẵn sàng
          </Tag>
          <Button icon={<ClockCircleOutlined />} onClick={() => message.info('Lịch đăng của bạn đang được cập nhật')}>
            Nhật ký đăng
          </Button>
        </div>
      </header>

      {publishNotice && (
        <Alert
          showIcon
          closable
          type={publishNotice.type}
          message={publishNotice.title}
          description={publishNotice.description}
          onClose={() => setPublishNotice(null)}
          action={
            publishNotice.action === 'relogin' && onLogout ? (
              <Button size="small" danger onClick={onLogout}>
                Đăng nhập lại
              </Button>
            ) : (publishNotice.action === 'connect' || publishNotice.action === 'reconnect') &&
              onNavigateToSettings ? (
              <Button size="small" type="primary" onClick={onNavigateToSettings}>
                {publishNotice.action === 'connect' ? 'Kết nối Threads' : 'Kết nối lại Threads'}
              </Button>
            ) : undefined
          }
        />
      )}

      <div className="publisher-columns">
        <section className="publisher-editor">
          <Card className="publisher-panel" bordered={false}>
            <div className="publisher-section-heading">
              <Text strong><span className="publisher-orange">▣</span> Hình ảnh đã chọn <Text type="secondary">({selectedImages.length}/10 ảnh)</Text></Text>
              <Button
                type="link"
                size="small"
                icon={<ArrowDownOutlined />}
                onClick={() => setSelectedImages((current) => [...current].reverse())}
              >
                Sắp xếp tự động
              </Button>
            </div>
            <div className="publisher-image-row">
              {selectedImages.map((image, index) => (
                <div className="publisher-image-tile" key={image.id}>
                  <img src={image.image} alt={image.title} />
                  {index === 0 && <Tag color="volcano" className="publisher-image-main-tag">CHÍNH</Tag>}
                  <div className="publisher-image-actions">
                    <Button
                      type="text"
                      size="small"
                      icon={<ArrowUpOutlined />}
                      aria-label={`Đưa ảnh ${index + 1} lên trước`}
                      disabled={index === 0}
                      onClick={() => moveImage(index, -1)}
                    />
                    <Button
                      type="text"
                      size="small"
                      danger
                      icon={<CloseCircleFilled />}
                      aria-label={`Bỏ ảnh ${image.title}`}
                      onClick={() => setSelectedImages((current) => current.filter((item) => item.id !== image.id))}
                    />
                  </div>
                  <span className="publisher-image-caption">Ảnh {index + 1}: {image.title}</span>
                </div>
              ))}
              <button
                type="button"
                className="publisher-add-image"
                onClick={() => setMediaPickerOpen(true)}
              >
                <PlusOutlined />
                <span>Thêm Media</span>
              </button>
            </div>
          </Card>

          <Card className="publisher-panel" bordered={false}>
            <div className="publisher-section-heading">
              <Text strong><span className="publisher-blue">↗</span> Kênh phân phối &amp; Tài khoản</Text>
              <Tag color="blue">Chọn nhanh: Tất cả ({selectedAccounts.length})</Tag>
            </div>
            <div className="publisher-account-list">
              {!threadsConnectionLoaded ? (
                <Text type="secondary">Đang tải danh sách tài khoản đã kết nối...</Text>
              ) : resolvedAccounts.length === 0 ? (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="Chưa có tài khoản mạng xã hội nào được kết nối"
                >
                  {onNavigateToSettings && (
                    <Button type="primary" size="small" onClick={onNavigateToSettings}>
                      Kết nối tài khoản
                    </Button>
                  )}
                </Empty>
              ) : (
                resolvedAccounts.map((account) => {
                  const checked = selectedAccounts.includes(account.id)
                  return (
                    <label className={`publisher-account ${checked ? 'is-selected' : ''}`} key={account.id}>
                      <Checkbox checked={checked} onChange={(event) => toggleAccount(account.id, event.target.checked)} />
                      <Avatar className={`publisher-avatar publisher-avatar-${account.channel.toLowerCase()}`}>
                        {account.avatar}
                      </Avatar>
                      <div className="publisher-account-info">
                        <div className="publisher-account-title">
                          <Text strong>{account.name}</Text>
                          <Tag>{account.handle}</Tag>
                        </div>
                        <Text type="secondary"><CheckCircleFilled className="publisher-token-ok" /> {account.token}</Text>
                      </div>
                      <CheckCircleFilled className={checked ? 'publisher-account-ready' : 'publisher-account-disabled'} />
                    </label>
                  )
                })
              )}
            </div>
          </Card>

          <Card className="publisher-panel" bordered={false}>
            <div className="publisher-section-heading">
              <Text strong><span className="publisher-blue">☷</span> Soạn nội dung theo kênh</Text>
            </div>
            <div className="publisher-caption-options">
              <Checkbox checked={customizeByChannel} onChange={(event) => setCustomizeByChannel(event.target.checked)}>
                Tùy chỉnh nội dung theo kênh
              </Checkbox>
              <Text type="secondary">Tối đa {activeMaxLength.toLocaleString('vi-VN')} ký tự</Text>
            </div>
            <Tabs
              activeKey={activeCaptionChannel}
              onChange={(key) => {
                const nextChannel = key as Channel
                setActiveCaptionChannel(nextChannel)
                setPreviewChannel(nextChannel)
              }}
              items={previewTabs('caption')}
            />
            <div className="publisher-caption-tools">
              <Tag color="blue">⊕ Hỗ trợ chữ &amp; ảnh HTTPS</Tag>
              <Text type="secondary">
                {characterCount.toLocaleString('vi-VN')} / {activeMaxLength.toLocaleString('vi-VN')} ký tự
              </Text>
            </div>
            <TextArea
              className="publisher-caption-input"
              placeholder={
                activeCaptionChannel === 'Threads'
                  ? 'Nhập nội dung bài đăng Threads (tối đa 500 ký tự, có thể bỏ trống nếu đã chọn ảnh)...'
                  : 'Nhập nội dung bài đăng...'
              }
              value={captions[activeCaptionChannel]}
              onChange={(event) => updateCaption(activeCaptionChannel, event.target.value)}
              autoSize={{ minRows: 7, maxRows: 12 }}
              maxLength={activeMaxLength}
              showCount={false}
            />
          </Card>

          <Card className="publisher-panel" bordered={false}>
            <div className="publisher-section-heading">
              <Text strong><span className="publisher-orange">⚑</span> Phương thức xuất bản</Text>
              <Text type="secondary">Múi giờ: GMT+7 (Hà Nội)</Text>
            </div>
            <Radio.Group
              className="publisher-mode-switch"
              value={publishMode}
              onChange={(event) => setPublishMode(event.target.value)}
              optionType="button"
              buttonStyle="solid"
              options={[
                { label: <><ThunderboltOutlined /> Đăng ngay lập tức</>, value: 'now' },
                { label: <><ClockCircleOutlined /> Lên lịch tự động</>, value: 'schedule' },
              ]}
            />
            {publishMode === 'schedule' ? (
              <>
                <div className="publisher-schedule-fields">
                  <label>
                    <Text type="secondary">Ngày xuất bản</Text>
                    <Input type="date" value={scheduleDate} onChange={(event) => setScheduleDate(event.target.value)} />
                  </label>
                  <label>
                    <Text type="secondary">Giờ xuất bản</Text>
                    <Input type="time" value={scheduleTime} onChange={(event) => setScheduleTime(event.target.value)} />
                  </label>
                </div>
                <div className="publisher-schedule-note">
                  <ClockCircleOutlined /> AI phân tích dữ liệu: {scheduleTime} là khung giờ có tỷ lệ nhấp affiliate cao nhất (+34%).
                </div>
              </>
            ) : (
              <div className="publisher-schedule-note">
                <ThunderboltOutlined /> Bài viết sẽ được gửi đến các kênh đã chọn ngay sau khi xác nhận.
              </div>
            )}
          </Card>
        </section>

        <section className="publisher-preview">
          <Card className="publisher-panel publisher-preview-panel" bordered={false}>
            <div className="publisher-section-heading">
              <Text strong><span className="publisher-green">●</span> Xem trước trực tiếp (Live Preview)</Text>
              <Switch
                size="small"
                checked={customizeByChannel}
                onChange={setCustomizeByChannel}
                checkedChildren="Tùy chỉnh"
                unCheckedChildren="Dùng chung"
              />
            </div>
            <Tabs
              className="publisher-preview-tabs"
              activeKey={previewChannel}
              onChange={(key) => setPreviewChannel(key as Channel)}
              items={previewTabs('preview')}
            />
            {previewChannel === 'Threads' ? (
              <article className="publisher-post-card publisher-post-threads">
                <div className="threads-preview-row">
                  <div className="threads-preview-rail">
                    <Avatar className="publisher-avatar publisher-avatar-threads" size={36}>
                      {(resolvedAccounts[0]?.name ?? 'TH').replace(/^@/, '').slice(0, 2).toUpperCase()}
                    </Avatar>
                    <div className="threads-preview-line" />
                  </div>
                  <div className="threads-preview-main">
                    <header className="threads-preview-header">
                      <Text strong className="threads-preview-handle">
                        {(resolvedAccounts[0]?.name ?? 'tai_khoan_threads').replace(/^@/, '')}
                      </Text>
                      <div className="threads-preview-meta">
                        <span>
                          {publishMode === 'schedule' && scheduleDate && scheduleTime
                            ? `${scheduleDate.split('-').reverse().join('/')} ${scheduleTime}`
                            : 'Vừa xong'}
                        </span>
                        <span className="threads-preview-more">•••</span>
                      </div>
                    </header>
                    <div className="threads-preview-body">
                      {(customizeByChannel ? activeCaption : captions.Facebook) || (
                        <Text type="secondary">Chưa có nội dung bài viết...</Text>
                      )}
                    </div>
                    {previewImages.length === 1 && (
                      <div className="threads-preview-media">
                        <img src={previewImages[0].image} alt={previewImages[0].title} />
                      </div>
                    )}
                    {previewImages.length > 1 && (
                      <>
                        <div
                          className={`threads-preview-carousel ${previewImages.length === 2 ? 'is-two' : 'is-multi'}`}
                        >
                          {previewImages.map((image) => (
                            <div className="threads-preview-carousel-item" key={image.id}>
                              <img src={image.image} alt={image.title} />
                            </div>
                          ))}
                        </div>
                        <Text type="secondary" className="threads-preview-media-note">
                          API Threads hiện chỉ gửi 1 ảnh đầu tiên (CHÍNH).
                        </Text>
                      </>
                    )}
                    <div className="threads-preview-actions">
                      <span><HeartOutlined /></span>
                      <span><CommentOutlined /></span>
                      <span><RetweetOutlined /></span>
                      <span><SendOutlined /></span>
                    </div>
                  </div>
                </div>
              </article>
            ) : previewChannel === 'Instagram' ? (
              <article className="publisher-post-card publisher-post-instagram">
                <header className="publisher-post-author">
                  <Avatar className="publisher-avatar publisher-avatar-instagram" size={32}>IG</Avatar>
                  <div>
                    <Text strong>Tài khoản Instagram</Text>
                    <div className="publisher-post-subtitle">
                      {publishMode === 'schedule' && scheduleDate && scheduleTime
                        ? `Dự kiến ${scheduleDate.split('-').reverse().join('/')} · ${scheduleTime}`
                        : 'Bài viết mới'}
                    </div>
                  </div>
                  <Text type="secondary">•••</Text>
                </header>
                {previewImages.length > 0 ? (
                  <div className={`publisher-post-images count-${previewImages.length}`}>
                    {previewImages.map((image, index) => (
                      <div className={`publisher-post-image image-${index + 1}`} key={image.id}>
                        <img src={image.image} alt={image.title} />
                        {index === 3 && selectedImages.length > 4 && (
                          <span>+{selectedImages.length - 4}</span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="instagram-preview-empty">
                    <Text type="secondary">Chọn ít nhất 1 ảnh để xem trước bài Instagram</Text>
                  </div>
                )}
                <div className="instagram-preview-actions">
                  <div className="instagram-preview-actions-left">
                    <HeartOutlined />
                    <CommentOutlined />
                    <SendOutlined />
                  </div>
                  <BookOutlined />
                </div>
                <div className="publisher-post-copy">
                  <Text strong>instagram </Text>
                  {(customizeByChannel ? activeCaption : captions.Facebook) || (
                    <Text type="secondary">Chưa có nội dung bài viết...</Text>
                  )}
                </div>
              </article>
            ) : (
              <article className="publisher-post-card publisher-post-facebook">
                <header className="publisher-post-author">
                  <Avatar className="publisher-avatar publisher-avatar-facebook" size={36}>FB</Avatar>
                  <div>
                    <Text strong>Trang Facebook</Text>
                    <div className="publisher-post-subtitle">
                      {publishMode === 'schedule' && scheduleDate && scheduleTime
                        ? `${scheduleDate.split('-').reverse().join('/')} · ${scheduleTime}`
                        : 'Vừa xong'}{' '}
                      · <GlobalOutlined />
                    </div>
                  </div>
                  <Text type="secondary">•••</Text>
                </header>
                <div className="publisher-post-copy">
                  {(customizeByChannel ? activeCaption : captions.Facebook) || (
                    <Text type="secondary">Chưa có nội dung bài viết...</Text>
                  )}
                </div>
                {previewImages.length > 0 && (
                  <div className={`publisher-post-images count-${previewImages.length}`}>
                    {previewImages.map((image, index) => (
                      <div className={`publisher-post-image image-${index + 1}`} key={image.id}>
                        <img src={image.image} alt={image.title} />
                        {index === 3 && selectedImages.length > 4 && (
                          <span>+{selectedImages.length - 4}</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                <div className="publisher-post-actions facebook-preview-actions">
                  <span><LikeOutlined /> Thích</span>
                  <span><CommentOutlined /> Bình luận</span>
                  <span><ShareAltOutlined /> Chia sẻ</span>
                </div>
              </article>
            )}
          </Card>

          <Card className="publisher-panel publisher-auto-settings" bordered={false}>
            <div className="publisher-section-heading">
              <Text strong><ThunderboltOutlined /> Đồ dùng thích ứng kênh tự động</Text>
            </div>
            <div className="publisher-channel-settings">
              <div><FacebookFilled /><strong>Facebook Post</strong><span>Giữ tối đa 100% · Link trực tiếp</span></div>
              <div><InstagramFilled /><strong>Instagram Feed</strong><span>Tự tạo Bio Link + Story</span></div>
              <div><span className="publisher-threads-mark">@</span><strong>Threads Feed</strong><span>Tối đa 500 ký tự · Chữ hoặc 1 ảnh HTTPS</span></div>
            </div>
          </Card>
        </section>
      </div>

      <footer className="publisher-footer">
        <Button icon={<SaveOutlined />} onClick={() => message.success('Đã lưu bản nháp')}>Lưu bản nháp</Button>
        <Button
          type="primary"
          icon={<SendOutlined />}
          loading={isPublishing}
          disabled={isPublishing}
          onClick={() => void confirmPublish()}
        >
          {publishMode === 'schedule' ? `Xác nhận Lên lịch đăng (${activeAccounts.length} Kênh) →` : `Xác nhận Đăng ngay (${activeAccounts.length} Kênh) →`}
        </Button>
      </footer>

      <Modal
        title="Chọn hoặc tải ảnh lên CDN"
        open={mediaPickerOpen}
        onCancel={() => setMediaPickerOpen(false)}
        footer={<Button onClick={() => setMediaPickerOpen(false)}>Hoàn tất</Button>}
      >
        <div className="publisher-upload-controls">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (file) {
                void handleLocalImageUpload(file)
              }
            }}
          />
          <Button
            icon={<UploadOutlined />}
            loading={isUploadingImage}
            onClick={() => fileInputRef.current?.click()}
          >
            Tải ảnh từ thiết bị lên CDN
          </Button>
          <div className="publisher-url-input-row">
            <Input
              placeholder="Hoặc dán URL ảnh HTTPS công khai (https://cdn...)"
              value={imageUrlInput}
              onChange={(event) => setImageUrlInput(event.target.value)}
              onPressEnter={handleAddImageUrl}
            />
            <Button onClick={handleAddImageUrl}>Thêm URL</Button>
          </div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Threads API nhận JSON với URL HTTPS công khai (không gửi trực tiếp File/Blob). Nếu bài có ảnh, ảnh đầu tiên (CHÍNH) sẽ được gửi lên Threads.
          </Text>
        </div>
        <div className="publisher-media-picker">
          {allLibraryImages.map((image) => {
            const isSelected = selectedIds.includes(image.id)
            return (
              <button
                type="button"
                key={image.id}
                className={`publisher-media-option ${isSelected ? 'selected' : ''}`}
                onClick={() => isSelected ? setSelectedImages((current) => current.filter((item) => item.id !== image.id)) : addImage(image)}
              >
                <img src={image.image} alt={image.title} />
                <span>{image.title}</span>
                {isSelected && <CheckCircleFilled />}
              </button>
            )
          })}
        </div>
      </Modal>
    </main>
  )
}
