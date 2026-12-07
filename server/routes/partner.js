import express from 'express'
import {requireAuth, requirePartner} from '../middleware/auth.js'
import {getBusiness, registerBusiness, updateBusiness, getProducts, saveProduct,
        changeProductAvailability, changeProductPromotion, getSalesReport, getFeedbackReport} from '../services/partner.js'

const router = express.Router();

router.use(requireAuth, requirePartner);

router.get('/business', getBusiness);
router.post('/business', registerBusiness);
router.put('/business', updateBusiness);
router.get('/products', getProducts);
router.post('/products', saveProduct);
router.put('/products/:productId/availability', changeProductAvailability);
router.put('/products/:productId/promotion', changeProductPromotion);
router.get('/reports/sales', getSalesReport);
router.get('/reports/feedback', getFeedbackReport);

export default router;
