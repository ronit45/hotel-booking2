import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminDashboard = () => {
  const [hotels, setHotels] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('stats');
  const [seeding, setSeeding] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const [newHotel, setNewHotel] = useState({
    name: '', city: '', country: '', description: '', pricePerNight: '',
    amenities: '', type: 'Hotel', starRating: 3, latitude: '', longitude: ''
  });

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (activeTab === 'hotels') fetchHotels();
    if (activeTab === 'bookings') fetchBookings();
  }, [activeTab, page]);

  const fetchStats = async () => {
    try {
      const res = await axios.get('/api/admin/stats', { headers });
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchHotels = async () => {
    try {
      const res = await axios.get(`/api/admin/hotels?page=${page}&limit=15`, { headers });
      setHotels(res.data.hotels);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBookings = async () => {
    try {
      const res = await axios.get('/api/admin/bookings', { headers });
      setBookings(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddHotel = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/admin/hotels', {
        ...newHotel,
        amenities: newHotel.amenities.split(',').map(a => a.trim()).filter(Boolean)
      }, { headers });
      setNewHotel({
        name: '', city: '', country: '', description: '', pricePerNight: '',
        amenities: '', type: 'Hotel', starRating: 3, latitude: '', longitude: ''
      });
      fetchHotels();
      fetchStats();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteHotel = async (id) => {
    try {
      await axios.delete(`/api/admin/hotels/${id}`, { headers });
      fetchHotels();
      fetchStats();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSeed = async () => {
    if (!window.confirm('⚠️ This will replace ALL existing hotel data with 5,000+ generated hotels. Continue?')) return;
    setSeeding(true);
    try {
      await axios.post('/api/admin/seed', {}, { headers });
      alert('✅ Database seeded successfully!');
      fetchStats();
      if (activeTab === 'hotels') fetchHotels();
    } catch (err) {
      alert('❌ Seeding failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center" style={{ marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1>Admin Control Panel</h1>
        <div className="flex gap-4" style={{ flexWrap: 'wrap' }}>
          <button className={`btn ${activeTab === 'stats' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('stats')}>📊 Stats</button>
          <button className={`btn ${activeTab === 'hotels' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('hotels')}>🏨 Hotels</button>
          <button className={`btn ${activeTab === 'bookings' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('bookings')}>📋 Bookings</button>
        </div>
      </div>

      {/* ─── Stats Tab ─── */}
      {activeTab === 'stats' && stats && (
        <div>
          {/* Stats Cards */}
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            <div className="glass-panel" style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, background: 'linear-gradient(to right, #60a5fa, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {stats.totalHotels.toLocaleString()}
              </p>
              <p style={{ margin: 0 }}>Total Hotels</p>
            </div>
            <div className="glass-panel" style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: '#10b981' }}>{stats.totalBookings}</p>
              <p style={{ margin: 0 }}>Total Bookings</p>
            </div>
            <div className="glass-panel" style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: '#fbbf24' }}>{stats.totalUsers}</p>
              <p style={{ margin: 0 }}>Total Users</p>
            </div>
            <div className="glass-panel" style={{ textAlign: 'center' }}>
              <button onClick={handleSeed} className="btn btn-primary" disabled={seeding} style={{ width: '100%' }}>
                {seeding ? '⏳ Seeding...' : '🌱 Seed DB (5K Hotels)'}
              </button>
              <p style={{ margin: '0.5rem 0 0', fontSize: '0.8rem' }}>Regenerate all hotel data</p>
            </div>
          </div>

          {/* Top Cities & Type Breakdown */}
          <div className="flex gap-4" style={{ flexWrap: 'wrap' }}>
            <div className="glass-panel" style={{ flex: 1, minWidth: '300px' }}>
              <h2>🏙️ Top Cities</h2>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid var(--card-border)' }}>City</th>
                    <th style={{ padding: '0.75rem', textAlign: 'right', borderBottom: '1px solid var(--card-border)' }}>Hotels</th>
                    <th style={{ padding: '0.75rem', textAlign: 'right', borderBottom: '1px solid var(--card-border)' }}>Avg Price</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.topCities.map(c => (
                    <tr key={c._id}>
                      <td style={{ padding: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{c._id}</td>
                      <td style={{ padding: '0.75rem', textAlign: 'right', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{c.count}</td>
                      <td style={{ padding: '0.75rem', textAlign: 'right', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>${Math.round(c.avgPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="glass-panel" style={{ flex: 1, minWidth: '250px' }}>
              <h2>🏷️ Hotel Types</h2>
              {stats.typeBreakdown.map(t => (
                <div key={t._id} style={{ marginBottom: '0.75rem' }}>
                  <div className="flex justify-between items-center" style={{ marginBottom: '0.25rem' }}>
                    <span>{t._id}</span>
                    <span style={{ color: 'var(--text-muted)' }}>{t.count}</span>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px' }}>
                    <div style={{ 
                      width: `${(t.count / stats.totalHotels) * 100}%`, 
                      height: '100%', 
                      background: 'linear-gradient(to right, var(--primary-color), var(--accent-color))', 
                      borderRadius: '3px',
                      transition: 'width 0.5s ease'
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── Hotels Tab ─── */}
      {activeTab === 'hotels' && (
        <div className="flex gap-4" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
          {/* Add Hotel Form */}
          <div className="glass-panel" style={{ flex: 1, minWidth: '300px' }}>
            <h2>Add New Hotel</h2>
            <form onSubmit={handleAddHotel}>
              <div className="form-group">
                <label>Hotel Name</label>
                <input type="text" value={newHotel.name} onChange={e => setNewHotel({...newHotel, name: e.target.value})} required />
              </div>
              <div className="flex gap-4">
                <div className="form-group" style={{ flex: 1 }}>
                  <label>City</label>
                  <input type="text" value={newHotel.city} onChange={e => setNewHotel({...newHotel, city: e.target.value})} required />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Country</label>
                  <input type="text" value={newHotel.country} onChange={e => setNewHotel({...newHotel, country: e.target.value})} required />
                </div>
              </div>
              <div className="flex gap-4">
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Latitude</label>
                  <input type="number" step="any" value={newHotel.latitude} onChange={e => setNewHotel({...newHotel, latitude: e.target.value})} placeholder="-8.35" />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Longitude</label>
                  <input type="number" step="any" value={newHotel.longitude} onChange={e => setNewHotel({...newHotel, longitude: e.target.value})} placeholder="115.35" />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea value={newHotel.description} onChange={e => setNewHotel({...newHotel, description: e.target.value})} />
              </div>
              <div className="flex gap-4">
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Type</label>
                  <select value={newHotel.type} onChange={e => setNewHotel({...newHotel, type: e.target.value})}>
                    <option>Hotel</option><option>Resort</option><option>Boutique</option>
                    <option>Hostel</option><option>Villa</option><option>Lodge</option><option>Inn</option>
                  </select>
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Star Rating</label>
                  <select value={newHotel.starRating} onChange={e => setNewHotel({...newHotel, starRating: parseInt(e.target.value)})}>
                    <option value={1}>1 Star</option><option value={2}>2 Stars</option>
                    <option value={3}>3 Stars</option><option value={4}>4 Stars</option><option value={5}>5 Stars</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Price Per Night ($)</label>
                <input type="number" value={newHotel.pricePerNight} onChange={e => setNewHotel({...newHotel, pricePerNight: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Amenities (comma separated)</label>
                <input type="text" value={newHotel.amenities} onChange={e => setNewHotel({...newHotel, amenities: e.target.value})} placeholder="Pool, WiFi, Gym, Spa" />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Hotel</button>
            </form>
          </div>

          {/* Hotel List */}
          <div className="glass-panel" style={{ flex: 2, minWidth: '350px' }}>
            <h2>Database Hotels</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {hotels.map(hotel => (
                <div key={hotel._id} className="flex justify-between items-center" style={{ padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ margin: 0 }}>{hotel.name}</h4>
                    <p style={{ margin: 0, fontSize: '0.8rem' }}>
                      {'★'.repeat(hotel.starRating)} {hotel.type} • {hotel.city}, {hotel.country} • ${hotel.pricePerNight}/night
                    </p>
                  </div>
                  <button onClick={() => handleDeleteHotel(hotel._id)} className="btn btn-danger" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>Delete</button>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex justify-between items-center" style={{ marginTop: '1.5rem' }}>
              <button className="btn btn-outline" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>← Prev</button>
              <span>Page {page} of {totalPages}</span>
              <button className="btn btn-outline" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next →</button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Bookings Tab ─── */}
      {activeTab === 'bookings' && (
        <div className="glass-panel">
          <h2>All User Bookings</h2>
          {bookings.length === 0 ? <p>No bookings yet.</p> : (
            <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ padding: '1rem', borderBottom: '1px solid var(--card-border)' }}>User</th>
                  <th style={{ padding: '1rem', borderBottom: '1px solid var(--card-border)' }}>Hotel</th>
                  <th style={{ padding: '1rem', borderBottom: '1px solid var(--card-border)' }}>Dates</th>
                  <th style={{ padding: '1rem', borderBottom: '1px solid var(--card-border)' }}>Total</th>
                  <th style={{ padding: '1rem', borderBottom: '1px solid var(--card-border)' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(b => (
                  <tr key={b._id}>
                    <td style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{b.user?.name || 'Unknown'}</td>
                    <td style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{b.hotelName}</td>
                    <td style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      {new Date(b.checkIn).toLocaleDateString()} → {new Date(b.checkOut).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>${b.totalPrice}</td>
                    <td style={{ padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{b.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
