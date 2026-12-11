import { formatUser, getPool, parseBody } from "../_db.js";

export default async function handler(req, res) {
  const id = Number(req.query?.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid user id" });
  }

  try {
    const pool = getPool();

    if (req.method === "GET") {
      const { rows } = await pool.query(
        "SELECT id, name, email, phone, address, message FROM users WHERE id = $1",
        [id]
      );
      if (rows.length === 0) {
        return res.status(404).json({ error: "User not found" });
      }
      return res.status(200).json(formatUser(rows[0]));
    }

    if (req.method === "PUT") {
      const body = parseBody(req);
      const { rows } = await pool.query(
        `UPDATE users
         SET name = COALESCE($1, name),
             email = COALESCE($2, email),
             phone = COALESCE($3, phone),
             address = COALESCE($4, address),
             message = COALESCE($5, message)
         WHERE id = $6
         RETURNING id, name, email, phone, address, message`,
        [
          body.name ?? null,
          body.email ?? null,
          body.phone ?? null,
          body.address ?? null,
          body.message ?? null,
          id,
        ]
      );
      if (rows.length === 0) {
        return res.status(404).json({ error: "User not found" });
      }
      return res.status(200).json(formatUser(rows[0]));
    }

    if (req.method === "DELETE") {
      const { rowCount } = await pool.query("DELETE FROM users WHERE id = $1", [
        id,
      ]);
      if (rowCount === 0) {
        return res.status(404).json({ error: "User not found" });
      }
      return res.status(200).json({ deleted: true, id: String(id) });
    }

    res.setHeader("Allow", "GET, PUT, DELETE");
    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return res.status(400).json({ error: "Invalid JSON body" });
    }
    console.error("API /api/users/[id] error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
