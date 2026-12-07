import { useState } from 'react'
import {
  App as AntdApp,
  Button,
  Card,
  Checkbox,
  Input,
  InputNumber,
  Modal,
  Progress,
  Radio,
  Select,
  Space,
  Steps,
  Tag,
  Typography,
} from 'antd'
import {
  ArrowLeftOutlined,
  ArrowRightOutlined,
  CheckOutlined,
  LinkOutlined,
  ReloadOutlined,
  SaveOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import hangerTemplateImage from '../assets/media-template-hanger.png'
import jacketTemplateImage from '../assets/media-template-jacket.png'
import standingTemplateImage from '../assets/media-template-standing.png'
import walkingTemplateImage from '../assets/media-template-walking.png'
import { saveRenderedImages } from '../services/renderedMedia'
import type { RenderProductPrefill } from '../types/renderProduct'
import './RenderProductPage.css'

const { Text, Title } = Typography
const { TextArea } = Input

interface RenderSourcePhoto {
  id: string
  label: string
  color: string
  imageUrl?: string
}

const workflowSteps = [
  { title: 'Sản phẩm & ảnh nguồn', description: 'Đang thực hiện' },
  { title: 'Chọn ảnh mẫu', description: 'Chọn phong cách' },
  { title: 'Prompt & cấu hình', description: 'Thiết lập đầu ra' },
  { title: 'Render & duyệt', description: 'Hoàn tất ảnh' },
]

const sourcePhotos: RenderSourcePhoto[] = [
  { id: 'photo-1', label: 'Nền trắng', color: '#f2e3d6' },
  { id: 'photo-2', label: 'Nền trắng', color: '#e8d4c4' },
  { id: 'photo-3', label: 'Đời thực', color: '#c9d8c5' },
  { id: 'photo-4', label: 'Có logo', color: '#d8c9e0' },
  { id: 'photo-5', label: 'Đời thực', color: '#e6d8a8' },
  { id: 'photo-6', label: 'Đời thực', color: '#bfd8e8' },
  { id: 'photo-7', label: 'Nền trắng', color: '#f0c2c2' },
  { id: 'photo-8', label: 'Có logo', color: '#d3e0b0' },
]

const imageStyles = [
  { id: 'clean', name: 'Nền trắng sạch', description: 'Làm nổi bật sản phẩm, dễ tách nền', image: hangerTemplateImage, color: '#f5f2ec' },
  { id: 'lifestyle', name: 'Đời thực', description: 'Bối cảnh tự nhiên, gần gũi', image: walkingTemplateImage, color: '#e5eee4' },
  { id: 'studio', name: 'Studio cao cấp', description: 'Ánh sáng mềm, cảm giác premium', image: standingTemplateImage, color: '#e9e5f1' },
  { id: 'brand', name: 'Có logo', description: 'Giữ nhận diện thương hiệu', image: jacketTemplateImage, color: '#f6e5e0' },
]

const availableLinks = [
  { name: 'Kéo cắt cành inox', url: 'shopee.vn/keo-cat-canh-inox-i.1234.5678' },
  { name: 'Bộ dụng cụ tỉa cành', url: 'shopee.vn/bo-dung-cu-tia-canh-i.2345.6789' },
  { name: 'Chậu nhựa treo ban công', url: 'shopee.vn/chau-nhua-treo-ban-cong-i.3456.7890' },
]

interface RenderResult {
  id: string
  image: string
  approved: boolean
}

const formatCurrency = (value: number) => `${new Intl.NumberFormat('vi-VN').format(value)}₫`

interface RenderProductPageProps {
  initialProduct?: RenderProductPrefill | null
}

export function RenderProductPage({ initialProduct = null }: RenderProductPageProps) {
  const { message } = AntdApp.useApp()
  const [step, setStep] = useState(0)
  const [productUrl, setProductUrl] = useState(initialProduct?.url ?? availableLinks[0].url)
  const [productName, setProductName] = useState(initialProduct?.name ?? 'Kéo cắt cành inox')
  const [linkPickerOpen, setLinkPickerOpen] = useState(false)
  const [selectedPhotos, setSelectedPhotos] = useState(
    initialProduct?.images.length
      ? initialProduct.images.map((_, index) => `product-source-${index}`)
      : ['photo-1', 'photo-3', 'photo-6'],
  )
  const [selectedStyle, setSelectedStyle] = useState('clean')
  const [prompt, setPrompt] = useState(
    initialProduct
      ? `Tạo ảnh sản phẩm ${initialProduct.name} sắc nét, ánh sáng tự nhiên, giữ nguyên hình dáng và chi tiết sản phẩm.`
      : 'Tạo ảnh sản phẩm kéo cắt cành inox sắc nét, chất liệu thép không gỉ, ánh sáng tự nhiên, giữ nguyên hình dáng và chi tiết sản phẩm.',
  )
  const [aspectRatio, setAspectRatio] = useState('4:5')
  const [quality, setQuality] = useState('standard')
  const [imageCount, setImageCount] = useState(4)
  const [isLoadingProduct, setIsLoadingProduct] = useState(false)
  const [isRendering, setIsRendering] = useState(false)
  const [progress, setProgress] = useState(0)
  const [results, setResults] = useState<RenderResult[]>([])

  const currentStyle = imageStyles.find((style) => style.id === selectedStyle) ?? imageStyles[0]
  const productSourcePhotos: RenderSourcePhoto[] = initialProduct?.images.length
    ? initialProduct.images.map((imageUrl, index) => ({
        id: `product-source-${index}`,
        label: `Ảnh sản phẩm ${index + 1}`,
        color: '#f2e3d6',
        imageUrl,
      }))
    : sourcePhotos
  const productImageUrl = initialProduct?.imageUrl ?? initialProduct?.images[0]

  const loadProduct = () => {
    if (!productUrl.trim()) {
      message.warning('Vui lòng nhập link sản phẩm Shopee')
      return
    }

    setIsLoadingProduct(true)
    window.setTimeout(() => {
      const selectedLink = availableLinks.find((link) => link.url === productUrl)
      setProductName(selectedLink?.name ?? 'Sản phẩm Shopee')
      setSelectedPhotos(['photo-1', 'photo-3', 'photo-6'])
      setIsLoadingProduct(false)
      message.success('Đã lấy thông tin và 8 ảnh sản phẩm')
    }, 650)
  }

  const continueWorkflow = () => {
    if (step === 0) {
      if (!selectedPhotos.length) {
        message.warning('Chọn ít nhất một ảnh nguồn để tiếp tục')
        return
      }
      setStep(1)
      return
    }
    if (step === 1) {
      setStep(2)
      return
    }
    if (step === 2) {
      if (!prompt.trim()) {
        message.warning('Nhập prompt mô tả ảnh cần tạo')
        return
      }
      setStep(3)
      setIsRendering(true)
      setProgress(28)
      window.setTimeout(() => {
        setProgress(100)
        setResults(
          Array.from({ length: imageCount ?? 4 }, (_, index) => ({
            id: `result-${Date.now()}-${index}`,
            image: imageStyles[index % imageStyles.length].image,
            approved: index === 0,
          })),
        )
        setIsRendering(false)
        message.success('Đã render xong ảnh sản phẩm')
      }, 1200)
    }
  }

  const saveDraft = () => {
    message.success('Đã lưu nháp phiên render')
  }

  const saveToMedia = () => {
    if (!results.length) {
      message.warning('Chưa có ảnh render để lưu vào Media gốc')
      return
    }

    const createdAt = new Date().toISOString()
    try {
      saveRenderedImages(
        results.map((result, index) => ({
          id: `${createdAt}-${result.id}-${index}`,
          productId: initialProduct?.productId ?? 'SP-10482',
          productName,
          productImage: initialProduct?.imageUrl ?? initialProduct?.images[0],
          image: result.image,
          price: initialProduct?.price ?? 89000,
          commissionRate: initialProduct?.commissionRate ?? 8,
          shopName: initialProduct?.shopName ?? 'Shopee Mall',
          ratio: aspectRatio,
          createdAt,
        })),
      )
    } catch (error) {
      message.error(
        error instanceof Error
          ? `Không thể lưu ảnh vào Kho Media: ${error.message}`
          : 'Không thể lưu ảnh vào Kho Media.',
      )
      return
    }

    message.success(`Đã lưu ${results.length} ảnh vào Media gốc`)
    window.history.pushState(null, '', '/media-library?tab=originals')
    window.dispatchEvent(new PopStateEvent('popstate'))
  }

  const toggleSourcePhoto = (id: string, checked: boolean) => {
    setSelectedPhotos((current) =>
      checked ? [...current, id] : current.filter((photoId) => photoId !== id),
    )
  }

  const renderStepContent = () => {
    if (step === 0) {
      return (
        <Card className="render-panel" bordered={false}>
          <Title level={4}>Bước 1 · Chọn sản phẩm và ảnh nguồn</Title>
          <Text type="secondary">
            Dán link Shopee để lấy ảnh sản phẩm, hoặc chọn từ Quản lý Link &amp; Sub_ID.
          </Text>

          <div className="render-product-card">
            {productImageUrl ? (
              <img className="render-product-thumb render-product-image" src={productImageUrl} alt="" />
            ) : (
              <div className="render-product-thumb" aria-hidden="true">✂</div>
            )}
            <div>
              <Text strong>{productName}</Text>
              <div className="render-product-meta">
                {initialProduct
                  ? `${initialProduct.productId} · ${formatCurrency(initialProduct.price)} · Hoa hồng ${
                      initialProduct.commissionRate
                    }%${
                      initialProduct.commissionAmount
                        ? ` (~${formatCurrency(initialProduct.commissionAmount)})`
                        : ''
                    }`
                  : 'SP-10482 · 89.000đ · 8 ảnh · hoa hồng 8% + 4% Xtra'}
              </div>
            </div>
            <Tag color="green">{initialProduct?.shopName || 'Shopee Mall'}</Tag>
          </div>

          <div className="render-section-heading">
            <Title level={5}>Ảnh từ Shopee</Title>
            <Text type="secondary">Đã chọn {selectedPhotos.length} / {productSourcePhotos.length}</Text>
          </div>
          <div className="render-source-grid">
            {productSourcePhotos.map((photo, index) => (
              <label className="render-source-photo" key={photo.id}>
                <div className="render-photo-art" style={{ backgroundColor: photo.color }}>
                  <Checkbox
                    checked={selectedPhotos.includes(photo.id)}
                    onChange={(event) => toggleSourcePhoto(photo.id, event.target.checked)}
                    aria-label={`Chọn ${photo.label} ${index + 1}`}
                  />
                  {photo.imageUrl ? (
                    <img className="render-source-image" src={photo.imageUrl} alt={photo.label} />
                  ) : (
                    <span className="render-photo-placeholder" aria-hidden="true">✂</span>
                  )}
                  <span className="render-photo-label">{photo.label}</span>
                </div>
              </label>
            ))}
          </div>
          <div className="render-tip">
            Gợi ý: ảnh nền trắng giúp AI tách sản phẩm sạch hơn. Ảnh có logo có thể bị lẫn vào kết quả.
          </div>
          <Modal
            title="Chọn link đã có"
            open={linkPickerOpen}
            onCancel={() => setLinkPickerOpen(false)}
            footer={null}
          >
            <div className="render-link-list">
              {availableLinks.map((link) => (
                <Button
                  key={link.url}
                  block
                  onClick={() => {
                    setProductName(link.name)
                    setProductUrl(link.url)
                    setLinkPickerOpen(false)
                    message.success(`Đã chọn ${link.name}`)
                  }}
                >
                  <span>{link.name}</span>
                  <Text type="secondary">{link.url}</Text>
                </Button>
              ))}
            </div>
          </Modal>
        </Card>
      )
    }

    if (step === 1) {
      return (
        <Card className="render-panel" bordered={false}>
          <Title level={4}>Bước 2 · Chọn ảnh mẫu</Title>
          <Text type="secondary">Chọn phong cách hình ảnh để AI áp dụng cho sản phẩm.</Text>
          <div className="render-style-grid">
            {imageStyles.map((style) => (
              <button
                type="button"
                key={style.id}
                className={`render-style-card ${selectedStyle === style.id ? 'selected' : ''}`}
                onClick={() => setSelectedStyle(style.id)}
              >
                <img src={style.image} alt="" />
                <span className="render-style-copy">
                  <strong>{style.name}</strong>
                  <small>{style.description}</small>
                </span>
                {selectedStyle === style.id && <CheckOutlined className="render-style-check" />}
              </button>
            ))}
          </div>
          <div className="render-tip">
            Đã chọn {selectedPhotos.length} ảnh nguồn. Mỗi ảnh mẫu sẽ tạo một biến thể để bạn so sánh.
          </div>
        </Card>
      )
    }

    if (step === 2) {
      return (
        <Card className="render-panel" bordered={false}>
          <Title level={4}>Bước 3 · Prompt &amp; cấu hình</Title>
          <Text type="secondary">Mô tả kết quả mong muốn và chọn thông số ảnh đầu ra.</Text>
          <label className="render-field-label" htmlFor="render-prompt">Prompt bổ sung cho AI</label>
          <TextArea
            id="render-prompt"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            autoSize={{ minRows: 5, maxRows: 8 }}
            maxLength={800}
            showCount
          />
          <div className="render-prompt-suggestions">
            <Text type="secondary">Gợi ý nhanh</Text>
            <Space wrap>
              {['Ánh sáng tự nhiên', 'Không thêm chữ', 'Giữ đúng màu sản phẩm'].map((suggestion) => (
                <Button
                  key={suggestion}
                  size="small"
                  onClick={() => setPrompt((current) => `${current}${current ? ', ' : ''}${suggestion.toLowerCase()}`)}
                >
                  + {suggestion}
                </Button>
              ))}
            </Space>
          </div>
          <div className="render-config-grid">
            <div>
              <Text strong>Tỷ lệ ảnh</Text>
              <Select
                value={aspectRatio}
                onChange={setAspectRatio}
                options={[
                  { value: '4:5', label: '4:5 · Bài đăng' },
                  { value: '1:1', label: '1:1 · Vuông' },
                  { value: '9:16', label: '9:16 · Story' },
                ]}
              />
            </div>
            <div>
              <Text strong>Số ảnh cần tạo</Text>
              <InputNumber min={1} max={8} value={imageCount} onChange={(value) => setImageCount(value ?? 1)} />
            </div>
            <div className="render-quality">
              <Text strong>Chất lượng</Text>
              <Radio.Group value={quality} onChange={(event) => setQuality(event.target.value)}>
                <Radio value="standard">Tiêu chuẩn</Radio>
                <Radio value="high">Cao</Radio>
              </Radio.Group>
            </div>
          </div>
          <div className="render-cost-note">
            <ThunderboltOutlined /> Ước tính {imageCount ?? 1} lượt render · {quality === 'high' ? 'chất lượng cao' : 'tiêu chuẩn'}
          </div>
        </Card>
      )
    }

    return (
      <Card className="render-panel" bordered={false}>
        <div className="render-results-heading">
          <div>
            <Title level={4}>Bước 4 · Render &amp; duyệt ảnh</Title>
            <Text type="secondary">Lưu toàn bộ ảnh đã render vào Media gốc.</Text>
          </div>
          <Tag color={results.filter((result) => result.approved).length ? 'green' : 'default'}>
            {results.filter((result) => result.approved).length} ảnh đã duyệt
          </Tag>
        </div>
        {isRendering ? (
          <div className="render-progress">
            <ThunderboltOutlined />
            <Text strong>Đang render ảnh sản phẩm...</Text>
            <Progress percent={progress} status="active" />
          </div>
        ) : results.length ? (
          <div className="render-results-grid">
            {results.map((result, index) => (
              <Card key={result.id} className="render-result-card" size="small">
                <img src={result.image} alt={`Ảnh render ${index + 1}`} />
                <div className="render-result-meta">
                  <Text strong>Biến thể {index + 1}</Text>
                  <Tag>{aspectRatio}</Tag>
                </div>
                <Space wrap>
                  <Button
                    size="small"
                    type={result.approved ? 'primary' : 'default'}
                    icon={<CheckOutlined />}
                    onClick={() => setResults((current) => current.map((item) => item.id === result.id ? { ...item, approved: !item.approved } : item))}
                  >
                    {result.approved ? 'Đã duyệt' : 'Duyệt'}
                  </Button>
                  <Button
                    size="small"
                    icon={<ReloadOutlined />}
                    onClick={() => {
                      setResults((current) => current.map((item) => item.id === result.id ? { ...item, image: imageStyles[(index + 1) % imageStyles.length].image } : item))
                      message.success(`Đã tạo lại biến thể ${index + 1}`)
                    }}
                  >
                    Tạo lại
                  </Button>
                </Space>
              </Card>
            ))}
          </div>
        ) : (
          <div className="render-empty">
            <ThunderboltOutlined />
            <Text>Chưa có ảnh render. Quay lại bước cấu hình để bắt đầu.</Text>
            <Button onClick={() => setStep(2)}>Quay lại cấu hình</Button>
          </div>
        )}
      </Card>
    )
  }

  const continueLabel = step === 0
    ? 'Tiếp tục: Chọn ảnh mẫu'
    : step === 1
      ? 'Tiếp tục: Prompt & cấu hình'
      : step === 2
        ? 'Render ảnh'
        : 'Render lại'

  return (
    <main className="render-wizard">
      <header className="render-page-heading">
        <div>
          <Title level={3}>Render ảnh sản phẩm</Title>
          <Text type="secondary">Tạo bộ ảnh sản phẩm sẵn sàng đăng chỉ trong vài bước.</Text>
        </div>
        <Tag color="orange"><ThunderboltOutlined /> Render AI</Tag>
      </header>

      <Steps
        className="render-steps"
        current={step}
        onChange={(nextStep) => {
          if (nextStep <= step) setStep(nextStep)
        }}
        items={workflowSteps.map((item, index) => ({
          ...item,
          description: index < step ? 'Hoàn tất' : index === step ? 'Đang thực hiện' : 'Chưa làm',
        }))}
      />

      <div className="render-workspace">
        <section className="render-step-content">{renderStepContent()}</section>
        <aside className="render-summary">
          <Card bordered={false}>
            <Title level={5}>Tóm tắt phiên render</Title>
            <div className="render-summary-row">
              <Text type="secondary">Sản phẩm</Text>
              <Text strong>{productName}</Text>
              <Text type="secondary">
                {initialProduct
                  ? `${initialProduct.productId} · ${formatCurrency(initialProduct.price)}`
                  : 'SP-10482 · 89.000đ'}
              </Text>
            </div>
            <div className="render-summary-row">
              <Text type="secondary">Ảnh nguồn</Text>
              <Text strong>{selectedPhotos.length ? `${selectedPhotos.length} ảnh đã chọn` : 'Chưa chọn'}</Text>
            </div>
            <div className="render-summary-row">
              <Text type="secondary">Ảnh mẫu</Text>
              <Text strong>{step > 0 ? currentStyle.name : 'Chưa chọn'}</Text>
            </div>
            <div className="render-summary-row">
              <Text type="secondary">Cấu hình</Text>
              <Text strong>{step > 1 ? `${aspectRatio} · ${imageCount} ảnh` : 'Chưa chọn'}</Text>
            </div>
            <div className="render-summary-row">
              <Text type="secondary">Chi phí ước tính</Text>
              <Text strong>{step > 1 ? `${imageCount} lượt render` : 'Chưa chọn'}</Text>
            </div>
          </Card>
        </aside>
      </div>

      <footer className="render-footer">
        <div>{step > 0 && <Button icon={<ArrowLeftOutlined />} onClick={() => setStep((current) => current - 1)}>Quay lại</Button>}</div>
        <Space>
          <Button icon={<SaveOutlined />} onClick={saveDraft}>Lưu nháp</Button>
          {step < 3 ? (
            <Button type="primary" icon={step === 2 ? <ThunderboltOutlined /> : <ArrowRightOutlined />} loading={isRendering} onClick={continueWorkflow}>
              {continueLabel}
            </Button>
          ) : (
            <>
              <Button icon={<ReloadOutlined />} disabled={isRendering} onClick={() => { setStep(2); setResults([]) }}>Chỉnh cấu hình</Button>
              <Button type="primary" icon={<CheckOutlined />} onClick={saveToMedia}>Lưu tất cả ảnh vào Media gốc</Button>
            </>
          )}
        </Space>
      </footer>
    </main>
  )
}
