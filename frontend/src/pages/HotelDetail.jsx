import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const HotelDetail = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [hotel, setHotel] = useState(null);
  const [nearbyHotels, setNearbyHotels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  // Booking form (pre-filled from search state if available)
  const [checkIn, setCheckIn] = useState(location.state?.checkIn || '');
  const [checkOut, setCheckOut] = useState(location.state?.checkOut || '');
  const [guests, setGuests] = useState(location.state?.guests || 1);

  useEffect(() => {
    fetchHotel();
    fetchNearby();
  }, [id]);

  const fetchHotel = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/hotels/${id}`);
      setHotel(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchNearby = async () => {
    try {
      const res = await axios.get(`/api/hotels/${id}/nearby`);
      setNearbyHotels(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const getNights = () => {
    if (!checkIn || !checkOut) return 0;
    return Math.max(1, Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)));
  };

  const handleBook = async () => {
    if (!checkIn || !checkOut) {
      alert('Please select check-in and check-out dates.');
      return;
    }
    setBooking(true);
    try {
      await axios.post('/api/bookings', {
        hotelId: hotel._id,
        hotelName: hotel.name,
        checkIn,
        checkOut,
        guests,
        totalPrice: hotel.pricePerNight * getNights()
      });
      alert('🎉 Booking confirmed!');
      navigate('/user-dashboard');
    } catch (err) {
      alert('Booking failed. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Loading hotel details...</p>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <h2>Hotel not found</h2>
        <Link to="/user-dashboard" className="btn btn-primary" style={{ marginTop: '1rem' }}>Back to Search</Link>
      </div>
    );
  }

  const stars = '★'.repeat(hotel.starRating || 0) + '☆'.repeat(5 - (hotel.starRating || 0));
  const images = hotel.images?.length > 0 ? hotel.images : ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80'];

  return (
    <div className="animate-fade-in">
      {/* Breadcrumb */}
      <div style={{ marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        <Link to="/user-dashboard" style={{ color: 'var(--primary-color)', textDecoration: 'none' }}>← Back to Search</Link>
      </div>

      <div className="flex gap-4" style={{ flexWrap: 'wrap', alignItems: 'flex-start' }}>
        {/* Left Column — Hotel Info */}
        <div style={{ flex: 2, minWidth: '350px' }}>
          {/* Image Gallery */}
          <div style={{ marginBottom: '1.5rem' }}>
            <img 
              src={images[activeImage]} 
              alt={hotel.name} 
              style={{ width: '100%', height: '400px', objectFit: 'cover', borderRadius: '16px' }}
            />
            {images.length > 1 && (
              <div className="flex gap-4" style={{ marginTop: '0.75rem', overflowX: 'auto' }}>
                {images.map((img, i) => (
                  <img 
                    key={i}
                    src={img} 
                    alt={`${hotel.name} ${i + 1}`}
                    onClick={() => setActiveImage(i)}
                    style={{ 
                      width: '80px', height: '60px', objectFit: 'cover', borderRadius: '8px', cursor: 'pointer',
                      border: activeImage === i ? '2px solid var(--primary-color)' : '2px solid transparent',
                      opacity: activeImage === i ? 1 : 0.6,
                      transition: 'all 0.2s ease'
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Hotel Name & Meta */}
          <div style={{ marginBottom: '1.5rem' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h1 style={{ margin: 0, fontSize: '2rem' }}>{hotel.name}</h1>
              <span style={{ 
                background: 'linear-gradient(135deg, var(--primary-color), var(--accent-color))', 
                color: 'white', padding: '0.5rem 1.25rem', borderRadius: '1rem', fontWeight: 'bold', fontSize: '1.3rem'
              }}>
                ${hotel.pricePerNight}<span style={{ fontSize: '0.8rem', fontWeight: '400' }}>/night</span>
              </span>
            </div>
            <div className="flex items-center gap-4" style={{ flexWrap: 'wrap' }}>
              <span style={{ color: '#fbbf24', fontSize: '1.1rem', letterSpacing: '2px' }}>{stars}</span>
              <span className="tag" style={{ background: 'rgba(139, 92, 246, 0.2)', color: '#c4b5fd' }}>{hotel.type}</span>
              <span style={{ color: '#93c5fd' }}>📍 {hotel.city}, {hotel.country}</span>
              {hotel.averageRating > 0 && (
                <span style={{ color: '#fbbf24' }}>⭐ {hotel.averageRating.toFixed(1)} ({hotel.reviews?.length || 0} reviews)</span>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="glass-panel" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.3rem' }}>About This Property</h2>
            <p style={{ lineHeight: '1.8' }}>{hotel.description}</p>
            {hotel.address && <p style={{ marginTop: '0.5rem', color: '#93c5fd' }}>📫 {hotel.address}</p>}
          </div>

          {/* Facilities / Amenities */}
          <div className="glass-panel" style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.3rem' }}>Facilities & Amenities</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem' }}>
              {hotel.amenities && hotel.amenities.map((amenity, i) => (
                <div key={i} style={{ 
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px'
                }}>
                  <span style={{ fontSize: '1.2rem' }}>
                    {amenity === 'Free WiFi' ? '📶' :
                     amenity === 'Pool' ? '🏊' :
                     amenity === 'Spa' ? '💆' :
                     amenity === 'Gym' ? '🏋️' :
                     amenity === 'Restaurant' ? '🍽️' :
                     amenity === 'Bar' ? '🍸' :
                     amenity === 'Room Service' ? '🛎️' :
                     amenity === 'Parking' ? '🅿️' :
                     amenity === 'Pet Friendly' ? '🐕' :
                     amenity === 'Beach Access' ? '🏖️' :
                     amenity === 'Hot Tub' ? '♨️' :
                     amenity === 'Sauna' ? '🧖' :
                     amenity === 'Balcony' ? '🌅' :
                     amenity === 'Minibar' ? '🍹' :
                     amenity === 'Airport Shuttle' ? '✈️' :
                     amenity === 'Concierge' ? '👨‍💼' :
                     amenity === 'Kids Club' ? '👶' :
                     amenity === 'Tennis Court' ? '🎾' :
                     amenity === 'Golf Course' ? '⛳' :
                     amenity === 'Rooftop Terrace' ? '🌆' :
                     amenity === 'Yoga Studio' ? '🧘' :
                     amenity === 'Diving Center' ? '🤿' :
                     amenity === 'Bicycle Rental' ? '🚲' :
                     amenity === 'Library' ? '📚' :
                     amenity === 'EV Charging' ? '⚡' :
                     amenity === 'Business Center' ? '💼' :
                     amenity === 'Laundry' ? '👔' :
                     '✅'}
                  </span>
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          {hotel.reviews && hotel.reviews.length > 0 && (
            <div className="glass-panel" style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.3rem' }}>Guest Reviews</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {hotel.reviews.map((review, i) => (
                  <div key={i} style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                    <div className="flex justify-between items-center" style={{ marginBottom: '0.5rem' }}>
                      <strong>{review.userName}</strong>
                      <span style={{ color: '#fbbf24' }}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.9rem' }}>{review.comment}</p>
                    <p style={{ margin: '0.25rem 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(review.date).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column — Booking Card */}
        <div style={{ flex: 1, minWidth: '300px', position: 'sticky', top: '5rem' }}>
          <div className="glass-panel">
            <h2 style={{ fontSize: '1.3rem', marginBottom: '1.5rem' }}>Book Your Stay</h2>
            
            <div className="form-group">
              <label>Check In</label>
              <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} min={new Date().toISOString().split('T')[0]} />
            </div>
            <div className="form-group">
              <label>Check Out</label>
              <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} min={checkIn || new Date().toISOString().split('T')[0]} />
            </div>
            <div className="form-group">
              <label>Number of Guests</label>
              <input type="number" min="1" max="20" value={guests} onChange={(e) => setGuests(parseInt(e.target.value) || 1)} />
            </div>

            {/* Price Breakdown */}
            {getNights() > 0 && (
              <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <div className="flex justify-between" style={{ marginBottom: '0.5rem' }}>
                  <span>${hotel.pricePerNight} × {getNights()} nights</span>
                  <span>${hotel.pricePerNight * getNights()}</span>
                </div>
                <div className="flex justify-between" style={{ marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  <span>Guests</span>
                  <span>{guests}</span>
                </div>
                <hr style={{ border: 'none', borderTop: '1px solid var(--card-border)', margin: '0.5rem 0' }} />
                <div className="flex justify-between" style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                  <span>Total</span>
                  <span style={{ color: 'var(--primary-color)' }}>${hotel.pricePerNight * getNights()}</span>
                </div>
              </div>
            )}

            <button 
              onClick={handleBook} 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '1rem', fontSize: '1.1rem' }}
              disabled={booking || !checkIn || !checkOut}
            >
              {booking ? 'Booking...' : !checkIn || !checkOut ? 'Select Dates to Book' : `Book Now — $${hotel.pricePerNight * getNights()}`}
            </button>
          </div>
        </div>
      </div>

      {/* Nearby Hotels */}
      {nearbyHotels.length > 0 && (
        <div style={{ marginTop: '3rem' }}>
          <h2>Nearby Hotels</h2>
          <div className="grid grid-cols-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))' }}>
            {nearbyHotels.map(h => (
              <div key={h._id} className="hotel-card glass" style={{ cursor: 'pointer' }} onClick={() => navigate(`/hotel/${h._id}`)}>
                <img 
                  src={(h.images && h.images[0]) || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80'} 
                  alt={h.name} 
                  className="hotel-card-img"
                  style={{ height: '150px' }}
                />
                <div className="hotel-card-content" style={{ padding: '1rem' }}>
                  <h4 style={{ margin: 0 }}>{h.name}</h4>
                  <p style={{ margin: '0.25rem 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {h.distanceKm} km away • ${h.pricePerNight}/night
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default HotelDetail;
