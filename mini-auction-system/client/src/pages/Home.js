import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { auctionAPI } from '../services/api';
import moment from 'moment';

const Home = () => {
  const [featuredAuctions, setFeaturedAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    ended: 0
  });

  useEffect(() => {
    fetchFeaturedAuctions();
  }, []);

  const fetchFeaturedAuctions = async () => {
    try {
      const response = await auctionAPI.getAll();
      const auctions = response.data;

      // Get featured auctions (active ones, limited to 6)
      const activeAuctions = auctions
        .filter(auction => auction.status === 'active')
        .slice(0, 6);

      setFeaturedAuctions(activeAuctions);

      // Calculate stats
      setStats({
        total: auctions.length,
        active: auctions.filter(a => a.status === 'active').length,
        ended: auctions.filter(a => a.status === 'ended' || a.status === 'completed').length
      });
    } catch (error) {
      console.error('Error fetching auctions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'badge-warning',
      active: 'badge-danger',
      ended: 'badge-dark',
      completed: 'badge-secondary',
      cancelled: 'badge-outline-danger'
    };
    return badges[status] || 'badge-secondary';
  };

  const formatTimeRemaining = (endDate) => {
    const now = moment();
    const end = moment(endDate);

    if (end.isBefore(now)) {
      return 'Ended';
    }

    const duration = moment.duration(end.diff(now));
    const days = Math.floor(duration.asDays());
    const hours = duration.hours();
    const minutes = duration.minutes();

    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  };

  return (
    <div className="container-fluid" style={{ backgroundColor: '#121212', color: '#f8f9fa', minHeight: '100vh', padding: '40px' }}>
      {/* Hero Section */}
      <div className="text-center mb-5" style={{ padding: '60px 0' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: 'bold', color: '#FF4C4C', marginBottom: '20px' }}>
          Welcome to AuctionHub
        </h1>
        <p style={{ fontSize: '1.2rem', color: '#bbb', marginBottom: '30px', maxWidth: '600px', margin: '0 auto 30px' }}>
          Discover amazing items, place bids in real-time, and win incredible deals.
          Join thousands of users in our thriving auction community.
        </p>
        <div className="d-flex justify-content-center" style={{ gap: '15px' }}>
          <Link to="/auctions" className="btn" style={{ background: '#FF4C4C', color: '#fff', padding: '12px 30px', fontSize: '18px', borderRadius: '8px' }}>
            Browse Auctions
          </Link>
          <Link to="/register" className="btn" style={{ background: '#1c1c1c', color: '#FF4C4C', padding: '12px 30px', fontSize: '18px', border: '1px solid #FF4C4C', borderRadius: '8px' }}>
            Join Now
          </Link>
        </div>
      </div>

      {/* Stats Section */}
      <div className="d-flex justify-content-center mb-5">
        <div className="d-flex" style={{ gap: '40px' }}>
          <div className="text-center">
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#FF4C4C' }}>
              {stats.total}
            </div>
            <div style={{ color: '#bbb' }}>Total Auctions</div>
          </div>
          <div className="text-center">
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#DC3545' }}>
              {stats.active}
            </div>
            <div style={{ color: '#bbb' }}>Active Now</div>
          </div>
          <div className="text-center">
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#6C757D' }}>
              {stats.ended}
            </div>
            <div style={{ color: '#bbb' }}>Completed</div>
          </div>
        </div>
      </div>

      {/* Featured Auctions */}
      <div className="mb-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 style={{ fontSize: '2rem', fontWeight: '600', color: '#f8f9fa' }}>
            🔥 Active Auctions
          </h2>
          <Link to="/auctions" className="btn" style={{ background: '#FF4C4C', color: '#fff', borderRadius: '6px' }}>
            View All
          </Link>
        </div>

        {loading ? (
          <div className="text-center">
            <div className="spinner"></div>
          </div>
        ) : featuredAuctions.length > 0 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '20px'
          }}>
            {featuredAuctions.map((auction) => (
              <div key={auction.id} className="card" style={{ background: '#1E1E1E', border: '1px solid #333', color: '#fff', transition: 'transform 0.2s' }}>
                <div className="card-header d-flex justify-content-between align-items-center" style={{ background: '#2c2c2c', borderBottom: '1px solid #333' }}>
                  <h5 className="card-title mb-0" style={{ color: '#FF4C4C' }}>{auction.itemName}</h5>
                  <span className={`badge ${getStatusBadge(auction.status)}`}>
                    {auction.status}
                  </span>
                </div>

                <div style={{ marginBottom: '15px', padding: '15px' }}>
                  <p style={{ color: '#ccc', marginBottom: '10px' }}>
                    {auction.description.length > 100
                      ? `${auction.description.substring(0, 100)}...`
                      : auction.description
                    }
                  </p>

                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ fontWeight: '500' }}>Current Bid:</span>
                    <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#FF4C4C' }}>
                      ${parseFloat(auction.currentHighestBid || auction.startingPrice).toFixed(2)}
                    </span>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ fontWeight: '500' }}>Seller:</span>
                    <span style={{ color: '#bbb' }}>{auction.seller?.username}</span>
                  </div>

                  {auction.status === 'active' && (
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span style={{ fontWeight: '500' }}>Time Left:</span>
                      <span style={{ color: '#FF4C4C', fontWeight: '500' }}>
                        {formatTimeRemaining(auction.endDate)}
                      </span>
                    </div>
                  )}
                </div>

                <Link
                  to={`/auctions/${auction.id}`}
                  className="btn w-100"
                  style={{ background: '#FF4C4C', color: '#fff', borderRadius: '0 0 6px 6px' }}
                >
                  View Details & Bid
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center" style={{ padding: '40px' }}>
            <h4 style={{ color: '#bbb' }}>No active auctions at the moment</h4>
            <p style={{ color: '#777' }}>Check back later for new auctions!</p>
          </div>
        )}
      </div>

      {/* Features Section */}
      <div className="mb-5" style={{ padding: '60px 0', background: '#1A1A1A', margin: '0 -20px', paddingLeft: '20px', paddingRight: '20px' }}>
        <div className="container">
          <h2 className="text-center mb-5" style={{ fontSize: '2.5rem', fontWeight: '600', color: '#FF4C4C' }}>
            Why Choose AuctionHub?
          </h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '30px'
          }}>
            <div className="text-center">
              <div style={{ fontSize: '3rem', marginBottom: '15px', color: '#FF4C4C' }}>⚡</div>
              <h4 style={{ marginBottom: '15px', color: '#fff' }}>Real-Time Bidding</h4>
              <p style={{ color: '#bbb' }}>
                Experience live bidding with instant updates. See bids as they happen and never miss an opportunity.
              </p>
            </div>

            <div className="text-center">
              <div style={{ fontSize: '3rem', marginBottom: '15px', color: '#FF4C4C' }}>🔔</div>
              <h4 style={{ marginBottom: '15px', color: '#fff' }}>Smart Notifications</h4>
              <p style={{ color: '#bbb' }}>
                Get notified when you're outbid, when auctions end, and when sellers make decisions.
              </p>
            </div>

            <div className="text-center">
              <div style={{ fontSize: '3rem', marginBottom: '15px', color: '#FF4C4C' }}>🛡</div>
              <h4 style={{ marginBottom: '15px', color: '#fff' }}>Secure Transactions</h4>
              <p style={{ color: '#bbb' }}>
                Safe and secure platform with automated invoicing and email confirmations.
              </p>
            </div>

            <div className="text-center">
              <div style={{ fontSize: '3rem', marginBottom: '15px', color: '#FF4C4C' }}>💬</div>
              <h4 style={{ marginBottom: '15px', color: '#fff' }}>Counter Offers</h4>
              <p style={{ color: '#bbb' }}>
                Sellers can make counter offers, giving both parties more flexibility in negotiations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
