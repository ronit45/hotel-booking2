require('dotenv').config();
const mongoose = require('mongoose');
const { faker } = require('@faker-js/faker');
const Hotel = require('./models/Hotel');

// ─── 50 Real-World Destinations with Accurate Bounding Boxes ───
const DESTINATIONS = [
    { city: 'Bali', country: 'Indonesia', region: 'Southeast Asia', lat: [-8.65, -8.05], lng: [114.95, 115.75] },
    { city: 'Paris', country: 'France', region: 'Europe', lat: [48.81, 48.91], lng: [2.22, 2.47] },
    { city: 'New York', country: 'USA', region: 'North America', lat: [40.68, 40.83], lng: [-74.02, -73.91] },
    { city: 'Tokyo', country: 'Japan', region: 'East Asia', lat: [35.62, 35.78], lng: [139.65, 139.85] },
    { city: 'Dubai', country: 'UAE', region: 'Middle East', lat: [25.10, 25.35], lng: [55.15, 55.40] },
    { city: 'London', country: 'UK', region: 'Europe', lat: [51.45, 51.55], lng: [-0.20, 0.05] },
    { city: 'Maldives', country: 'Maldives', region: 'South Asia', lat: [3.90, 4.30], lng: [73.40, 73.60] },
    { city: 'Rome', country: 'Italy', region: 'Europe', lat: [41.85, 41.95], lng: [12.40, 12.55] },
    { city: 'Bangkok', country: 'Thailand', region: 'Southeast Asia', lat: [13.70, 13.82], lng: [100.45, 100.60] },
    { city: 'Barcelona', country: 'Spain', region: 'Europe', lat: [41.35, 41.45], lng: [2.10, 2.22] },
    { city: 'Santorini', country: 'Greece', region: 'Europe', lat: [36.35, 36.48], lng: [25.35, 25.50] },
    { city: 'Sydney', country: 'Australia', region: 'Oceania', lat: [-33.90, -33.80], lng: [151.15, 151.30] },
    { city: 'Cancun', country: 'Mexico', region: 'Central America', lat: [21.08, 21.20], lng: [-86.85, -86.72] },
    { city: 'Phuket', country: 'Thailand', region: 'Southeast Asia', lat: [7.80, 7.95], lng: [98.28, 98.42] },
    { city: 'Amsterdam', country: 'Netherlands', region: 'Europe', lat: [52.33, 52.42], lng: [4.82, 4.95] },
    { city: 'Istanbul', country: 'Turkey', region: 'Europe', lat: [40.97, 41.10], lng: [28.90, 29.10] },
    { city: 'Maui', country: 'USA', region: 'North America', lat: [20.60, 20.95], lng: [-156.70, -156.30] },
    { city: 'Cape Town', country: 'South Africa', region: 'Africa', lat: [-34.00, -33.85], lng: [18.35, 18.55] },
    { city: 'Prague', country: 'Czech Republic', region: 'Europe', lat: [50.03, 50.12], lng: [14.35, 14.50] },
    { city: 'Singapore', country: 'Singapore', region: 'Southeast Asia', lat: [1.25, 1.38], lng: [103.75, 103.90] },
    { city: 'Marrakech', country: 'Morocco', region: 'Africa', lat: [31.58, 31.68], lng: [-8.05, -7.95] },
    { city: 'Lisbon', country: 'Portugal', region: 'Europe', lat: [38.70, 38.78], lng: [-9.18, -9.10] },
    { city: 'Vienna', country: 'Austria', region: 'Europe', lat: [48.15, 48.25], lng: [16.30, 16.45] },
    { city: 'Kyoto', country: 'Japan', region: 'East Asia', lat: [34.95, 35.07], lng: [135.70, 135.82] },
    { city: 'Rio de Janeiro', country: 'Brazil', region: 'South America', lat: [-23.00, -22.85], lng: [-43.30, -43.15] },
    { city: 'Havana', country: 'Cuba', region: 'Caribbean', lat: [23.05, 23.15], lng: [-82.45, -82.32] },
    { city: 'Zurich', country: 'Switzerland', region: 'Europe', lat: [47.33, 47.42], lng: [8.48, 8.58] },
    { city: 'Buenos Aires', country: 'Argentina', region: 'South America', lat: [-34.65, -34.55], lng: [-58.50, -58.35] },
    { city: 'Seoul', country: 'South Korea', region: 'East Asia', lat: [37.50, 37.60], lng: [126.90, 127.05] },
    { city: 'Mumbai', country: 'India', region: 'South Asia', lat: [18.90, 19.10], lng: [72.80, 72.95] },
    { city: 'Nairobi', country: 'Kenya', region: 'Africa', lat: [-1.35, -1.20], lng: [36.75, 36.90] },
    { city: 'Reykjavik', country: 'Iceland', region: 'Europe', lat: [64.10, 64.18], lng: [-22.00, -21.80] },
    { city: 'Queenstown', country: 'New Zealand', region: 'Oceania', lat: [-45.05, -44.95], lng: [168.60, 168.75] },
    { city: 'Florence', country: 'Italy', region: 'Europe', lat: [43.74, 43.80], lng: [11.20, 11.30] },
    { city: 'Hanoi', country: 'Vietnam', region: 'Southeast Asia', lat: [21.00, 21.08], lng: [105.78, 105.88] },
    { city: 'Cusco', country: 'Peru', region: 'South America', lat: [-13.55, -13.48], lng: [-72.00, -71.92] },
    { city: 'Dubrovnik', country: 'Croatia', region: 'Europe', lat: [42.63, 42.67], lng: [18.06, 18.14] },
    { city: 'Petra', country: 'Jordan', region: 'Middle East', lat: [30.30, 30.35], lng: [35.40, 35.48] },
    { city: 'Cartagena', country: 'Colombia', region: 'South America', lat: [10.38, 10.44], lng: [-75.56, -75.48] },
    { city: 'Amalfi', country: 'Italy', region: 'Europe', lat: [40.62, 40.66], lng: [14.58, 14.64] },
    { city: 'Jaipur', country: 'India', region: 'South Asia', lat: [26.85, 26.95], lng: [75.72, 75.85] },
    { city: 'Edinburgh', country: 'UK', region: 'Europe', lat: [55.93, 55.97], lng: [-3.22, -3.15] },
    { city: 'Zanzibar', country: 'Tanzania', region: 'Africa', lat: [-6.20, -6.10], lng: [39.18, 39.28] },
    { city: 'Siem Reap', country: 'Cambodia', region: 'Southeast Asia', lat: [13.33, 13.38], lng: [103.83, 103.88] },
    { city: 'Bruges', country: 'Belgium', region: 'Europe', lat: [51.19, 51.22], lng: [3.20, 3.25] },
    { city: 'Fiji', country: 'Fiji', region: 'Oceania', lat: [-17.85, -17.72], lng: [177.90, 178.05] },
    { city: 'Goa', country: 'India', region: 'South Asia', lat: [15.35, 15.55], lng: [73.80, 73.95] },
    { city: 'Lake Como', country: 'Italy', region: 'Europe', lat: [45.95, 46.10], lng: [9.20, 9.35] },
    { city: 'Tulum', country: 'Mexico', region: 'Central America', lat: [20.18, 20.25], lng: [-87.48, -87.40] },
    { city: 'Sedona', country: 'USA', region: 'North America', lat: [34.82, 34.90], lng: [-111.82, -111.72] },
];

