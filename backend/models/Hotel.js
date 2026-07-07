const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
    userName: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String },
    date: { type: Date, default: Date.now }
});

const HotelSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String },
    type: { 
        type: String, 
        enum: ['Hotel', 'Resort', 'Boutique', 'Hostel', 'Villa', 'Lodge', 'Inn'],
        default: 'Hotel'
    },
    starRating: { type: Number, min: 1, max: 5, default: 3 },
    
    // GeoJSON location for geospatial queries
    location: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], required: true } // [longitude, latitude]
    },
    city: { type: String, required: true },
    country: { type: String, required: true },
    region: { type: String },
    address: { type: String },

    pricePerNight: { type: Number, required: true },
    amenities: [{ type: String }],
    images: [{ type: String }],
    reviews: [ReviewSchema],
    averageRating: { type: Number, default: 0 },
    available: { type: Boolean, default: true }
});

// Text index for full-text search
HotelSchema.index({ name: 'text', description: 'text', city: 'text', country: 'text', type: 'text' });

// 2dsphere index for geospatial queries
HotelSchema.index({ location: '2dsphere' });

// Additional indexes for fast filtering
HotelSchema.index({ pricePerNight: 1 });
HotelSchema.index({ starRating: 1 });
HotelSchema.index({ city: 1 });

module.exports = mongoose.model('Hotel', HotelSchema);
