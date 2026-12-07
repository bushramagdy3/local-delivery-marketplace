import * as customer from '../repositories/customer.js'

export async function getProfile(req, res){
    try{
        const result = await customer.getProfile(req.session.user.id);
        const row = result.recordset[0];
        return res.status(200).json({profile: row ? {
            customer_name: row.customer_name, wallet_balance: row.wallet_balance,
            active_address_id: row.active_address_id, active_address: row.active_address,
            active_zone_id: row.active_zone_id, active_zone: row.active_zone, account_status: row.account_status
        } : null});
    }
    catch(error){
        return res.status(503).json({message: 'Your profile is temporarily unavailable.'});
    }
}

export async function getAddresses(req, res){
    try{
        const addresses = await customer.getAddresses(req.session.user.id);
        const zones = await customer.getZones();
        return res.status(200).json({addresses: addresses.recordset, zones: zones.recordset});
    }
    catch(error){
        return res.status(503).json({message: 'Addresses are temporarily unavailable.'});
    }
}

export async function addAddress(req, res){
    const {description, zoneId} = req.body || {};
    const numericZoneId = Number(zoneId);
    if(typeof description !== 'string' || !description.trim() || description.length > 150 || (!Number.isSafeInteger(numericZoneId) || numericZoneId < 1 || numericZoneId > 2147483647))
        return res.status(400).json({message: 'Enter an address description up to 150 characters and choose a zone.'});
    try{
        const result = await customer.addAddress(req.session.user.id, description.trim().replaceAll("'", "''"), numericZoneId);
        if(result.recordset[0].returnValue === 0) return res.status(201).json({success: true, message: 'Address added and set as active.'});
        if(result.recordset[0].returnValue === -1) return res.status(400).json({success: false, message: "Enter an address description and choose a valid zone."});
        if(result.recordset[0].returnValue === -3) return res.status(400).json({success: false, message: "That address is not available for your account."});
        return res.status(400).json({success: false, message: 'The action could not be completed. Review your information and try again.'});
    }
    catch(error){
        return res.status(503).json({message: 'The address could not be saved right now.'});
    }
}

export async function updateAddress(req, res){
    const addressId = Number(req.params.addressId);
    const {description, zoneId} = req.body || {};
    const numericZoneId = Number(zoneId);
    if((!Number.isSafeInteger(addressId) || addressId < 1 || addressId > 2147483647) || typeof description !== 'string' || !description.trim() || description.length > 150 || (!Number.isSafeInteger(numericZoneId) || numericZoneId < 1 || numericZoneId > 2147483647))
        return res.status(400).json({message: 'Enter an address description up to 150 characters and choose a zone.'});
    try{
        const result = await customer.updateAddress(req.session.user.id, addressId, description.trim().replaceAll("'", "''"), numericZoneId);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Address updated.'});
        if(result.recordset[0].returnValue === -1) return res.status(400).json({success: false, message: "Enter an address description and choose a valid zone."});
        if(result.recordset[0].returnValue === -3) return res.status(400).json({success: false, message: "That address is not available for your account."});
        if(result.recordset[0].returnValue === -4) return res.status(400).json({success: false, message: "This address is linked to a cart or an order in progress, so it cannot be changed or deleted yet."});
        return res.status(400).json({success: false, message: 'The action could not be completed. Review your information and try again.'});
    }
    catch(error){
        return res.status(503).json({message: 'The address could not be updated right now.'});
    }
}

export async function deleteAddress(req, res){
    const addressId = Number(req.params.addressId);
    if((!Number.isSafeInteger(addressId) || addressId < 1 || addressId > 2147483647)) return res.status(400).json({message: 'Choose a valid address.'});
    try{
        const result = await customer.deleteAddress(req.session.user.id, addressId);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Address deleted.'});
        if(result.recordset[0].returnValue === -1) return res.status(400).json({success: false, message: "Enter an address description and choose a valid zone."});
        if(result.recordset[0].returnValue === -3) return res.status(400).json({success: false, message: "That address is not available for your account."});
        if(result.recordset[0].returnValue === -4) return res.status(400).json({success: false, message: "This address is linked to a cart or an order in progress, so it cannot be changed or deleted yet."});
        return res.status(400).json({success: false, message: 'The action could not be completed. Review your information and try again.'});
    }
    catch(error){
        return res.status(503).json({message: 'The address could not be deleted right now.'});
    }
}

