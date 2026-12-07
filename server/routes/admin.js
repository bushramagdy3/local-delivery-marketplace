import express from 'express'
import {requireAuth, requireAdmin, requireSuperAdmin} from '../middleware/auth.js'
import {getProfile, getDashboard, getPendingBusinesses, approveBusiness, rejectBusiness,
        getBusinesses, suspendBusiness, reinstateBusiness, getCustomers, issueVoucher,
        blacklistCustomer, liftBlacklist, getZones, createZone, updateZoneFee, getAdmins,
        createAdmin, assignAdminZone, getZoneComparison, getRevenue, getRiderInsights,
        getMarketInsights} from '../services/admin.js'

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get('/profile', getProfile);
router.get('/dashboard', getDashboard);
router.get('/businesses/pending', getPendingBusinesses);
router.post('/businesses/:businessId/approve', approveBusiness);
router.post('/businesses/:businessId/reject', rejectBusiness);
router.get('/businesses', getBusinesses);
router.post('/businesses/:businessId/suspend', suspendBusiness);
router.post('/businesses/:businessId/reinstate', requireSuperAdmin, reinstateBusiness);
router.get('/customers', getCustomers);
router.post('/vouchers', issueVoucher);
router.post('/customers/:customerId/blacklist', blacklistCustomer);
router.post('/customers/:customerId/lift-blacklist', liftBlacklist);
router.get('/zones', getZones);
router.post('/zones', requireSuperAdmin, createZone);
router.put('/zones/:zoneId/fee', requireSuperAdmin, updateZoneFee);
router.get('/admins', requireSuperAdmin, getAdmins);
router.post('/admins', requireSuperAdmin, createAdmin);
router.put('/admins/:adminId/zone', requireSuperAdmin, assignAdminZone);
router.get('/insights/zone-comparison', getZoneComparison);
router.get('/insights/revenue', getRevenue);
router.get('/insights/riders', getRiderInsights);
router.get('/insights/market', getMarketInsights);

export default router;
