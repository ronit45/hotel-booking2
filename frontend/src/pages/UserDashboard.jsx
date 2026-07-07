import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Map, Overlay } from 'pigeon-maps';
import HotelCard from '../components/HotelCard';

const QUICK_FILTERS = [
  { label: '🏖️ Beach', value: 'beach access' },
  { label: '🏊 Pool', value: 'pool' },
  { label: '💆 Spa', value: 'spa' },
  { label: '🏋️ Gym', value: 'gym' },
  { label: '🐕 Pet Friendly', value: 'pet friendly' },
  { label: '💰 Budget', value: 'cheap' },
  { label: '👑 Luxury', value: 'luxury' },
  { label: '🏨 Resort', value: 'resort' },
  { label: '🏠 Villa', value: 'villa' },
];

const UserDashboard = () => {
  const navigate = useNavigate();

  // Search state
  const [location, setLocation] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [filterPrompt, setFilterPrompt] = useState('');

  // Pagination & Results state
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchMeta, setSearchMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Map state
  const [mapCenter, setMapCenter] = useState([51.505, -0.09]);
  const [mapZoom, setMapZoom] = useState(13);
  const [bounds, setBounds] = useState(null); // triggers query
  const [activeHotelId, setActiveHotelId] = useState(null);
  const [showMap, setShowMap] = useState(false);

  // Bookings state
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('search');
  
  // Refs for scrolling
  const listRef = useRef({});

  useEffect(() => {
    if (activeTab === 'bookings') fetchBookings();
  }, [activeTab]);

  // Execute search when bounds or page changes
  useEffect(() => {
    if (bounds) {
      executeSearch({ bounds, page });
    }
  }, [bounds, page]);

  const fetchBookings = async () => {
    try {
      const res = await axios.get('/api/bookings/my-bookings');
      setBookings(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const executeSearch = async ({ boundsOverride, pageOverride, promptOverride }) => {
    setLoading(true);
    try {
      const queryPrompt = promptOverride !== undefined ? promptOverride : filterPrompt;
      const finalPrompt = location && !boundsOverride ? `${queryPrompt} in ${location}` : queryPrompt;
      const bnds = boundsOverride || bounds;
      
      const res = await axios.post('/api/search', { 
        prompt: finalPrompt,
        bounds: bnds,
        page: pageOverride || page,
        limit: 10
      });
      
      setHotels(res.data.results);
      setTotalPages(res.data.meta.totalPages);
      setSearchMeta({ ...res.data.meta, checkIn, checkOut, guests });

      // Fly to location if parsed by text search and no bounds are present
      if (!bnds && res.data.meta.parsed?.coordinates) {
        setMapCenter([res.data.meta.parsed.coordinates.lat, res.data.meta.parsed.coordinates.lng]);
        setMapZoom(13);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleHotelSearch = (e) => {
    e.preventDefault();
    if (!location) return;
    setShowMap(true);
    setPage(1);
    setBounds(null);
    executeSearch({ pageOverride: 1 });
  };

  const handleFilterSearch = (e, overridePrompt) => {
    if (e) e.preventDefault();
    setPage(1);
    executeSearch({ pageOverride: 1, promptOverride: overridePrompt });
  };

  const handleQuickFilter = (filterValue) => {
    const newPrompt = filterPrompt ? `${filterPrompt} ${filterValue}` : filterValue;
    setFilterPrompt(newPrompt);
    handleFilterSearch(null, newPrompt);
  };

  const handleBookNow = (hotel) => {
    navigate(`/hotel/${hotel._id}`, { state: { checkIn, checkOut, guests } });
  };

  const getNights = () => {
    if (!checkIn || !checkOut) return 0;
    return Math.max(1, Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)));
  };

  const scrollToHotel = (id) => {
    setActiveHotelId(id);
    if (listRef.current[id]) {
      listRef.current[id].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Pigeon Maps bounds handler
  const handleBoundsChanged = ({ center, zoom, bounds: pBounds }) => {
    setMapCenter(center);
    setMapZoom(zoom);
    setBounds({
      southWest: { lat: pBounds.sw[0], lng: pBounds.sw[1] },
      northEast: { lat: pBounds.ne[0], lng: pBounds.ne[1] }
    });
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 100px)' }}>
      {/* Header */}
      <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ margin: 0 }}>Discover Your Next Stay</h1>
        <div className="flex gap-4">
          <button className={`btn ${activeTab === 'search' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('search')}>🔍 Search</button>
          <button className={`btn ${activeTab === 'bookings' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('bookings')}>📋 My Bookings</button>
        </div>
      </div>

      {activeTab === 'search' ? (
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          {/* Top Bars */}
          <div className="glass-panel" style={{ marginBottom: '1rem' }}>
            <form onSubmit={handleHotelSearch}>
              <div className="flex gap-4" style={{ flexWrap: 'wrap' }}>
                <div style={{ flex: 2, minWidth: '200px' }}>
                  <label>Location / Destination</label>
                  <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g., Bali, Paris, Tokyo..." required />
                </div>
                <div style={{ flex: 1, minWidth: '140px' }}>
                  <label>Check In</label>
                  <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
                </div>
                <div style={{ flex: 1, minWidth: '140px' }}>
                  <label>Check Out</label>
                  <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
                </div>
                <div style={{ flex: 0.5, minWidth: '100px' }}>
                  <label>Guests</label>
                  <input type="number" min="1" max="20" value={guests} onChange={(e) => setGuests(parseInt(e.target.value) || 1)} />
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', whiteSpace: 'nowrap' }} disabled={loading}>
                    {loading && !bounds ? 'Searching...' : 'Search'}
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Map/List Split View */}
          {showMap ? (
            <div style={{ display: 'flex', flex: 1, gap: '1.5rem', height: '600px' }}>
              
              {/* Left Column: List & Filters */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <form onSubmit={handleFilterSearch} className="flex gap-2 items-center" style={{ marginBottom: '1rem' }}>
                  <input type="text" value={filterPrompt} onChange={(e) => setFilterPrompt(e.target.value)} placeholder="e.g., cheap resort under $150 with pool..." style={{ flex: 1, padding: '0.75rem' }} />
                  <button type="submit" className="btn btn-primary" disabled={loading}>✨ Filter</button>
                </form>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                  {QUICK_FILTERS.map((f) => (
                    <button key={f.value} className="btn btn-outline" style={{ padding: '0.3rem 0.8rem', fontSize: '0.8rem', borderRadius: '99px' }} onClick={() => handleQuickFilter(f.value)}>
                      {f.label}
                    </button>
                  ))}
                </div>

                {searchMeta && !loading && (
                  <p style={{ margin: '0 0 1rem 0', fontSize: '0.9rem' }}>
                    Showing page {page} of {totalPages} ({searchMeta.totalResults} results in this area)
                    {getNights() > 0 && <span> • <strong>{getNights()}</strong> nights</span>}
                  </p>
                )}

                {/* Scrollable List */}
                <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {hotels.map(hotel => (
                    <div key={hotel._id} ref={el => listRef.current[hotel._id] = el}>
                      <HotelCard 
                        hotel={hotel} 
                        onBook={handleBookNow} 
                        isActive={activeHotelId === hotel._id}
                        onHoverEnter={() => setActiveHotelId(hotel._id)}
                        onHoverLeave={() => setActiveHotelId(null)}
                      />
                    </div>
                  ))}
                  {hotels.length === 0 && !loading && (
                    <div style={{ textAlign: 'center', padding: '2rem', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
                      <p>No hotels found in this map area.</p>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Try zooming out or clearing your filters.</p>
                    </div>
                  )}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="flex justify-between items-center" style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '12px' }}>
                    <button className="btn btn-outline" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1 || loading}>← Prev</button>
                    <span>Page {page} of {totalPages}</span>
                    <button className="btn btn-outline" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages || loading}>Next →</button>
                  </div>
                )}
              </div>

              {/* Right Column: Pigeon Map */}
              <div style={{ flex: 1, borderRadius: '16px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                <Map 
                  center={mapCenter} 
                  zoom={mapZoom} 
                  onBoundsChanged={handleBoundsChanged}
                >
                  {hotels.map(hotel => (
                    hotel.location?.coordinates && (
                      <Overlay 
                        key={hotel._id} 
                        anchor={[hotel.location.coordinates[1], hotel.location.coordinates[0]]} 
                        offset={[15, 30]} // Center bottom offset for a typical pin
                      >
                        <div 
                          onClick={() => scrollToHotel(hotel._id)}
                          onMouseEnter={() => setActiveHotelId(hotel._id)}
                          onMouseLeave={() => setActiveHotelId(null)}
                          style={{
                            background: activeHotelId === hotel._id ? 'var(--primary-color)' : '#1f2937',
                            border: `2px solid ${activeHotelId === hotel._id ? '#fff' : 'rgba(255,255,255,0.5)'}`,
                            color: 'white',
                            borderRadius: '50%',
                            width: '30px',
                            height: '30px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 'bold',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
                            transform: activeHotelId === hotel._id ? 'scale(1.2)' : 'scale(1)',
                            transition: 'all 0.2s ease',
                            cursor: 'pointer',
                            position: 'relative'
                          }}
                        >
                          🏨
                          {/* Mini Popup equivalent using absolute positioning */}
                          {activeHotelId === hotel._id && (
                            <div style={{
                              position: 'absolute',
                              bottom: '35px',
                              left: '50%',
                              transform: 'translateX(-50%)',
                              background: 'white',
                              color: 'black',
                              padding: '0.5rem',
                              borderRadius: '8px',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                              whiteSpace: 'nowrap',
                              textAlign: 'center',
                              zIndex: 10
                            }}>
                              <strong style={{ display: 'block' }}>{hotel.name}</strong>
                              <span style={{ color: '#666' }}>${hotel.pricePerNight}/night</span>
                            </div>
                          )}
                        </div>
                      </Overlay>
                    )
                  ))}
                </Map>
              </div>

            </div>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', minHeight: '400px' }}>
              <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Search for a destination above to view the interactive map.</p>
            </div>
          )}
        </div>
      ) : (
        /* ─── My Bookings Tab ─── */
        <div className="glass-panel">
          <h2>My Bookings</h2>
          {bookings.length === 0 ? <p>No bookings yet. Start exploring hotels!</p> : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', minWidth: '600px' }}>
                <thead>
                  <tr>
                    <th style={{ padding: '1rem', borderBottom: '1px solid var(--card-border)' }}>Hotel</th>
                    <th style={{ padding: '1rem', borderBottom: '1px solid var(--card-border)' }}>Check In</th>
                    <th style={{ padding: '1rem', borderBottom: '1px solid var(--card-border)' }}>Check Out</th>
                    <th style={{ padding: '1rem', borderBottom: '1px solid var(--card-border)' }}>Guests</th>
                    <th style={{ padding: '1rem', borderBottom: '1px solid var(--card-border)' }}>Total</th>
                    <th style={{ padding: '1rem', borderBottom: '1px solid var(--card-border)' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map(b => (
                    <tr key={b._id}>
                      <td style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <Link to={`/hotel/${b.hotelId}`} style={{ color: '#93c5fd', textDecoration: 'none' }}>{b.hotelName}</Link>
                      </td>
                      <td style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{new Date(b.checkIn).toLocaleDateString()}</td>
                      <td style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{new Date(b.checkOut).toLocaleDateString()}</td>
                      <td style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{b.guests || '-'}</td>
                      <td style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>${b.totalPrice}</td>
                      <td style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                        <span className="tag" style={{ background: b.status === 'confirmed' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(251, 191, 36, 0.2)', color: b.status === 'confirmed' ? '#6ee7b7' : '#fbbf24' }}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
