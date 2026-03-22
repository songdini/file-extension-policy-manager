function sendSuccess(res, { statusCode = 200, message = "요청에 성공했습니다.", data = null }) {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
}

function buildErrorResponse({ message, errorCode, details }) {
  const response = {
    success: false,
    message,
    error: {
      code: errorCode
    }
  };

  if (details !== undefined) {
    response.error.details = details;
  }

  return response;
}

module.exports = {
  sendSuccess,
  buildErrorResponse
};
