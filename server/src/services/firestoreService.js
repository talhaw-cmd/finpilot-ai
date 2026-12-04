const { getDb, admin } = require("../config/firebase");
const { notFound, forbidden, conflict } = require("../utils/errors");
const { pageSize } = require("../utils/pagination");
const crypto = require("node:crypto");

function collection(name) { return getDb().collection(name); }
function timestamp() { return admin.firestore.FieldValue.serverTimestamp(); }
async function createOwned(name, uid, data, idempotencyKey) {
  const ref = idempotencyKey ? collection("idempotencyKeys").doc(crypto.createHash("sha256").update(`${uid}:${idempotencyKey}`).digest("hex")) : null;
  if (idempotencyKey && (typeof idempotencyKey !== "string" || idempotencyKey.length < 8 || idempotencyKey.length > 128)) throw require("../utils/errors").badRequest("Idempotency-Key must be 8–128 characters.");
  return getDb().runTransaction(async tx => {
    if (idempotencyKey) {
      const idem = await tx.get(ref);
      if (idem.exists) {
        const existing = await tx.get(collection(name).doc(idem.data().resourceId));
        const payloadHash = crypto.createHash("sha256").update(JSON.stringify(data)).digest("hex");
        if (idem.data().payloadHash !== payloadHash) throw conflict("Idempotency-Key was already used with a different payload.");
        if (existing.exists) return { id: existing.id, ...existing.data(), replayed: true };
        throw conflict("This Idempotency-Key has already been consumed. Use a new key.");
      }
    }
    const doc = collection(name).doc();
    const record = { ...data, userId: uid, createdAt: timestamp(), updatedAt: timestamp() };
    tx.create(doc, record);
    if (idempotencyKey) tx.create(ref, { userId: uid, resourceId: doc.id, payloadHash: crypto.createHash("sha256").update(JSON.stringify(data)).digest("hex"), createdAt: timestamp() });
    return { id: doc.id, ...record };
  });
}
async function getOwned(name, uid, id) {
  const snap = await collection(name).doc(id).get();
  if (!snap.exists) throw notFound();
  if (snap.data().userId !== uid) throw forbidden();
  return { id: snap.id, ...snap.data() };
}
async function listOwned(name, uid, query = {}) {
  const limit = pageSize(query.limit);
  const allowedOrder = name === "transactions" ? new Set(["createdAt", "occurredAt"]) : new Set(["createdAt"]);
  const orderBy = query.orderBy || "createdAt";
  if (!allowedOrder.has(orderBy)) throw require("../utils/errors").badRequest("Unsupported orderBy field.");
  let ref = collection(name).where("userId", "==", uid);
  if (query.type !== undefined) {
    if (name !== "transactions" || !["income", "expense", "transfer"].includes(query.type)) throw require("../utils/errors").badRequest("Invalid type filter.");
    ref = ref.where("type", "==", query.type);
  }
  if (query.month !== undefined) {
    if (name !== "budgets" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(query.month)) throw require("../utils/errors").badRequest("month filter is only supported for budgets in YYYY-MM format.");
    ref = ref.where("month", "==", query.month);
  }
  ref = ref.orderBy(orderBy, query.direction === "asc" ? "asc" : "desc").limit(limit + 1);
  if (query.direction !== undefined && !["asc", "desc"].includes(query.direction)) throw require("../utils/errors").badRequest("direction must be asc or desc.");
  if (query.cursor) {
    if (typeof query.cursor !== "string" || query.cursor.length > 150 || query.cursor.includes("/")) throw require("../utils/errors").badRequest("Invalid pagination cursor.");
    const cursor = await collection(name).doc(query.cursor).get();
    if (!cursor.exists || cursor.data().userId !== uid) throw conflict("Invalid pagination cursor.");
    ref = ref.startAfter(cursor);
  }
  const snap = await ref.get();
  const docs = snap.docs.slice(0, limit);
  return { items: docs.map(d => ({ id: d.id, ...d.data() })), nextCursor: snap.docs.length > limit ? docs[docs.length - 1].id : null };
}
async function updateOwned(name, uid, id, patch) {
  const ref = collection(name).doc(id);
  await getOwned(name, uid, id);
  await ref.update({ ...patch, updatedAt: timestamp() });
  return getOwned(name, uid, id);
}
async function deleteOwned(name, uid, id) {
  const ref = collection(name).doc(id);
  await getOwned(name, uid, id);
  await ref.delete();
  return { id, deleted: true };
}
module.exports = { collection, timestamp, createOwned, getOwned, listOwned, updateOwned, deleteOwned };