export async function changeActiveAddress(req, res){
    const addressId = Number(req.params.addressId);
    if((!Number.isSafeInteger(addressId) || addressId < 1 || addressId > 2147483647)) return res.status(400).json({message: 'Choose a valid address.'});
    try{
        const result = await customer.changeActiveAddress(req.session.user.id, addressId);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Active address changed.'});
        if(result.recordset[0].returnValue === -3) return res.status(400).json({success: false, message: "That address is not available for your account."});
        return res.status(400).json({success: false, message: 'The action could not be completed. Review your information and try again.'});
    }
    catch(error){
        return res.status(503).json({message: 'The active address could not be changed right now.'});
    }
}

export async function getCards(req, res){
    try{
        const result = await customer.getCards(req.session.user.id);
        return res.status(200).json({cards: result.recordset});
    }
    catch(error){
        return res.status(503).json({message: 'Saved cards are temporarily unavailable.'});
    }
}

export async function getCheckoutOptions(req, res){
    try{
        const cards = await customer.getCards(req.session.user.id);
        const vouchers = await customer.getVouchers(req.session.user.id);
        return res.status(200).json({cards: cards.recordset, vouchers: vouchers.recordset});
    }
    catch(error){
        return res.status(503).json({message: 'Cards and vouchers are temporarily unavailable.'});
    }
}

export async function addCard(req, res){
    const {cardNumber, cardHolderName, expirationDate} = req.body || {};
    const date = typeof expirationDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(expirationDate) ? new Date(`${expirationDate}T00:00:00.000Z`) : null;
    if(typeof cardNumber !== 'string' || !/^\d{16}$/.test(cardNumber) || typeof cardHolderName !== 'string' || !cardHolderName.trim() || cardHolderName.length > 100 || (!date || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== expirationDate))
        return res.status(400).json({message: 'Enter a 16-digit card number, cardholder name, and expiry date.'});
    try{
        const result = await customer.addCard(req.session.user.id, cardNumber, cardHolderName.trim().replaceAll("'", "''"), expirationDate);
        if(result.recordset[0].returnValue === 0) return res.status(201).json({success: true, message: `Card ending in ${cardNumber.slice(-4)} saved.`});
        if(result.recordset[0].returnValue === -1) return res.status(400).json({success: false, message: "Check the card number, holder name, and expiry date."});
        if(result.recordset[0].returnValue === -2) return res.status(400).json({success: false, message: "This card is already saved to your account."});
        if(result.recordset[0].returnValue === -3) return res.status(400).json({success: false, message: "Your customer account could not be found. Sign in again."});
        return res.status(400).json({success: false, message: 'The action could not be completed. Review your information and try again.'});
    }
    catch(error){
        return res.status(503).json({message: 'The card could not be saved right now.'});
    }
}

export async function getCategories(req, res){
    try{
        const result = await customer.getCategories();
        return res.status(200).json({categories: result.recordset.map(row => row.category)});
    }
    catch(error){
        return res.status(503).json({message: 'Product categories are temporarily unavailable.'});
    }
}

export async function searchBusinesses(req, res){
    const keyword = String(req.query.keyword || '').trim();
    if(!keyword) return res.status(200).json({businesses: []});
    if(keyword.length > 100) return res.status(400).json({message: 'Search terms must be 100 characters or fewer.'});
    try{
        const result = await customer.searchBusinesses(req.session.user.id, keyword.replaceAll("'", "''"));
        return res.status(200).json({businesses: result.recordset});
    }
    catch(error){
        return res.status(503).json({message: 'Business search is temporarily unavailable.'});
    }
}

export async function getBusinessesByCategory(req, res){
    const category = String(req.query.category || '').trim();
    if(!category || category.length > 50) return res.status(400).json({message: 'Choose a product category.'});
    try{
        const profile = await customer.getProfile(req.session.user.id);
        const addressId = profile.recordset[0]?.active_address_id;
        if(!addressId) return res.status(400).json({message: 'Add an address and make it active before browsing nearby businesses.'});
        const result = await customer.getBusinessesByCategory(addressId, category.replaceAll("'", "''"));
        return res.status(200).json({businesses: result.recordset});
    }
    catch(error){
        return res.status(503).json({message: 'Category browsing is temporarily unavailable.'});
    }
}

