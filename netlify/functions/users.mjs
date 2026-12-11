import { getStore } from "@netlify/blobs";

const USERS_KEY = "users-list";

const INITIAL_USERS = [
  {
    id: "1",
    name: "Abinash Bainik",
    email: "bainikabinash2000@gmail.com",
    phone: "9862584721",
    address: "Belonia, South Tripura",
    message: "I Love Next.js",
  },
  {
    id: "2",
    name: "Abinash Bainik",
    email: "bainikabinash2000@gmail.com",
    phone: "9862584721",
    address: "Belonia, South Tripura",
    message: "I Love Next.js",
  },
  {
    id: "3",
    name: "Suyeta Saha",
    email: "suyetasaha24@gmail.com",
    phone: "8787881396",
    address: "Naisingarh, Agartala",
    message: "hi",
  },
  {
    id: "4",
    name: "Niladri Majumdar",
    email: "majumdarniladri45@gmail.com",
    address: "Bishalgarh, Udaipur",
    phone: "7085309041",
    message: "I Love Vue.js",
  },
  {
    id: "5",
    name: "Urmila Ghosh",
    email: "urmi999@gmail.com",
    phone: "6033036587",
    address: "Udaipur, Udaipur Tripura",
    message: "I Love Node.js",
  },
  {
    id: "6",
    name: "Abhishek Goswami",
    email: "myselfabhi27@gmail.com",
    phone: "9863348040",
    address: "saraspur, North Tripura",
    message: "I Love JavaScript very much",
  },
  {
    id: "7",
    name: "Abhishek Goswami",
    email: "myselfabhi27@gmail.com",
    phone: "9863348040",
    address: "Saraspur, North Tripura",
    message: "I love js jjjjjjjj",
  },
];

function getUsersStore(context) {
  const deployContext = context?.deploy?.context || "dev";
  const storeName =
    deployContext === "production" ? "users" : `users-${deployContext}`;
  return getStore(storeName);
}

async function loadUsers(store) {
  const data = await store.get(USERS_KEY, { type: "json" });
  if (data === null) {
    await store.setJSON(USERS_KEY, INITIAL_USERS);
    return [...INITIAL_USERS];
  }
  return Array.isArray(data) ? data : [];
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

export default async (req, context) => {
  const id = context.params?.id;
  const store = getUsersStore(context);

  try {
    const users = await loadUsers(store);

    if (req.method === "GET") {
      if (!id) {
        return Response.json(users);
      }
      const user = users.find((u) => String(u.id) === String(id));
      if (!user) {
        return Response.json({ error: "User not found" }, { status: 404 });
      }
      return Response.json(user);
    }

    if (req.method === "POST" && !id) {
      const body = await req.json();
      const newUser = {
        id: getNextId(users, body.id),
        name: body.name ?? "",
        email: body.email ?? "",
        phone: body.phone ?? "",
        address: body.address ?? "",
        message: body.message ?? "",
      };
      const updated = [...users, newUser];
      await store.setJSON(USERS_KEY, updated);
      return Response.json(newUser, { status: 201 });
    }

    if (req.method === "PUT" && id) {
      const index = users.findIndex((u) => String(u.id) === String(id));
      if (index === -1) {
        return Response.json({ error: "User not found" }, { status: 404 });
      }
      const body = await req.json();
      const updatedUser = {
        ...users[index],
        name: body.name ?? users[index].name,
        email: body.email ?? users[index].email,
        phone: body.phone ?? users[index].phone,
        address: body.address ?? users[index].address,
        message: body.message ?? users[index].message,
        id: users[index].id,
      };
      const updated = [...users];
      updated[index] = updatedUser;
      await store.setJSON(USERS_KEY, updated);
      return Response.json(updatedUser);
    }

    if (req.method === "DELETE" && id) {
      const updated = users.filter((u) => String(u.id) !== String(id));
      if (updated.length === users.length) {
        return Response.json({ error: "User not found" }, { status: 404 });
      }
      await store.setJSON(USERS_KEY, updated);
      return Response.json({ deleted: true, id: String(id) });
    }

    return Response.json({ error: "Method not allowed" }, { status: 405 });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return Response.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    console.error("Users API error:", err);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
};

export const config = {
  path: ["/api/users", "/api/users/:id"],
};
