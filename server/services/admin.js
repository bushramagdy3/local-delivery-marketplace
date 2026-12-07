import * as admin from '../repositories/admin.js'

export async function getProfile(req, res){
    try{
        const result = await admin.getProfile(req.session.user.id);
        const profile = result.recordset[0];
        if(!profile) return res.status(404).json({message: 'Admin profile could not be found.'});
        return res.status(200).json({profile: {adminName: profile.admin_name, role: profile.role, zoneName: profile.zone_name}});
    }
    catch(error){
        return res.status(503).json({message: 'Admin profile is temporarily unavailable.'});
    }
}

export async function getDashboard(req, res){
    try{
        const health = await admin.getHealth();
        const discrepancies = await admin.getDiscrepancies();
        return res.status(200).json({health: health.recordset[0] || null, discrepancies: discrepancies.recordset});
    }
    catch(error){
        return res.status(503).json({message: 'Platform dashboard data is temporarily unavailable.'});
    }
}

export async function getPendingBusinesses(req, res){
    try{
        const result = await admin.getPendingBusinesses(req.session.user.id);
        return res.status(200).json({businesses: result.recordset});
    }
    catch(error){
        return res.status(503).json({message: 'Pending business approvals are temporarily unavailable.'});
    }
}

export async function approveBusiness(req, res){
    const businessId = Number(req.params.businessId);
    if(!Number.isSafeInteger(businessId) || businessId < 1 || businessId > 2147483647) return res.status(400).json({message: 'Choose a valid business.'});
    try{
        const result = await admin.approveBusiness(businessId, req.session.user.id);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Business approved and activated.'});
        if(result.recordset[0].returnValue === -3) return res.status(403).json({success: false, message: 'You cannot manage this business in your admin role or zone.'});
        if(result.recordset[0].returnValue === -4) return res.status(400).json({success: false, message: 'Only a Pending business can be approved.'});
        return res.status(400).json({success: false, message: 'This business could not be found.'});
    }
    catch(error){
        return res.status(503).json({message: 'The business could not be approved right now.'});
    }
}

export async function rejectBusiness(req, res){
    const businessId = Number(req.params.businessId);
    if(!Number.isSafeInteger(businessId) || businessId < 1 || businessId > 2147483647) return res.status(400).json({message: 'Choose a valid business.'});
    try{
        const result = await admin.rejectBusiness(businessId, req.session.user.id);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Business application rejected.'});
        if(result.recordset[0].returnValue === -3) return res.status(403).json({success: false, message: 'You cannot manage this business in your admin role or zone.'});
        if(result.recordset[0].returnValue === -4) return res.status(400).json({success: false, message: 'Only a Pending business can be rejected.'});
        return res.status(400).json({success: false, message: 'This business could not be found.'});
    }
    catch(error){
        return res.status(503).json({message: 'The business could not be rejected right now.'});
    }
}

export async function getBusinesses(req, res){
    try{
        const businesses = await admin.getBusinesses(req.session.user.id);
        const suspended = await admin.getSuspendedBusinesses();
        const suspensionReasons = new Map(suspended.recordset.map(row => [row.business_id, row.suspension_reason]));
        return res.status(200).json({businesses: businesses.recordset.map(business => ({...business, suspension_reason: suspensionReasons.get(business.business_id) || null}))});
    }
    catch(error){
        return res.status(503).json({message: 'Business profiles are temporarily unavailable.'});
    }
}

export async function suspendBusiness(req, res){
    const businessId = Number(req.params.businessId);
    const reason = req.body?.reason;
    if(!Number.isSafeInteger(businessId) || businessId < 1 || businessId > 2147483647 || typeof reason !== 'string' || !reason.trim() || reason.length > 255)
        return res.status(400).json({message: 'Choose a business and enter a suspension reason up to 255 characters.'});
    try{
        const result = await admin.suspendBusiness(businessId, req.session.user.id, reason.trim().replaceAll("'", "''"));
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Business suspended. Its products and eligible orders were handled by the database.'});
        if(result.recordset[0].returnValue === -3) return res.status(403).json({success: false, message: 'You do not have permission to manage this business.'});
        if(result.recordset[0].returnValue === -4) return res.status(400).json({success: false, message: 'This business status does not allow that action.'});
        return res.status(400).json({success: false, message: 'The business or reason is invalid. Check the selected business and enter a reason.'});
    }
    catch(error){
        return res.status(503).json({message: 'The business could not be suspended right now.'});
    }
}

