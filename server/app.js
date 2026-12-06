import express from 'express'
import auth from './routes/auth.js'

const port = 3000;

const app = express();
app.use(express.json());
app.use('/api/auth', auth); 

app.get('/', (req, res) => {
    return res.json({greeting : 'hello world'});
});

app.get('/health', (req, res) => {
    return res.json({status : 'ok'});
});

app.listen(port, () => {
    console.log(`app listening in port ${port}`);
});
