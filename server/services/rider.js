import * as rider from '../repositories/rider.js'

export async function getProfile(req, res){
    try{
        const result = await rider.getProfile(req.session.user.id);
        const row = result.recordset[0];
        if(!row) return res.status(404).json({message: 'Rider profile could not be found.'});
        return res.status(200).json({profile: {
            riderName: row.rider_name,
            zoneName: row.zone_name,
            vehicleType: row.vehicle_type,
            plateNumber: row.plate_no,
            isAvailable: row.is_available,
            accountStatus: row.account_status
        }});
    }
    catch(error){
        return res.status(503).json({message: 'Your rider profile is temporarily unavailable.'});
    }
}

export async function changeAvailability(req, res){
    const isAvailable = req.body?.isAvailable;
    if(typeof isAvailable !== 'boolean') return res.status(400).json({message: 'Choose whether you are available for deliveries.'});
    try{
        const result = await rider.changeAvailability(req.session.user.id, isAvailable);
        if(result.recordset[0].returnValue === 0)
            return res.status(200).json({success: true, message: isAvailable ? 'You are now available for deliveries.' : 'You are now unavailable for deliveries.'});
        if(result.recordset[0].returnValue === -3)
            return res.status(400).json({success: false, message: 'Your rider account could not be found. Sign in again.'});
        return res.status(400).json({success: false, message: 'Choose a valid availability setting.'});
    }
    catch(error){
        return res.status(503).json({message: 'Availability could not be updated right now.'});
    }
}

export async function getDeliveries(req, res){
    try{
        const result = await rider.getDeliveries(req.session.user.id);
        return res.status(200).json({deliveries: result.recordset});
    }
    catch(error){
        return res.status(503).json({message: 'Your active deliveries are temporarily unavailable.'});
    }
}

export async function pickupDelivery(req, res){
    const deliveryId = Number(req.params.deliveryId);
    if(!Number.isSafeInteger(deliveryId) || deliveryId < 1 || deliveryId > 2147483647)
        return res.status(400).json({message: 'Choose a valid delivery.'});
    try{
        const deliveries = await rider.getDeliveries(req.session.user.id);
        const delivery = deliveries.recordset.find(item => Number(item.delivery_id) === deliveryId);
        if(!delivery) return res.status(404).json({message: 'This delivery is not assigned to your rider account.'});
        if(delivery.status !== 'Assigned') return res.status(400).json({message: 'Only an assigned delivery can be marked as picked up.'});
        const result = await rider.pickupDelivery(deliveryId);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Delivery marked as Picked Up.'});
        if(result.recordset[0].returnValue === -4) return res.status(400).json({success: false, message: 'The delivery status changed. Refresh your active deliveries and try again.'});
        return res.status(400).json({success: false, message: 'The delivery could not be found.'});
    }
    catch(error){
        return res.status(503).json({message: 'Delivery progress could not be updated right now.'});
    }
}

export async function deliverDelivery(req, res){
    const deliveryId = Number(req.params.deliveryId);
    if(!Number.isSafeInteger(deliveryId) || deliveryId < 1 || deliveryId > 2147483647)
        return res.status(400).json({message: 'Choose a valid delivery.'});
    try{
        const deliveries = await rider.getDeliveries(req.session.user.id);
        const delivery = deliveries.recordset.find(item => Number(item.delivery_id) === deliveryId);
        if(!delivery) return res.status(404).json({message: 'This delivery is not assigned to your rider account.'});
        if(delivery.status !== 'Picked Up') return res.status(400).json({message: 'Pick up the delivery before marking it delivered.'});
        const result = await rider.deliverDelivery(deliveryId);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Delivery marked as Delivered.'});
        if(result.recordset[0].returnValue === -4) return res.status(400).json({success: false, message: 'The delivery status changed. Refresh your active deliveries and try again.'});
        return res.status(400).json({success: false, message: 'The delivery could not be found.'});
    }
    catch(error){
        return res.status(503).json({message: 'Delivery progress could not be updated right now.'});
    }
}

export async function getPerformance(req, res){
    const today = new Date().toISOString().slice(0, 10);
    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const fromDate = req.query.fromDate || monthAgo;
    const toDate = req.query.toDate || today;
    if(typeof fromDate !== 'string' || typeof toDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fromDate) || !/^\d{4}-\d{2}-\d{2}$/.test(toDate))
        return res.status(400).json({message: 'Choose a valid date range where the start date is not after the end date.'});
    const start = new Date(`${fromDate}T00:00:00.000Z`);
    const end = new Date(`${toDate}T00:00:00.000Z`);
    if(Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start.toISOString().slice(0, 10) !== fromDate || end.toISOString().slice(0, 10) !== toDate || fromDate > toDate)
        return res.status(400).json({message: 'Choose a valid date range where the start date is not after the end date.'});
    try{
        const riderId = req.session.user.id;
        const earnings = await rider.getEarnings(riderId, fromDate, toDate);
        const ratings = await rider.getRatings(riderId);
        const history = await rider.getHistory(riderId, fromDate, toDate);
        return res.status(200).json({earnings: earnings.recordset[0] || null, ratings: ratings.recordset[0] || null, history: history.recordset, fromDate, toDate});
    }
    catch(error){
        return res.status(503).json({message: 'Rider performance is temporarily unavailable.'});
    }
}
