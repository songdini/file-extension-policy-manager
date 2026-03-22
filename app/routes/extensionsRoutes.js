const express = require("express");

const extensionsController = require("../controllers/extensionsController");

const router = express.Router();

router.get("/", extensionsController.getExtensions);
router.patch("/fixed/:extension", extensionsController.updateFixedExtension);
router.post("/custom", extensionsController.createCustomExtension);
router.delete("/custom/:id", extensionsController.deleteCustomExtension);

module.exports = router;
