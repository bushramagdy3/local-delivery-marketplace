import express from 'express'
import {requireAuth, requireCustomer} from '../middleware/auth.js'
import {getProfile, getAddresses, addAddress, updateAddress, deleteAddress, changeActiveAddress,
        getCards, getCheckoutOptions, addCard, getCategories, searchBusinesses,
        getBusinessesByCategory, getBusiness, getFavorites, toggleFavorite, getRecommendations,
        getCart, createCart, addCartItem, removeCartItem, previewCheckout, checkout,
        getOrders, getOrder, cancelOrder, reorder, submitFeedback, rateRider} from '../services/customer.js'

const router = express.Router();

router.use(requireAuth, requireCustomer);

router.get('/profile', getProfile);
router.get('/addresses', getAddresses);
router.post('/addresses', addAddress);
router.put('/addresses/:addressId', updateAddress);
router.delete('/addresses/:addressId', deleteAddress);
router.put('/addresses/:addressId/active', changeActiveAddress);
router.get('/cards', getCards);
router.get('/checkout/options', getCheckoutOptions);
router.post('/cards', addCard);
router.get('/browse/categories', getCategories);
router.get('/browse/search', searchBusinesses);
router.get('/browse/category', getBusinessesByCategory);
router.get('/businesses/:businessId', getBusiness);
router.get('/favorites', getFavorites);
router.post('/favorites/toggle', toggleFavorite);
router.get('/recommendations', getRecommendations);
router.get('/cart', getCart);
router.post('/cart', createCart);
router.post('/cart/items', addCartItem);
router.delete('/cart/items/:productId', removeCartItem);
router.post('/checkout/preview', previewCheckout);
router.post('/checkout', checkout);
router.get('/orders', getOrders);
router.get('/orders/:orderId', getOrder);
router.post('/orders/:orderId/cancel', cancelOrder);
router.post('/orders/:orderId/reorder', reorder);
router.post('/suborders/:suborderId/feedback', submitFeedback);
router.post('/suborders/:suborderId/rider-rating', rateRider);

export default router;