export async function getBusiness(req, res){
    const businessId = Number(req.params.businessId);
    if((!Number.isSafeInteger(businessId) || businessId < 1 || businessId > 2147483647)) return res.status(400).json({message: 'Choose a valid business.'});
    try{
        const details = await customer.getBusinessDetails(businessId);
        const products = await customer.getBusinessProducts(businessId);
        const ratings = await customer.getBusinessRating(businessId);
        if(!details.recordset[0] || details.recordset[0].status !== 'Active')
            return res.status(404).json({message: 'This business is not currently available.'});
        return res.status(200).json({business: details.recordset[0], products: products.recordset, rating: ratings.recordset[0] || null});
    }
    catch(error){
        return res.status(503).json({message: 'Business details are temporarily unavailable.'});
    }
}

export async function getFavorites(req, res){
    try{
        const products = await customer.getFavoriteProducts(req.session.user.id);
        const businesses = await customer.getFavoriteBusinesses(req.session.user.id);
        return res.status(200).json({products: products.recordset, businesses: businesses.recordset});
    }
    catch(error){
        return res.status(503).json({message: 'Favorites are temporarily unavailable.'});
    }
}

export async function toggleFavorite(req, res){
    const itemId = Number(req.body?.itemId);
    const itemType = req.body?.itemType;
    if((!Number.isSafeInteger(itemId) || itemId < 1 || itemId > 2147483647) || !['Business', 'Product'].includes(itemType))
        return res.status(400).json({message: 'Choose a business or product to update favorites.'});
    try{
        const result = await customer.toggleFavorite(req.session.user.id, itemId, itemType);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Favorites updated.'});
        if(result.recordset[0].returnValue === -1) return res.status(400).json({success: false, message: "That business or product could not be found."});
        return res.status(400).json({success: false, message: 'The action could not be completed. Review your information and try again.'});
    }
    catch(error){
        return res.status(503).json({message: 'Favorites could not be updated right now.'});
    }
}

export async function getRecommendations(req, res){
    try{
        const result = await customer.getRecommendations(req.session.user.id);
        return res.status(200).json({products: result.recordset});
    }
    catch(error){
        return res.status(503).json({message: 'Recommendations are temporarily unavailable.'});
    }
}

export async function getCart(req, res){
    try{
        const customerId = req.session.user.id;
        const activeCart = await customer.getActiveCart(customerId);
        const cartId = activeCart.recordset[0]?.cartId || null;
        const items = cartId ? (await customer.getCartItems(cartId)).recordset : [];
        const profile = await customer.getProfile(customerId);
        const zones = await customer.getZones();
        const currentProfile = profile.recordset[0];
        const zone = zones.recordset.find(row => row.zone_id === currentProfile?.active_zone_id);
        return res.status(200).json({cartId, items, activeAddress: currentProfile?.active_address, deliveryFee: zone?.delivery_fee ?? 0, walletBalance: currentProfile?.wallet_balance ?? 0});
    }
    catch(error){
        return res.status(503).json({message: 'Your cart is temporarily unavailable.'});
    }
}

export async function createCart(req, res){
    try{
        const result = await customer.createCart(req.session.user.id);
        if(result.recordset[0].returnValue === 0) return res.status(201).json({success: true, message: 'Cart created for your active address.'});
        if(result.recordset[0].returnValue === -1) return res.status(400).json({success: false, message: "Your active address is required. Add or choose an address first."});
        if(result.recordset[0].returnValue === -2) return res.status(400).json({success: false, message: "There is already an active cart for this address."});
        if(result.recordset[0].returnValue === -3) return res.status(400).json({success: false, message: "This account cannot create a cart. Contact support if you think this is a mistake."});
        return res.status(400).json({success: false, message: 'The action could not be completed. Review your information and try again.'});
    }
    catch(error){
        return res.status(503).json({message: 'A cart could not be created right now.'});
    }
}

