import { config } from "dotenv"

// Load test environment before any test runs
config({ path: ".env.test", override: true })


