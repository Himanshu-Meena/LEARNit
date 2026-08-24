import ApiError from '../utils/ApiError.js';

// Wraps zod schema validation at the route boundary
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const data = req[source];
    const result = schema.safeParse(data);

    if (!result.success) {
      const details = result.error.errors.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
      }));
      throw ApiError.badRequest('Validation error', details);
    }

    // Replace with validated/sanitized data
    req[source] = result.data;
    next();
  };
};

export default validate;