export async function addCartItem(req, res){
    const productId = Number(req.body?.productId);
    const quantity = Number(req.body?.quantity);
    const notes = req.body?.notes ? String(req.body.notes) : null;
    if((!Number.isSafeInteger(productId) || productId < 1 || productId > 2147483647) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10 || (notes && notes.length > 255))
        return res.status(400).json({message: 'Choose a product, a quantity from 1 to 10, and a note up to 255 characters.'});
    try{
        const activeCart = await customer.getActiveCart(req.session.user.id);
        const cartId = activeCart.recordset[0]?.cartId;
        if(!cartId) return res.status(400).json({message: 'Create a cart for your active address first.'});
        const result = await customer.addCartItem(cartId, productId, quantity, notes ? notes.replaceAll("'", "''") : null);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Product added to your cart.'});
        if(result.recordset[0].returnValue === -1) return res.status(400).json({success: false, message: "Your active address is required. Add or choose an address first."});
        if(result.recordset[0].returnValue === -4) return res.status(400).json({success: false, message: "The cart is no longer active for your current address, or the product is unavailable."});
        if(result.recordset[0].returnValue === -5) return res.status(400).json({success: false, message: "This business does not deliver to your active address. Change your address or choose another business."});
        if(result.recordset[0].returnValue === -6) return res.status(400).json({success: false, message: "You can order at most 10 of one product. Lower the quantity."});
        return res.status(400).json({success: false, message: 'The action could not be completed. Review your information and try again.'});
    }
    catch(error){
        return res.status(503).json({message: 'The product could not be added right now.'});
    }
}

export async function removeCartItem(req, res){
    const productId = Number(req.params.productId);
    if((!Number.isSafeInteger(productId) || productId < 1 || productId > 2147483647)) return res.status(400).json({message: 'Choose a valid product.'});
    try{
        const activeCart = await customer.getActiveCart(req.session.user.id);
        const cartId = activeCart.recordset[0]?.cartId;
        if(!cartId) return res.status(400).json({message: 'There is no active cart for your current address.'});
        const result = await customer.removeCartItem(cartId, productId);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Product removed from your cart.'});
        if(result.recordset[0].returnValue === -1) return res.status(400).json({success: false, message: "Your active address is required. Add or choose an address first."});
        if(result.recordset[0].returnValue === -4) return res.status(400).json({success: false, message: "The cart is no longer active for your current address, or the product is unavailable."});
        return res.status(400).json({success: false, message: 'The action could not be completed. Review your information and try again.'});
    }
    catch(error){
        return res.status(503).json({message: 'The product could not be removed right now.'});
    }
}

export async function previewCheckout(req, res){
    const voucherId = req.body?.voucherId ? Number(req.body.voucherId) : null;
    if(req.body?.voucherId && (!Number.isSafeInteger(voucherId) || voucherId < 1 || voucherId > 2147483647)) return res.status(400).json({message: 'Choose a valid voucher.'});
    try{
        const customerId = req.session.user.id;
        const activeCart = await customer.getActiveCart(customerId);
        const cartId = activeCart.recordset[0]?.cartId;
        if(!cartId) return res.status(200).json({cartId: null, items: [], businesses: [], subtotal: 0, deliveryFees: 0, discount: 0, total: 0, message: 'Create a cart and add products before checkout.'});

        const items = (await customer.getCartItems(cartId)).recordset;
        const profile = await customer.getProfile(customerId);
        const cards = await customer.getCards(customerId);
        const vouchers = await customer.getVouchers(customerId);
        const zones = await customer.getZones();
        if(voucherId && !vouchers.recordset.some(voucher => Number(voucher.voucher_id) === voucherId))
            return res.status(400).json({message: 'Choose one of your unused, unexpired vouchers.'});

        const subtotal = items.reduce((sum, item) => sum + Number(item.line_total || 0), 0);
        const zoneId = profile.recordset[0]?.active_zone_id;
        const fee = Number(zones.recordset.find(zone => zone.zone_id === zoneId)?.delivery_fee || 0);
        const businessMap = new Map();
        for(const item of items){
            const business = businessMap.get(item.business_id) || {businessId: item.business_id, businessName: item.business_name, itemsTotal: 0};
            business.itemsTotal += Number(item.line_total || 0);
            businessMap.set(item.business_id, business);
        }
        const businesses = [...businessMap.values()].map(business => ({...business, deliveryFee: fee, totalBeforeVoucher: business.itemsTotal + fee}));
        const deliveryFees = businesses.reduce((sum, business) => sum + business.deliveryFee, 0);
        const result = await customer.calculateDiscount(voucherId, subtotal);
        const discount = Number(result.recordset[0]?.discount || 0);
        return res.status(200).json({cartId, items, businesses, subtotal, deliveryFees, discount, total: subtotal + deliveryFees - discount, cards: cards.recordset, vouchers: vouchers.recordset});
    }
    catch(error){
        return res.status(503).json({message: 'Checkout details are temporarily unavailable.'});
    }
}

