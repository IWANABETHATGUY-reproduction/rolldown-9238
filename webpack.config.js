import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default {
  mode: "development",
  devtool: false,
  entry: "./src/main.js",
  output: {
    path: path.resolve(__dirname, "dist-webpack"),
    filename: "main.js",
    module: true,
    library: { type: "module" },
  },
  experiments: { outputModule: true },
  optimization: { minimize: false },
  target: "node",
};
