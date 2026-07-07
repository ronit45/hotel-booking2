const express = require('express');
const router = express.Router();
const Hotel = require('../models/Hotel');

// ─── Known Destinations Coordinate Lookup ───
const DESTINATION_COORDS = {
    'bali': { lat: -8.35, lng: 115.35 },
    'paris': { lat: 48.86, lng: 2.35 },
    'new york': { lat: 40.76, lng: -73.97 },
    'tokyo': { lat: 35.68, lng: 139.75 },
    'dubai': { lat: 25.20, lng: 55.27 },
    'london': { lat: 51.51, lng: -0.13 },
    'maldives': { lat: 4.18, lng: 73.51 },
    'rome': { lat: 41.90, lng: 12.50 },
    'bangkok': { lat: 13.76, lng: 100.50 },
    'barcelona': { lat: 41.39, lng: 2.17 },
    'santorini': { lat: 36.39, lng: 25.46 },
    'sydney': { lat: -33.87, lng: 151.21 },
    'cancun': { lat: 21.16, lng: -86.85 },
    'phuket': { lat: 7.88, lng: 98.39 },
    'amsterdam': { lat: 52.37, lng: 4.90 },
    'istanbul': { lat: 41.01, lng: 28.98 },
    'maui': { lat: 20.80, lng: -156.33 },
    'cape town': { lat: -33.93, lng: 18.42 },
    'prague': { lat: 50.08, lng: 14.42 },
    'singapore': { lat: 1.35, lng: 103.82 },
    'marrakech': { lat: 31.63, lng: -8.01 },
    'lisbon': { lat: 38.72, lng: -9.14 },
    'vienna': { lat: 48.21, lng: 16.37 },
    'kyoto': { lat: 35.01, lng: 135.77 },
    'rio de janeiro': { lat: -22.91, lng: -43.17 },
    'rio': { lat: -22.91, lng: -43.17 },
    'havana': { lat: 23.11, lng: -82.37 },
    'zurich': { lat: 47.38, lng: 8.54 },
    'buenos aires': { lat: -34.60, lng: -58.38 },
    'seoul': { lat: 37.57, lng: 126.98 },
    'mumbai': { lat: 19.08, lng: 72.88 },
    'nairobi': { lat: -1.29, lng: 36.82 },
    'reykjavik': { lat: 64.13, lng: -21.90 },
    'queenstown': { lat: -45.03, lng: 168.66 },
    'florence': { lat: 43.77, lng: 11.25 },
    'hanoi': { lat: 21.03, lng: 105.85 },
    'cusco': { lat: -13.53, lng: -71.97 },
    'dubrovnik': { lat: 42.65, lng: 18.09 },
    'petra': { lat: 30.33, lng: 35.44 },
    'cartagena': { lat: 10.39, lng: -75.51 },
    'amalfi': { lat: 40.63, lng: 14.60 },
    'jaipur': { lat: 26.91, lng: 75.79 },
    'edinburgh': { lat: 55.95, lng: -3.19 },
    'zanzibar': { lat: -6.16, lng: 39.19 },
    'siem reap': { lat: 13.36, lng: 103.86 },
    'bruges': { lat: 51.21, lng: 3.22 },
    'fiji': { lat: -17.78, lng: 177.96 },
    'goa': { lat: 15.50, lng: 73.83 },
    'lake como': { lat: 46.01, lng: 9.26 },
    'como': { lat: 46.01, lng: 9.26 },
    'tulum': { lat: 20.21, lng: -87.43 },
    'sedona': { lat: 34.87, lng: -111.76 },
    'india': { lat: 20.59, lng: 78.96 },
    'usa': { lat: 38.00, lng: -97.00 },
    'italy': { lat: 42.50, lng: 12.50 },
    'japan': { lat: 36.20, lng: 138.25 },
    'thailand': { lat: 15.87, lng: 100.99 },
    'indonesia': { lat: -2.50, lng: 118.00 },
    'spain': { lat: 40.46, lng: -3.75 },
    'france': { lat: 46.23, lng: 2.21 },
    'mexico': { lat: 23.63, lng: -102.55 },
    'brazil': { lat: -14.24, lng: -51.93 },
    'australia': { lat: -25.27, lng: 133.78 },
};