export async function checkout(req, res){
    const {paymentMethod} = req.body || {};
    const voucherId = req.body?.voucherId ? Number(req.body.voucherId) : null;
    const cardId = req.body?.cardId ? Number(req.body.cardId) : null;
    if(!['Cash', 'Wallet', 'Card'].includes(paymentMethod)) return res.status(400).json({message: 'Choose Cash, Wallet, or Card.'});
    if(req.body?.voucherId && (!Number.isSafeInteger(voucherId) || voucherId < 1 || voucherId > 2147483647)) return res.status(400).json({message: 'Choose a valid voucher.'});
    if(paymentMethod === 'Card' && (!Number.isSafeInteger(cardId) || cardId < 1 || cardId > 2147483647)) return res.status(400).json({message: 'Choose one of your saved cards.'});
    try{
        const activeCart = await customer.getActiveCart(req.session.user.id);
        const cartId = activeCart.recordset[0]?.cartId;
        if(!cartId) return res.status(400).json({message: 'There is no active cart for your current address.'});
        const result = await customer.checkoutCart(cartId, voucherId, paymentMethod, paymentMethod === 'Card' ? cardId : null);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Checkout complete. Your order is now in order history.'});
        if(result.recordset[0].returnValue === -1) return res.status(400).json({success: false, message: "Check your cart and voucher selection. The voucher may have expired or is unavailable."});
        if(result.recordset[0].returnValue === -3) return res.status(400).json({success: false, message: "Your account cannot use this checkout. Check your account status and voucher."});
        if(result.recordset[0].returnValue === -4) return res.status(400).json({success: false, message: "The cart, business, product, or opening status changed. Review your cart and try again."});
        if(result.recordset[0].returnValue === -5) return res.status(400).json({success: false, message: "A business in your cart does not deliver to your active address. Change your address or remove that item."});
        if(result.recordset[0].returnValue === -7) return res.status(400).json({success: false, message: "Your wallet balance or saved card is not sufficient. Choose another payment method or card."});
        if(result.recordset[0].returnValue === -8) return res.status(400).json({success: false, message: "No rider is available in your zone right now. Try again in a few minutes."});
        if(result.recordset[0].returnValue === -9) return res.status(400).json({success: false, message: "Your cart is empty. Add products before checking out."});
        return res.status(400).json({success: false, message: 'The action could not be completed. Review your information and try again.'});
    }
    catch(error){
        return res.status(503).json({message: 'Checkout is temporarily unavailable. Your cart has not been submitted.'});
    }
}

export async function getOrders(req, res){
    try{
        const result = await customer.getOrders(req.session.user.id);
        const orders = await Promise.all(result.recordset.map(async order => {
            const parts = await customer.getOrderParts(order.order_id);
            const performance = await customer.getDeliveryPerformance();
            const averageMinutes = Number(performance.recordset.find(zone => zone.zone_name === order.zone_name)?.avg_tracking_time || 0);
            const orderParts = parts.recordset.map(part => {
                let estimatedArrival = null;
                if(['Assigned', 'Picked Up'].includes(part.status)){
                    const startTime = part.status === 'Picked Up' ? part.picked_up_at : part.assigned_at;
                    const elapsed = startTime ? Math.max(0, (Date.now() - new Date(startTime).getTime()) / 60000) : 0;
                    const estimate = part.status === 'Picked Up' ? (averageMinutes > 0 ? averageMinutes : Number(part.expected_delivery_time || 0)) : Math.max(Number(part.expected_delivery_time || 0), averageMinutes);
                    estimatedArrival = new Date(Date.now() + Math.max(0, estimate - elapsed) * 60000).toISOString();
                }
                return {...part, estimatedArrival};
            });
            return {...order, parts: orderParts};
        }));
        return res.status(200).json({orders});
    }
    catch(error){
        return res.status(503).json({message: 'Order history is temporarily unavailable.'});
    }
}

