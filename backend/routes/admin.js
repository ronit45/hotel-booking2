const express = require('express');
const router = express.Router();
const Hotel = require('../models/Hotel');
const Booking = require('../models/Booking');
const User = require('../models/User');
const { verifyAdmin } = require('../middleware/auth');

// Get all hotels (paginated)
router.get('/hotels', verifyAdmin, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        
        const total = await Hotel.countDocuments();
        const hotels = await Hotel.find({}, { reviews: 0 })
            .sort({ city: 1, name: 1 })
            .skip(skip)
            .limit(limit);
        
        res.json({ hotels, total, page, totalPages: Math.ceil(total / limit) });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create hotel
router.post('/hotels', verifyAdmin, async (req, res) => {
    try {
        const { name, description, type, starRating, latitude, longitude, city, country, region, address, pricePerNight, amenities } = req.body;
        
        const hotel = new Hotel({
            name,
            description,
            type: type || 'Hotel',
            starRating: starRating || 3,
            location: {
                type: 'Point',
                coordinates: [parseFloat(longitude) || 0, parseFloat(latitude) || 0]
            },
            city,
            country,
            region: region || '',
            address: address || '',
            pricePerNight,
            amenities: Array.isArray(amenities) ? amenities : (amenities || '').split(',').map(a => a.trim()).filter(Boolean),
            images: [],
            reviews: [],
            averageRating: 0,
            available: true
        });
        
        await hotel.save();
        res.status(201).json(hotel);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update hotel
router.put('/hotels/:id', verifyAdmin, async (req, res) => {
    try {
        const updates = { ...req.body };
        // Handle coordinates if provided
        if (updates.latitude && updates.longitude) {
            updates.location = {
                type: 'Point',
                coordinates: [parseFloat(updates.longitude), parseFloat(updates.latitude)]
            };
            delete updates.latitude;
            delete updates.longitude;
        }
        const hotel = await Hotel.findByIdAndUpdate(req.params.id, updates, { new: true });
        res.json(hotel);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete hotel
router.delete('/hotels/:id', verifyAdmin, async (req, res) => {
    try {
        await Hotel.findByIdAndDelete(req.params.id);
        res.json({ message: 'Hotel deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all bookings
router.get('/bookings', verifyAdmin, async (req, res) => {
    try {
        const bookings = await Booking.find().populate('user', 'name email');
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Stats endpoint
router.get('/stats', verifyAdmin, async (req, res) => {
    try {
        const totalHotels = await Hotel.countDocuments();
        const totalBookings = await Booking.countDocuments();
        const totalUsers = await User.countDocuments();

        const topCities = await Hotel.aggregate([
            { $group: { _id: '$city', count: { $sum: 1 }, avgPrice: { $avg: '$pricePerNight' } } },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        const typeBreakdown = await Hotel.aggregate([
            { $group: { _id: '$type', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        res.json({ totalHotels, totalBookings, totalUsers, topCities, typeBreakdown });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Trigger seed (for admin dashboard button)
router.post('/seed', verifyAdmin, async (req, res) => {
    try {
        // Dynamic import of seed logic
        const { execSync } = require('child_process');
        const path = require('path');
        const seedPath = path.join(__dirname, '..', 'seed.js');
        execSync(`node "${seedPath}"`, { timeout: 120000 });
        res.json({ message: 'Database seeded successfully!' });
    } catch (err) {
        res.status(500).json({ error: 'Seeding failed: ' + err.message });
    }
});

module.exports = router;
