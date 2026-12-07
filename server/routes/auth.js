import express from 'express'
import {getZones, registerRole, loginUser, logoutUser} from '../services/auth.js'

const router = express.Router();

router.get('/zones', getZones);
router.post('/register/:role', registerRole)
router.post('/login', loginUser)
router.post('/logout', logoutUser)

export default router;