export async function reinstateBusiness(req, res){
    const businessId = Number(req.params.businessId);
    if(!Number.isSafeInteger(businessId) || businessId < 1 || businessId > 2147483647) return res.status(400).json({message: 'Choose a valid business.'});
    try{
        const result = await admin.reinstateBusiness(businessId, req.session.user.id);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Business reinstated.'});
        if(result.recordset[0].returnValue === -3) return res.status(403).json({success: false, message: 'Super Admin permission is required.'});
        if(result.recordset[0].returnValue === -4) return res.status(400).json({success: false, message: 'Only a Suspended business can be reinstated.'});
        return res.status(400).json({success: false, message: 'This business could not be found.'});
    }
    catch(error){
        return res.status(503).json({message: 'The business could not be reinstated right now.'});
    }
}

export async function getCustomers(req, res){
    try{
        const customers = await admin.getCustomers(req.session.user.id);
        const blacklists = await admin.getBlacklists();
        const vouchers = await admin.getVouchers();
        const blacklisted = blacklists.recordset.map(row => ({...row, canLift: Number(row.admin_id) === Number(req.session.user.id), admin_id: undefined}));
        return res.status(200).json({customers: customers.recordset, blacklists: blacklisted, vouchers: vouchers.recordset});
    }
    catch(error){
        return res.status(503).json({message: 'Customer, blacklist, and voucher lists are temporarily unavailable.'});
    }
}

export async function issueVoucher(req, res){
    const body = req.body || {};
    const customerId = Number(body.customerId);
    const amount = Number(body.amount);
    if(!Number.isSafeInteger(customerId) || customerId < 1 || customerId > 2147483647 || typeof body.promoCode !== 'string' || !body.promoCode.trim() || body.promoCode.length > 30
        || typeof body.isPercentage !== 'boolean' || !Number.isFinite(amount) || amount <= 0 || amount > 99999999.99
        || typeof body.expiryDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(body.expiryDate))
        return res.status(400).json({message: 'Choose a customer and enter a code, discount type, positive amount, and valid expiry date.'});
    const expiry = new Date(`${body.expiryDate}T00:00:00.000Z`);
    if(Number.isNaN(expiry.getTime()) || expiry.toISOString().slice(0, 10) !== body.expiryDate)
        return res.status(400).json({message: 'Choose a customer and enter a code, discount type, positive amount, and valid expiry date.'});
    try{
        const result = await admin.issueVoucher(customerId, body.promoCode.trim().replaceAll("'", "''"), body.isPercentage, amount, body.expiryDate, req.session.user.id);
        if(result.recordset[0].returnValue === 0) return res.status(201).json({success: true, message: `Voucher ${body.promoCode.trim()} issued.`});
        if(result.recordset[0].returnValue === -3) return res.status(403).json({success: false, message: 'This admin cannot issue a voucher to that customer, or the customer is blacklisted.'});
        if(result.recordset[0].returnValue === -2) return res.status(400).json({success: false, message: 'That promo code already exists. Choose another code.'});
        return res.status(400).json({success: false, message: 'Check the customer, voucher amount, type, and expiry date. Percentage vouchers must be between 1% and 100%.'});
    }
    catch(error){
        return res.status(503).json({message: 'The voucher could not be issued right now.'});
    }
}

export async function blacklistCustomer(req, res){
    const customerId = Number(req.params.customerId);
    const reason = req.body?.reason;
    if(!Number.isSafeInteger(customerId) || customerId < 1 || customerId > 2147483647 || typeof reason !== 'string' || !reason.trim() || reason.length > 255)
        return res.status(400).json({message: 'Choose a customer and enter a reason up to 255 characters.'});
    try{
        const result = await admin.blacklistCustomer(customerId, req.session.user.id, reason.trim().replaceAll("'", "''"));
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Customer blacklisted. The database handled eligible cancellations, refunds, and vouchers.'});
        if(result.recordset[0].returnValue === -3) return res.status(403).json({success: false, message: 'You cannot manage this customer in your admin role or zone.'});
        if(result.recordset[0].returnValue === -4) return res.status(400).json({success: false, message: 'This customer is already blacklisted.'});
        return res.status(400).json({success: false, message: 'The customer or reason is invalid.'});
    }
    catch(error){
        return res.status(503).json({message: 'The customer could not be blacklisted right now.'});
    }
}

export async function liftBlacklist(req, res){
    const customerId = Number(req.params.customerId);
    if(!Number.isSafeInteger(customerId) || customerId < 1 || customerId > 2147483647) return res.status(400).json({message: 'Choose a valid customer.'});
    try{
        const result = await admin.liftBlacklist(customerId, req.session.user.id);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Customer blacklist lifted.'});
        if(result.recordset[0].returnValue === -3) return res.status(403).json({success: false, message: 'Only the admin who set this blacklist can lift it.'});
        return res.status(400).json({success: false, message: 'This customer is not blacklisted.'});
    }
    catch(error){
        return res.status(503).json({message: 'The blacklist could not be lifted right now.'});
    }
}

