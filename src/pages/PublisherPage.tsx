import { useState } from 'react'
import {
  App as AntdApp,
  Avatar,
  Button,
  Card,
  Checkbox,
  Input,
  Modal,
  Radio,
  Space,
  Switch,
  Tabs,
  Tag,
  Typography,
} from 'antd'
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  CheckCircleFilled,
  ClockCircleOutlined,
  CloseCircleFilled,
  FacebookFilled,
  InstagramFilled,
  LinkOutlined,
  PlusOutlined,
  RobotOutlined,
  SaveOutlined,
  SendOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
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
  followers: string
  token: string
}

const initialImages: PublishImage[] = [
  {
    id: 'headphone-main',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=85',
    title: 'Ảnh bìa sản phẩm',
  },
  {
    id: 'headphone-life',
    image: 'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=600&q=85',
    title: 'Ảnh lifestyle',
  },
  {
    id: 'headphone-detail',
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=600&q=85',
    title: 'Ảnh chi tiết',
  },
]

const mediaLibrary: PublishImage[] = [
  ...initialImages,
  {
    id: 'desk-setup',
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=600&q=85',
    title: 'Góc làm việc',
  },
  {
    id: 'wireless-earbuds',
    image: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=600&q=85',
    title: 'Tai nghe không dây',
  },
]

const accounts: PublishAccount[] = [
  {
    id: 'facebook-page',
    channel: 'Facebook',
    name: 'Page Săn Deal Thời Trang & Tech',
    handle: 'Facebook Page',
    avatar: 'ST',
    followers: '48,2K người theo dõi',
    token: 'Token live · 48,2K người theo dõi',
  },
  {
    id: 'instagram-account',
    channel: 'Instagram',
    name: '@affiliate.trend',
    handle: 'Instagram',
    avatar: 'IG',
    followers: '24,5K người theo dõi',
    token: 'Token live · 24,5K người theo dõi',
  },
  {
    id: 'threads-account',
    channel: 'Threads',
    name: '@affiliate.trend',
    handle: 'Threads',
    avatar: 'TH',
    followers: '12,8K người theo dõi',
    token: 'Token live · 12,8K người theo dõi',
  },
]

const initialCaptions: Record<Channel, string> = {
  Facebook:
    '🔥 SĂN SALE ĐÊM NAY: Tai nghe không dây chống ồn chủ động ANC siêu phẩm 2025 vừa cập bến Shopee Mall!\n\n🎧 Pin trâu 40h liên tục, bass sâu uy lực, chống ồn 98% để cafe chill nhạc không sợ ồn ào. Giá gốc 950k nay áp voucher chỉ còn 489.000đ.\n\n👉 Chốt đơn ngay kẻo hết mã giảm: https://s.shopee.vn/aff_p7x9LkQ2\n\n#SănSale #TaiNgheANC #Trending2025',
  Instagram:
    'Săn sale đêm nay 🔥 Tai nghe ANC pin 40h, bass sâu và chống ồn cực đỉnh.\n\nGiá đang tốt trên Shopee Mall — link mua ở bio ✨\n\n#SănSale #TaiNghe #TechFinds #ShopeeMall #DealHômNay',
  Threads:
    'Tai nghe ANC pin 40h mà đang còn 489k, deal này thật sự đáng lưu lại 👀 Link mình để đây nhé: https://s.shopee.vn/aff_p7x9LkQ2',
}

const channelIcon = (channel: Channel) => {
  if (channel === 'Facebook') return <FacebookFilled />
  if (channel === 'Instagram') return <InstagramFilled />
  return <span className="publisher-threads-mark">@</span>
}

