import ApiError from '../utils/ApiError.js';

// Role guard — must be used AFTER verifyToken
export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw ApiError.unauthorized('Authentication required');
    }

    if (!roles.includes(req.user.role)) {
      throw ApiError.forbidden(
        `Access denied. Required role: ${roles.join(' or ')}`
      );
    }

    next();
  };
};

// Convenience guards
export const requireAdmin = requireRole('admin');
export const requireTrainer = requireRole('trainer');
export const requireTrainee = requireRole('trainee');
export const requireTrainerOrAdmin = requireRole('trainer', 'admin');
export const requireAnyRole = requireRole('trainee', 'trainer', 'admin');

export default requireRole;
