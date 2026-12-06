import pool from '../database/db.js'

export async function getAllZones(){
    return await pool.request().query('SELECT zone_id, zone_name FROM dbo.h_ZoneList ORDER BY zone_name;');
}

export async function registerCustomer(body){
    return await pool.request().query`DECLARE @result int;
        EXEC @result = dbo.Customer_Register ${body.firstName}, ${body.middleName},
            ${body.lastName}, ${body.username}, ${body.password},
            ${body.email}, ${body.phone}, ${body.dob};
        SELECT @result AS returnValue;`;
}

export async function registerPartner(body){
    return await pool.request().query`DECLARE @result int;
        EXEC @result = dbo.Partner_Register ${body.firstName}, ${body.middleName},
            ${body.lastName}, ${body.username}, ${body.password},
            ${body.email}, ${body.phone}, ${body.dob};
        SELECT @result AS returnValue;`;
}

export async function registerRider(body){
    return await pool.request().query`DECLARE @result int;
        EXEC @result = dbo.Rider_Register ${body.firstName}, ${body.middleName},
            ${body.lastName}, ${body.username}, ${body.password},
            ${body.email}, ${body.phone}, ${body.dob},
            ${body.vehicleType}, ${body.plateNo}, ${body.licenseNo},
            ${body.zoneId ? Number(body.zoneId) : null};
        SELECT @result AS returnValue;`;
}
