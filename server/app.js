import express from 'express'
import auth from './routes/auth.js'
import customer from './routes/customer.js'
import partner from './routes/partner.js'
import rider from './routes/rider.js'
import admin from './routes/admin.js'
import session from 'express-session'
import swaggerUI from 'swagger-ui-express'
import swaggerUIObject from './swagger.json' with {type: 'json'}

const port = 3000;

const app = express();
app.use(express.json());
app.use(session({
    name: 'marketplace.sid',
    secret: process.env.SESSION_SECRET, //secret some algorithm will use to generate signature
    resave: false, // don't resave session in memory (store) if not modified
    saveUninitialized: false, // don't save session in store if initialized but unmodified
    cookie: {
        httpOnly: true, // accessible from http/https requests only, not frontend code
        secure: false, // accessible through https only, set to false for development
        maxAge: 60000, // time alive, if unmodified it expires
    }
}));
app.use('/docs', swaggerUI.serve , swaggerUI.setup(swaggerUIObject))
app.use('/api/auth', auth); 
app.use('/api/customer', customer);
app.use('/api/partner', partner);
app.use('/api/rider', rider);
app.use('/api/admin', admin);

app.get('/', (req, res) => {
    return res.json({greeting : 'hello world'});
});

app.get('/health', (req, res) => {
    return res.json({status : 'ok'});
});

app.listen(port, () => {
    console.log(`app listening in port ${port}`);
});
