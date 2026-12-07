import * as partner from '../repositories/partner.js'

export async function getBusiness(req, res){
    try{
        const result = await partner.getBusiness(req.session.user.id);
        const business = result.recordset[0] || null;
        const phones = business ? (await partner.getBusinessPhones(business.business_id)).recordset : [];
        const zones = await partner.getZones();
        return res.status(200).json({business, phones, zones: zones.recordset});
    }
    catch(error){
        return res.status(503).json({message: 'Your business information is temporarily unavailable.'});
    }
}

export async function registerBusiness(req, res){
    const body = req.body || {};
    const zoneId = Number(body.zoneId);
    const deliveryTime = Number(body.expectedDeliveryTime);
    if(typeof body.name !== 'string' || !body.name.trim() || body.name.length > 100
        || (body.description != null && (typeof body.description !== 'string' || body.description.length > 255))
        || (body.website != null && (typeof body.website !== 'string' || body.website.length > 255))
        || (body.phone != null && (typeof body.phone !== 'string' || (body.phone && !/^\d{11}$/.test(body.phone))))
        || (body.cuisineType != null && (typeof body.cuisineType !== 'string' || body.cuisineType.length > 50))
        || (body.foodCategory != null && (typeof body.foodCategory !== 'string' || body.foodCategory.length > 50))
        || (body.pharmacyType != null && (typeof body.pharmacyType !== 'string' || body.pharmacyType.length > 50))
        || !Number.isSafeInteger(zoneId) || zoneId < 1 || zoneId > 2147483647
        || !Number.isSafeInteger(deliveryTime) || deliveryTime < 1 || deliveryTime > 2147483647
        || typeof body.openingHour !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(body.openingHour)
        || typeof body.closingHour !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(body.closingHour)
        || !['Restaurant', 'Pharmacy'].includes(body.businessType)
        || (body.businessType === 'Restaurant' && (!body.cuisineType?.trim() || !body.foodCategory?.trim()))
        || (body.businessType === 'Pharmacy' && !body.pharmacyType?.trim()))
        return res.status(400).json({message: 'Complete the required business details and choose a valid zone, opening hours, and business type.'});
    try{
        const name = body.name.trim().replaceAll("'", "''");
        const description = body.description?.trim() ? body.description.trim().replaceAll("'", "''") : null;
        const website = body.website?.trim() ? body.website.trim().replaceAll("'", "''") : null;
        const cuisineType = body.businessType === 'Restaurant' ? body.cuisineType.trim().replaceAll("'", "''") : null;
        const foodCategory = body.businessType === 'Restaurant' ? body.foodCategory.trim().replaceAll("'", "''") : null;
        const pharmacyType = body.businessType === 'Pharmacy' ? body.pharmacyType.trim().replaceAll("'", "''") : null;
        const result = await partner.registerBusiness(req.session.user.id, name, description, website, zoneId, body.openingHour, body.closingHour, deliveryTime, body.phone || null, body.businessType, cuisineType, foodCategory, pharmacyType);
        if(result.recordset[0].returnValue === 0) return res.status(201).json({success: true, message: 'Business application submitted. Its status is Pending.'});
        if(result.recordset[0].returnValue === -1) return res.status(400).json({success: false, message: 'Check the required business details, zone, hours, delivery estimate, and business type fields.'});
        if(result.recordset[0].returnValue === -2) return res.status(400).json({success: false, message: 'Your business can only be registered again after it has been rejected.'});
        return res.status(400).json({success: false, message: 'The partner account could not be found. Sign in again.'});
    }
    catch(error){
        return res.status(503).json({message: 'The business application could not be submitted right now.'});
    }
}

export async function updateBusiness(req, res){
    const body = req.body || {};
    if((body.openingHour && (typeof body.openingHour !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(body.openingHour)))
        || (body.closingHour && (typeof body.closingHour !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(body.closingHour)))
        || (body.phone != null && (typeof body.phone !== 'string' || (body.phone.trim() && !/^\d{11}$/.test(body.phone.trim()))))
        || (body.website != null && (typeof body.website !== 'string' || body.website.length > 255)))
        return res.status(400).json({message: 'Enter valid business hours, a website up to 255 characters, and an optional 11-digit phone number.'});
    const phone = body.phone?.trim() || null;
    const website = body.website?.trim() ? body.website.trim().replaceAll("'", "''") : null;
    const openingHour = body.openingHour || null;
    const closingHour = body.closingHour || null;
    if(!openingHour && !closingHour && !phone && !website) return res.status(400).json({message: 'Change at least one business field or add a phone number.'});
    try{
        const business = await partner.getBusiness(req.session.user.id);
        if(!business.recordset[0]) return res.status(404).json({message: 'Register your business before updating it.'});
        const result = await partner.updateBusiness(business.recordset[0].business_id, openingHour, closingHour, phone, website);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Business information updated.'});
        if(result.recordset[0].returnValue === -2) return res.status(400).json({success: false, message: 'That phone number is already saved for this business.'});
        return res.status(400).json({success: false, message: 'Check the business and phone number details.'});
    }
    catch(error){
        return res.status(503).json({message: 'Business information could not be updated right now.'});
    }
}

export async function getProducts(req, res){
    try{
        const products = await partner.getProducts(req.session.user.id);
        const business = await partner.getBusiness(req.session.user.id);
        return res.status(200).json({products: products.recordset, business: business.recordset[0] || null});
    }
    catch(error){
        return res.status(503).json({message: 'Your products are temporarily unavailable.'});
    }
}

