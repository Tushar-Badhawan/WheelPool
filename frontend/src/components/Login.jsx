import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { login } from '../services/api'
import '../styles/Login.css'

export default function Login({ onLogin }) {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    // Clear errors when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
    if (loginError) {
      setLoginError('')
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email'
    }

    if (!formData.password) {
      newErrors.password = 'Password is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (validateForm()) {
      setLoading(true)
      setLoginError('')
      
      try {
        // Call backend API for login
        const response = await login({ 
          email: formData.email, 
          password: formData.password 
        })
        
        const { user, token } = response.data
        
        // Store token and user in localStorage
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
        
        // Call onLogin callback if provided
        if (onLogin) {
          onLogin(user)
        }
        
        // Navigate to dashboard
        navigate('/dashboard')
        
      } catch (error) {
        // Handle login error
        const errorMessage = error.response?.data?.error || 'Invalid email or password. Please try again.'
        setLoginError(errorMessage)
      } finally {
        setLoading(false)
      }
    }
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo" onClick={() => navigate('/')}>
            <span className="login-logo-dot" />
            WheelPool
          </div>
          <h1>Welcome Back</h1>
          <p>Sign in to continue sharing rides</p>
        </div>

        {loginError && (
          <div className="login-error">
            <span className="error-icon">⚠️</span>
            {loginError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label className="form-label required">Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your college email"
              className={errors.email ? 'error' : ''}
              disabled={loading}
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label className="form-label required">Password</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className={errors.password ? 'error' : ''}
                disabled={loading}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>

          <div className="login-options">
            <label className="remember-me">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>
            <a href="#" className="forgot-password">Forgot Password?</a>
          </div>

          <button type="submit" className="btn-login" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <div className="login-divider">
            <span>or</span>
          </div>

          <div className="demo-credentials">
            <p className="demo-title">Demo Credentials</p>
            <div className="demo-item">
              <span>Traveler:</span>
              <code>john@example.com / 123456</code>
            </div>
            <div className="demo-item">
              <span>Rider:</span>
              <code>sarah@example.com / 123456</code>
            </div>
          </div>

          <div className="login-footer">
            <p>
              Don't have an account?{' '}
              <span onClick={() => navigate('/register-choice')}>Create one</span>
            </p>
            <p className="back-link" onClick={() => navigate('/')}>
              ← Back to home
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}