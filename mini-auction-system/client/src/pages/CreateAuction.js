import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auctionAPI } from '../services/api';
import { toast } from 'react-toastify';
import moment from 'moment';

const CreateAuction = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    itemName: '',
    description: '',
    startingPrice: '',
    bidIncrement: '',
    goLiveDate: '',
    duration: '60' // Default 1 hour
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form data
    if (parseFloat(formData.startingPrice) <= 0) {
      toast.error('Starting price must be greater than 0');
      return;
    }

    if (parseFloat(formData.bidIncrement) <= 0) {
      toast.error('Bid increment must be greater than 0');
      return;
    }

    const goLiveDate = moment(formData.goLiveDate);
    const now = moment();

    if (goLiveDate.isBefore(now)) {
      toast.error('Go-live date must be in the future');
      return;
    }

    if (parseInt(formData.duration) < 5) {
      toast.error('Auction duration must be at least 5 minutes');
      return;
    }

    setLoading(true);
    try {
      const auctionData = {
        ...formData,
        startingPrice: parseFloat(formData.startingPrice),
        bidIncrement: parseFloat(formData.bidIncrement),
        duration: parseInt(formData.duration)
      };

      const response = await auctionAPI.create(auctionData);
      toast.success('Auction created successfully!');
      navigate(`/auctions/${response.data.id}`);
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to create auction';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  // Get minimum date/time (current time + 5 minutes)
  const getMinDateTime = () => {
    return moment().add(5, 'minutes').format('YYYY-MM-DDTHH:mm');
  };

  return (
    <div className="container" style={{ backgroundColor: '#0a0a0a', minHeight: '100vh', paddingTop: '20px', paddingBottom: '20px' }}>
      <div className="d-flex justify-content-center">
        <div className="card" style={{ 
          maxWidth: '600px', 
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
            <h2 className="card-title" style={{ color: '#ff6b6b', marginBottom: '8px' }}>Create New Auction</h2>
            <p style={{ color: '#cccccc', marginBottom: 0 }}>
              List your item and start receiving bids from buyers
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ padding: '20px', backgroundColor: '#1a1a1a' }}>
            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label htmlFor="itemName" className="form-label" style={{ color: '#ff6b6b', fontWeight: '500' }}>Item Name *</label>
              <input
                type="text"
                id="itemName"
                name="itemName"
                className="form-control"
                value={formData.itemName}
                onChange={handleChange}
                required
                placeholder="Enter the name of your item"
                maxLength="100"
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
              <label htmlFor="description" className="form-label" style={{ color: '#ff6b6b', fontWeight: '500' }}>Description *</label>
              <textarea
                id="description"
                name="description"
                className="form-control"
                value={formData.description}
                onChange={handleChange}
                required
                placeholder="Provide a detailed description of your item"
                rows="4"
                maxLength="1000"
                style={{
                  backgroundColor: '#2a2a2a',
                  border: '1px solid #444',
                  color: '#ffffff',
                  borderRadius: '4px',
                  padding: '8px 12px',
                  resize: 'vertical'
                }}
              />
              <small style={{ color: '#cccccc', fontSize: '12px' }}>
                {formData.description.length}/1000 characters
              </small>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '16px' }}>
              <div className="form-group">
                <label htmlFor="startingPrice" className="form-label" style={{ color: '#ff6b6b', fontWeight: '500' }}>Starting Price ($) *</label>
                <input
                  type="number"
                  id="startingPrice"
                  name="startingPrice"
                  className="form-control"
                  value={formData.startingPrice}
                  onChange={handleChange}
                  required
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  style={{
                    backgroundColor: '#2a2a2a',
                    border: '1px solid #444',
                    color: '#ffffff',
                    borderRadius: '4px',
                    padding: '8px 12px'
                  }}
                />
                <small style={{ color: '#cccccc', fontSize: '12px' }}>
                  Minimum starting price for your auction
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="bidIncrement" className="form-label" style={{ color: '#ff6b6b', fontWeight: '500' }}>Bid Increment ($) *</label>
                <input
                  type="number"
                  id="bidIncrement"
                  name="bidIncrement"
                  className="form-control"
                  value={formData.bidIncrement}
                  onChange={handleChange}
                  required
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  style={{
                    backgroundColor: '#2a2a2a',
                    border: '1px solid #444',
                    color: '#ffffff',
                    borderRadius: '4px',
                    padding: '8px 12px'
                  }}
                />
                <small style={{ color: '#cccccc', fontSize: '12px' }}>
                  Minimum amount each bid must increase
                </small>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '16px' }}>
              <label htmlFor="goLiveDate" className="form-label" style={{ color: '#ff6b6b', fontWeight: '500' }}>Go-Live Date & Time *</label>
              <input
                type="datetime-local"
                id="goLiveDate"
                name="goLiveDate"
                className="form-control"
                value={formData.goLiveDate}
                onChange={handleChange}
                required
                min={getMinDateTime()}
                style={{
                  backgroundColor: '#2a2a2a',
                  border: '1px solid #444',
                  color: '#ffffff',
                  borderRadius: '4px',
                  padding: '8px 12px'
                }}
              />
              <small style={{ color: '#cccccc', fontSize: '12px' }}>
                When should the auction start? (Must be at least 5 minutes from now)
              </small>
            </div>

            <div className="form-group" style={{ marginBottom: '20px' }}>
              <label htmlFor="duration" className="form-label" style={{ color: '#ff6b6b', fontWeight: '500' }}>Auction Duration (minutes) *</label>
              <select
                id="duration"
                name="duration"
                className="form-control"
                value={formData.duration}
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
                <option value="5">5 minutes (Demo/Test)</option>
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="60">1 hour</option>
                <option value="120">2 hours</option>
                <option value="240">4 hours</option>
                <option value="480">8 hours</option>
                <option value="720">12 hours</option>
                <option value="1440">1 day</option>
                <option value="2880">2 days</option>
                <option value="4320">3 days</option>
                <option value="10080">1 week</option>
              </select>
              <small style={{ color: '#cccccc', fontSize: '12px' }}>
                How long should the auction run once it starts?
              </small>
            </div>

            {/* Preview Section */}
            {formData.goLiveDate && formData.duration && (
              <div className="alert alert-info" style={{ 
                backgroundColor: '#2a2a2a', 
                border: '1px solid #444', 
                borderRadius: '4px',
                padding: '15px',
                marginBottom: '20px'
              }}>
                <h6 style={{ color: '#ff6b6b', marginBottom: '10px' }}>Auction Preview:</h6>
                <p style={{ marginBottom: '5px', color: '#cccccc' }}>
                  <strong style={{ color: '#ff6b6b' }}>Starts:</strong> {moment(formData.goLiveDate).format('MMM DD, YYYY [at] HH:mm')}
                </p>
                <p style={{ marginBottom: '5px', color: '#cccccc' }}>
                  <strong style={{ color: '#ff6b6b' }}>Ends:</strong> {moment(formData.goLiveDate).add(parseInt(formData.duration), 'minutes').format('MMM DD, YYYY [at] HH:mm')}
                </p>
                <p style={{ marginBottom: 0, color: '#cccccc' }}>
                  <strong style={{ color: '#ff6b6b' }}>Duration:</strong> {formData.duration} minutes
                  {parseInt(formData.duration) >= 60 && ` (${Math.floor(parseInt(formData.duration) / 60)}h ${parseInt(formData.duration) % 60}m)`}
                </p>
              </div>
            )}

            <div className="d-flex" style={{ gap: '15px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate('/dashboard')}
                disabled={loading}
                style={{
                  backgroundColor: '#666',
                  border: 'none',
                  color: '#fff',
                  borderRadius: '4px',
                  padding: '10px 20px'
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ 
                  flex: 1,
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
                    Creating Auction...
                  </>
                ) : (
                  'Create Auction'
                )}
              </button>
            </div>
          </form>

          {/* Guidelines */}
          <div style={{ 
            borderTop: '1px solid #444', 
            paddingTop: '20px', 
            marginTop: '20px',
            padding: '20px'
          }}>
            <h6 style={{ color: '#ff6b6b', marginBottom: '10px' }}>Auction Guidelines:</h6>
            <ul style={{ fontSize: '12px', color: '#cccccc', paddingLeft: '20px', marginBottom: 0 }}>
              <li>Provide accurate and detailed descriptions</li>
              <li>Set reasonable starting prices and bid increments</li>
              <li>Once the auction starts, you cannot modify the details</li>
              <li>You'll be notified when bids are placed and when the auction ends</li>
              <li>You can accept, reject, or make counter offers after the auction ends</li>
              <li>Successful transactions will generate automatic invoices</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateAuction;