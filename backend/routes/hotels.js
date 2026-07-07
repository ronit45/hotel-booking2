const express = require('express');
const router = express.Router();
const Hotel = require('../models/Hotel');

// GET /api/hotels/:id — Hotel detail page data
router.get('/:id', async (req, res) => {
    try {
        const hotel = await Hotel.findById(req.params.id);
        if (!hotel) return res.status(404).json({ message: 'Hotel not found' });
        res.json(hotel);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/hotels/:id/nearby — Get nearby hotels (same city)
router.get('/:id/nearby', async (req, res) => {
    try {
        const hotel = await Hotel.findById(req.params.id);
        if (!hotel) return res.status(404).json({ message: 'Hotel not found' });

        const nearby = await Hotel.aggregate([
            {
                $geoNear: {
                    near: hotel.location,
                    distanceField: 'distanceMeters',
                    maxDistance: 20000, // 20km
                    spherical: true,
                    query: { _id: { $ne: hotel._id }, available: true }
                }
            },
            { $addFields: { distanceKm: { $round: [{ $divide: ['$distanceMeters', 1000] }, 1] } } },
            { $project: { reviews: 0 } },
            { $limit: 4 }
        ]);

        res.json(nearby);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
