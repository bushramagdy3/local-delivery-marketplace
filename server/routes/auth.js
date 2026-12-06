import express from 'express'
import {getZones, registerRole} from '../services/auth.js'

const router = express.Router();

router.get('/zones', getZones);
router.post('/register/:role', registerRole)

export default router;
