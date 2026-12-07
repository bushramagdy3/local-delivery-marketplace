import pool from '../database/db.js'

export async function getProfile(riderId){
    return await pool.request().query(`SELECT * FROM dbo.h_RiderProfile(${riderId});`);
}

export async function changeAvailability(riderId, isAvailable){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Set_Rider_Availability ${riderId}, ${isAvailable ? 1 : 0}; SELECT @result AS returnValue;`);
}

export async function getDeliveries(riderId){
    return await pool.request().query(`SELECT * FROM dbo.My_Active_Deliveries(${riderId}) ORDER BY assigned_at;`);
}

export async function pickupDelivery(deliveryId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Mark_Picked_Up ${deliveryId}; SELECT @result AS returnValue;`);
}

export async function deliverDelivery(deliveryId){
    return await pool.request().query(`DECLARE @result int; EXEC @result = dbo.Mark_Delivered ${deliveryId}; SELECT @result AS returnValue;`);
}

export async function getEarnings(riderId, fromDate, toDate){
    return await pool.request().query(`SELECT * FROM dbo.My_Earnings(${riderId}, '${fromDate}', '${toDate}');`);
}

export async function getRatings(riderId){
    return await pool.request().query(`SELECT * FROM dbo.My_Rating_Summary(${riderId});`);
}

export async function getHistory(riderId, fromDate, toDate){
    return await pool.request().query(`SELECT * FROM dbo.My_Delivery_History(${riderId}, '${fromDate}', '${toDate}') ORDER BY assigned_at DESC;`);
}
