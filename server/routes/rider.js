import express from 'express'
import {requireAuth, requireRider} from '../middleware/auth.js'
import {getProfile, changeAvailability, getDeliveries, pickupDelivery, deliverDelivery, getPerformance} from '../services/rider.js'

const router = express.Router();

router.use(requireAuth, requireRider);

router.get('/profile', getProfile);
router.put('/availability', changeAvailability);
router.get('/deliveries', getDeliveries);
router.post('/deliveries/:deliveryId/pickup', pickupDelivery);
router.post('/deliveries/:deliveryId/delivered', deliverDelivery);
router.get('/performance', getPerformance);

export default router;
