import { useState } from 'react'
import { App as AntdApp, Button, Form, Input, Typography } from 'antd'
import { LockOutlined, MailOutlined } from '@ant-design/icons'
import voxLogo from '../assets/vox-logo.png'
import { saveAccessToken } from '../authToken'
import './AuthPage.css'

const { Text, Title } = Typography

interface AuthPageProps {
  mode: 'login' | 'register'
  onNavigate: (path: '/login' | '/register' | '/dashboard') => void
}

interface AuthValues {
  email: string
  password: string
}

export function AuthPage({ mode, onNavigate }: AuthPageProps) {
  const { message } = AntdApp.useApp()
  const [submitting, setSubmitting] = useState(false)
  const isRegister = mode === 'register'

  const handleSubmit = async (values: AuthValues) => {
    setSubmitting(true)
    const endpoint = isRegister
      ? 'http://localhost:8080/api/auth/register'
      : 'http://localhost:8080/api/auth/login'

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })

      if (!response.ok) {
        const responseBody = await response.text()
        let errorMessage = `Yêu cầu thất bại (${response.status})`
        if (responseBody) {
          try {
            const body: unknown = JSON.parse(responseBody)
            if (typeof body === 'object' && body !== null) {
              if ('message' in body && typeof body.message === 'string') {
                errorMessage = body.message
              } else if ('error' in body && typeof body.error === 'string') {
                errorMessage = body.error
              }
            }
          } catch {
            errorMessage = responseBody
          }
        }
        message.error(errorMessage)
        return
      }

      if (isRegister) {
        message.success('Tạo tài khoản thành công. Vui lòng đăng nhập.')
        onNavigate('/login')
        return
      }

      let body: unknown
      try {
        body = await response.json()
      } catch {
        message.error('Phản hồi đăng nhập không hợp lệ.')
        return
      }

      if (
        typeof body !== 'object' ||
        body === null ||
        !('accessToken' in body) ||
        typeof body.accessToken !== 'string' ||
        !body.accessToken ||
        !('expiresIn' in body) ||
        typeof body.expiresIn !== 'number' ||
        !Number.isFinite(body.expiresIn) ||
        body.expiresIn <= 0
      ) {
        message.error('Phản hồi đăng nhập không có access token hợp lệ.')
        return
      }

      try {
        saveAccessToken(body.accessToken, body.expiresIn)
      } catch {
        message.error('Không thể lưu phiên đăng nhập trên thiết bị này.')
        return
      }

      message.success('Đăng nhập thành công')
      onNavigate('/dashboard')
    } catch {
      message.error('Không thể kết nối máy chủ. Vui lòng thử lại.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-showcase" aria-label="VOX Affiliate">
        <div className="auth-showcase-glow auth-showcase-glow-one" />
        <div className="auth-showcase-glow auth-showcase-glow-two" />
        <div className="auth-brand">
          <img src={voxLogo} alt="VOX" />
          <span>Affiliate</span>
        </div>

        <div className="auth-showcase-copy">
          <span className="auth-kicker">NỀN TẢNG TIẾP THỊ LIÊN KẾT</span>
          <h1>Tăng trưởng doanh thu<br />từ những liên kết thông minh.</h1>
          <p>Theo dõi hiệu quả, tối ưu chiến dịch và quản lý toàn bộ hoạt động affiliate trong một nơi.</p>
        </div>

        <div className="auth-showcase-footer">
          <span className="auth-status-dot" />
          Hệ thống đang hoạt động bình thường
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-mobile-brand">
          <img src={voxLogo} alt="VOX" />
          <span>Affiliate</span>
        </div>

        <div className="auth-card">
          <div className="auth-card-heading">
            <Text className="auth-eyebrow">
              {isRegister ? 'BẮT ĐẦU NGAY' : 'CHÀO MỪNG TRỞ LẠI'}
            </Text>
            <Title level={2}>{isRegister ? 'Tạo tài khoản' : 'Đăng nhập'}</Title>
            <Text className="auth-description">
              {isRegister
                ? 'Nhập email và mật khẩu để bắt đầu.'
                : 'Nhập thông tin để truy cập tài khoản của bạn.'}
            </Text>
          </div>

          <Form
            layout="vertical"
            size="large"
            requiredMark={false}
            onFinish={handleSubmit}
            autoComplete="off"
          >
            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: 'Vui lòng nhập email' },
                { type: 'email', message: 'Email không hợp lệ' },
              ]}
            >
              <Input
                prefix={<MailOutlined />}
                placeholder="name@example.com"
                autoComplete="email"
              />
            </Form.Item>

            <Form.Item
              label="Mật khẩu"
              name="password"
              extra="Mật khẩu phải gồm đúng 12 ký tự"
              rules={[
                { required: true, message: 'Vui lòng nhập mật khẩu' },
                {
                  validator: (_, value?: string) =>
                    !value || value.length === 12
                      ? Promise.resolve()
                      : Promise.reject(new Error('Mật khẩu phải gồm đúng 12 ký tự')),
                },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Nhập 12 ký tự"
                maxLength={12}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
              />
            </Form.Item>

            <Button
              className="auth-submit"
              type="primary"
              htmlType="submit"
              loading={submitting}
              block
            >
              {isRegister ? 'Tạo tài khoản' : 'Đăng nhập'}
            </Button>
          </Form>

          <div className="auth-switch">
            {isRegister ? 'Bạn đã có tài khoản?' : 'Bạn chưa có tài khoản?'}
            <button type="button" onClick={() => onNavigate(isRegister ? '/login' : '/register')}>
              {isRegister ? 'Đăng nhập' : 'Tạo tài khoản'}
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}
