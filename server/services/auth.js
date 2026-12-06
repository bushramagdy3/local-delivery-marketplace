import {getAllZones,
        registerCustomer,
        registerPartner,
        registerRider
} from '../repositories/auth.js'

export async function getZones(req, res){
    const result = await getAllZones();
    return res.status(200).json({zones: result.recordset});
}

export async function registerRole(req, res){
    const role = req.params.role;
    const body = req.body || {};
    let result;

    if(role === 'customer'){
        result = await registerCustomer(body);
    }
    else if(role === 'partner'){
        result = await registerPartner(body);
    }
    else if(role === 'rider'){
        result = await registerRider(body);
    }
    else{
        return res.status(404).json({message: 'Unknown account type.'});
    }

    if(result.recordset[0].returnValue === 0){
        return res.status(201).json({success: true, message: `${role} account created. You can now sign in.`});
    }

    return res.status(400).json({success: false, message: 'The account could not be created. Check the details and try again.'});
}
