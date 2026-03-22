const { AppError } = require("./appError");
const {
  MAX_EXTENSION_LENGTH,
  CUSTOM_EXTENSION_PATTERN
} = require("./constants");

function normalizeExtension(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.replace(/\s+/g, "").toLowerCase().replace(/^\.+/, "");
}

function normalizeBlockedValue(value) {
  if (typeof value === "boolean") {
    return value;
  }

  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  throw new AppError(
    "blocked 값은 boolean 이어야 합니다.",
    400,
    "VALIDATION_ERROR"
  );
}

function validateCustomExtension(extension) {
  const errors = [];

  if (!extension) {
    errors.push("확장자를 입력해 주세요.");
    return errors;
  }

  if (extension.length > MAX_EXTENSION_LENGTH) {
    errors.push(`확장자는 최대 ${MAX_EXTENSION_LENGTH}자까지 입력할 수 있습니다.`);
  }

  if (!CUSTOM_EXTENSION_PATTERN.test(extension)) {
    errors.push("커스텀 확장자는 영문과 숫자만 사용할 수 있습니다.");
  }

  return errors;
}

module.exports = {
  normalizeExtension,
  normalizeBlockedValue,
  validateCustomExtension
};
