const ownerOnly = (req, res, next) => {

    if (req.user.role !== "owner") {
        return res.status(403).json({
            message: "Owner access only",
        });
    }

    next();
};

const customerOnly = (req, res, next) => {

    if (req.user.role !== "customer") {
        return res.status(403).json({
            message: "Customer access only",
        });
    }

    next();
};

module.exports = {
    ownerOnly,
    customerOnly,
};