const KNOWN_AMENITIES = [
    'wifi', 'pool', 'spa', 'gym', 'restaurant', 'bar', 'room service',
    'airport shuttle', 'parking', 'pet friendly', 'beach access', 'concierge',
    'laundry', 'business center', 'kids club', 'tennis court', 'golf course',
    'hot tub', 'rooftop terrace', 'yoga studio', 'diving center', 'library',
    'ev charging', 'bicycle rental', 'sauna', 'minibar', 'balcony'
];

const AMENITY_MAP = {};
KNOWN_AMENITIES.forEach(a => {
    AMENITY_MAP[a] = a.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
});
AMENITY_MAP['swimming pool'] = 'Pool';
AMENITY_MAP['fitness'] = 'Gym';
AMENITY_MAP['workout'] = 'Gym';
AMENITY_MAP['internet'] = 'Free WiFi';
AMENITY_MAP['jacuzzi'] = 'Hot Tub';
AMENITY_MAP['whirlpool'] = 'Hot Tub';
AMENITY_MAP['beach'] = 'Beach Access';
AMENITY_MAP['pets'] = 'Pet Friendly';
AMENITY_MAP['dog friendly'] = 'Pet Friendly';

function parsePrompt(prompt) {
    if (!prompt) return { location: null, coordinates: null, maxPrice: null, minPrice: null, amenities: [], starRating: null, hotelType: null, textQuery: '' };
    const lower = prompt.toLowerCase();
    const parsed = { location: null, coordinates: null, maxPrice: null, minPrice: null, amenities: [], starRating: null, hotelType: null, textQuery: prompt };

    const sortedDestinations = Object.keys(DESTINATION_COORDS).sort((a, b) => b.length - a.length);
    for (const dest of sortedDestinations) {
        if (lower.includes(dest)) {
            parsed.location = dest;
            parsed.coordinates = DESTINATION_COORDS[dest];
            break;
        }
    }

    const underMatch = lower.match(/(?:under|below|less than|max|<=?)\s*\$?\s*(\d+)/);
    if (underMatch) parsed.maxPrice = parseInt(underMatch[1]);
    const overMatch = lower.match(/(?:over|above|more than|min|>=?)\s*\$?\s*(\d+)/);
    if (overMatch) parsed.minPrice = parseInt(overMatch[1]);

    if (lower.includes('cheap') || lower.includes('budget') || lower.includes('affordable')) {
        if (!parsed.maxPrice) parsed.maxPrice = 80;
    }
    if (lower.includes('luxury') || lower.includes('premium') || lower.includes('expensive') || lower.includes('high-end')) {
        if (!parsed.minPrice) parsed.minPrice = 250;
    }
    if (lower.includes('mid-range') || lower.includes('moderate')) {
        if (!parsed.minPrice) parsed.minPrice = 80;
        if (!parsed.maxPrice) parsed.maxPrice = 200;
    }

    for (const [keyword, amenityName] of Object.entries(AMENITY_MAP)) {
        if (lower.includes(keyword)) {
            if (!parsed.amenities.includes(amenityName)) parsed.amenities.push(amenityName);
        }
    }

    const starMatch = lower.match(/(\d)\s*[-]?\s*star/);
    if (starMatch) parsed.starRating = parseInt(starMatch[1]);

    const types = ['resort', 'hostel', 'villa', 'boutique', 'lodge', 'inn'];
    for (const t of types) {
        if (lower.includes(t)) {
            parsed.hotelType = t.charAt(0).toUpperCase() + t.slice(1);
            break;
        }
    }
    return parsed;
}

