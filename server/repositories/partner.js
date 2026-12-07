import pool from '../database/db.js'

export async function getBusiness(partnerId){
    return await pool.request().query(`SELECT * FROM dbo.h_MyBusiness(${partnerId});`);
}

export async function getBusinessPhones(businessId){
    return await pool.request().query(`SELECT * FROM dbo.h_BusinessPhones(${businessId});`);
}

export async function getZones(){
    return await pool.request().query('SELECT zone_id, zone_name, delivery_fee FROM dbo.h_ZoneList ORDER BY zone_name;');
}

export async function registerBusiness(partnerId, name, description, website, zoneId, openingHour, closingHour, deliveryTime, phone, businessType, cuisineType, foodCategory, pharmacyType){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Register_Business ${partnerId}, '${name}', ${description === null ? 'NULL' : `'${description}'`}, ${website === null ? 'NULL' : `'${website}'`}, ${zoneId}, '${openingHour}', '${closingHour}', ${deliveryTime}, ${phone === null ? 'NULL' : `'${phone}'`}, '${businessType}', ${cuisineType === null ? 'NULL' : `'${cuisineType}'`}, ${foodCategory === null ? 'NULL' : `'${foodCategory}'`}, ${pharmacyType === null ? 'NULL' : `'${pharmacyType}'`}; SELECT @result AS returnValue;`);
}

export async function updateBusiness(businessId, openingHour, closingHour, phone, website){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Update_Business_Info ${businessId}, ${openingHour === null ? 'NULL' : `'${openingHour}'`}, ${closingHour === null ? 'NULL' : `'${closingHour}'`}, ${phone === null ? 'NULL' : `'${phone}'`}, ${website === null ? 'NULL' : `'${website}'`}; SELECT @result AS returnValue;`);
}

export async function getProducts(partnerId){
    return await pool.request().query(`SELECT * FROM dbo.h_MyProducts(${partnerId}) ORDER BY product_name;`);
}

export async function saveProduct(businessId, productId, name, description, category, price, isAvailable){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Upsert_Product ${businessId}, ${productId === null ? 'NULL' : productId}, '${name}', ${description === null ? 'NULL' : `'${description}'`}, '${category}', ${price}, ${isAvailable ? 1 : 0}; SELECT @result AS returnValue;`);
}

export async function changeProductAvailability(productId, isAvailable){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Toggle_Product_Status ${productId}, ${isAvailable ? 1 : 0}; SELECT @result AS returnValue;`);
}

export async function changeProductPromotion(productId, discountAmount){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Set_Product_Promotion ${productId}, ${discountAmount}; SELECT @result AS returnValue;`);
}

export async function getSalesReport(businessId, fromDate, toDate){
    return await pool.request().query(`SELECT * FROM dbo.BusinessSalesReport(${businessId}, '${fromDate}', '${toDate}');`);
}

export async function getFeedbackReport(businessId){
    return await pool.request().query(`SELECT * FROM dbo.BusinessFeedbackOverview(${businessId});`);
}