export async function getOrder(req, res){
    const orderId = Number(req.params.orderId);
    if((!Number.isSafeInteger(orderId) || orderId < 1 || orderId > 2147483647)) return res.status(400).json({message: 'Choose a valid order.'});
    try{
        const orders = await customer.getOrders(req.session.user.id);
        const order = orders.recordset.find(order => Number(order.order_id) === orderId);
        if(!order) return res.status(404).json({message: 'This order is not in your order history.'});
        const parts = await customer.getOrderParts(order.order_id);
        const performance = await customer.getDeliveryPerformance();
        const averageMinutes = Number(performance.recordset.find(zone => zone.zone_name === order.zone_name)?.avg_tracking_time || 0);
        const orderParts = parts.recordset.map(part => {
            let estimatedArrival = null;
            if(['Assigned', 'Picked Up'].includes(part.status)){
                const startTime = part.status === 'Picked Up' ? part.picked_up_at : part.assigned_at;
                const elapsed = startTime ? Math.max(0, (Date.now() - new Date(startTime).getTime()) / 60000) : 0;
                const estimate = part.status === 'Picked Up' ? (averageMinutes > 0 ? averageMinutes : Number(part.expected_delivery_time || 0)) : Math.max(Number(part.expected_delivery_time || 0), averageMinutes);
                estimatedArrival = new Date(Date.now() + Math.max(0, estimate - elapsed) * 60000).toISOString();
            }
            return {...part, estimatedArrival};
        });
        return res.status(200).json({order: {...order, parts: orderParts}});
    }
    catch(error){
        return res.status(503).json({message: 'Order details are temporarily unavailable.'});
    }
}

export async function cancelOrder(req, res){
    const orderId = Number(req.params.orderId);
    if((!Number.isSafeInteger(orderId) || orderId < 1 || orderId > 2147483647)) return res.status(400).json({message: 'Choose a valid order.'});
    try{
        const orders = await customer.getOrders(req.session.user.id);
        const order = orders.recordset.find(order => Number(order.order_id) === orderId);
        if(!order) return res.status(404).json({message: 'This order is not in your order history.'});
        const refundAmount = Math.max(0, Number(order.total_amount || 0) - Number(order.refunded_amount || 0));
        const result = await customer.cancelOrder(orderId);
        if(result.recordset[0].returnValue === 0)
            return res.status(200).json({success: true, message: `Order cancelled. The remaining refundable amount is EGP ${refundAmount.toFixed(2)}.`, refundAmount});
        if(result.recordset[0].returnValue === -1) return res.status(400).json({success: false, message: "This order could not be found in your order history."});
        if(result.recordset[0].returnValue === -4) return res.status(400).json({success: false, message: "This order cannot be cancelled because it is already cancelled or a part has been picked up or delivered."});
        return res.status(400).json({success: false, message: 'The order could not be cancelled. Review its current status.'});
    }
    catch(error){
        return res.status(503).json({message: 'This order could not be cancelled right now.'});
    }
}

