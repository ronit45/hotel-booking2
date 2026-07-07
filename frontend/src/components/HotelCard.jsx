import React from 'react';
import { useNavigate } from 'react-router-dom';

const HotelCard = ({ hotel, onBook, isActive, onHoverEnter, onHoverLeave }) => {
  const navigate = useNavigate();
  const stars = '★'.repeat(hotel.starRating || 0) + '☆'.repeat(5 - (hotel.starRating || 0));

  return (
    <div 
      className={`hotel-card glass animate-fade-in ${isActive ? 'active-hotel' : ''}`}
      onMouseEnter={onHoverEnter}
      onMouseLeave={onHoverLeave}
      style={{
        transform: isActive ? 'scale(1.02)' : 'scale(1)',
        boxShadow: isActive ? '0 0 20px rgba(139, 92, 246, 0.4)' : '',
        border: isActive ? '1px solid var(--primary-color)' : '',
        transition: 'all 0.2s ease',
        height: '100%'
      }}
    >
      <img 
        src={(hotel.images && hotel.images[0]) || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80'} 
        alt={hotel.name} 
        className="hotel-card-img"
        style={{ cursor: 'pointer' }}
        onClick={() => navigate(`/hotel/${hotel._id}`)}
      />
      <div className="hotel-card-content flex flex-col h-full" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Header */}
        <div className="flex justify-between items-center" style={{ marginBottom: '0.25rem' }}>
          <h3 
            style={{ margin: 0, fontSize: '1.1rem', cursor: 'pointer' }}
            onClick={() => navigate(`/hotel/${hotel._id}`)}
          >
            {hotel.name}
          </h3>
          <span style={{ 
            background: 'linear-gradient(135deg, var(--primary-color), var(--accent-color))', 
            color: 'white', padding: '0.25rem 0.75rem', borderRadius: '1rem', fontWeight: 'bold', whiteSpace: 'nowrap' 
          }}>
            ${hotel.pricePerNight}/n
          </span>
        </div>

        {/* Star Rating & Type */}
        <div className="flex items-center gap-4" style={{ marginBottom: '0.5rem', fontSize: '0.85rem' }}>
          <span style={{ color: '#fbbf24', letterSpacing: '1px' }}>{stars}</span>
          {hotel.type && (
            <span className="tag" style={{ margin: 0, background: 'rgba(139, 92, 246, 0.2)', color: '#c4b5fd' }}>
              {hotel.type}
            </span>
          )}
        </div>

        {/* Location */}
        <p style={{ fontSize: '0.85rem', marginBottom: '0.5rem', color: '#93c5fd' }}>
          📍 {hotel.city}, {hotel.country}
          {hotel.distanceKm != null && (
            <span style={{ color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
              ({hotel.distanceKm} km away)
            </span>
          )}
        </p>

        {/* Description */}
        <p style={{ fontSize: '0.85rem', marginBottom: '0.75rem', flex: 1, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {hotel.description}
        </p>
        
        {/* Amenities */}
        <div style={{ marginBottom: '0.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
          {hotel.amenities && hotel.amenities.slice(0, 4).map((amenity, index) => (
            <span key={index} className="tag">{amenity}</span>
          ))}
          {hotel.amenities && hotel.amenities.length > 4 && (
            <span className="tag" style={{ background: 'rgba(255,255,255,0.1)' }}>+{hotel.amenities.length - 4} more</span>
          )}
        </div>

        <div style={{ marginTop: 'auto' }}>
          {/* Rating & Reviews */}
          <div className="flex justify-between items-center" style={{ marginBottom: '0.75rem' }}>
            {hotel.averageRating > 0 ? (
              <span style={{ fontSize: '0.85rem', color: '#fbbf24' }}>
                ⭐ {hotel.averageRating.toFixed(1)} 
                <span style={{ color: 'var(--text-muted)', marginLeft: '0.25rem' }}>
                  ({hotel.reviewCount || 0} reviews)
                </span>
              </span>
            ) : (
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No reviews yet</span>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <button 
              className="btn btn-outline" 
              style={{ flex: 1 }}
              onClick={() => navigate(`/hotel/${hotel._id}`)}
            >
              View Details
            </button>
            <button 
              className="btn btn-primary" 
              style={{ flex: 1 }}
              onClick={() => onBook(hotel)}
            >
              Book Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelCard;
