import nextEnv from "@next/env";
import path from "node:path";
import { fileURLToPath } from "node:url";

// A single ignored root .env serves native development and Docker Compose.
nextEnv.loadEnvConfig(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));

/** @type {import('next').NextConfig} */
const config = { poweredByHeader: false };

export default config;
