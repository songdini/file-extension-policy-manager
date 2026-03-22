const express = require("express");

const extensionsRoutes = require("./extensionsRoutes");
const healthRoutes = require("./healthRoutes");

const router = express.Router();

router.use(healthRoutes);
router.use("/api/extensions", extensionsRoutes);

router.get("/api", (req, res) => {
  res.json({
    success: true,
    message: "API가 정상적으로 실행 중입니다.",
    data: {
      project: "file-extension-policy-manager"
    }
  });
});

module.exports = router;
