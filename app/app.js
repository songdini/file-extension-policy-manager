const express = require("express");
const path = require("path");

const routes = require("./routes");
const { errorHandler } = require("./middlewares/errorHandler");
const { AppError } = require("./utils/appError");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, "public")));
app.use(
  "/vendor",
  express.static(path.join(__dirname, "..", "node_modules", "jquery", "dist"))
);

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.use(routes);

app.use((req, res, next) => {
  next(new AppError("요청한 경로를 찾을 수 없습니다.", 404, "NOT_FOUND"));
});

app.use(errorHandler);

module.exports = app;
