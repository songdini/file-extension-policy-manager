const healthService = require("../services/healthService");
const { asyncHandler } = require("../middlewares/asyncHandler");
const { sendSuccess } = require("../utils/response");

const getHealth = asyncHandler(async (req, res) => {
  const data = await healthService.getHealthStatus();

  sendSuccess(res, {
    message: "서비스가 정상 동작 중입니다.",
    data
  });
});

module.exports = {
  getHealth
};