export async function getZones(req, res){
    try{
        const result = await admin.getZones();
        return res.status(200).json({zones: result.recordset});
    }
    catch(error){
        return res.status(503).json({message: 'Zones are temporarily unavailable.'});
    }
}

export async function createZone(req, res){
    const zoneName = req.body?.zoneName;
    const fee = Number(req.body?.deliveryFee);
    if(typeof zoneName !== 'string' || !zoneName.trim() || zoneName.length > 50 || !Number.isFinite(fee) || fee < 0 || fee > 99999999.99)
        return res.status(400).json({message: 'Enter a zone name up to 50 characters and a non-negative delivery fee.'});
    try{
        const result = await admin.createZone(zoneName.trim().replaceAll("'", "''"), fee, req.session.user.id);
        if(result.recordset[0].returnValue === 0) return res.status(201).json({success: true, message: `Zone ${zoneName.trim()} created.`});
        if(result.recordset[0].returnValue === -3) return res.status(403).json({success: false, message: 'Super Admin permission is required.'});
        if(result.recordset[0].returnValue === -2) return res.status(400).json({success: false, message: 'That zone name already exists.'});
        return res.status(400).json({success: false, message: 'Enter a zone name and a non-negative delivery fee.'});
    }
    catch(error){
        return res.status(503).json({message: 'The zone could not be created right now.'});
    }
}

export async function updateZoneFee(req, res){
    const zoneId = Number(req.params.zoneId);
    const fee = Number(req.body?.deliveryFee);
    if(!Number.isSafeInteger(zoneId) || zoneId < 1 || zoneId > 2147483647 || !Number.isFinite(fee) || fee < 0 || fee > 99999999.99)
        return res.status(400).json({message: 'Choose a zone and enter a non-negative delivery fee.'});
    try{
        const result = await admin.updateZoneFee(zoneId, fee, req.session.user.id);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Zone delivery fee updated.'});
        if(result.recordset[0].returnValue === -3) return res.status(403).json({success: false, message: 'Super Admin permission is required.'});
        return res.status(400).json({success: false, message: 'The zone or fee is invalid.'});
    }
    catch(error){
        return res.status(503).json({message: 'The delivery fee could not be updated right now.'});
    }
}

export async function getAdmins(req, res){
    try{
        const admins = await admin.getAdmins();
        const zones = await admin.getZones();
        return res.status(200).json({admins: admins.recordset, zones: zones.recordset});
    }
    catch(error){
        return res.status(503).json({message: 'Admin and zone lists are temporarily unavailable.'});
    }
}

export async function createAdmin(req, res){
    const body = {...req.body};
    const zoneId = body.zoneId ? Number(body.zoneId) : null;
    if(typeof body.firstName !== 'string' || !body.firstName.trim() || body.firstName.length > 30
        || typeof body.lastName !== 'string' || !body.lastName.trim() || body.lastName.length > 30
        || (body.middleName != null && (typeof body.middleName !== 'string' || body.middleName.length > 30))
        || typeof body.username !== 'string' || !body.username.trim() || body.username.length > 30
        || typeof body.password !== 'string' || !body.password.trim() || body.password.length > 30
        || typeof body.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email) || body.email.length > 100
        || (body.phone != null && body.phone !== '' && (typeof body.phone !== 'string' || !/^\d{11}$/.test(body.phone)))
        || !['Super Admin', 'Zone Admin'].includes(body.role)
        || (body.zoneId && (!Number.isSafeInteger(zoneId) || zoneId < 1 || zoneId > 2147483647))
        || (body.role === 'Zone Admin' && !zoneId) || (body.role === 'Super Admin' && zoneId))
        return res.status(400).json({message: 'Complete the admin details. Zone Admins need a zone; Super Admins must not be assigned one.'});
    if(body.dob != null && body.dob !== ''){
        if(typeof body.dob !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(body.dob)) return res.status(400).json({message: 'Enter a valid date of birth.'});
        const dob = new Date(`${body.dob}T00:00:00.000Z`);
        if(Number.isNaN(dob.getTime()) || dob.toISOString().slice(0, 10) !== body.dob || dob > new Date()) return res.status(400).json({message: 'Enter a valid date of birth.'});
    }
    body.firstName = body.firstName.replaceAll("'", "''");
    body.middleName = body.middleName ? body.middleName.replaceAll("'", "''") : null;
    body.lastName = body.lastName.replaceAll("'", "''");
    body.username = body.username.replaceAll("'", "''");
    body.password = body.password.replaceAll("'", "''");
    body.email = body.email.replaceAll("'", "''");
    body.phone = body.phone || null;
    body.dob = body.dob || null;
    body.zoneId = zoneId;
    try{
        const result = await admin.createAdmin(body, req.session.user.id);
        if(result.recordset[0].returnValue === 0) return res.status(201).json({success: true, message: 'Admin account created.'});
        if(result.recordset[0].returnValue === -3) return res.status(403).json({success: false, message: 'Super Admin permission is required.'});
        if(result.recordset[0].returnValue === -2) return res.status(400).json({success: false, message: 'That username or email already exists.'});
        return res.status(400).json({success: false, message: 'Check the admin details, role, and selected zone.'});
    }
    catch(error){
        return res.status(503).json({message: 'The admin account could not be created right now.'});
    }
}

