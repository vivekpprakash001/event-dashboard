import pool from './db.js';

const eventsData = [
    {
        id: 1,
        title: "The Homecoming Tour | Sid Sriram Live",
        date: new Date(2025, 0, 22),
        endDate: new Date(2025, 0, 24),
        dateString: "22 Jan - 24 Jan",
        location: "Cultural Hall, Brookefield",
        image: "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=800&q=80",
        category: 'music'
    },
    {
        id: 2,
        title: "Tech Conference 2024",
        date: new Date(2025, 5, 10),
        endDate: new Date(2025, 5, 12),
        dateString: "10 Jun - 12 Jun",
        location: "Convention Center",
        image: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=800&q=80",
        category: 'tech'
    },
    {
        id: 3,
        title: "Food Carnival",
        date: new Date(2025, 7, 15),
        endDate: new Date(2025, 7, 16),
        dateString: "15 Aug - 16 Aug",
        location: "City Park",
        image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80",
        category: 'food'
    },
    {
        id: 4,
        title: "Art Exhibition",
        date: new Date(2025, 8, 1),
        endDate: new Date(2025, 8, 5),
        dateString: "01 Sep - 05 Sep",
        location: "Modern Art Gallery",
        image: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=800&q=80",
        category: 'art'
    },
    {
        id: 5,
        title: "Jazz Night",
        date: new Date(2025, 9, 20),
        endDate: new Date(2025, 9, 20),
        dateString: "20 Oct - 20 Oct",
        location: "Blue Note Club",
        image: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=800&q=80",
        category: 'music'
    },
    {
        id: 6,
        title: "Startup Summit",
        date: new Date(2025, 10, 12),
        endDate: new Date(2025, 10, 14),
        dateString: "12 Nov - 14 Nov",
        location: "Tech Park",
        image: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=800&q=80",
        category: 'tech'
    },
    {
        id: 7,
        title: "Thrissur Pooram",
        date: new Date(2025, 4, 10),
        endDate: new Date(2025, 4, 11),
        dateString: "10 May - 11 May",
        location: "Thekkinkadu Maidanam, Thrissur",
        address: "Thekkinkadu Maidanam, Thrissur, Kerala 680001",
        image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Kudamatom_at_thrissur_pooram_2013_7618.JPG/1200px-Kudamatom_at_thrissur_pooram_2013_7618.JPG",
        mapUrl: "https://www.google.com/maps/place/Thekkinkadu+Maidanam",
        embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3922.956487658686!2d76.21224631479446!3d10.524616992498124!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba7ef26060665f5%3A0x6132a42147320532!2sThekkinkadu%20Maidanam!5e0!3m2!1sen!2sin!4v1621435678901!5m2!1sen!2sin",
        category: 'community',
        isCommunityEvent: true,
        source: 'official',
        description: "Thrissur Pooram is an annual temple festival held in Kerala, India..."
    },
    {
        id: 8,
        title: "Manathala Chandanakudam Nercha",
        date: new Date(2025, 1, 15),
        endDate: new Date(2025, 1, 16),
        dateString: "15 Feb - 16 Feb",
        location: "Manathala Juma Masjid, Chavakkad",
        address: "Manathala, Chavakkad, Kerala 680506",
        image: "/manathala_nercha.png",
        mapUrl: "https://www.google.com/maps/place/Manathala+Juma+Masjid",
        embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3925.039097867356!2d76.035833314793!3d10.563611092467!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba7946e7602241d%3A0x67483051268616a6!2sManathala%20Juma%20Masjid!5e0!3m2!1sen!2sin!4v1621435678901!5m2!1sen!2sin",
        category: 'community',
        isCommunityEvent: true,
        source: 'community',
        description: "Manathala Chandanakudam Nercha is a major festival..."
    }
];

const seedDatabase = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS events (
                id SERIAL PRIMARY KEY,
                title VARCHAR(255),
                date TIMESTAMP,
                end_date TIMESTAMP,
                date_string VARCHAR(50),
                location VARCHAR(255),
                image TEXT,
                category VARCHAR(50),
                address TEXT,
                map_url TEXT,
                embed_url TEXT,
                is_community_event BOOLEAN,
                source VARCHAR(50),
                description TEXT,
                extra_data JSONB
            );
        `);

        // Clear existing data
        await pool.query('DELETE FROM events');

        for (const event of eventsData) {
            await pool.query(`
                INSERT INTO events (
                    title, date, end_date, date_string, location, image, category,
                    address, map_url, embed_url, is_community_event, source, description, extra_data
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
            `, [
                event.title,
                event.date,
                event.endDate,
                event.dateString,
                event.location,
                event.image,
                event.category,
                event.address || null,
                event.mapUrl || null,
                event.embedUrl || null,
                event.isCommunityEvent || false,
                event.source || 'official',
                event.description || null,
                JSON.stringify(event) // Store full object as JSONB for safety
            ]);
        }

        console.log('Database seeded successfully');
        process.exit(0);
    } catch (err) {
        console.error('Error seeding database:', err);
        process.exit(1);
    }
};

seedDatabase();
