import express from 'express'
import {getZones, 
        registerRole, 
        loginUser, 
        logoutUser,
        getCurrentUserProfile} from '../services/auth.js'
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/zones', getZones);
router.post('/register/:role', registerRole);
router.post('/login', loginUser);
router.post('/logout', logoutUser);
router.get('/me', requireAuth, getCurrentUserProfile);

export default router;
