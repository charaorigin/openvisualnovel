import dts from "rollup-plugin-dts";
import typescript from "rollup-plugin-typescript2";
import resolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";

const mode = process.env.MODE ?? 'prod';
const isProd = mode === "prod";
// picomatch 2.3.2 无法用插件默认的 ts+(|x) 匹配 .ts 文件。
const tsFiles = ["**/*.ts", "**/*.tsx"];

export default [
  {
    input: `./src/index.ts`,
    output:
      {
        file: "./build/es/index.js",
        format: "es",
        sourcemap: !isProd
      },
    plugins: [
      resolve(), commonjs(), typescript({
        include: tsFiles,
        tsconfigOverride: {
          compilerOptions: {
            sourceMap: !isProd,
          }, include: ["src"]
        }
      })]
  }, {
    input: `./src/index.ts`,
    output: [
      {
        file: "./build/cjs/index.cjs",
        exports: "named",
        format: "cjs",
        sourcemap: !isProd
      },
    ],
    plugins: [
      resolve(), commonjs(), typescript({
        include: tsFiles,
        tsconfigOverride: {
          compilerOptions: {
            sourceMap: !isProd,
            rootDir: "src",
          }, include: ["src"]
        }
      })],
  },
  {
    input: `./src/index.ts`,
    output: [
      {
        file: "./build/umd/index.global.js",
        name: 'openvnParser',
        format: 'iife',
        exports: "named",
        sourcemap: !isProd
      },
    ],
    plugins: [
      resolve(), commonjs(), typescript({
        include: tsFiles,
        tsconfigOverride: {
          compilerOptions: {
            sourceMap: !isProd,
            rootDir: "src",
          }, include: ["src"]
        }
      })],
  },
  {
    input: "./src/index.ts",
    plugins: [dts()],
    output: ["index.d.ts", "index.d.cts"].map(name => ({
      file: "./build/types/" + name,
      format: "es"
    }))
  }
];
