import pool from './database/db.js'

console.log(await pool.request().query('SELECT * FROM Customer'));