const HOTEL_TYPES = ['Hotel', 'Resort', 'Boutique', 'Hostel', 'Villa', 'Lodge', 'Inn'];

const ALL_AMENITIES = [
    'Free WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar', 'Room Service',
    'Airport Shuttle', 'Parking', 'Pet Friendly', 'Beach Access', 'Concierge',
    'Laundry', 'Business Center', 'Kids Club', 'Tennis Court', 'Golf Course',
    'Hot Tub', 'Rooftop Terrace', 'Yoga Studio', 'Diving Center', 'Library',
    'EV Charging', 'Bicycle Rental', 'Sauna', 'Minibar', 'Balcony'
];

const HOTEL_IMAGES = [
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
    'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80',
    'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80',
    'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80',
    'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80',
    'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80',
    'https://images.unsplash.com/photo-1455587734955-081b22074882?w=800&q=80',
    'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800&q=80',
    'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=80',
    'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=800&q=80',
];

const HOTEL_NAME_PREFIXES = [
    'Grand', 'Royal', 'The', 'Hotel', 'Le', 'El', 'Majestic', 'Golden', 'Blue',
    'Palm', 'Ocean', 'Sunset', 'Paradise', 'Crystal', 'Emerald', 'Azure', 'Silver'
];

const HOTEL_NAME_SUFFIXES = [
    'Palace', 'Resort & Spa', 'Suites', 'Inn', 'Lodge', 'Retreat', 'Residences',
    'Beach Club', 'Tower', 'Gardens', 'Oasis', 'Haven', 'Boutique Hotel',
    'Grand Hotel', 'Villas', 'House', 'Manor', 'Plaza', 'Terrace'
];

function randomInRange(min, max) {
    return min + Math.random() * (max - min);
}

function pickRandom(arr, count) {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
}

function generateHotelName(dest) {
    const prefix = faker.helpers.arrayElement(HOTEL_NAME_PREFIXES);
    const suffix = faker.helpers.arrayElement(HOTEL_NAME_SUFFIXES);
    // Sometimes include city name for realism
    if (Math.random() > 0.6) {
        return `${prefix} ${dest.city} ${suffix}`;
    }
    return `${prefix} ${suffix}`;
}

