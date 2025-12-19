import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  user: 'event_user',
  host: '/var/run/postgresql', // Use socket
  database: 'event_dashboard',
  password: 'event_pass',
  port: 5440,
});

export default pool;
