import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

const DB_PATH = path.resolve(process.cwd(), "db.json");

function readUsers() {
  if (!fs.existsSync(DB_PATH)) {
    return [];
  }
  const parsed = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
  return Array.isArray(parsed.users) ? parsed.users : [];
}

function writeUsers(users) {
  fs.writeFileSync(DB_PATH, JSON.stringify({ users }, null, 2) + "\n", "utf-8");
}

function getNextId(users, requestedId) {
  if (
    requestedId !== undefined &&
    requestedId !== null &&
    String(requestedId).trim() !== "" &&
    !users.some((u) => String(u.id) === String(requestedId))
  ) {
    return String(requestedId);
  }
  const maxId = users.reduce((max, u) => {
    const num = Number(u.id);
    return Number.isFinite(num) && num > max ? num : max;
  }, 0);
  return String(maxId + 1);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify(data));
}

function localUsersApiPlugin() {
  return {
    name: "local-users-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = (req.url || "").split("?")[0];
        if (pathname !== "/api/users" && !pathname.startsWith("/api/users/")) {
          return next();
        }

        const id = pathname.startsWith("/api/users/")
          ? decodeURIComponent(pathname.slice("/api/users/".length))
          : null;

        try {
          const users = readUsers();

          if (req.method === "GET") {
            if (!id) return sendJson(res, 200, users);
            const user = users.find((u) => String(u.id) === String(id));
            return user
              ? sendJson(res, 200, user)
              : sendJson(res, 404, { error: "User not found" });
          }

          if (req.method === "POST" && !id) {
            const body = await readJsonBody(req);
            const newUser = {
              id: getNextId(users, body.id),
              name: body.name ?? "",
              email: body.email ?? "",
              phone: body.phone ?? "",
              address: body.address ?? "",
              message: body.message ?? "",
            };
            writeUsers([...users, newUser]);
            return sendJson(res, 201, newUser);
          }

          if (req.method === "PUT" && id) {
            const idx = users.findIndex((u) => String(u.id) === String(id));
            if (idx === -1) return sendJson(res, 404, { error: "User not found" });
            const body = await readJsonBody(req);
            const updatedUser = {
              ...users[idx],
              name: body.name ?? users[idx].name,
              email: body.email ?? users[idx].email,
              phone: body.phone ?? users[idx].phone,
              address: body.address ?? users[idx].address,
              message: body.message ?? users[idx].message,
              id: users[idx].id,
            };
            const updated = [...users];
            updated[idx] = updatedUser;
            writeUsers(updated);
            return sendJson(res, 200, updatedUser);
          }

          if (req.method === "DELETE" && id) {
            const updated = users.filter((u) => String(u.id) !== String(id));
            if (updated.length === users.length) {
              return sendJson(res, 404, { error: "User not found" });
            }
            writeUsers(updated);
            return sendJson(res, 200, { deleted: true, id: String(id) });
          }

          return sendJson(res, 405, { error: "Method not allowed" });
        } catch (err) {
          if (err instanceof SyntaxError) {
            return sendJson(res, 400, { error: "Invalid JSON body" });
          }
          return sendJson(res, 500, { error: "Internal server error" });
        }
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), localUsersApiPlugin()],
});