function generatePriceByStarAndType(starRating, type) {
    const basePrices = { 1: 25, 2: 45, 3: 85, 4: 150, 5: 300 };
    const typeMultipliers = {
        'Hostel': 0.5, 'Inn': 0.7, 'Lodge': 0.8, 'Hotel': 1.0,
        'Boutique': 1.3, 'Resort': 1.5, 'Villa': 1.8
    };
    const base = basePrices[starRating] || 85;
    const multiplier = typeMultipliers[type] || 1.0;
    const variance = 0.7 + Math.random() * 0.6; // 0.7x to 1.3x
    return Math.round(base * multiplier * variance);
}

function generateReviews() {
    const count = faker.number.int({ min: 0, max: 8 });
    const reviews = [];
    for (let i = 0; i < count; i++) {
        reviews.push({
            userName: faker.person.fullName(),
            rating: faker.number.int({ min: 1, max: 5 }),
            comment: faker.helpers.arrayElement([
                'Amazing experience! Would definitely come back.',
                'Great location and friendly staff.',
                'The room was clean and comfortable.',
                'Beautiful views from the balcony.',
                'Food was excellent, especially breakfast.',
                'A bit noisy at night but overall good.',
                'Perfect for a romantic getaway.',
                'Great value for money.',
                'The pool area was fantastic.',
                'Staff went above and beyond to help us.',
                'Loved the spa treatments here.',
                'Could use some renovation but charming.',
                'Best hotel I have ever stayed at!',
                'Convenient location near all attractions.',
                'The sunset views were breathtaking.',
                'Room service was quick and delicious.',
                'Had some issues with check-in, but resolved quickly.',
                'Incredible architecture and interior design.',
            ]),
            date: faker.date.past({ years: 2 })
        });
    }
    return reviews;
}

function generateHotel(dest) {
    const type = faker.helpers.arrayElement(HOTEL_TYPES);
    const starRating = faker.number.int({ min: 1, max: 5 });
    const reviews = generateReviews();
    const avgRating = reviews.length > 0
        ? parseFloat((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1))
        : 0;

    const amenityCount = faker.number.int({ min: 3, max: 10 });
    const amenities = pickRandom(ALL_AMENITIES, amenityCount);

    const imageCount = faker.number.int({ min: 1, max: 4 });
    const images = pickRandom(HOTEL_IMAGES, imageCount);

    return {
        name: generateHotelName(dest),
        description: faker.lorem.sentences({ min: 2, max: 4 }),
        type,
        starRating,
        location: {
            type: 'Point',
            coordinates: [
                parseFloat(randomInRange(dest.lng[0], dest.lng[1]).toFixed(6)),
                parseFloat(randomInRange(dest.lat[0], dest.lat[1]).toFixed(6))
            ]
        },
        city: dest.city,
        country: dest.country,
        region: dest.region,
        address: faker.location.streetAddress(),
        pricePerNight: generatePriceByStarAndType(starRating, type),
        amenities,
        images,
        reviews,
        averageRating: avgRating,
        available: Math.random() > 0.05 // 95% available
    };
}

async function seed() {
    try {
        console.log('🔌 Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Drop old hotels
        console.log('🗑️  Dropping existing hotels collection...');
        await Hotel.collection.drop().catch(() => console.log('   (Collection did not exist, skipping drop)'));

        const TOTAL_HOTELS = 5000;
        const hotelsPerDest = Math.ceil(TOTAL_HOTELS / DESTINATIONS.length); // ~100 per destination
        const allHotels = [];

        console.log(`🏨 Generating ${TOTAL_HOTELS} hotels across ${DESTINATIONS.length} destinations...`);

        for (const dest of DESTINATIONS) {
            for (let i = 0; i < hotelsPerDest; i++) {
                allHotels.push(generateHotel(dest));
            }
        }

        // Insert in batches of 500 for performance
        const BATCH_SIZE = 500;
        for (let i = 0; i < allHotels.length; i += BATCH_SIZE) {
            const batch = allHotels.slice(i, i + BATCH_SIZE);
            await Hotel.insertMany(batch);
            console.log(`   Inserted ${Math.min(i + BATCH_SIZE, allHotels.length)} / ${allHotels.length}`);
        }

        // Ensure indexes are created
        console.log('📇 Creating indexes...');
        await Hotel.ensureIndexes();

        console.log(`\n✅ Seeding complete! ${allHotels.length} hotels inserted.`);
        console.log(`   📍 ${DESTINATIONS.length} destinations`);
        console.log(`   🏨 ~${hotelsPerDest} hotels per destination`);

        // Quick stats
        const stats = await Hotel.aggregate([
            { $group: { _id: '$city', count: { $sum: 1 }, avgPrice: { $avg: '$pricePerNight' } } },
            { $sort: { count: -1 } },
            { $limit: 5 }
        ]);
        console.log('\n📊 Top 5 destinations by hotel count:');
        stats.forEach(s => console.log(`   ${s._id}: ${s.count} hotels, avg $${Math.round(s.avgPrice)}/night`));

        process.exit(0);
    } catch (err) {
        console.error('❌ Seeding failed:', err);
        process.exit(1);
    }
}

seed();
