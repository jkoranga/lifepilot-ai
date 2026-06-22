import { useEffect, useState, useCallback } from 'react';
import {
  db,
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';

// Generic hook: subscribes in real time to a user-scoped subcollection.
// collectionName e.g. 'reminders', 'maintenanceItems', 'vehicles', etc.
export function useFirestoreCollection(collectionName, orderByField = 'createdAt') {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(!!user);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      setItems([]);
      return;
    }
    setLoading(true);
    const colRef = collection(db, 'users', user.uid, collectionName);
    let q;
    try {
      q = orderByField ? query(colRef, orderBy(orderByField, 'desc')) : query(colRef);
    } catch {
      q = query(colRef);
    }

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setItems(data);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error(`Firestore sync error on ${collectionName}:`, err);
        setError(err);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [user, collectionName, orderByField]);

  const add = useCallback(
    async (data) => {
      if (!user) throw new Error('Not authenticated');
      const colRef = collection(db, 'users', user.uid, collectionName);
      return addDoc(colRef, {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    },
    [user, collectionName]
  );

  const update = useCallback(
    async (id, data) => {
      if (!user) throw new Error('Not authenticated');
      const docRef = doc(db, 'users', user.uid, collectionName, id);
      return updateDoc(docRef, { ...data, updatedAt: serverTimestamp() });
    },
    [user, collectionName]
  );

  const remove = useCallback(
    async (id) => {
      if (!user) throw new Error('Not authenticated');
      const docRef = doc(db, 'users', user.uid, collectionName, id);
      return deleteDoc(docRef);
    },
    [user, collectionName]
  );

  return { items, loading, error, add, update, remove };
}
