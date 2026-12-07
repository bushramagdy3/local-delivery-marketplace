export function requireAuth(req, res, next){
    if(req.session.user && req.session.user.id && req.session.user.role){
        next();
        return;
    }
    res.status(401).json({message: "Please login to access your profile."});
}