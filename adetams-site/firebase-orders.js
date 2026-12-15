import { db } from "./firebase-config.js";
import {
  doc,
  setDoc,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

const ORDERS_COLLECTION = "orders";

export async function saveOrderToCloud(orderRecord) {
  if (!orderRecord || !orderRecord.orderId) return;
  const ref = doc(db, ORDERS_COLLECTION, orderRecord.orderId);
  await setDoc(ref, {
    ...orderRecord,
    createdAtServer: serverTimestamp(),
    updatedAtServer: serverTimestamp()
  });
}

export function watchOrderStatus(orderId, onUpdate) {
  if (!orderId) return () => {};
  const ref = doc(db, ORDERS_COLLECTION, orderId);
  return onSnapshot(ref, (snap) => {
    if (snap.exists()) {
      onUpdate(snap.data());
    }
  });
}
