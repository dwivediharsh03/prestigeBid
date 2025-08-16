import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'buyer'
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    // Validate password length
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...registerData } = formData;
      const result = await register(registerData);

      if (result.success) {
        toast.success('Registration successful! Welcome to AuctionHub!');
        navigate('/');
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error('An error occurred during registration');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ backgroundColor: '#0a0a0a', minHeight: '100vh', paddingTop: '20px', paddingBottom: '20px' }}>
      <div className="d-flex justify-content-center">
        <div className="card" style={{ 
          maxWidth: '450px', 
          width: '100%',
          backgroundColor: '#1a1a1a',
          border: '1px solid #333',
          borderRadius: '8px'
        }}>
          <div className="card-header text-center" style={{ 
            backgroundColor: '#2a1010', 
            border: 'none',
            borderRadius: '8px 8px 0 0',
            borderBottom: '1px solid #4a2020'
          }}>
            <h2 className="card-title" style={{ color: '#ff6b6b', marginBottom: '8px' }}>Join AuctionHub</h2>
            <p style={{ color: '#cccccc', marginBottom: 0 }}>
              Create your account and start bidding today!
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ padding: '20px', backgroundColor: '#1a1a1a' }}>
            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label htmlFor="username" className="form-label" style={{ color: '#ff6b6b', fontWeight: '500' }}>Username</label>
              <input
                type="text"
                id="username"
                name="username"
                className="form-control"
                value={formData.username}
                onChange={handleChange}
                required
                placeholder="Choose a username"
                minLength="3"
                style={{
                  backgroundColor: '#2a2a2a',
                  border: '1px solid #444',
                  color: '#ffffff',
                  borderRadius: '4px',
                  padding: '8px 12px'
                }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label htmlFor="email" className="form-label" style={{ color: '#ff6b6b', fontWeight: '500' }}>Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                className="form-control"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="Enter your email"
                style={{
                  backgroundColor: '#2a2a2a',
                  border: '1px solid #444',
                  color: '#ffffff',
                  borderRadius: '4px',
                  padding: '8px 12px'
                }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label htmlFor="role" className="form-label" style={{ color: '#ff6b6b', fontWeight: '500' }}>Account Type</label>
              <select
                id="role"
                name="role"
                className="form-control"
                value={formData.role}
                onChange={handleChange}
                required
                style={{
                  backgroundColor: '#2a2a2a',
                  border: '1px solid #444',
                  color: '#ffffff',
                  borderRadius: '4px',
                  padding: '8px 12px'
                }}
              >
                <option value="buyer">Buyer - I want to bid on auctions</option>
                <option value="seller">Seller - I want to create and sell items</option>
              </select>
              <small style={{ color: '#cccccc', fontSize: '12px' }}>
                You can change this later in your profile settings
              </small>
            </div>

            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label htmlFor="password" className="form-label" style={{ color: '#ff6b6b', fontWeight: '500' }}>Password</label>
              <input
                type="password"
                id="password"
                name="password"
                className="form-control"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Create a password"
                minLength="6"
                style={{
                  backgroundColor: '#2a2a2a',
                  border: '1px solid #444',
                  color: '#ffffff',
                  borderRadius: '4px',
                  padding: '8px 12px'
                }}
              />
              <small style={{ color: '#cccccc', fontSize: '12px' }}>
                Must be at least 6 characters long
              </small>
            </div>

            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label htmlFor="confirmPassword" className="form-label" style={{ color: '#ff6b6b', fontWeight: '500' }}>Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                className="form-control"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                placeholder="Confirm your password"
                minLength="6"
                style={{
                  backgroundColor: '#2a2a2a',
                  border: '1px solid #444',
                  color: '#ffffff',
                  borderRadius: '4px',
                  padding: '8px 12px'
                }}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={loading}
              style={{
                backgroundColor: '#cc4545',
                border: 'none',
                borderRadius: '4px',
                padding: '10px',
                fontSize: '16px',
                fontWeight: '500',
                transition: 'background-color 0.3s ease'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#aa3333'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#cc4545'}
            >
              {loading ? (
                <>
                  <div className="spinner" style={{ width: '16px', height: '16px', marginRight: '8px' }}></div>
                  Creating Account...
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <div className="text-center mt-3" style={{ padding: '0 20px' }}>
            <p style={{ color: '#cccccc' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#ff6b6b', textDecoration: 'none' }}>
                Sign in here
              </Link>
            </p>
          </div>

          {/* Terms */}
          <div style={{ borderTop: '1px solid #444', paddingTop: '15px', marginTop: '20px', padding: '15px 20px 20px 20px' }}>
            <p style={{ fontSize: '12px', color: '#999', textAlign: 'center', marginBottom: 0 }}>
              By creating an account, you agree to our Terms of Service and Privacy Policy.
              This is a demo application for educational purposes.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;