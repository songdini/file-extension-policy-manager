const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, "..", ".env")
});

const app = require("./app");
const pool = require("./db/pool");

const port = Number(process.env.PORT) || 3000;

const server = app.listen(port, () => {
  console.log(`file-extension-policy-manager 서버가 ${port}번 포트에서 실행 중입니다.`);
});

async function shutdown(signal) {
  console.log(`${signal} 신호를 받아 서버를 종료합니다.`);

  server.close(async () => {
    try {
      await pool.end();
      console.log("데이터베이스 연결 풀이 종료되었습니다.");
      process.exit(0);
    } catch (error) {
      console.error("데이터베이스 연결 풀 종료 중 오류가 발생했습니다.", error);
      process.exit(1);
    }
  });
}

process.on("SIGINT", () => {
  shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  shutdown("SIGTERM");
});
