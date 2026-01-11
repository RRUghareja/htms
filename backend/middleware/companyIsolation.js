// Middleware to ensure company data isolation
const ensureCompanyAccess = (req, res, next) => {
  if (!req.user || !req.companyId) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  // For routes that accept company_id in params or body
  if (req.params.companyId && req.params.companyId !== req.companyId) {
    // Check if user is SUPER_ADMIN
    const isSuperAdmin = req.user.roles.some(role => role.code === 'SUPER_ADMIN');
    if (!isSuperAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this company data'
      });
    }
  }

  // Automatically set company_id in body/query if not present
  if (req.body && !req.body.company_id) {
    req.body.company_id = req.companyId;
  }

  next();
};

module.exports = {
  ensureCompanyAccess
};

