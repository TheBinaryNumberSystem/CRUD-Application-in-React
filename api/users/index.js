import { formatUser, getPool, parseBody } from "../_db.js";

export default async function handler(req, res) {
  try {
    const pool = getPool();

    if (req.method === "GET") {
      const { rows } = await pool.query(
        "SELECT id, name, email, phone, address, message FROM users ORDER BY id ASC"
      );
      return res.status(200).json(rows.map(formatUser));
    }

    if (req.method === "POST") {
      const body = parseBody(req);
      const { rows } = await pool.query(
        `INSERT INTO users (name, email, phone, address, message)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, name, email, phone, address, message`,
        [
          body.name ?? "",
          body.email ?? "",
          body.phone ?? "",
          body.address ?? "",
          body.message ?? "",
        ]
      );
      return res.status(201).json(formatUser(rows[0]));
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return res.status(400).json({ error: "Invalid JSON body" });
    }
    console.error("API /api/users error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
