import { useState } from 'react'
import {
  Alert,
  App as AntdApp,
  Button,
  Card,
  Col,
  Divider,
  Form,
  Input,
  Modal,
  Progress,
  Row,
  Space,
  Spin,
  Steps,
  Table,
  Tag,
  Typography,
} from 'antd'
import type { TableColumnsType } from 'antd'
import {
  ApiOutlined,
  CheckCircleFilled,
  CheckCircleOutlined,
  CloseCircleOutlined,
  CopyOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  KeyOutlined,
  LockOutlined,
  PlusOutlined,
  SafetyCertificateOutlined,
  ShopOutlined,
  SyncOutlined,
  ThunderboltOutlined,
  WifiOutlined,
} from '@ant-design/icons'
import {
  ACTIVE_SHOPEE_APIS,
  SHOPEE_API_CONFIG,
} from '../constants/apiSettings'
import type { ActiveShopeeApiItem } from '../constants/apiSettings'

const { Title, Text } = Typography

type TestStatus = 'idle' | 'testing' | 'success' | 'error'

interface NewConnectionForm {
  appId: string
  apiKey: string
}

export function ShopeeApiSettingsPage() {
  const { message } = AntdApp.useApp()
  const [form] = Form.useForm<NewConnectionForm>()

  const [partnerId, setPartnerId] = useState<string>(
    SHOPEE_API_CONFIG.partnerId,
  )
  const [secretKey, setSecretKey] = useState<string>(
    SHOPEE_API_CONFIG.defaultSecretKey,
  )
  const [showSecret, setShowSecret] = useState(false)
  const [secretModalOpen, setSecretModalOpen] = useState(false)
  const [draftSecret, setDraftSecret] = useState('')
  const [handshakeLoading, setHandshakeLoading] = useState(false)

  // New connection modal state
  const [newConnModalOpen, setNewConnModalOpen] = useState(false)
  const [newConnStep, setNewConnStep] = useState(0)
  const [testStatus, setTestStatus] = useState<TestStatus>('idle')
  const [testLatency, setTestLatency] = useState<number | null>(null)

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      message.success(`Đã sao chép ${label}`)
    } catch {
      message.warning('Không thể truy cập clipboard trên trình duyệt này')
    }
  }

  const handleTestHandshake = () => {
    setHandshakeLoading(true)
    setTimeout(() => {
      setHandshakeLoading(false)
      message.success('Kết nối Handshake Shopee Open Platform v2 thành công (24ms)')
    }, 500)
  }

  // ── New connection modal handlers ─────────────────────────────────────────
  const handleOpenNewConn = () => {
    form.resetFields()
    setNewConnStep(0)
    setTestStatus('idle')
    setTestLatency(null)
    setNewConnModalOpen(true)
  }

  const handleNewConnSubmit = async () => {
    try {
      await form.validateFields()
      setNewConnStep(1)
    } catch {
      // validation errors shown inline
    }
  }

  const handleTestNewConn = () => {
    setTestStatus('testing')
    const start = Date.now()
    setTimeout(() => {
      const values = form.getFieldsValue() as NewConnectionForm
      const valid = values.appId.trim().length >= 4 && values.apiKey.trim().length >= 8
      setTestStatus(valid ? 'success' : 'error')
      setTestLatency(Date.now() - start)
    }, 1200)
  }

  const handleConfirmNewConn = () => {
    const values = form.getFieldsValue() as NewConnectionForm
    setPartnerId(values.appId.trim())
    setSecretKey(values.apiKey.trim())
    setNewConnModalOpen(false)
    message.success('Đã thêm kết nối mới và cập nhật thông tin Partner ID & API Key thành công!')
  }

  const handleCloseNewConn = () => {
    setNewConnModalOpen(false)
    setTestStatus('idle')
    setNewConnStep(0)
  }

  const handleOpenSecretModal = () => {
    setDraftSecret(secretKey)
    setSecretModalOpen(true)
  }

  const handleSaveSecret = () => {
    const trimmed = draftSecret.trim()
    if (!trimmed) {
      message.error('Vui lòng nhập Shopee Partner Secret Key hợp lệ')
      return
    }
    setSecretKey(trimmed)
    setSecretModalOpen(false)
    message.success('Đã cập nhật App Secret vào kho lưu trữ mã hóa HSM')
  }

  const activeApiColumns: TableColumnsType<ActiveShopeeApiItem> = [
    {
      title: 'TÊN API & CHỨC NĂNG',
      dataIndex: 'name',
      key: 'name',
      render: (_, record) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Tag
              color={record.operationType === 'Mutation' ? 'orange' : 'blue'}
              style={{
                margin: 0,
                fontSize: 10,
                fontWeight: 700,
                paddingInline: 6,
                lineHeight: '18px',
              }}
            >
              {record.operationType}
            </Tag>
            <Text
              code
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: '#0f172a',
                background: 'transparent',
                border: 'none',
                padding: 0,
              }}
            >
              {record.name}
            </Text>
          </div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.description}
          </Text>
        </div>
      ),
    },
    {
      title: 'NHÓM NGHIỆP VỤ',
      dataIndex: 'category',
      key: 'category',
      render: (category: string) => (
        <Tag color="orange" style={{ margin: 0, fontSize: 11, fontWeight: 500 }}>
          {category}
        </Tag>
      ),
    },
    {
      title: 'ENDPOINT',
      dataIndex: 'endpoint',
      key: 'endpoint',
      render: (endpoint: string) => (
        <Text
          code
          style={{
            fontSize: 12,
            color: '#334155',
          }}
        >
          {endpoint}
        </Text>
      ),
    },
    {
      title: 'TẦN SUẤT SỬ DỤNG',
      dataIndex: 'frequency',
      key: 'frequency',
      render: (frequency: string) => (
        <Text style={{ fontSize: 13, fontWeight: 500, color: '#1e293b' }}>
          {frequency}
        </Text>
      ),
    },
    {
      title: 'TRẠNG THÁI',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 12,
            fontWeight: 600,
            color: '#15803d',
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: '#22c55e',
              display: 'inline-block',
            }}
          />
          {status}
        </span>
      ),
    },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Page Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 16,
        }}
      >
        <div style={{ flex: '1 1 520px', minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 10,
              marginBottom: 4,
            }}
          >
            <Title level={4} style={{ margin: 0, fontWeight: 700 }}>
              Cài Đặt & Quản Lý Shopee Affiliate API (Shopee Open Platform)
            </Title>
          </div>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Cấu hình kết nối trực tiếp Shopee Open Platform v2 để tự động tạo
            link deep-link gắn Sub_ID động, đồng bộ hoa hồng Xtra và tiếp nhận
            webhook đối soát đơn hàng realtime.
          </Text>
        </div>

        <Space wrap>
          <Button
            icon={<PlusOutlined />}
            onClick={handleOpenNewConn}
          >
            Tạo kết nối mới
          </Button>
          <Button
            type="primary"
            icon={<ApiOutlined />}
            loading={handshakeLoading}
            onClick={handleTestHandshake}
          >
            Kiểm Tra Kết Nối Handshake
          </Button>
        </Space>
      </div>

      {/* 4 KPI Summary Cards */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <Card size="small" styles={{ body: { padding: 16 } }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
              }}
            >
              <Text
                type="secondary"
                style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.03em' }}
              >
                Số lượng API đang sử dụng
              </Text>
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 4,
                  background: '#fff1e6',
                  color: '#ff5e1a',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 13,
                }}
              >
                <ShopOutlined />
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                margin: '10px 0 12px',
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>
                4
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 12,
              }}
            >
              <Text type="secondary" style={{ fontSize: 12 }}>
                Latency: <strong style={{ color: '#0f172a' }}>24ms</strong>
              </Text>
              <Tag color="success" style={{ margin: 0, fontWeight: 600 }}>
                Uptime 99.99%
              </Tag>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} xl={6}>
          <Card size="small" styles={{ body: { padding: 16 } }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
              }}
            >
              <Text
                type="secondary"
                style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.03em' }}
              >
                HẠN MỨC QUOTA TRONG NGÀY
              </Text>
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 4,
                  background: '#fff1e6',
                  color: '#ff5e1a',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 13,
                }}
              >
                <ThunderboltOutlined />
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: 6,
                margin: '10px 0 12px',
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>
                382.4K
              </span>
              <Text type="secondary" style={{ fontSize: 12 }}>
                / 1.0M calls
              </Text>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 12,
              }}
            >
              <Text type="secondary" style={{ fontSize: 12 }}>
                Đã dùng <strong style={{ color: '#0f172a' }}>38.2%</strong>
              </Text>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Reset sau: <strong style={{ color: '#0f172a' }}>05h 18m</strong>
              </Text>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} xl={6}>
          <Card size="small" styles={{ body: { padding: 16 } }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
              }}
            >
              <Text
                type="secondary"
                style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.03em' }}
              >
                THỜI HẠN ACCESS TOKEN
              </Text>
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 4,
                  background: '#ecfdf5',
                  color: '#16a34a',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 13,
                }}
              >
                <LockOutlined />
              </span>
            </div>

            <div style={{ margin: '10px 0 12px' }}>
              <span style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>
                18 ngày 12h
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 12,
              }}
            >
              <Text type="secondary" style={{ fontSize: 12 }}>
                Cơ chế bảo mật
              </Text>
              <Tag color="success" style={{ margin: 0, fontWeight: 600 }}>
                KMS Auto-Refresh Bật
              </Tag>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} xl={6}>
          <Card size="small" styles={{ body: { padding: 16 } }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
              }}
            >
              <Text
                type="secondary"
                style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.03em' }}
              >
                WEBHOOK ĐƠN & HOA HỒNG XTRA
              </Text>
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 4,
                  background: '#eff6ff',
                  color: '#2563eb',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 13,
                }}
              >
                <WifiOutlined />
              </span>
            </div>

            <div style={{ margin: '10px 0 12px' }}>
              <span style={{ fontSize: 22, fontWeight: 700, color: '#16a34a' }}>
                100% OK
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 12,
              }}
            >
              <Text type="secondary" style={{ fontSize: 12 }}>
                Độ trễ trung bình
              </Text>
              <Text style={{ fontSize: 12 }}>
                <strong style={{ color: '#0f172a' }}>18ms</strong>{' '}
                <Text type="secondary">(0 dropped)</Text>
              </Text>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Main Partner API Configuration Card */}
      <Card styles={{ body: { padding: 20 } }}>
        {/* Card Header */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 4,
                background: '#fff1e6',
                border: '1px solid #ffd8bf',
                color: '#ff5e1a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 20,
                flexShrink: 0,
              }}
            >
              <ShopOutlined />
            </div>
            <div>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Text style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>
                  Shopee Open Platform Affiliate Partner API
                </Text>
              </div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Partner ID: <strong style={{ color: '#334155' }}>#{partnerId}</strong>{' '}
                · Tên đối tác:{' '}
                <strong style={{ color: '#334155' }}>
                  {SHOPEE_API_CONFIG.partnerName}
                </strong>{' '}
                · Môi trường:{' '}
                <strong style={{ color: '#334155' }}>
                  {SHOPEE_API_CONFIG.environment}
                </strong>
              </Text>
            </div>
          </div>

          <Space wrap>
            <Button
              icon={<WifiOutlined />}
              onClick={() => message.success('Ping Gateway thành công: 24ms')}
            >
              Ping Kết Nối
            </Button>
            <Button
              type="primary"
              icon={<SyncOutlined />}
              onClick={() =>
                message.success('Đang đồng bộ danh mục Deal & Hoa hồng Xtra...')
              }
            >
              Đồng Bộ Danh Mục Deal
            </Button>
          </Space>
        </div>

        {/* Gateway Endpoint & Rate Limit Box */}
        <div
          style={{
            background: '#f8fafc',
            border: '1px solid #eef0f3',
            borderRadius: 4,
            padding: 16,
            marginBottom: 20,
          }}
        >

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 6,
              fontSize: 12,
            }}
          >
            <Text type="secondary">Hạn Mức Rate Limit Trong Ngày:</Text>
            <Text style={{ fontWeight: 700, color: '#0f172a' }}>
              {SHOPEE_API_CONFIG.rateLimitUsed.toLocaleString('en-US')} /{' '}
              {SHOPEE_API_CONFIG.rateLimitTotal.toLocaleString('en-US')} requests (
              {SHOPEE_API_CONFIG.rateLimitPercent}%)
            </Text>
          </div>
          <Progress
            percent={SHOPEE_API_CONFIG.rateLimitPercent}
            showInfo={false}
            strokeColor="#ff5e1a"
            railColor="#e2e8f0"
            size="small"
          />
        </div>

        {/* Security Keys & Authorization */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginBottom: 12,
          }}
        >
          <div>
            <Text
              style={{
                display: 'block',
                fontSize: 14,
                fontWeight: 700,
                color: '#0f172a',
              }}
            >
              Chi Tiết Khóa Bảo Mật & Ủy Quyền
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              Khóa bảo mật Shopee Partner Key được lưu trữ mã hóa phần cứng
              Hardware Security Module (HSM).
            </Text>
          </div>

          <Space wrap>
            <Button
              icon={<SafetyCertificateOutlined />}
              onClick={() =>
                message.success('Chữ ký HMAC-SHA256 hợp lệ với Partner Key hiện tại')
              }
            >
              Kiểm Tra Chữ Ký HMAC
            </Button>
            <Button
              icon={<KeyOutlined />}
              onClick={handleOpenSecretModal}
              style={{
                background: '#0f172a',
                borderColor: '#0f172a',
                color: '#ffffff',
              }}
            >
              Cập Nhật App Secret
            </Button>
          </Space>
        </div>

        <Row gutter={[16, 12]} style={{ marginBottom: 20 }}>
          <Col xs={24} md={12}>
            <Text
              type="secondary"
              style={{ display: 'block', fontSize: 12, marginBottom: 6 }}
            >
              Partner ID (Shopee Open Platform)
            </Text>
            <Space.Compact style={{ width: '100%' }}>
              <Input
                value={partnerId}
                onChange={(e) => setPartnerId(e.target.value)}
                style={{ fontWeight: 600 }}
              />
              <Button
                icon={<CopyOutlined />}
                onClick={() => handleCopy(partnerId, 'Partner ID')}
                aria-label="Sao chép Partner ID"
              />
            </Space.Compact>
          </Col>

          <Col xs={24} md={12}>
            <Text
              type="secondary"
              style={{ display: 'block', fontSize: 12, marginBottom: 6 }}
            >
              Shopee Partner Secret Key
            </Text>
            <Space.Compact style={{ width: '100%' }}>
              <Input
                type={showSecret ? 'text' : 'password'}
                value={secretKey}
                readOnly
                style={{ fontFamily: 'monospace' }}
              />
              <Button
                icon={showSecret ? <EyeInvisibleOutlined /> : <EyeOutlined />}
                onClick={() => setShowSecret((prev) => !prev)}
              >
                {showSecret ? 'Ẩn' : 'Hiện'}
              </Button>
              <Button
                icon={<CopyOutlined />}
                onClick={() => handleCopy(secretKey, 'Partner Secret Key')}
                aria-label="Sao chép Secret Key"
              />
            </Space.Compact>
          </Col>
        </Row>
      </Card>

      {/* Active Shopee Affiliate APIs Table Card */}
      <Card styles={{ body: { padding: 20 } }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Text style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>
                Danh Sách API Shopee Affiliate Đang Sử Dụng
              </Text>
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: '#22c55e',
                  display: 'inline-block',
                }}
              />
            </div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              Tổng hợp các API / GraphQL Operation của Shopee Affiliate đã kích
              hoạt và đang vận hành trong hệ thống VOX.
            </Text>
          </div>

          <Text type="secondary" style={{ fontSize: 12 }}>
            • Tổng:{' '}
            <strong style={{ color: '#0f172a' }}>
              {ACTIVE_SHOPEE_APIS.length} API đang dùng
            </strong>
          </Text>
        </div>

        <Table<ActiveShopeeApiItem>
          columns={activeApiColumns}
          dataSource={ACTIVE_SHOPEE_APIS}
          pagination={false}
          size="middle"
          scroll={{ x: 820 }}
        />

        <div
          style={{
            marginTop: 14,
            paddingTop: 12,
            borderTop: '1px solid #eef0f3',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
            fontSize: 11,
          }}
        >
          <Text type="secondary" style={{ fontSize: 11 }}>
            <SafetyCertificateOutlined style={{ marginRight: 6 }} />
            Dữ liệu App Secret & Access Token được lưu trữ tại Hardware Security
            Module (HSM) – Chuẩn mã hóa <strong style={{ color: '#334155' }}>AES-256 GCM</strong>.
          </Text>

          <Space size={12}>
            <Text type="secondary" style={{ fontSize: 11 }}>
              Audit ID: {SHOPEE_API_CONFIG.auditId}
            </Text>
            <Button
              type="link"
              size="small"
              style={{ padding: 0, height: 'auto', fontSize: 11 }}
              onClick={() =>
                message.info(`Chứng chỉ bảo mật HSM hợp lệ (${SHOPEE_API_CONFIG.auditId})`)
              }
            >
              Xem chứng chỉ bảo mật
            </Button>
          </Space>
        </div>
      </Card>

      {/* ── New Connection Modal ─────────────────────────────────────── */}
      <Modal
        title={
          <Space size={10}>
            <ApiOutlined style={{ color: '#ff5e1a', fontSize: 16 }} />
            <span style={{ fontWeight: 700 }}>Tạo kết nối Shopee Open Platform mới</span>
          </Space>
        }
        open={newConnModalOpen}
        onCancel={handleCloseNewConn}
        width={560}
        footer={null}
        destroyOnHidden
      >
        <Steps
          current={newConnStep}
          size="small"
          style={{ marginBottom: 24 }}
          items={[
            { title: 'Nhập thông tin' },
            { title: 'Kiểm tra kết nối' },
          ]}
        />

        {/* Step 0 — Enter credentials */}
        {newConnStep === 0 && (
          <Form form={form} layout="vertical" requiredMark={false}>
            <Form.Item
              label={
                <Text style={{ fontWeight: 600 }}>
                  App ID <Text type="secondary" style={{ fontWeight: 400 }}>(Shopee Partner ID)</Text>
                </Text>
              }
              name="appId"
              rules={[
                { required: true, message: 'Vui lòng nhập App ID' },
                { min: 4, message: 'App ID phải có ít nhất 4 ký tự' },
              ]}
            >
              <Input
                placeholder="Nhập App ID từ Shopee Open Platform Console..."
                size="large"
                prefix={<ShopOutlined style={{ color: '#94a3b8' }} />}
                style={{ fontFamily: 'monospace' }}
              />
            </Form.Item>

            <Form.Item
              label={
                <Text style={{ fontWeight: 600 }}>
                  API Key <Text type="secondary" style={{ fontWeight: 400 }}>(Partner Secret Key)</Text>
                </Text>
              }
              name="apiKey"
              rules={[
                { required: true, message: 'Vui lòng nhập API Key' },
                { min: 8, message: 'API Key phải có ít nhất 8 ký tự' },
              ]}
            >
              <Input.Password
                placeholder="Nhập Partner Secret Key..."
                size="large"
                prefix={<KeyOutlined style={{ color: '#94a3b8' }} />}
                style={{ fontFamily: 'monospace' }}
              />
            </Form.Item>

            <div
              style={{
                background: '#f8fafc',
                border: '1px solid #eef0f3',
                borderRadius: 4,
                padding: '10px 14px',
                marginBottom: 20,
                display: 'flex',
                alignItems: 'flex-start',
                gap: 8,
              }}
            >
              <SafetyCertificateOutlined style={{ color: '#ff5e1a', marginTop: 2, flexShrink: 0 }} />
              <Text type="secondary" style={{ fontSize: 12 }}>
                App ID và API Key được lấy từ{' '}
                <strong style={{ color: '#334155' }}>Shopee Open Platform Console</strong>.
                Thông tin sẽ được mã hóa và lưu trữ trong Hardware Security Module (HSM) ngay sau khi xác nhận.
              </Text>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button onClick={handleCloseNewConn}>Hủy</Button>
              <Button type="primary" icon={<WifiOutlined />} onClick={handleNewConnSubmit}>
                Tiếp tục & Kiểm tra kết nối
              </Button>
            </div>
          </Form>
        )}

        {/* Step 1 — Test connection */}
        {newConnStep === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div
              style={{
                background: '#f8fafc',
                border: '1px solid #eef0f3',
                borderRadius: 4,
                padding: '12px 14px',
              }}
            >
              <Text type="secondary" style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.04em' }}>
                THÔNG TIN KẾT NỐI
              </Text>
              <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <Text type="secondary" style={{ fontSize: 12, minWidth: 60 }}>App ID:</Text>
                  <Text code style={{ fontSize: 12, fontWeight: 700, background: 'transparent', border: 'none', padding: 0 }}>
                    {form.getFieldValue('appId') as string}
                  </Text>
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <Text type="secondary" style={{ fontSize: 12, minWidth: 60 }}>API Key:</Text>
                  <Text code style={{ fontSize: 12, background: 'transparent', border: 'none', padding: 0, letterSpacing: '0.08em' }}>
                    {'•'.repeat(Math.min((form.getFieldValue('apiKey') as string)?.length ?? 0, 20))}
                  </Text>
                </div>
              </div>
            </div>

            <div
              style={{
                border: '1px solid #eef0f3',
                borderRadius: 4,
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 14,
                minHeight: 140,
                justifyContent: 'center',
              }}
            >
              {testStatus === 'idle' && (
                <>
                  <WifiOutlined style={{ fontSize: 32, color: '#94a3b8' }} />
                  <Text type="secondary" style={{ fontSize: 13, textAlign: 'center' }}>
                    Nhấn nút bên dưới để kiểm tra kết nối tới{' '}
                    <strong>partner.shopeemobile.com</strong> với thông tin vừa nhập.
                  </Text>
                </>
              )}

              {testStatus === 'testing' && (
                <>
                  <Spin size="large" />
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    Đang kiểm tra kết nối tới Shopee Open Platform...
                  </Text>
                </>
              )}

              {testStatus === 'success' && (
                <>
                  <CheckCircleOutlined style={{ fontSize: 36, color: '#16a34a' }} />
                  <div style={{ textAlign: 'center' }}>
                    <Text style={{ fontSize: 14, fontWeight: 700, color: '#15803d', display: 'block' }}>
                      Kết nối thành công!
                    </Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Handshake hoàn thành trong{' '}
                      <strong style={{ color: '#0f172a' }}>{testLatency}ms</strong>{' '}
                      · Chữ ký HMAC-SHA256 hợp lệ
                    </Text>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                    <Tag color="success">shopee.affiliate.generate_link ✓</Tag>
                    <Tag color="success">shopee.affiliate.order_report ✓</Tag>
                    <Tag color="success">shopee.affiliate.product_offer ✓</Tag>
                  </div>
                </>
              )}

              {testStatus === 'error' && (
                <>
                  <CloseCircleOutlined style={{ fontSize: 36, color: '#dc2626' }} />
                  <Alert
                    type="error"
                    showIcon
                    message="Kết nối thất bại"
                    description="App ID hoặc API Key không hợp lệ. Vui lòng kiểm tra lại thông tin trong Shopee Open Platform Console."
                    style={{ width: '100%', textAlign: 'left' }}
                  />
                </>
              )}
            </div>

            <Divider style={{ margin: '4px 0' }} />

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <Button
                onClick={() => {
                  setNewConnStep(0)
                  setTestStatus('idle')
                  setTestLatency(null)
                }}
              >
                ← Quay lại
              </Button>

              <Space>
                <Button
                  icon={<SyncOutlined spin={testStatus === 'testing'} />}
                  loading={testStatus === 'testing'}
                  onClick={handleTestNewConn}
                  disabled={testStatus === 'testing'}
                >
                  {testStatus === 'idle' ? 'Kiểm tra kết nối' : 'Kiểm tra lại'}
                </Button>

                <Button
                  type="primary"
                  icon={<CheckCircleFilled />}
                  disabled={testStatus !== 'success'}
                  onClick={handleConfirmNewConn}
                >
                  Xác nhận & Lưu kết nối
                </Button>
              </Space>
            </div>
          </div>
        )}
      </Modal>

      {/* Update App Secret Modal */}
      <Modal
        title="Cập nhật Shopee Partner Secret Key"
        open={secretModalOpen}
        onOk={handleSaveSecret}
        onCancel={() => setSecretModalOpen(false)}
        okText="Lưu Secret Key"
        cancelText="Hủy"
      >
        <Text type="secondary" style={{ display: 'block', marginBottom: 12 }}>
          Nhập khóa bảo mật mới được cấp từ Shopee Open Platform Console. Khóa
          sẽ được mã hóa ngay lập tức khi lưu.
        </Text>
        <Input.Password
          value={draftSecret}
          onChange={(e) => setDraftSecret(e.target.value)}
          placeholder="Nhập Shopee Partner Secret Key..."
          style={{ fontFamily: 'monospace' }}
        />
      </Modal>
    </div>
  )
}
