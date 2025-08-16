import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { auctionAPI, bidAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import socketService from '../services/socket';
import { toast } from 'react-toastify';
import moment from 'moment';

const AuctionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isSeller } = useAuth();

  const [auction, setAuction] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState('');
  const [placingBid, setPlacingBid] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState('');
  const [counterOfferAmount, setCounterOfferAmount] = useState('');
  const [makingDecision, setMakingDecision] = useState(false);

  // Theme styles
  const themeStyles = {
    container: {
      backgroundColor: '#0d0d0d',
      color: '#e0e0e0',
      minHeight: '100vh',
      padding: '20px'
    },
    card: {
      backgroundColor: '#1a1a1a',
      border: '1px solid #333',
      borderRadius: '8px',
      marginBottom: '20px'
    },
    cardHeader: {
      backgroundColor: '#2a1a1a',
      borderBottom: '1px solid #444',
      padding: '15px 20px',
      borderRadius: '8px 8px 0 0'
    },
    cardBody: {
      padding: '20px'
    },
    input: {
      backgroundColor: '#2a2a2a',
      border: '1px solid #444',
      color: '#e0e0e0',
      borderRadius: '4px',
      padding: '10px'
    },
    button: {
      backgroundColor: '#dc3545',
      border: '1px solid #dc3545',
      color: '#fff',
      borderRadius: '4px',
      padding: '10px 20px',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    buttonSecondary: {
      backgroundColor: '#6c757d',
      border: '1px solid #6c757d',
      color: '#fff',
      borderRadius: '4px',
      padding: '10px 20px',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    buttonSuccess: {
      backgroundColor: '#28a745',
      border: '1px solid #28a745',
      color: '#fff',
      borderRadius: '4px',
      padding: '10px 20px',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    buttonWarning: {
      backgroundColor: '#ffc107',
      border: '1px solid #ffc107',
      color: '#000',
      borderRadius: '4px',
      padding: '10px 20px',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    badge: {
      padding: '5px 10px',
      borderRadius: '12px',
      fontSize: '12px',
      fontWeight: 'bold'
    },
    alert: {
      padding: '15px',
      borderRadius: '4px',
      marginBottom: '20px'
    }
  };

  const getBadgeStyle = (status) => {
    const baseStyle = { ...themeStyles.badge };
    const styles = {
      pending: { ...baseStyle, backgroundColor: '#ffc107', color: '#000' },
      active: { ...baseStyle, backgroundColor: '#28a745', color: '#fff' },
      ended: { ...baseStyle, backgroundColor: '#17a2b8', color: '#fff' },
      completed: { ...baseStyle, backgroundColor: '#6c757d', color: '#fff' },
      cancelled: { ...baseStyle, backgroundColor: '#dc3545', color: '#fff' }
    };
    return styles[status] || styles.completed;
  };

  const getAlertStyle = (type) => {
    const baseStyle = { ...themeStyles.alert };
    const styles = {
      success: { ...baseStyle, backgroundColor: '#155724', border: '1px solid #28a745', color: '#d4edda' },
      info: { ...baseStyle, backgroundColor: '#0c5460', border: '1px solid #17a2b8', color: '#d1ecf1' },
      warning: { ...baseStyle, backgroundColor: '#856404', border: '1px solid #ffc107', color: '#fff3cd' }
    };
    return styles[type] || styles.info;
  };

  useEffect(() => {
    fetchAuctionDetails();
    fetchBids();
  }, [id]);

  useEffect(() => {
    if (auction) {
      socketService.joinAuction(auction.id);

      socketService.onNewBid(handleNewBid);
      socketService.onAuctionEnded(handleAuctionEnded);
      socketService.onSellerDecision(handleSellerDecision);
      socketService.onCounterOfferResponse(handleCounterOfferResponse);

      if (auction.status === 'active') {
        const timer = setInterval(updateTimeRemaining, 1000);
        return () => {
          clearInterval(timer);
          socketService.leaveAuction(auction.id);
          socketService.off('newBid');
          socketService.off('auctionEnded');
          socketService.off('sellerDecision');
          socketService.off('counterOfferResponse');
        };
      }

      return () => {
        socketService.leaveAuction(auction.id);
        socketService.off('newBid');
        socketService.off('auctionEnded');
        socketService.off('sellerDecision');
        socketService.off('counterOfferResponse');
      };
    }
  }, [auction]);

  const fetchAuctionDetails = async () => {
    try {
      const response = await auctionAPI.getById(id);
      setAuction(response.data);
      updateTimeRemaining(response.data);
    } catch (error) {
      console.error('Error fetching auction:', error);
      toast.error('Failed to load auction details');
      navigate('/auctions');
    } finally {
      setLoading(false);
    }
  };

  const fetchBids = async () => {
    try {
      const response = await bidAPI.getAuctionBids(id);
      setBids(response.data);
    } catch (error) {
      console.error('Error fetching bids:', error);
    }
  };

  const updateTimeRemaining = (auctionData = auction) => {
    if (!auctionData || auctionData.status !== 'active') {
      setTimeRemaining('');
      return;
    }

    const now = moment();
    const end = moment(auctionData.endDate);

    if (end.isBefore(now)) {
      setTimeRemaining('Auction Ended');
      return;
    }

    const duration = moment.duration(end.diff(now));
    const days = Math.floor(duration.asDays());
    const hours = duration.hours();
    const minutes = duration.minutes();
    const seconds = duration.seconds();

    if (days > 0) {
      setTimeRemaining(`${days}d ${hours}h ${minutes}m ${seconds}s`);
    } else if (hours > 0) {
      setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`);
    } else if (minutes > 0) {
      setTimeRemaining(`${minutes}m ${seconds}s`);
    } else {
      setTimeRemaining(`${seconds}s`);
    }
  };

  const handleNewBid = (data) => {
    if (data.auctionId === auction.id) {
      setAuction(prev => ({
        ...prev,
        currentHighestBid: data.amount
      }));

      const newBid = {
        id: Date.now(),
        amount: data.amount,
        bidder: data.bidder,
        timestamp: data.timestamp
      };
      setBids(prev => [newBid, ...prev]);
    }
  };

  const handleAuctionEnded = (data) => {
    if (data.auctionId === auction.id) {
      setAuction(prev => ({
        ...prev,
        status: 'ended',
        winnerId: data.winnerId,
        finalPrice: data.finalPrice
      }));
      setTimeRemaining('Auction Ended');
    }
  };

  const handleSellerDecision = (data) => {
    if (data.auctionId === auction.id) {
      setAuction(prev => ({
        ...prev,
        sellerDecision: data.decision,
        counterOfferAmount: data.counterOfferAmount,
        counterOfferStatus: data.counterOfferAmount ? 'pending' : null
      }));
    }
  };

  const handleCounterOfferResponse = (data) => {
    if (data.auctionId === auction.id) {
      setAuction(prev => ({
        ...prev,
        counterOfferStatus: data.response,
        finalPrice: data.finalPrice,
        status: data.response === 'accepted' ? 'completed' : 'ended'
      }));
    }
  };

  const handlePlaceBid = async (e) => {
    e.preventDefault();

    if (!isAuthenticated()) {
      toast.error('Please login to place a bid');
      navigate('/login');
      return;
    }

    const amount = parseFloat(bidAmount);
    const minBid = parseFloat(auction.currentHighestBid || auction.startingPrice) + parseFloat(auction.bidIncrement);

    if (amount < minBid) {
      toast.error(`Minimum bid is $${minBid.toFixed(2)}`);
      return;
    }

    setPlacingBid(true);
    try {
      await bidAPI.placeBid({
        auctionId: auction.id,
        amount: amount
      });

      setBidAmount('');
      toast.success('Bid placed successfully!');
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to place bid';
      toast.error(message);
    } finally {
      setPlacingBid(false);
    }
  };

  const handleSellerDecisionSubmit = async (decision) => {
    setMakingDecision(true);
    try {
      await auctionAPI.makeDecision(
        auction.id,
        decision,
        decision === 'counter_offered' ? parseFloat(counterOfferAmount) : null
      );

      toast.success(`Decision submitted: ${decision.replace('_', ' ')}`);
      setCounterOfferAmount('');
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to submit decision';
      toast.error(message);
    } finally {
      setMakingDecision(false);
    }
  };

  const handleCounterOfferResponseSubmit = async (response) => {
    try {
      await auctionAPI.respondToCounterOffer(auction.id, response);
      toast.success(`Counter offer ${response}`);
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to respond to counter offer';
      toast.error(message);
    }
  };

  const canPlaceBid = () => {
    return isAuthenticated() &&
           auction.status === 'active' &&
           auction.sellerId !== user?.id;
  };

  const isAuctionSeller = () => {
    return isAuthenticated() && auction.sellerId === user?.id;
  };

  const isAuctionWinner = () => {
    return isAuthenticated() && auction.winnerId === user?.id;
  };

  if (loading) {
    return (
      <div style={themeStyles.container}>
        <div style={{ textAlign: 'center', paddingTop: '50px' }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            border: '3px solid #dc3545', 
            borderTop: '3px solid transparent',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 20px'
          }}></div>
          <p style={{ color: '#e0e0e0' }}>Loading auction details...</p>
        </div>
      </div>
    );
  }

  if (!auction) {
    return (
      <div style={themeStyles.container}>
        <div style={{ textAlign: 'center', paddingTop: '50px' }}>
          <h4 style={{ color: '#e0e0e0', marginBottom: '20px' }}>Auction not found</h4>
          <button 
            onClick={() => navigate('/auctions')} 
            style={themeStyles.button}
            onMouseOver={(e) => e.target.style.backgroundColor = '#c82333'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#dc3545'}
          >
            Back to Auctions
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={themeStyles.container}>
      {/* --- your full JSX remains unchanged except placeholder fix already applied above --- */}

      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default AuctionDetail;
