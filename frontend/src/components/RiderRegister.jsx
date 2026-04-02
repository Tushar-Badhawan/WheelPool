import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { register } from '../services/api'
import '../styles/Register.css'

export default function RiderRegister({ onRegister }) {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    // Step 1 - Driver Details
    username: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    gender: '', // Added gender field for rider
    driverPhoto: null,
    driverPhotoPreview: '',
    // Step 2 - Vehicle Details
    vehiclePhoto: null,
    vehiclePhotoPreview: '',
    licensePlate: '',
    driverLicense: ''
  })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [registerError, setRegisterError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
    if (registerError) {
      setRegisterError('')
    }
  }

  const handleFileChange = (e, field) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setFormData(prev => ({
          ...prev,
          [field]: file,
          [`${field}Preview`]: reader.result
        }))
      }
      reader.readAsDataURL(file)
    }
  }

  const validateStep1 = () => {
    const newErrors = {}

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required'
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid'
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required'
    } else if (!/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = 'Phone number must be 10 digits'
    }

    if (!formData.password) {
      newErrors.password = 'Password is required'
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    if (!formData.gender) {
      newErrors.gender = 'Please select your gender'
    }

    if (!formData.driverPhoto) {
      newErrors.driverPhoto = 'Driver photo is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validateStep2 = () => {
    const newErrors = {}

    if (!formData.vehiclePhoto) {
      newErrors.vehiclePhoto = 'Vehicle photo is required'
    }

    if (!formData.licensePlate.trim()) {
      newErrors.licensePlate = 'License plate number is required'
    }

    if (!formData.driverLicense.trim()) {
      newErrors.driverLicense = 'Driver license number is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNextStep = (e) => {
    e.preventDefault()
    if (validateStep1()) {
      setStep(2)
      window.scrollTo(0, 0)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (validateStep2()) {
      setLoading(true)
      setRegisterError('')
      
      try {
        // Prepare data for backend API
        const userData = {
          username: formData.username,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          gender: formData.gender,
          userType: 'rider',
          driverPhoto: formData.driverPhotoPreview || '',
          vehiclePhoto: formData.vehiclePhotoPreview || '',
          licensePlate: formData.licensePlate,
          driverLicense: formData.driverLicense
        }
        
        // Call backend API for registration
        const response = await register(userData)
        const { user, token } = response.data
        
        // Store token and user in localStorage
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
        
        // Call onRegister callback if provided
        if (onRegister) {
          onRegister(user)
        }
        
        // Navigate to dashboard
        navigate('/dashboard')
        
      } catch (error) {
        // Handle registration error
        const errorMessage = error.response?.data?.error || 'Registration failed. Please try again.'
        setRegisterError(errorMessage)
        // If registration fails, stay on step 2
      } finally {
        setLoading(false)
      }
    }
  }

  return (
    <div className="register-container">
      <div className="register-card">
        <div className="register-header">
          <div className="register-logo">
            <span className="register-logo-dot" />
            WheelPool
          </div>
          <div className="step-indicator">
            <span className={`step ${step === 1 ? 'active' : 'completed'}`}>1</span>
            <span className="step-line"></span>
            <span className={`step ${step === 2 ? 'active' : ''}`}>2</span>
          </div>
          <h1>{step === 1 ? 'Driver Details' : 'Vehicle Details'}</h1>
          <p>{step === 1 ? 'Tell us about yourself' : 'Tell us about your vehicle'}</p>
        </div>

        {registerError && (
          <div className="register-error">
            <span className="error-icon">⚠️</span>
            {registerError}
          </div>
        )}

        <form onSubmit={step === 1 ? handleNextStep : handleSubmit} className="register-form">
          {step === 1 ? (
            <>
              <div className="form-group">
                <label className="form-label required">Username</label>
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Enter your username"
                  className={errors.username ? 'error' : ''}
                  disabled={loading}
                />
                {errors.username && <span className="error-message">{errors.username}</span>}
              </div>

              <div className="form-group">
                <label className="form-label required">Email</label>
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
                <label className="form-label required">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  maxLength="10"
                  className={errors.phone ? 'error' : ''}
                  disabled={loading}
                />
                {errors.phone && <span className="error-message">{errors.phone}</span>}
              </div>

              <div className="form-group">
                <label className="form-label required">Password</label>
                <div className="password-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password"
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

              <div className="form-group">
                <label className="form-label required">Confirm Password</label>
                <div className="password-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    className={errors.confirmPassword ? 'error' : ''}
                    disabled={loading}
                  />
                </div>
                {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
              </div>

              <div className="form-group">
                <label className="form-label required">Gender</label>
                <div className="gender-group">
                  <label className="gender-option">
                    <input
                      type="radio"
                      name="gender"
                      value="male"
                      checked={formData.gender === 'male'}
                      onChange={handleChange}
                      disabled={loading}
                    />
                    <span>Male</span>
                  </label>
                  <label className="gender-option">
                    <input
                      type="radio"
                      name="gender"
                      value="female"
                      checked={formData.gender === 'female'}
                      onChange={handleChange}
                      disabled={loading}
                    />
                    <span>Female</span>
                  </label>
                  <label className="gender-option">
                    <input
                      type="radio"
                      name="gender"
                      value="prefer-not-to-say"
                      checked={formData.gender === 'prefer-not-to-say'}
                      onChange={handleChange}
                      disabled={loading}
                    />
                    <span>Prefer not to say</span>
                  </label>
                </div>
                {errors.gender && <span className="error-message">{errors.gender}</span>}
              </div>

              <div className="form-group">
                <label className="form-label required">Driver Photo</label>
                <div className="file-upload">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'driverPhoto')}
                    className="file-input"
                    id="driverPhoto"
                    disabled={loading}
                  />
                  <label htmlFor="driverPhoto" className="file-label">
                    {formData.driverPhotoPreview ? 'Change Photo' : 'Upload Photo'}
                  </label>
                </div>
                {formData.driverPhotoPreview && (
                  <div className="image-preview">
                    <img src={formData.driverPhotoPreview} alt="Driver preview" />
                  </div>
                )}
                {errors.driverPhoto && <span className="error-message">{errors.driverPhoto}</span>}
              </div>
            </>
          ) : (
            <>
              <div className="form-group">
                <label className="form-label required">Vehicle Photo</label>
                <div className="file-upload">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'vehiclePhoto')}
                    className="file-input"
                    id="vehiclePhoto"
                    disabled={loading}
                  />
                  <label htmlFor="vehiclePhoto" className="file-label">
                    {formData.vehiclePhotoPreview ? 'Change Photo' : 'Upload Vehicle Photo'}
                  </label>
                </div>
                {formData.vehiclePhotoPreview && (
                  <div className="image-preview">
                    <img src={formData.vehiclePhotoPreview} alt="Vehicle preview" />
                  </div>
                )}
                {errors.vehiclePhoto && <span className="error-message">{errors.vehiclePhoto}</span>}
              </div>

              <div className="form-group">
                <label className="form-label required">License Plate Number</label>
                <input
                  type="text"
                  name="licensePlate"
                  value={formData.licensePlate}
                  onChange={handleChange}
                  placeholder="e.g., ABC 1234"
                  className={errors.licensePlate ? 'error' : ''}
                  disabled={loading}
                />
                {errors.licensePlate && <span className="error-message">{errors.licensePlate}</span>}
              </div>

              <div className="form-group">
                <label className="form-label required">Driver License Number</label>
                <input
                  type="text"
                  name="driverLicense"
                  value={formData.driverLicense}
                  onChange={handleChange}
                  placeholder="Enter your driver license number"
                  className={errors.driverLicense ? 'error' : ''}
                  disabled={loading}
                />
                {errors.driverLicense && <span className="error-message">{errors.driverLicense}</span>}
              </div>
            </>
          )}

          <div className="button-group">
            {step === 2 && (
              <button type="button" className="btn-back" onClick={() => setStep(1)} disabled={loading}>
                ← Back
              </button>
            )}
            <button type="submit" className="btn-register" disabled={loading}>
              {loading ? 'Processing...' : (step === 1 ? 'Continue →' : 'Complete Registration')}
            </button>
          </div>

          <div className="register-footer">
            <p>Already have an account? <span onClick={() => navigate('/login')}>Sign in</span></p>
            <p className="back-link" onClick={() => navigate('/register-choice')}>
              ← Back to registration options
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}