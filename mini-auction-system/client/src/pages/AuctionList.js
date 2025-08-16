import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { auctionAPI } from '../services/api';
import moment from 'moment';

const AuctionList = () => {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAuctions();
  }, []);

  const fetchAuctions = async () => {
    try {
      const response = await auctionAPI.getAll();
      setAuctions(response.data);
    } catch (error) {
      console.error('Error fetching auctions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'badge-warning',
      active: 'badge-success',
      ended: 'badge-info',
      completed: 'badge-secondary',
      cancelled: 'badge-danger'
    };
    return badges[status] || 'badge-secondary';
  };

  const getStatusBadgeStyle = (status) => {
    const styles = {
      pending: { backgroundColor: '#ff8c00', color: '#000' },
      active: { backgroundColor: '#28a745', color: '#fff' },
      ended: { backgroundColor: '#17a2b8', color: '#fff' },
      completed: { backgroundColor: '#6c757d', color: '#fff' },
      cancelled: { backgroundColor: '#dc3545', color: '#fff' }
    };
    return styles[status] || { backgroundColor: '#6c757d', color: '#fff' };
  };

  const formatTimeRemaining = (endDate, status) => {
    if (status !== 'active') {
      return status === 'pending' ? 'Not Started' : 'Ended';
    }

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

  // Filter auctions based on status and search term
  const filteredAuctions = auctions.filter(auction => {
    const matchesFilter = filter === 'all' || auction.status === filter;
    const matchesSearch = auction.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         auction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         auction.seller?.username.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getFilterCounts = () => {
    return {
      all: auctions.length,
      active: auctions.filter(a => a.status === 'active').length,
      pending: auctions.filter(a => a.status === 'pending').length,
      ended: auctions.filter(a => a.status === 'ended').length,
      completed: auctions.filter(a => a.status === 'completed').length
    };
  };

  const filterCounts = getFilterCounts();

  if (loading) {
    return (
      <div className="container" style={{ backgroundColor: '#0a0a0a', minHeight: '100vh', paddingTop: '20px' }}>
        <div className="text-center">
          <div className="spinner" style={{ borderTopColor: '#ff6b6b' }}></div>
          <p style={{ color: '#cccccc' }}>Loading auctions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ backgroundColor: '#0a0a0a', minHeight: '100vh', paddingTop: '20px', paddingBottom: '20px' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 style={{ color: '#ff6b6b' }}>All Auctions</h1>
        <div style={{ fontSize: '14px', color: '#cccccc' }}>
          {filteredAuctions.length} of {auctions.length} auctions
        </div>
      </div>

      {/* Search and Filter Controls */}
      <div className="card mb-4" style={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }}>
        <div className="d-flex justify-content-between align-items-center flex-wrap" style={{ gap: '15px', padding: '20px' }}>
          {/* Search */}
          <div style={{ flex: '1', minWidth: '250px' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Search auctions by name, description, or seller..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                backgroundColor: '#2a2a2a',
                border: '1px solid #444',
                color: '#ffffff',
                borderRadius: '4px'
              }}
            />
          </div>

          {/* Status Filter */}
          <div className="d-flex" style={{ gap: '10px', flexWrap: 'wrap' }}>
            <button
              className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter('all')}
              style={{
                fontSize: '14px',
                padding: '5px 12px',
                backgroundColor: filter === 'all' ? '#cc4545' : '#444',
                border: 'none',
                color: '#fff'
              }}
            >
              All ({filterCounts.all})
            </button>
            <button
              className={`btn ${filter === 'active' ? 'btn-success' : 'btn-secondary'}`}
              onClick={() => setFilter('active')}
              style={{
                fontSize: '14px',
                padding: '5px 12px',
                backgroundColor: filter === 'active' ? '#28a745' : '#444',
                border: 'none',
                color: '#fff'
              }}
            >
              Active ({filterCounts.active})
            </button>
            <button
              className={`btn ${filter === 'pending' ? 'btn-warning' : 'btn-secondary'}`}
              onClick={() => setFilter('pending')}
              style={{
                fontSize: '14px',
                padding: '5px 12px',
                backgroundColor: filter === 'pending' ? '#ff8c00' : '#444',
                border: 'none',
                color: filter === 'pending' ? '#000' : '#fff'
              }}
            >
              Pending ({filterCounts.pending})
            </button>
            <button
              className={`btn ${filter === 'ended' ? 'btn-info' : 'btn-secondary'}`}
              onClick={() => setFilter('ended')}
              style={{
                fontSize: '14px',
                padding: '5px 12px',
                backgroundColor: filter === 'ended' ? '#17a2b8' : '#444',
                border: 'none',
                color: '#fff'
              }}
            >
              Ended ({filterCounts.ended})
            </button>
            <button
              className={`btn ${filter === 'completed' ? 'btn-secondary' : 'btn-secondary'}`}
              onClick={() => setFilter('completed')}
              style={{
                fontSize: '14px',
                padding: '5px 12px',
                backgroundColor: filter === 'completed' ? '#6c757d' : '#444',
                border: 'none',
                color: '#fff'
              }}
            >
              Completed ({filterCounts.completed})
            </button>
          </div>
        </div>
      </div>

      {/* Auctions Grid */}
      {filteredAuctions.length > 0 ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
          gap: '20px'
        }}>
          {filteredAuctions.map((auction) => (
            <div key={auction.id} className="card" style={{ 
              transition: 'transform 0.2s', 
              backgroundColor: '#1a1a1a', 
              border: '1px solid #333',
              borderRadius: '8px'
            }}>
              <div className="card-header d-flex justify-content-between align-items-center" style={{
                backgroundColor: '#2a1010',
                border: 'none',
                borderRadius: '8px 8px 0 0',
                borderBottom: '1px solid #4a2020'
              }}>
                <h5 className="card-title mb-0" style={{ color: '#ff6b6b' }}>{auction.itemName}</h5>
                <span className={`badge ${getStatusBadge(auction.status)}`} style={{
                  ...getStatusBadgeStyle(auction.status),
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '12px'
                }}>
                  {auction.status}
                </span>
              </div>

              <div style={{ marginBottom: '15px', padding: '20px', backgroundColor: '#1a1a1a' }}>
                <p style={{ color: '#cccccc', marginBottom: '15px' }}>
                  {auction.description.length > 120
                    ? `${auction.description.substring(0, 120)}...`
                    : auction.description
                  }
                </p>

                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span style={{ fontWeight: '500', color: '#ff6b6b' }}>Starting Price:</span>
                  <span style={{ color: '#cccccc' }}>
                    ${parseFloat(auction.startingPrice).toFixed(2)}
                  </span>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span style={{ fontWeight: '500', color: '#ff6b6b' }}>Current Bid:</span>
                  <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#ff8c8c' }}>
                    ${parseFloat(auction.currentHighestBid || auction.startingPrice).toFixed(2)}
                  </span>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span style={{ fontWeight: '500', color: '#ff6b6b' }}>Seller:</span>
                  <span style={{ color: '#cccccc' }}>{auction.seller?.username}</span>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span style={{ fontWeight: '500', color: '#ff6b6b' }}>
                    {auction.status === 'pending' ? 'Starts:' :
                     auction.status === 'active' ? 'Time Left:' : 'Ended:'}
                  </span>
                  <span style={{
                    color: auction.status === 'active' ? '#ff4444' : '#cccccc',
                    fontWeight: auction.status === 'active' ? '500' : 'normal'
                  }}>
                    {auction.status === 'pending'
                      ? moment(auction.goLiveDate).format('MMM DD, YYYY HH:mm')
                      : auction.status === 'active'
                      ? formatTimeRemaining(auction.endDate, auction.status)
                      : moment(auction.endDate).format('MMM DD, YYYY HH:mm')
                    }
                  </span>
                </div>

                {auction.status === 'ended' && auction.winner && (
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ fontWeight: '500', color: '#ff6b6b' }}>Winner:</span>
                    <span style={{ color: '#66cc66', fontWeight: '500' }}>
                      {auction.winner.username}
                    </span>
                  </div>
                )}

                {auction.status === 'completed' && (
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ fontWeight: '500', color: '#ff6b6b' }}>Final Price:</span>
                    <span style={{ color: '#66cc66', fontWeight: 'bold', fontSize: '1.1rem' }}>
                      ${parseFloat(auction.finalPrice).toFixed(2)}
                    </span>
                  </div>
                )}
              </div>

              <Link
                to={`/auctions/${auction.id}`}
                className={`btn w-100`}
                style={{
                  backgroundColor: auction.status === 'active' ? '#cc4545' : '#666',
                  border: 'none',
                  color: '#fff',
                  borderRadius: '0 0 8px 8px',
                  padding: '10px',
                  textDecoration: 'none',
                  display: 'block',
                  textAlign: 'center'
                }}
              >
                {auction.status === 'active' ? 'View & Bid' : 'View Details'}
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center" style={{ padding: '60px 20px' }}>
          <h4 style={{ color: '#cccccc' }}>
            {searchTerm || filter !== 'all'
              ? 'No auctions match your criteria'
              : 'No auctions available'
            }
          </h4>
          <p style={{ color: '#999' }}>
            {searchTerm || filter !== 'all'
              ? 'Try adjusting your search or filter settings'
              : 'Check back later for new auctions!'
            }
          </p>
          {(searchTerm || filter !== 'all') && (
            <button
              className="btn btn-primary"
              onClick={() => {
                setSearchTerm('');
                setFilter('all');
              }}
              style={{
                backgroundColor: '#cc4545',
                border: 'none',
                borderRadius: '4px',
                padding: '8px 16px'
              }}
            >
              Clear Filters
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default AuctionList;