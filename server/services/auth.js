import {getAllZones,
        registerCustomer,
        registerPartner,
        registerRider,
        loginCustomer,
        getCustomerProfile,
        loginPartner,
        getPartnerProfile,
        loginRider,
        getRiderProfile,
        loginAdmin,
        getAdminProfile,
        getUserId
} from '../repositories/auth.js'

export async function getZones(req, res){
    const result = await getAllZones();
    return res.status(200).json({zones: result.recordset});
}

export async function registerRole(req, res){
    const role = req.params.role;
    const body = {...req.body};
    let result;

    if(role !== 'customer' && role !== 'partner' && role !== 'rider')
        return res.status(400).json({message: 'This role does not exist.'});
    if(!body.firstName || typeof body.firstName !== 'string' || !body.firstName.trim() || body.firstName.length > 30)
        return res.status(400).json({message: 'Please type a valid first name.'});
    if(body.middleName != null && (typeof body.middleName !== 'string' || body.middleName.length > 30))
        return res.status(400).json({message: 'Please type a valid middle name.'});
    if(!body.lastName || typeof body.lastName !== 'string' || !body.lastName.trim() || body.lastName.length > 30)
        return res.status(400).json({message: 'Please type a valid last name.'});
    if(!body.username || typeof body.username !== 'string' || !body.username.trim() || body.username.length > 30)
        return res.status(400).json({message: 'Please type a valid username.'});
    if(!body.password || typeof body.password !== 'string' || !body.password.trim() || body.password.length > 30)
        return res.status(400).json({message: 'Please type a valid password.'});
    if(!body.email || typeof body.email !== 'string' || body.email.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email))
        return res.status(400).json({message: 'Please type a valid email.'});
    if(body.phone != null && body.phone !== '' && (typeof body.phone !== 'string' || !/^\d{11}$/.test(body.phone)))
        return res.status(400).json({message: 'Please type a phone number with 11 digits.'});
    if(body.dob != null && body.dob !== ''){
        if(typeof body.dob !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(body.dob))
            return res.status(400).json({message: 'Please type a valid date of birth.'});
        const date = new Date(`${body.dob}T00:00:00.000Z`);
        if(Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== body.dob || date > new Date())
            return res.status(400).json({message: 'Please type a valid date of birth.'});
    }
    if(role === 'rider'){
        if(!body.vehicleType || typeof body.vehicleType !== 'string' || !body.vehicleType.trim() || body.vehicleType.length > 30)
            return res.status(400).json({message: 'Please type a valid vehicle type.'});
        if(!body.plateNo || typeof body.plateNo !== 'string' || !body.plateNo.trim() || body.plateNo.length > 15)
            return res.status(400).json({message: 'Please type a valid plate number.'});
        if(!body.licenseNo || typeof body.licenseNo !== 'string' || !body.licenseNo.trim() || body.licenseNo.length > 20)
            return res.status(400).json({message: 'Please type a valid license number.'});
        if((typeof body.zoneId !== 'number' && typeof body.zoneId !== 'string') || !/^\d+$/.test(String(body.zoneId)) || !Number.isSafeInteger(Number(body.zoneId)) || Number(body.zoneId) < 1 || Number(body.zoneId) > 2147483647)
            return res.status(400).json({message: 'Please choose a valid zone.'});
        body.zoneId = Number(body.zoneId);
    }

    if(!body.middleName) body.middleName = null;
    if(!body.phone) body.phone = null;
    if(!body.dob) body.dob = null;

    const feilds = ['firstName', 'middleName', 'lastName', 'username', 'password', 'email', 'phone', 'dob', 'vehicleType', 'plateNo', 'licenseNo']
    feilds.forEach((field) => {
        if(typeof body[field] === 'string') 
            body[field] = body[field].replaceAll("'", "''");
    });

    try{
        if(role === 'customer'){
            result = await registerCustomer(body);
        }
        else if(role === 'partner'){
            result = await registerPartner(body);
        }
        else if(role === 'rider'){
            result = await registerRider(body);
        }

        if(result.recordset[0].returnValue === 0){
            return res.status(201).json({success: true, message: `${role} account created. You can now sign in.`});
        }

        return res.status(400).json({success: false, message: 'The account could not be created. Check the details and try again.'});
    }
    catch(error){
        return res.status(500).json({message: 'Registration failed, please try again later.'});
    }
}