export async function reorder(req, res){
    const orderId = Number(req.params.orderId);
    const addressId = Number(req.body?.addressId);
    if((!Number.isSafeInteger(orderId) || orderId < 1 || orderId > 2147483647) || (!Number.isSafeInteger(addressId) || addressId < 1 || addressId > 2147483647)) return res.status(400).json({message: 'Choose an order and one of your saved addresses.'});
    try{
        const orders = await customer.getOrders(req.session.user.id);
        const order = orders.recordset.find(order => Number(order.order_id) === orderId);
        const addresses = await customer.getAddresses(req.session.user.id);
        if(!order) return res.status(404).json({message: 'This order is not in your order history.'});
        if(!addresses.recordset.some(address => Number(address.address_id) === addressId)) return res.status(403).json({message: 'Choose one of your saved addresses.'});
        const result = await customer.reorder(orderId, addressId);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Available items from the past order were placed in a new cart.'});
        if(result.recordset[0].returnValue === -1) return res.status(400).json({success: false, message: "The original order could not be found."});
        if(result.recordset[0].returnValue === -2) return res.status(400).json({success: false, message: "An active cart already exists for the selected address. Open that cart first."});
        if(result.recordset[0].returnValue === -3) return res.status(400).json({success: false, message: "This order cannot be reordered for the selected account or address."});
        if(result.recordset[0].returnValue === -5) return res.status(400).json({success: false, message: "Choose one of your addresses in the same zone as the original order."});
        if(result.recordset[0].returnValue === -9) return res.status(400).json({success: false, message: "None of the original products are available now."});
        return res.status(400).json({success: false, message: 'The action could not be completed. Review your information and try again.'});
    }
    catch(error){
        return res.status(503).json({message: 'The order could not be reordered right now.'});
    }
}

export async function submitFeedback(req, res){
    const suborderId = Number(req.params.suborderId);
    const {headline, description} = req.body || {};
    const rating = Number(req.body?.rating);
    if((!Number.isSafeInteger(suborderId) || suborderId < 1 || suborderId > 2147483647) || typeof headline !== 'string' || !headline.trim() || headline.length > 100 || !Number.isInteger(rating) || rating < 1 || rating > 5 || (description != null && (typeof description !== 'string' || description.length > 500)))
        return res.status(400).json({message: 'Enter a headline up to 100 characters, optional feedback up to 500 characters, and a rating from 1 to 5.'});
    try{
        const orders = await customer.getOrders(req.session.user.id);
        let owned = false;
        for(const order of orders.recordset){
            const parts = await customer.getOrderParts(order.order_id);
            if(parts.recordset.some(part => Number(part.suborder_id) === suborderId)){
                owned = true;
                break;
            }
        }
        if(!owned) return res.status(404).json({message: 'This order part is not in your order history.'});
        const result = await customer.submitFeedback(suborderId, headline.trim().replaceAll("'", "''"), description ? description.replaceAll("'", "''") : null, rating);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Your feedback was submitted.'});
        if(result.recordset[0].returnValue === -1) return res.status(400).json({success: false, message: "Enter a headline and choose a rating from 1 to 5."});
        if(result.recordset[0].returnValue === -2) return res.status(400).json({success: false, message: "You have already submitted this feedback or rating."});
        if(result.recordset[0].returnValue === -4) return res.status(400).json({success: false, message: "Feedback and rider ratings are available after the order part is delivered."});
        return res.status(400).json({success: false, message: 'The action could not be completed. Review your information and try again.'});
    }
    catch(error){
        return res.status(503).json({message: 'Feedback could not be submitted right now.'});
    }
}

export async function rateRider(req, res){
    const suborderId = Number(req.params.suborderId);
    const rating = Number(req.body?.rating);
    if((!Number.isSafeInteger(suborderId) || suborderId < 1 || suborderId > 2147483647) || !Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({message: 'Choose a rider rating from 1 to 5.'});
    try{
        const orders = await customer.getOrders(req.session.user.id);
        let owned = false;
        for(const order of orders.recordset){
            const parts = await customer.getOrderParts(order.order_id);
            if(parts.recordset.some(part => Number(part.suborder_id) === suborderId)){
                owned = true;
                break;
            }
        }
        if(!owned) return res.status(404).json({message: 'This order part is not in your order history.'});
        const result = await customer.rateRider(suborderId, rating);
        if(result.recordset[0].returnValue === 0) return res.status(200).json({success: true, message: 'Your rider rating was submitted.'});
        if(result.recordset[0].returnValue === -1) return res.status(400).json({success: false, message: "Enter a headline and choose a rating from 1 to 5."});
        if(result.recordset[0].returnValue === -2) return res.status(400).json({success: false, message: "You have already submitted this feedback or rating."});
        if(result.recordset[0].returnValue === -4) return res.status(400).json({success: false, message: "Feedback and rider ratings are available after the order part is delivered."});
        return res.status(400).json({success: false, message: 'The action could not be completed. Review your information and try again.'});
    }
    catch(error){
        return res.status(503).json({message: 'The rider rating could not be submitted right now.'});
    }
}
