import { db } from "./firebase-config.js";
import {
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

const REVIEWS_COL = "reviews";

export async function saveReviewToCloud(review) {
  const payload = {
    customerName: String(review.customerName || "").trim().slice(0, 60),
    rating: Math.min(5, Math.max(1, Number(review.rating) || 5)),
    itemOrdered: String(review.itemOrdered || "").trim().slice(0, 60),
    comment: String(review.comment || "").trim().slice(0, 300),
    status: "approved",
    createdAt: serverTimestamp(),
    clientCreatedAt: Number(review.createdAt) || Date.now()
  };

  const docRef = await addDoc(collection(db, REVIEWS_COL), payload);
  return docRef.id;
}

export function watchReviews(onChange, maxItems = 20) {
  const q = query(
    collection(db, REVIEWS_COL),
    orderBy("createdAt", "desc"),
    limit(maxItems)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      }));
      onChange(items);
    },
    (err) => {
      console.error("watchReviews error:", err);
      onChange([]);
    }
  );
}