router.post('/', async (req, res) => {
    const { prompt, bounds, page = 1, limit = 20 } = req.body;
    const skip = (page - 1) * limit;

    try {
        const parsed = parsePrompt(prompt);
        let results = [];
        let totalResults = 0;
        let searchType = 'text';

        // Base match filters built from prompt
        const matchStage = { available: true };
        if (parsed.maxPrice || parsed.minPrice) {
            matchStage.pricePerNight = {};
            if (parsed.maxPrice) matchStage.pricePerNight.$lte = parsed.maxPrice;
            if (parsed.minPrice) matchStage.pricePerNight.$gte = parsed.minPrice;
        }
        if (parsed.amenities.length > 0) matchStage.amenities = { $all: parsed.amenities };
        if (parsed.starRating) matchStage.starRating = parsed.starRating;
        if (parsed.hotelType) matchStage.type = parsed.hotelType;

        // Bounding box mapping (e.g. user interacting with the map)
        if (bounds) {
            searchType = 'bounds';
            matchStage.location = {
                $geoWithin: {
                    $box: [
                        [bounds.southWest.lng, bounds.southWest.lat],
                        [bounds.northEast.lng, bounds.northEast.lat]
                    ]
                }
            };

            // Calculate exact total before skip/limit using mongoose countDocuments
            totalResults = await Hotel.countDocuments(matchStage);

            results = await Hotel.aggregate([
                { $match: matchStage },
                { $addFields: { reviewCount: { $size: { $ifNull: ['$reviews', []] } } } },
                { $sort: { averageRating: -1, pricePerNight: 1 } },
                { $skip: skip },
                { $limit: parseInt(limit) },
                { $project: { reviews: 0 } }
            ]);

        } else if (parsed.coordinates) {
            // Geographic point from prompt string
            searchType = 'geospatial';
            
            // $geoNear must be the first stage, so we can't easily use countDocuments. We'll use $facet.
            const pipeline = [
                {
                    $geoNear: {
                        near: { type: 'Point', coordinates: [parsed.coordinates.lng, parsed.coordinates.lat] },
                        distanceField: 'distanceMeters',
                        maxDistance: 80000,
                        spherical: true,
                        query: matchStage // apply filters during geo search for efficiency
                    }
                },
                {
                    $addFields: {
                        distanceKm: { $round: [{ $divide: ['$distanceMeters', 1000] }, 1] },
                        reviewCount: { $size: { $ifNull: ['$reviews', []] } }
                    }
                },
                { $sort: { distanceMeters: 1, averageRating: -1 } },
                {
                    $facet: {
                        metadata: [ { $count: "total" } ],
                        data: [ { $skip: skip }, { $limit: parseInt(limit) }, { $project: { reviews: 0 } } ]
                    }
                }
            ];

            const facetResult = await Hotel.aggregate(pipeline);
            results = facetResult[0].data;
            totalResults = facetResult[0].metadata[0] ? facetResult[0].metadata[0].total : 0;

        } else {
            // Pure text fallback
            if (prompt) matchStage.$text = { $search: prompt };
            
            totalResults = await Hotel.countDocuments(matchStage);
            
            const sortStage = prompt ? { score: { $meta: 'textScore' }, averageRating: -1 } : { averageRating: -1 };
            
            try {
                results = await Hotel.find(matchStage, { score: { $meta: 'textScore' }, reviews: 0 })
                    .sort(sortStage)
                    .skip(skip)
                    .limit(parseInt(limit))
                    .lean();
            } catch (textErr) {
                // If text index fails
                delete matchStage.$text;
                totalResults = await Hotel.countDocuments(matchStage);
                results = await Hotel.find(matchStage, { reviews: 0 })
                    .sort({ averageRating: -1 })
                    .skip(skip)
                    .limit(parseInt(limit))
                    .lean();
            }
        }

        res.json({
            results,
            meta: {
                totalResults,
                page: parseInt(page),
                totalPages: Math.ceil(totalResults / limit),
                parsed,
                searchType
            }
        });

    } catch (err) {
        console.error('Search error:', err);
        res.status(500).json({ error: 'Search failed', details: err.message });
    }
});

module.exports = { router, DESTINATION_COORDS };
