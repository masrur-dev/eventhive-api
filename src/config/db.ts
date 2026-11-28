import { Pool } from "pg";
import { config } from "./env";

const pool = new Pool({
  connectionString: config.database_url,
});

export { pool }