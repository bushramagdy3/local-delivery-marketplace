import pool from '../database/db.js'

export async function getProfile(customerId){
    return await pool.request().query(`SELECT * FROM dbo.h_CustomerProfile(${customerId});`);
}

export async function getAddresses(customerId){
    return await pool.request().query(`SELECT * FROM dbo.h_MyAddresses(${customerId});`);
}

export async function getZones(){
    return await pool.request().query('SELECT zone_id, zone_name, delivery_fee FROM dbo.h_ZoneList ORDER BY zone_name;');
}

export async function addAddress(customerId, description, zoneId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Add_Customer_Address ${customerId}, '${description}', ${zoneId}; SELECT @result AS returnValue;`);
}

export async function updateAddress(customerId, addressId, description, zoneId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Update_Delete_Customer_Address ${customerId}, ${addressId}, '${description}', ${zoneId}, 'Update'; SELECT @result AS returnValue;`);
}

export async function deleteAddress(customerId, addressId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Update_Delete_Customer_Address ${customerId}, ${addressId}, NULL, NULL, 'Delete'; SELECT @result AS returnValue;`);
}

export async function changeActiveAddress(customerId, addressId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Change_Active_Address ${customerId}, ${addressId}; SELECT @result AS returnValue;`);
}

export async function getCards(customerId){
    return await pool.request().query(`SELECT * FROM dbo.h_MyCards(${customerId}) ORDER BY expiration_date DESC;`);
}

export async function getVouchers(customerId){
    return await pool.request().query(`SELECT * FROM dbo.h_MyVouchers(${customerId});`);
}

export async function addCard(customerId, cardNumber, cardHolderName, expirationDate){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Add_Card ${customerId}, '${cardNumber}', '${cardHolderName}', '${expirationDate}'; SELECT @result AS returnValue;`);
}

export async function getCategories(){
    return await pool.request().query("SELECT DISTINCT p.category FROM dbo.Product p JOIN dbo.Business b ON b.business_id = p.business_id WHERE p.is_available = 1 AND b.status = 'Active' ORDER BY p.category;");
}

export async function searchBusinesses(customerId, keyword){
    return await pool.request().query(`SELECT * FROM dbo.Search_Platform(${customerId}, '${keyword}');`);
}

export async function getBusinessesByCategory(addressId, category){
    return await pool.request().query(`SELECT * FROM dbo.Nearby_Businesses_By_Category(${addressId}, '${category}');`);
}

export async function getBusinessDetails(businessId){
    return await pool.request().query(`SELECT * FROM dbo.h_BusinessDetails(${businessId});`);
}

export async function getBusinessProducts(businessId){
    return await pool.request().query(`SELECT * FROM dbo.h_BusinessProducts(${businessId});`);
}

export async function getBusinessRating(businessId){
    return await pool.request().query(`SELECT * FROM dbo.BusinessRatingsSummary WHERE business_id = ${businessId};`);
}

export async function getFavoriteProducts(customerId){
    return await pool.request().query(`SELECT * FROM dbo.My_Favorites(${customerId});`);
}

export async function getFavoriteBusinesses(customerId){
    return await pool.request().query(`SELECT b.business_id, b.name AS business_name, z.zone_name FROM dbo.Favorite_Business f JOIN dbo.Business b ON b.business_id = f.business_id JOIN dbo.Zone z ON z.zone_id = b.zone_id WHERE f.customer_id = ${customerId} ORDER BY b.name;`);
}

export async function toggleFavorite(customerId, itemId, itemType){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Toggle_Favorite ${customerId}, ${itemId}, '${itemType}'; SELECT @result AS returnValue;`);
}

export async function getRecommendations(customerId){
    return await pool.request().query(`SELECT * FROM dbo.Recommended_Products(${customerId});`);
}

export async function getActiveCart(customerId){
    return await pool.request().query(`SELECT dbo.h_MyActiveCart(${customerId}) AS cartId;`);
}

export async function getCartItems(cartId){
    return await pool.request().query(`SELECT * FROM dbo.h_CartItems(${cartId});`);
}

export async function createCart(customerId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Create_Cart ${customerId}; SELECT @result AS returnValue;`);
}

export async function addCartItem(cartId, productId, quantity, notes){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Add_To_Cart ${cartId}, ${productId}, ${quantity}, ${notes === null ? 'NULL' : `'${notes}'`}; SELECT @result AS returnValue;`);
}

export async function removeCartItem(cartId, productId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Remove_From_Cart ${cartId}, ${productId}; SELECT @result AS returnValue;`);
}

export async function calculateDiscount(voucherId, subtotal){
    return await pool.request().query(`SELECT dbo.Calculate_Voucher_Discount(${voucherId === null ? 'NULL' : voucherId}, ${subtotal}) AS discount;`);
}

export async function checkoutCart(cartId, voucherId, paymentMethod, cardId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Checkout_Cart ${cartId}, ${voucherId === null ? 'NULL' : voucherId}, '${paymentMethod}', ${cardId === null ? 'NULL' : cardId}; SELECT @result AS returnValue;`);
}

export async function getOrders(customerId){
    return await pool.request().query(`SELECT * FROM dbo.My_Order_History(${customerId}) ORDER BY order_date DESC;`);
}

export async function getOrderParts(orderId){
    return await pool.request().query(`SELECT * FROM dbo.h_OrderSubOrders(${orderId});`);
}

export async function getDeliveryPerformance(){
    return await pool.request().query('SELECT zone_name, avg_tracking_time FROM dbo.ZoneDeliveryPerformance;');
}

export async function cancelOrder(orderId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Cancel_Order ${orderId}; SELECT @result AS returnValue;`);
}

export async function reorder(orderId, addressId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Reorder ${orderId}, ${addressId}; SELECT @result AS returnValue;`);
}

export async function submitFeedback(suborderId, headline, description, rating){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Submit_Feedback ${suborderId}, '${headline}', ${description === null ? 'NULL' : `'${description}'`}, ${rating}; SELECT @result AS returnValue;`);
}

export async function rateRider(suborderId, rating){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Rate_Rider ${suborderId}, ${rating}; SELECT @result AS returnValue;`);
}