export function PublisherPage() {
  const { message } = AntdApp.useApp()
  const [selectedImages, setSelectedImages] = useState(initialImages)
  const [selectedAccounts, setSelectedAccounts] = useState(accounts.map((account) => account.id))
  const [captions, setCaptions] = useState(initialCaptions)
  const [activeCaptionChannel, setActiveCaptionChannel] = useState<Channel>('Facebook')
  const [previewChannel, setPreviewChannel] = useState<Channel>('Facebook')
  const [customizeByChannel, setCustomizeByChannel] = useState(true)
  const [publishMode, setPublishMode] = useState<PublishMode>('schedule')
  const [scheduleDate, setScheduleDate] = useState('2026-11-30')
  const [scheduleTime, setScheduleTime] = useState('20:30')
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false)

  const activeAccounts = accounts.filter((account) => selectedAccounts.includes(account.id))
  const activeCaption = captions[previewChannel]
  const characterCount = captions[activeCaptionChannel].length
  const selectedIds = selectedImages.map((image) => image.id)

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

  const confirmPublish = () => {
    if (!selectedImages.length) {
      message.warning('Hãy chọn ít nhất một hình ảnh')
      return
    }
    if (!activeAccounts.length) {
      message.warning('Chọn ít nhất một kênh hoặc tài khoản đăng bài')
      return
    }
    if (publishMode === 'schedule' && (!scheduleDate || !scheduleTime)) {
      message.warning('Chọn ngày và giờ đăng bài')
      return
    }
    message.success(
      publishMode === 'schedule'
        ? `Đã lên lịch đăng trên ${activeAccounts.length} kênh`
        : `Đã gửi bài đăng đến ${activeAccounts.length} kênh`,
    )
  }

  const suggestCaptions = () => {
    setCaptions(initialCaptions)
    message.success('Đã tạo nội dung gợi ý cho Facebook, Instagram và Threads')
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
          <Tag color="green"><CheckCircleFilled /> {activeAccounts.length}/3 Kênh sẵn sàng</Tag>
          <Button icon={<ClockCircleOutlined />} onClick={() => message.info('Lịch đăng của bạn đang được cập nhật')}>
            Nhật ký đăng
          </Button>
        </div>
      </header>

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
              {accounts.map((account) => {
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
              })}
            </div>
          </Card>

          <Card className="publisher-panel" bordered={false}>
            <div className="publisher-section-heading">
              <Text strong><span className="publisher-blue">☷</span> Soạn nội dung theo kênh</Text>
              <Button type="link" icon={<RobotOutlined />} onClick={suggestCaptions}>AI viết lại Headline</Button>
            </div>
            <div className="publisher-caption-options">
              <Checkbox checked={customizeByChannel} onChange={(event) => setCustomizeByChannel(event.target.checked)}>
                Tùy chỉnh nội dung theo kênh
              </Checkbox>
              <Text type="secondary">Tự động thêm link affiliate &amp; Sub-ID</Text>
            </div>
            <Tabs
              activeKey={activeCaptionChannel}
              onChange={(key) => setActiveCaptionChannel(key as Channel)}
              items={previewTabs('caption')}
            />
            <div className="publisher-caption-tools">
              <Button size="small" type="text" onClick={() => updateCaption(activeCaptionChannel, `${captions[activeCaptionChannel]}\n#ShopeeAffiliate #DealCongNghe`)}>
                # Thêm hashtag
              </Button>
              <Tag color="blue">⊕ Chèn Sub-ID tự động</Tag>
              <Text type="secondary">{characterCount.toLocaleString('vi-VN')} / 2.200 ký tự</Text>
            </div>
            <TextArea
              className="publisher-caption-input"
              value={captions[activeCaptionChannel]}
              onChange={(event) => updateCaption(activeCaptionChannel, event.target.value)}
              autoSize={{ minRows: 7, maxRows: 12 }}
              maxLength={activeCaptionChannel === 'Threads' ? 500 : 2200}
              showCount={false}
            />
            <div className="publisher-ai-tip">
              <RobotOutlined />
              <span>
                <strong>Hỗ trợ thuật toán đa kênh thông minh</strong>
                Instagram không cho click link trong caption. Hệ thống sẽ tự động gắn link vào Bio &amp; tạo sticker link cho Story trong phiên đăng này.
              </span>
            </div>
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
            <article className={`publisher-post-card publisher-post-${previewChannel.toLowerCase()}`}>
              <header className="publisher-post-author">
                <Avatar className={`publisher-avatar publisher-avatar-${previewChannel.toLowerCase()}`}>
                  {previewChannel === 'Facebook' ? 'ST' : previewChannel === 'Instagram' ? 'IG' : 'TH'}
                </Avatar>
                <div>
                  <Text strong>{previewChannel === 'Facebook' ? 'Săn Deal Thời Trang & Tech' : previewChannel === 'Instagram' ? '@affiliate.trend' : '@affiliate.trend'}</Text>
                  <div className="publisher-post-subtitle">
                    Dự kiến: {publishMode === 'schedule' ? `${scheduleDate.split('-').reverse().join('/')} · ${scheduleTime}` : 'Đăng ngay'}
                    {previewChannel === 'Facebook' && <CheckCircleFilled />}
                  </div>
                </div>
                <Text type="secondary">•••</Text>
              </header>
              <div className="publisher-post-copy">
                {customizeByChannel ? activeCaption : captions.Facebook}
                {previewChannel === 'Instagram' && <div className="publisher-bio-note">🔗 Link mua hàng đã được thêm vào bio</div>}
              </div>
              <div className={`publisher-post-images count-${Math.min(selectedImages.length, 4)}`}>
                {selectedImages.slice(0, 4).map((image, index) => (
                  <div className={`publisher-post-image image-${index + 1}`} key={image.id}>
                    <img src={image.image} alt={image.title} />
                    {index === 3 && selectedImages.length > 4 && <span>+{selectedImages.length - 4}</span>}
                  </div>
                ))}
              </div>
              <div className="publisher-product-attachment">
                <div className="publisher-product-mini">
                  <img src={initialImages[0].image} alt="Tai nghe không dây ANC" />
                  <div>
                    <Tag color="red">SHOPEE MALL · FLASH DEAL</Tag>
                    <Text strong>Tai nghe không dây ANC 40H High Sound</Text>
                    <div><strong>489.000đ</strong><del>950.000đ</del></div>
                  </div>
                </div>
                <Button type="primary" size="small" icon={<LinkOutlined />}>Mua ngay</Button>
              </div>
              <div className="publisher-post-reactions">
                <span>🔵 ❤️ 1,2K thích</span>
                <span>84 bình luận · 102 chia sẻ</span>
              </div>
              <div className="publisher-post-actions">
                <span>♡ Thích</span><span>▢ Bình luận</span><span>♧ Chia sẻ</span>
              </div>
            </article>
          </Card>

          <Card className="publisher-panel publisher-auto-settings" bordered={false}>
            <div className="publisher-section-heading">
              <Text strong><ThunderboltOutlined /> Đồ dùng thích ứng kênh tự động</Text>
            </div>
            <div className="publisher-channel-settings">
              <div><FacebookFilled /><strong>Facebook Post</strong><span>Giữ tối đa 100% · Link trực tiếp</span></div>
              <div><InstagramFilled /><strong>Instagram Feed</strong><span>Tự tạo Bio Link + Story</span></div>
              <div><span className="publisher-threads-mark">@</span><strong>Threads Feed</strong><span>Rút gọn 280 ký tự</span></div>
            </div>
          </Card>
        </section>
      </div>

      <footer className="publisher-footer">
        <Button icon={<SaveOutlined />} onClick={() => message.success('Đã lưu bản nháp')}>Lưu bản nháp</Button>
        <Button type="primary" icon={<SendOutlined />} onClick={confirmPublish}>
          {publishMode === 'schedule' ? `Xác nhận Lên lịch đăng (${activeAccounts.length} Kênh) →` : `Xác nhận Đăng ngay (${activeAccounts.length} Kênh) →`}
        </Button>
      </footer>

      <Modal
        title="Chọn Media từ thư viện"
        open={mediaPickerOpen}
        onCancel={() => setMediaPickerOpen(false)}
        footer={<Button onClick={() => setMediaPickerOpen(false)}>Hoàn tất</Button>}
      >
        <div className="publisher-media-picker">
          {mediaLibrary.map((image) => {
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