export async function assignAdminZone(req, res){
    const adminId = Number(req.params.adminId);
    const zoneId = Number(req.body?.zoneId);
    if(!Number.isSafeInteger(adminId) || adminId < 1 || adminId > 2147483647 || !Number.isSafeInteger(zoneId) || zoneId < 1 || zoneId > 2147483647)
        return res.status(400).json({message: 'Choose a Zone Admin and a zone.'});
    try{
        const result = await admin.assignAdminZone(adminId, zoneId, req.session.user.id);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Zone Admin assignment updated.'});
        if(result.recordset[0].returnValue === -3) return res.status(403).json({success: false, message: 'Super Admin permission is required.'});
        return res.status(400).json({success: false, message: 'Choose a valid Zone Admin and zone.'});
    }
    catch(error){
        return res.status(503).json({message: 'The Zone Admin assignment could not be updated right now.'});
    }
}

export async function getZoneComparison(req, res){
    const {fromDate, toDate} = req.query;
    if(typeof fromDate !== 'string' || typeof toDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fromDate) || !/^\d{4}-\d{2}-\d{2}$/.test(toDate))
        return res.status(400).json({message: 'Choose a valid date range.'});
    const start = new Date(`${fromDate}T00:00:00.000Z`);
    const end = new Date(`${toDate}T00:00:00.000Z`);
    if(Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start.toISOString().slice(0, 10) !== fromDate || end.toISOString().slice(0, 10) !== toDate || fromDate > toDate)
        return res.status(400).json({message: 'Choose a valid date range.'});
    try{
        const result = await admin.getZoneComparison(fromDate, toDate);
        return res.status(200).json({zones: result.recordset, deliverySpeedPeriod: {fromDate, toDate}});
    }
    catch(error){
        return res.status(503).json({message: 'Zone comparison is temporarily unavailable.'});
    }
}

export async function getRevenue(req, res){
    const reportDate = req.query.date;
    if(typeof reportDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(reportDate)) return res.status(400).json({message: 'Choose a valid report date.'});
    const date = new Date(`${reportDate}T00:00:00.000Z`);
    if(Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== reportDate) return res.status(400).json({message: 'Choose a valid report date.'});
    try{
        const result = await admin.getRevenue(reportDate);
        return res.status(200).json({report: result.recordset, date: reportDate});
    }
    catch(error){
        return res.status(503).json({message: 'Daily revenue is temporarily unavailable.'});
    }
}

export async function getRiderInsights(req, res){
    const {fromDate, toDate} = req.query;
    if(typeof fromDate !== 'string' || typeof toDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fromDate) || !/^\d{4}-\d{2}-\d{2}$/.test(toDate))
        return res.status(400).json({message: 'Choose a valid date range.'});
    const start = new Date(`${fromDate}T00:00:00.000Z`);
    const end = new Date(`${toDate}T00:00:00.000Z`);
    if(Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start.toISOString().slice(0, 10) !== fromDate || end.toISOString().slice(0, 10) !== toDate || fromDate > toDate)
        return res.status(400).json({message: 'Choose a valid date range.'});
    try{
        const top = await admin.getTopRiders(fromDate, toDate);
        const performance = await admin.getRiderPerformance();
        return res.status(200).json({topRiders: top.recordset, performance: performance.recordset});
    }
    catch(error){
        return res.status(503).json({message: 'Rider insights are temporarily unavailable.'});
    }
}

export async function getMarketInsights(req, res){
    try{
        const products = await admin.getTopProducts();
        const ratings = await admin.getBusinessRatings();
        return res.status(200).json({topProducts: products.recordset, businessRatings: ratings.recordset});
    }
    catch(error){
        return res.status(503).json({message: 'Market insights are temporarily unavailable.'});
    }
}
