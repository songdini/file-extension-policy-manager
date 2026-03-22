const { AppError } = require("../utils/appError");
const { buildErrorResponse } = require("../utils/response");

function normalizeMySqlError(err) {
  if (err instanceof SyntaxError && err.type === "entity.parse.failed") {
    return new AppError(
      "요청 본문의 JSON 형식이 올바르지 않습니다.",
      400,
      "INVALID_JSON"
    );
  }

  if (err && err.code === "ER_DUP_ENTRY") {
    return new AppError(
      "이미 등록된 확장자입니다.",
      409,
      "DUPLICATE_EXTENSION"
    );
  }

  if (err && err.code === "ER_DATA_TOO_LONG") {
    return new AppError(
      "확장자 길이가 허용 범위를 초과했습니다.",
      400,
      "VALIDATION_ERROR"
    );
  }

  if (err && (err.code === "ECONNREFUSED" || err.code === "PROTOCOL_CONNECTION_LOST")) {
    return new AppError(
      "데이터베이스 연결에 실패했습니다.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }

  if (err && (err.code === "ER_ACCESS_DENIED_ERROR" || err.code === "ENOTFOUND" || err.code === "ETIMEDOUT")) {
    return new AppError(
      "데이터베이스 연결에 실패했습니다.",
      503,
      "DATABASE_UNAVAILABLE"
    );
  }

  return err;
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const normalizedError = normalizeMySqlError(err);
  const statusCode = normalizedError.statusCode || 500;
  const errorCode = normalizedError.errorCode || "INTERNAL_SERVER_ERROR";
  const message = normalizedError.message || "서버 내부 오류가 발생했습니다.";
  const details = normalizedError.details;

  console.error(normalizedError);

  res.status(statusCode).json(
    buildErrorResponse({
      message,
      errorCode,
      details
    })
  );
}

module.exports = {
  errorHandler
};
