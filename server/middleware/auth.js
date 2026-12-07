export function requireAuth(req, res, next){
    if(req.session.user && req.session.user.id && req.session.user.role){
        next();
        return;
    }
    res.status(401).json({message: "Please login to access your profile."});
}

export function requireCustomer(req, res, next){
    if(req.session.user.role == 'customer'){
        next();
        return;
    }
    res.status(403).json({message: 'You do not have permission to access this page.'});
}

export function requirePartner(req, res, next){
    if(req.session.user.role == 'partner'){
        next();
        return;
    }
    res.status(403).json({message: 'You do not have permission to access this page.'});
}

export function requireRider(req, res, next){
    if(req.session.user.role == 'rider'){
        next();
        return;
    }
    res.status(403).json({message: 'You do not have permission to access this page.'});
}

export function requireAdmin(req, res, next){
    if(req.session.user.role == 'admin'){
        next();
        return;
    }
    res.status(403).json({message: 'You do not have permission to access this page.'});
}

export function requireSuperAdmin(req, res, next){
    if(req.session.user.role == 'admin' && req.session.user.adminRole == 'Super Admin'){
        next();
        return;
    }
    res.status(403).json({message: 'This action is available to Super Admins only.'});
}
