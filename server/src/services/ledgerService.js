const crypto = require('node:crypto');
const { getDb, admin } = require('../config/firebase');
const { badRequest, notFound, forbidden, conflict } = require('../utils/errors');
const { assertMinorUnits } = require('../utils/money');
const { collection } = require('./firestoreService');

const stamp = () => admin.firestore.FieldValue.serverTimestamp();
const idemRef = (uid, key) => collection('idempotencyKeys').doc(crypto.createHash('sha256').update(`${uid}:${key}`).digest('hex'));
function safeBalance(value, label) {
  if (!Number.isSafeInteger(value)) throw badRequest(`${label} exceeds the safe integer range.`);
  return value;
}
function validateTransactionShape(data) {
  if (!['income', 'expense', 'transfer'].includes(data.type)) throw badRequest('Invalid transaction type.');
  assertMinorUnits(data.amountMinor, 'amountMinor');
  if (data.amountMinor <= 0) throw badRequest('amountMinor must be greater than zero.');
  if (!data.accountId) throw badRequest('accountId is required.');
  if (data.type === 'transfer' && (!data.destinationAccountId || data.destinationAccountId === data.accountId)) throw badRequest('A transfer requires a different destination account.');
  if (data.type !== 'transfer' && data.destinationAccountId) throw badRequest('destinationAccountId is only valid for transfers.');
}
async function apply(uid, data, id, idempotencyKey) {
  validateTransactionShape(data);
  const db = getDb();
  const sourceRef = collection('financialAccounts').doc(data.accountId);
  const destRef = data.type === 'transfer' ? collection('financialAccounts').doc(data.destinationAccountId) : null;
  const categoryRef = data.categoryId ? collection('categories').doc(data.categoryId) : null;
  const txRef = id ? collection('transactions').doc(id) : collection('transactions').doc();
  const idem = idempotencyKey ? idemRef(uid, idempotencyKey) : null;
  return db.runTransaction(async tx => {
    if (idempotencyKey && (typeof idempotencyKey !== 'string' || idempotencyKey.length > 128 || idempotencyKey.length < 8)) throw badRequest('Idempotency-Key must be 8–128 characters.');
    if (idem) {
      const idemSnap = await tx.get(idem);
      if (idemSnap.exists) {
        const saved = idemSnap.data();
        if (saved.payloadHash !== crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex')) throw conflict('Idempotency-Key was already used with a different payload.');
        const existing = await tx.get(collection('transactions').doc(saved.resourceId));
        if (existing.exists) return { id: existing.id, ...existing.data(), replayed: true };
        throw conflict('This Idempotency-Key has already been consumed. Use a new key for a new transaction.');
      }
    }
    const sourceSnap = await tx.get(sourceRef);
    if (!sourceSnap.exists) throw notFound('Source account not found.');
    if (sourceSnap.data().userId !== uid) throw forbidden();
    const destSnap = destRef ? await tx.get(destRef) : null;
    const categorySnap = categoryRef ? await tx.get(categoryRef) : null;
    if (categorySnap && (!categorySnap.exists || categorySnap.data().userId !== uid)) throw badRequest('Category not found.');
    if (categorySnap && data.type !== 'transfer' && categorySnap.data().type !== data.type) throw badRequest('Category type does not match transaction type.');
    if (categorySnap && data.type === 'transfer') throw badRequest('Transfers cannot use income/expense categories.');
    if (destSnap && (!destSnap.exists || destSnap.data().userId !== uid)) throw notFound('Destination account not found.');
    const source = sourceSnap.data();
    const destination = destSnap?.data();
    if (source.currency !== data.currency) throw badRequest('Transaction currency must match the source account currency.');
    if (destination && destination.currency !== data.currency) throw badRequest('Transfers between different currencies are not supported.');
    let sourceDelta = data.type === 'income' ? data.amountMinor : -data.amountMinor;
    let destDelta = data.type === 'transfer' ? data.amountMinor : 0;
    if (sourceDelta < 0 && source.allowOverdraft !== true && (source.balanceMinor || 0) < data.amountMinor) throw conflict('Insufficient account balance.');
    const sourceBalance = safeBalance((source.balanceMinor || 0) + sourceDelta, 'Account balance');
    const destBalance = destination ? safeBalance((destination.balanceMinor || 0) + destDelta, 'Destination balance') : null;
    const record = { ...data, userId: uid, occurredAt: new Date(data.occurredAt), createdAt: stamp(), updatedAt: stamp() };
    tx.create(txRef, record);
    tx.update(sourceRef, { balanceMinor: sourceBalance, updatedAt: stamp() });
    if (destRef) tx.update(destRef, { balanceMinor: destBalance, updatedAt: stamp() });
    if (idem) tx.create(idem, { userId: uid, resourceId: txRef.id, payloadHash: crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex'), createdAt: stamp() });
    return { id: txRef.id, ...record, sourceBalanceMinor: sourceBalance, ...(destBalance !== null ? { destinationBalanceMinor: destBalance } : {}) };
  });
}
async function reverseExisting(tx, uid, record, transactionRef) {
  const sourceRef = collection('financialAccounts').doc(record.accountId);
  const destRef = record.type === 'transfer' ? collection('financialAccounts').doc(record.destinationAccountId) : null;
  const sourceSnap = await tx.get(sourceRef);
  const destSnap = destRef ? await tx.get(destRef) : null;
  if (!sourceSnap.exists || sourceSnap.data().userId !== uid) throw conflict('Linked source account is missing or inaccessible; transaction cannot be changed.');
  if (destSnap && (!destSnap.exists || destSnap.data().userId !== uid)) throw conflict('Linked destination account is missing or inaccessible; transaction cannot be changed.');
  const amount = record.amountMinor;
  const sourceDelta = record.type === 'income' ? -amount : amount;
  const destDelta = record.type === 'transfer' ? -amount : 0;
  const sourceBalance = safeBalance((sourceSnap.data().balanceMinor || 0) + sourceDelta, 'Account balance');
  const destBalance = destSnap ? safeBalance((destSnap.data().balanceMinor || 0) + destDelta, 'Destination balance') : null;
  if (sourceBalance < 0 && sourceSnap.data().allowOverdraft !== true) throw conflict('This transaction cannot be deleted because the source account no longer has enough balance to reverse it.');
  if (destBalance !== null && destBalance < 0 && destSnap.data().allowOverdraft !== true) throw conflict('This transfer cannot be reversed because the destination account no longer has enough balance.');
  tx.update(sourceRef, { balanceMinor: sourceBalance, updatedAt: stamp() });
  if (destRef) tx.update(destRef, { balanceMinor: destBalance, updatedAt: stamp() });
  tx.delete(transactionRef);
  return { sourceBalance, destBalance };
}
async function removeTransaction(uid, id) {
  const ref = collection('transactions').doc(id);
  return getDb().runTransaction(async tx => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw notFound();
    if (snap.data().userId !== uid) throw forbidden();
    await reverseExisting(tx, uid, snap.data(), ref);
    return { id, deleted: true };
  });
}
module.exports = { apply, removeTransaction, validateTransactionShape };
