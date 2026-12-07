import pool from '../database/db.js'

export async function getAllZones(){
    return await pool.request().query('SELECT zone_id, zone_name FROM dbo.h_ZoneList ORDER BY zone_name;');
}

export async function registerCustomer(body){
    return await pool.request().query(`DECLARE @result int;
        EXEC @result = dbo.Customer_Register '${body.firstName}', ${body.middleName === null ? 'NULL' : `'${body.middleName}'`},
            '${body.lastName}', '${body.username}', '${body.password}',
            '${body.email}', ${body.phone === null ? 'NULL' : `'${body.phone}'`}, ${body.dob === null ? 'NULL' : `'${body.dob}'`};
        SELECT @result AS returnValue;`);
}

export async function registerPartner(body){
    return await pool.request().query(`DECLARE @result int;
        EXEC @result = dbo.Partner_Register '${body.firstName}', ${body.middleName === null ? 'NULL' : `'${body.middleName}'`},
            '${body.lastName}', '${body.username}', '${body.password}',
            '${body.email}', ${body.phone === null ? 'NULL' : `'${body.phone}'`}, ${body.dob === null ? 'NULL' : `'${body.dob}'`};
        SELECT @result AS returnValue;`);
}

export async function registerRider(body){
    return await pool.request().query(`DECLARE @result int;
        EXEC @result = dbo.Rider_Register '${body.firstName}', ${body.middleName === null ? 'NULL' : `'${body.middleName}'`},
            '${body.lastName}', '${body.username}', '${body.password}',
            '${body.email}', ${body.phone === null ? 'NULL' : `'${body.phone}'`}, ${body.dob === null ? 'NULL' : `'${body.dob}'`},
            '${body.vehicleType}', '${body.plateNo}', '${body.licenseNo}',
            ${body.zoneId};
        SELECT @result AS returnValue;`);
}

export async function loginCustomer(username, password){
    return await pool.request().query(`SELECT dbo.CustomerLoginValidation('${username.replaceAll("'", "''")}', '${password.replaceAll("'", "''")}') AS isValid`);
}

export async function getCustomerProfile(id){
    return await pool.request().query(`SELECT * FROM h_CustomerProfile(${id})`);
}

export async function loginPartner(username, password){
    return await pool.request().query(`SELECT dbo.PartnerLoginValidation('${username.replaceAll("'", "''")}', '${password.replaceAll("'", "''")}') AS isValid`);
}

export async function getPartnerProfile(id){
    return await pool.request().query(`SELECT u.first_name, u.last_name,
                                       b.status, b.business_name
                                       FROM dbo.Users u
                                       LEFT JOIN dbo.h_MyBusiness(${id}) b ON 1 = 1
                                       WHERE u.user_id = ${id}`);
}

export async function loginRider(username, password){
    return await pool.request().query(`SELECT dbo.RiderLoginValidation('${username.replaceAll("'", "''")}', '${password.replaceAll("'", "''")}') AS isValid`);
}

export async function getRiderProfile(id){
    return await pool.request().query(`SELECT * FROM h_RiderProfile(${id})`);
}

export async function loginAdmin(username, password){
    return await pool.request().query(`SELECT dbo.AdminLoginValidation ('${username.replaceAll("'", "''")}', '${password.replaceAll("'", "''")}') AS isValid`);
}

export async function getAdminProfile(id){
    return await pool.request().query(`SELECT *, role AS adminRole FROM h_AdminProfile(${id})`);
}

export async function getUserId(username){
    return await pool.request().query(`SELECT dbo.h_GetUserId('${username.replaceAll("'", "''")}') AS id`);
}