export async function loginUser(req, res){
    if(!req.body)
        return res.status(400).json({message: 'Empty request.'});
    const role = req.body.role;
    const username = req.body.username;
    const password = req.body.password;

    if(!username || !(typeof username == 'string') || (username.length > 30))
        return res.status(400).json({message: 'Please type a valid username.'});
    if(!password || !(typeof password == 'string') || (password.length > 30))
        return res.status(400).json({message: 'Please type a valid password.'});
    
    try{
        if(role == 'customer'){
            const result = await loginCustomer(username, password);
            const isValid = result.recordset[0]?.isValid;
            if(isValid){
                req.session.regenerate(async (error) => {
                    if(error)
                        return res.status(500).json({message: 'Could not regenerate session.', error: error.message});
                    try{
                        var id = await getUserId(username);
                        id = id.recordset[0].id;
                        const profile = await getCustomerProfile(id);
                        const user = profile.recordset[0];
                        user.role = role;
                        req.session.user = {id, role};
                        return res.status(200).json({user: {displayName: user.customer_name, role, walletBalance: user.wallet_balance, activeAddress: user.active_address, activeZone: user.active_zone}});
                    }
                    catch(error){
                        return res.status(500).json({message: 'Failed to login, please try again later', error: error.message});
                    }
                });
            }
            else
                return res.status(401).json({message: 'Incorrect credentials or unavailable account.'});
        }   
        else if(role == 'partner'){
            const result = await loginPartner(username, password);
            const isValid = result.recordset[0]?.isValid;
            if(isValid){
                req.session.regenerate(async (error) => {
                    if(error)
                        return res.status(500).json({message: 'Could not regenerate session.', error: error.message});
                    try{
                        var id = await getUserId(username);
                        id = id.recordset[0].id;
                        const profile = await getPartnerProfile(id);
                        const user = profile.recordset[0];
                        user.role = role;
                        req.session.user = {id, role};
                        return res.status(200).json({user: {displayName: `${user.first_name} ${user.last_name}`, role, businessStatus: user.status, businessName: user.business_name}});
                    }
                    catch(error){
                        return res.status(500).json({message: 'Failed to login, please try again later', error: error.message});
                    }
                });
            }
            else
                return res.status(401).json({message: 'Incorrect credentials or unavailable account.'});
        }
        else if(role == 'rider'){
            const result = await loginRider(username, password);
            const isValid = result.recordset[0]?.isValid;
            if(isValid){
                req.session.regenerate(async (error) => {
                    if(error)
                        return res.status(500).json({message: 'Could not regenerate session.', error: error.message});
                    try{
                        var id = await getUserId(username);
                        id = id.recordset[0].id;
                        const profile = await getRiderProfile(id);
                        const user = profile.recordset[0];
                        user.role = role;
                        req.session.user = {id, role};
                        return res.status(200).json({user: {displayName: user.rider_name, role, zoneName: user.zone_name, vehicleType: user.vehicle_type, isAvailable: user.is_available}});
                    }
                    catch(error){
                        return res.status(500).json({message: 'Failed to login, please try again later', error: error.message});
                    }
                });
            }
            else
                return res.status(401).json({message: 'Incorrect credentials or unavailable account.'});
        } 
        else if(role == 'admin'){
            const result = await loginAdmin(username, password);
            const isValid = result.recordset[0]?.isValid;
            if(isValid){
                req.session.regenerate(async (error) => {
                    if(error)
                        return res.status(500).json({message: 'Could not regenerate session.', error: error.message});
                    try{
                        var id = await getUserId(username);
                        id = id.recordset[0].id;
                        const profile = await getAdminProfile(id);
                        const user = profile.recordset[0];
                        user.role = role;
                        req.session.user = {id, role, adminRole: user.adminRole};
                        return res.status(200).json({user: {displayName: user.admin_name, role, adminRole: user.adminRole, zoneName: user.zone_name}});
                    }
                    catch(error){
                        return res.status(500).json({message: 'Failed to login, please try again later', error: error.message});
                    }
                });
            }
            else
                return res.status(401).json({message: 'Incorrect credentials or unavailable account.'});
        } 
        else
            return res.status(400).json({message: 'This role does not exist.'});
    }
    catch(error){
        return res.status(500).json({message: 'Failed to login, please try again later', error: error.message});
    }
}

export async function logoutUser(req, res){
    req.session.destroy((error) => {
        if(error)
            return res.status(500).json({message: "Failed to logout user."});
        return res.status(204).clearCookie('marketplace.sid').end();
    });
}

export async function getCurrentUserProfile(req, res){
    const id = req.session.user.id;
    const role = req.session.user.role;
    if(role == 'customer'){
        try{
            const profile = await getCustomerProfile(id);
            const user = profile.recordset[0];
            if(!user)
                return res.status(404).json({message: 'Account not found.'});
            return res.status(200).json({user: {displayName: user.customer_name, role, walletBalance: user.wallet_balance, activeAddress: user.active_address, activeZone: user.active_zone}});
        }
        catch(error){
            return res.status(500).json({message: "Failed to obtain customer's profile", error: error.message});
        }
    }
    else if(role == 'partner'){
        try{
            const profile = await getPartnerProfile(id);
            const user = profile.recordset[0];
            if(!user)
                return res.status(404).json({message: 'Account not found.'});
            return res.status(200).json({user: {displayName: `${user.first_name} ${user.last_name}`, role, businessStatus: user.status, businessName: user.business_name}});
        }
        catch(error){
            return res.status(500).json({message: "Failed to obtain partner's profile", error: error.message});
        }
    }
    else if(role == 'rider'){
        try{
            const profile = await getRiderProfile(id);
            const user = profile.recordset[0];
            if(!user)
                return res.status(404).json({message: 'Account not found.'});
            return res.status(200).json({user: {displayName: user.rider_name, role, zoneName: user.zone_name, vehicleType: user.vehicle_type, isAvailable: user.is_available}});
        }
        catch(error){
            return res.status(500).json({message: "Failed to obtain rider's profile", error: error.message});
        }
    }
    else if(role == 'admin'){
        try{
            const profile = await getAdminProfile(id);
            const user = profile.recordset[0];
            if(!user)
                return res.status(404).json({message: 'Account not found.'});
            return res.status(200).json({user: {displayName: user.admin_name, role, adminRole: user.adminRole, zoneName: user.zone_name}});
        }
        catch(error){
            return res.status(500).json({message: "Failed to obtain admin's profile", error: error.message});
        }  
    }
    else
        return res.status(400).json({message: 'This role does not exist.'});
}
