/**
 * responseUtils - Standardized response formats for the entire API.
 * Ensures consistent structure for frontend consumption.
 */

export const sendSuccess = (res, data, message = 'Success', status = 200) => {
  return res.status(status).json({
    success: true,
    message,
    data
  });
};

export const sendError = (res, message = 'Internal Server Error', error = null, status = 500) => {
  const response = {
    success: false,
    message,
  };

  if (error) {
    response.details = error.message || error;
    if (process.env.NODE_ENV === 'development') {
      response.stack = error.stack;
    }
  }

  return res.status(status).json(response);
};

export const sendNotFound = (res, message = 'Resource not found') => {
  return sendError(res, message, null, 404);
};

export const sendBadRequest = (res, message = 'Invalid request parameters') => {
  return sendError(res, message, null, 400);
};