export async function saveProduct(req, res){
    const body = req.body || {};
    const productId = body.productId ? Number(body.productId) : null;
    const price = Number(body.price);
    const isAvailable = body.isAvailable === undefined ? true : body.isAvailable;
    if((body.productId && (!Number.isSafeInteger(productId) || productId < 1 || productId > 2147483647))
        || typeof body.name !== 'string' || !body.name.trim() || body.name.length > 100
        || typeof body.category !== 'string' || !body.category.trim() || body.category.length > 50
        || (body.description != null && (typeof body.description !== 'string' || body.description.length > 255))
        || !Number.isFinite(price) || price <= 0 || price > 99999999.99 || typeof isAvailable !== 'boolean')
        return res.status(400).json({message: 'Enter a product name, category, positive price, and description up to 255 characters.'});
    try{
        const business = await partner.getBusiness(req.session.user.id);
        if(!business.recordset[0]) return res.status(400).json({message: 'Register your business before managing products.'});
        if(productId){
            const products = await partner.getProducts(req.session.user.id);
            if(!products.recordset.some(product => Number(product.product_id) === productId)) return res.status(404).json({message: 'That product does not belong to your business.'});
        }
        const name = body.name.trim().replaceAll("'", "''");
        const category = body.category.trim().replaceAll("'", "''");
        const description = body.description?.trim() ? body.description.trim().replaceAll("'", "''") : null;
        const result = await partner.saveProduct(business.recordset[0].business_id, productId, name, description, category, price, isAvailable);
        if(result.recordset[0].returnValue === 0) return res.status(201).json({success: true, message: productId ? 'Product updated.' : 'Product added.'});
        if(result.recordset[0].returnValue === -3) return res.status(400).json({success: false, message: 'That product does not belong to your business.'});
        if(result.recordset[0].returnValue === -4) return res.status(400).json({success: false, message: 'Products cannot be edited while the business is suspended.'});
        return res.status(400).json({success: false, message: 'Check the product name, category, price, and availability.'});
    }
    catch(error){
        return res.status(503).json({message: 'The product could not be saved right now.'});
    }
}

export async function changeProductAvailability(req, res){
    const productId = Number(req.params.productId);
    const isAvailable = req.body?.isAvailable;
    if(!Number.isSafeInteger(productId) || productId < 1 || productId > 2147483647 || typeof isAvailable !== 'boolean')
        return res.status(400).json({message: 'Choose a valid product and availability status.'});
    try{
        const products = await partner.getProducts(req.session.user.id);
        if(!products.recordset.some(product => Number(product.product_id) === productId)) return res.status(404).json({message: 'That product does not belong to your business.'});
        const result = await partner.changeProductAvailability(productId, isAvailable);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: isAvailable ? 'Product activated.' : 'Product deactivated.'});
        if(result.recordset[0].returnValue === -4) return res.status(400).json({success: false, message: 'A product cannot be reactivated while the business is suspended.'});
        return res.status(400).json({success: false, message: 'That product or availability value is invalid.'});
    }
    catch(error){
        return res.status(503).json({message: 'Product availability could not be changed right now.'});
    }
}

export async function changeProductPromotion(req, res){
    const productId = Number(req.params.productId);
    const discountAmount = Number(req.body?.discountAmount);
    if(!Number.isSafeInteger(productId) || productId < 1 || productId > 2147483647 || !Number.isFinite(discountAmount) || discountAmount < 0 || discountAmount > 99999999.99)
        return res.status(400).json({message: 'Enter a valid non-negative discount amount.'});
    try{
        const products = await partner.getProducts(req.session.user.id);
        if(!products.recordset.some(product => Number(product.product_id) === productId)) return res.status(404).json({message: 'That product does not belong to your business.'});
        const result = await partner.changeProductPromotion(productId, discountAmount);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: discountAmount === 0 ? 'Product discount removed.' : 'Product discount updated.'});
        return res.status(400).json({success: false, message: 'The discount must be between zero and half of the product price.'});
    }
    catch(error){
        return res.status(503).json({message: 'The product discount could not be changed right now.'});
    }
}

export async function getSalesReport(req, res){
    const {fromDate, toDate} = req.query;
    if(typeof fromDate !== 'string' || typeof toDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fromDate) || !/^\d{4}-\d{2}-\d{2}$/.test(toDate))
        return res.status(400).json({message: 'Choose a valid date range where the start date is not after the end date.'});
    const start = new Date(`${fromDate}T00:00:00.000Z`);
    const end = new Date(`${toDate}T00:00:00.000Z`);
    if(Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start.toISOString().slice(0, 10) !== fromDate || end.toISOString().slice(0, 10) !== toDate || fromDate > toDate)
        return res.status(400).json({message: 'Choose a valid date range where the start date is not after the end date.'});
    try{
        const business = await partner.getBusiness(req.session.user.id);
        if(!business.recordset[0]) return res.status(400).json({message: 'Register your business before viewing sales.'});
        const result = await partner.getSalesReport(business.recordset[0].business_id, fromDate, toDate);
        return res.status(200).json({sales: result.recordset});
    }
    catch(error){
        return res.status(503).json({message: 'The sales report is temporarily unavailable.'});
    }
}

export async function getFeedbackReport(req, res){
    try{
        const business = await partner.getBusiness(req.session.user.id);
        if(!business.recordset[0]) return res.status(400).json({message: 'Register your business before viewing feedback.'});
        const result = await partner.getFeedbackReport(business.recordset[0].business_id);
        return res.status(200).json({overview: result.recordset[0] || null});
    }
    catch(error){
        return res.status(503).json({message: 'The feedback overview is temporarily unavailable.'});
    }
}
