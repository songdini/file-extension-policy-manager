const extensionsService = require("../services/extensionsService");
const { asyncHandler } = require("../middlewares/asyncHandler");
const { sendSuccess } = require("../utils/response");

const getExtensions = asyncHandler(async (req, res) => {
  const data = await extensionsService.getExtensions();

  sendSuccess(res, {
    message: "확장자 정책 조회에 성공했습니다.",
    data
  });
});

const updateFixedExtension = asyncHandler(async (req, res) => {
  const data = await extensionsService.updateFixedExtension({
    extension: req.params.extension,
    blocked: req.body.blocked
  });

  sendSuccess(res, {
    message: "고정 확장자 상태가 변경되었습니다.",
    data
  });
});

const createCustomExtension = asyncHandler(async (req, res) => {
  const data = await extensionsService.createCustomExtension(req.body.extension);

  sendSuccess(res, {
    statusCode: 201,
    message: "커스텀 확장자가 추가되었습니다.",
    data
  });
});

const deleteCustomExtension = asyncHandler(async (req, res) => {
  const data = await extensionsService.deleteCustomExtension(req.params.id);

  sendSuccess(res, {
    message: "커스텀 확장자가 삭제되었습니다.",
    data
  });
});

module.exports = {
  getExtensions,
  updateFixedExtension,
  createCustomExtension,
  deleteCustomExtension
};
