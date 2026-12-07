import pool from '../database/db.js'

export async function getProfile(adminId){
    return await pool.request().query(`SELECT * FROM dbo.h_AdminProfile(${adminId});`);
}

export async function getHealth(){
    return await pool.request().query('SELECT * FROM dbo.Platform_Health_Snapshot();');
}

export async function getDiscrepancies(){
    return await pool.request().query('SELECT * FROM dbo.Reconcile_Order_Totals() ORDER BY order_id DESC;');
}

export async function getPendingBusinesses(adminId){
    return await pool.request().query(`SELECT p.* FROM dbo.PendingBusinessApprovals p WHERE dbo.h_AdminCanManageBusiness(${adminId}, p.business_id) = 1 ORDER BY p.business_name;`);
}

export async function approveBusiness(businessId, adminId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Approve_Business ${businessId}, ${adminId}; SELECT @result AS returnValue;`);
}

export async function rejectBusiness(businessId, adminId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Reject_Business ${businessId}, ${adminId}; SELECT @result AS returnValue;`);
}

export async function getBusinesses(adminId){
    return await pool.request().query(`SELECT b.*, dbo.h_AdminCanManageBusiness(${adminId}, b.business_id) AS can_manage FROM dbo.allBusinessProfiles b ORDER BY b.business_name;`);
}

export async function getSuspendedBusinesses(){
    return await pool.request().query('SELECT business_id, suspension_reason FROM dbo.h_SuspendedBusinesses;');
}

export async function suspendBusiness(businessId, adminId, reason){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Suspend_Business ${businessId}, ${adminId}, '${reason}'; SELECT @result AS returnValue;`);
}

export async function reinstateBusiness(businessId, adminId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Reinstate_Business ${businessId}, ${adminId}; SELECT @result AS returnValue;`);
}

export async function getCustomers(adminId){
    return await pool.request().query(`SELECT c.*, dbo.h_AdminCanManageCustomer(${adminId}, c.customer_id) AS can_manage FROM dbo.h_CustomerList c ORDER BY c.customer_name;`);
}

export async function getBlacklists(){
    return await pool.request().query('SELECT * FROM dbo.h_BlacklistedCustomers ORDER BY customer_name;');
}

export async function getVouchers(){
    return await pool.request().query('SELECT * FROM dbo.ActiveVouchers ORDER BY expiry_date, promo_code;');
}

export async function issueVoucher(customerId, promoCode, isPercentage, amount, expiryDate, adminId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Issue_Voucher ${customerId}, '${promoCode}', ${isPercentage ? 1 : 0}, ${amount}, '${expiryDate}', ${adminId}; SELECT @result AS returnValue;`);
}

export async function blacklistCustomer(customerId, adminId, reason){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Blacklist_Customer ${customerId}, ${adminId}, '${reason}'; SELECT @result AS returnValue;`);
}

export async function liftBlacklist(customerId, adminId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Lift_Customer_Blacklist ${customerId}, ${adminId}; SELECT @result AS returnValue;`);
}

export async function getZones(){
    return await pool.request().query('SELECT * FROM dbo.h_ZoneList ORDER BY zone_name;');
}

export async function createZone(zoneName, fee, adminId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Create_Zone '${zoneName}', ${fee}, ${adminId}; SELECT @result AS returnValue;`);
}

export async function updateZoneFee(zoneId, fee, adminId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Update_Zone_Fee ${zoneId}, ${fee}, ${adminId}; SELECT @result AS returnValue;`);
}

export async function getAdmins(){
    return await pool.request().query('SELECT * FROM dbo.h_AdminList ORDER BY admin_name;');
}

export async function createAdmin(body, adminId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Create_Admin '${body.firstName}', ${body.middleName === null ? 'NULL' : `'${body.middleName}'`}, '${body.lastName}', '${body.username}', '${body.password}', '${body.email}', ${body.phone === null ? 'NULL' : `'${body.phone}'`}, ${body.dob === null ? 'NULL' : `'${body.dob}'`}, '${body.role}', ${body.zoneId === null ? 'NULL' : body.zoneId}, ${adminId}; SELECT @result AS returnValue;`);
}

export async function assignAdminZone(adminId, zoneId, superAdminId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Assign_Admin_Zone ${adminId}, ${zoneId}, ${superAdminId}; SELECT @result AS returnValue;`);
}

export async function getZoneComparison(fromDate, toDate){
    return await pool.request().query(`SELECT b.zone_id, b.zone_name, b.business_count, d.delivery_count, d.avg_tracking_time, z.number_of_orders, z.avg_order_total, z.platform_commission FROM dbo.BusinessesPerZone b LEFT JOIN dbo.Team_ZoneDeliveryPerformanceForPeriod('${fromDate}', '${toDate}') d ON d.zone_id = b.zone_id OUTER APPLY dbo.ZoneOrderReport(b.zone_id, '${fromDate}', '${toDate}') z ORDER BY b.zone_name;`);
}

export async function getRevenue(reportDate){
    return await pool.request().query(`SELECT * FROM dbo.Daily_Revenue_Report('${reportDate}') ORDER BY zone_name, business_type;`);
}

export async function getTopRiders(fromDate, toDate){
    return await pool.request().query(`SELECT * FROM dbo.TopRiders('${fromDate}', '${toDate}') ORDER BY rider_rank;`);
}

export async function getRiderPerformance(){
    return await pool.request().query('SELECT * FROM dbo.RiderPerformanceSummary ORDER BY rider_name;');
}

export async function getTopProducts(){
    return await pool.request().query('SELECT * FROM dbo.TopSellingProducts;');
}

export async function getBusinessRatings(){
    return await pool.request().query('SELECT * FROM dbo.BusinessRatingsSummary ORDER BY avg_rating DESC, business_name;');
}
