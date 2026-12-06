import pool from './database/db.js'
import express from 'express'

const port = 3000;

const app = express()

app.get('/', (req, res) => {
    return res.json({greeting : 'hello world'});
});

app.get('/health', (req, res) => {
    return res.json({status : 'ok'});
});

app.listen(port, () => {
    console.log(`app listening in port ${port}`);
});