import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { register } from '../services/api'
import Header from '../components/Header'
import Footer from '../components/Footer'
import '../styles/AuthPages.css'

export default function RegisterPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    try {
      await register({ 
        username, 
        password, 
        full_name: fullName,
        email: email || undefined
      })
      setSuccess(true)
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) {
      setError(err.response?.data?.detail || 'Đăng ký thất bại. Tên đăng nhập có thể đã tồn tại.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <Header />
      <main id="main-content" className="auth-container">
        <form className="auth-form" onSubmit={handleSubmit}>
          <h2>Đăng ký tài khoản</h2>
          <p className="auth-subtitle">Tạo tài khoản để bắt đầu trải nghiệm tư vấn cá nhân hóa</p>
          
          {error && <div className="auth-error" role="alert">{error}</div>}
          {success && <div className="auth-success">Đăng ký thành công! Đang chuyển hướng sang đăng nhập...</div>}
          
          <div className="form-group">
            <label htmlFor="RegisterPage-fullName">Họ và tên</label>
            <input 
              type="text" 
              id="RegisterPage-fullName"
              autoComplete="name"
              value={fullName} 
              onChange={e => setFullName(e.target.value)} 
              required 
              placeholder="Nhập họ và tên"
            />
          </div>

          <div className="form-group">
            <label htmlFor="RegisterPage-username">Tên đăng nhập</label>
            <input 
              type="text" 
              id="RegisterPage-username"
              autoComplete="username"
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              required 
              placeholder="Chọn tên đăng nhập"
            />
          </div>

          <div className="form-group">
            <label htmlFor="RegisterPage-email">Email (Tùy chọn)</label>
            <input 
              type="email" 
              id="RegisterPage-email"
              autoComplete="email"
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              placeholder="Nhập địa chỉ email"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="RegisterPage-password">Mật khẩu</label>
            <input 
              type="password" 
              id="RegisterPage-password"
              autoComplete="new-password"
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
              placeholder="Nhập mật khẩu"
            />
          </div>
          
          <button type="submit" className="auth-submit" disabled={loading || success}>
            {loading ? 'Đang đăng ký...' : 'Đăng ký'}
          </button>
          
          <div className="auth-footer">
            Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
          </div>
        </form>
      </main>
      <Footer />
    </div>
  )
}
