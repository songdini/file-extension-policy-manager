const customExtensionRepository = require("../repositories/customExtensionRepository");
const pool = require("../db/pool");
const fixedExtensionRepository = require("../repositories/fixedExtensionRepository");
const { AppError } = require("../utils/appError");
const {
  MAX_CUSTOM_EXTENSION_COUNT,
  MAX_EXTENSION_LENGTH
} = require("../utils/constants");
const {
  normalizeExtension,
  normalizeBlockedValue,
  validateCustomExtension
} = require("../utils/extensionUtils");

async function getExtensions() {
  const [fixedExtensions, customExtensions] = await Promise.all([
    fixedExtensionRepository.findAll(),
    customExtensionRepository.findAll()
  ]);

  return {
    fixedExtensions,
    customExtensions,
    customExtensionCount: customExtensions.length,
    maxCustomExtensionCount: MAX_CUSTOM_EXTENSION_COUNT,
    maxExtensionLength: MAX_EXTENSION_LENGTH
  };
}

async function updateFixedExtension({ extension, blocked }) {
  const normalizedExtension = normalizeExtension(extension);

  if (!normalizedExtension) {
    throw new AppError(
      "고정 확장자 값이 올바르지 않습니다.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const normalizedBlocked = normalizeBlockedValue(blocked);
  const fixedExtension = await fixedExtensionRepository.findByExtension(normalizedExtension);

  if (!fixedExtension) {
    throw new AppError(
      "존재하지 않는 고정 확장자입니다.",
      404,
      "FIXED_EXTENSION_NOT_FOUND"
    );
  }

  await fixedExtensionRepository.updateBlocked(normalizedExtension, normalizedBlocked);

  return fixedExtensionRepository.findByExtension(normalizedExtension);
}

async function createCustomExtension(rawExtension) {
  const normalizedExtension = normalizeExtension(rawExtension);
  const validationErrors = validateCustomExtension(normalizedExtension);

  if (validationErrors.length > 0) {
    throw new AppError(
      "커스텀 확장자 입력값이 올바르지 않습니다.",
      400,
      "VALIDATION_ERROR",
      validationErrors
    );
  }

  const connection = await pool.getConnection();
  let lockAcquired = false;

  try {
    await connection.beginTransaction();

    const [lockRows] = await connection.query(
      "SELECT GET_LOCK('custom_extensions_limit_lock', 5) AS lockStatus"
    );

    if (!lockRows[0] || Number(lockRows[0].lockStatus) !== 1) {
      throw new AppError(
        "잠시 후 다시 시도해 주세요.",
        503,
        "LOCK_ACQUISITION_FAILED"
      );
    }

    lockAcquired = true;

    const fixedExtension = await fixedExtensionRepository.findByExtension(
      normalizedExtension,
      connection
    );

    if (fixedExtension) {
      throw new AppError(
        "고정 확장자와 중복되는 값은 등록할 수 없습니다.",
        409,
        "DUPLICATE_EXTENSION"
      );
    }

    const existingCustomExtension = await customExtensionRepository.findByExtension(
      normalizedExtension,
      connection
    );

    if (existingCustomExtension) {
      throw new AppError(
        "이미 등록된 커스텀 확장자입니다.",
        409,
        "DUPLICATE_EXTENSION"
      );
    }

    const customExtensionCount = await customExtensionRepository.countAll(connection);

    if (customExtensionCount >= MAX_CUSTOM_EXTENSION_COUNT) {
      throw new AppError(
        `커스텀 확장자는 최대 ${MAX_CUSTOM_EXTENSION_COUNT}개까지 등록할 수 있습니다.`,
        400,
        "CUSTOM_EXTENSION_LIMIT_EXCEEDED"
      );
    }

    const createdCustomExtension = await customExtensionRepository.create(
      normalizedExtension,
      connection
    );

    await connection.commit();

    return createdCustomExtension;
  } catch (error) {
    try {
      await connection.rollback();
    } catch (rollbackError) {
      console.error("커스텀 확장자 추가 롤백 중 오류가 발생했습니다.", rollbackError);
    }

    throw error;
  } finally {
    try {
      if (lockAcquired) {
        await connection.query(
          "SELECT RELEASE_LOCK('custom_extensions_limit_lock') AS releaseStatus"
        );
      }
    } catch (unlockError) {
      console.error("커스텀 확장자 잠금 해제 중 오류가 발생했습니다.", unlockError);
    }

    connection.release();
  }
}

async function deleteCustomExtension(id) {
  const numericId = Number(id);

  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new AppError(
      "삭제할 커스텀 확장자 ID가 올바르지 않습니다.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const customExtension = await customExtensionRepository.findById(numericId);

  if (!customExtension) {
    throw new AppError(
      "삭제할 커스텀 확장자를 찾을 수 없습니다.",
      404,
      "CUSTOM_EXTENSION_NOT_FOUND"
    );
  }

  await customExtensionRepository.deleteById(numericId);

  return customExtension;
}

module.exports = {
  getExtensions,
  updateFixedExtension,
  createCustomExtension,
  deleteCustomExtension
};
