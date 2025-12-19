import express from 'express';
import cors from 'cors';
import pool from './db.js';

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Get all events
app.get('/api/events', async (req, res) => {
    try {
        const result = await pool.query('SELECT extra_data FROM events');
        res.json(result.rows.map(row => row.extra_data));
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// Get event by ID
app.get('/api/events/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT extra_data FROM events WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).send('Event not found');
        }
        res.json(result.rows[0].extra_data);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
