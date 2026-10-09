import express from "express";
import { createRequestHandler } from "@react-router/express";

const app = express();

app.set("trust proxy", true);

app.use(
  "/assets",
  express.static("build/client/assets", {
    immutable: true,
    maxAge: "1y",
    setHeaders(res) {
      res.setHeader("Access-Control-Allow-Origin", "*");
    },
  }),
);

app.use(
  express.static("build/client", {
    setHeaders(res) {
      res.setHeader("Access-Control-Allow-Origin", "*");
    },
  }),
);

const build = await import("./build/server/index.js");

app.use(
  createRequestHandler({
    build,
  }),
);

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`FLO DNA server running on port ${port}`);
});
