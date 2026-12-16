import {
  collection,
  doc,
  onSnapshot,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  query,
  orderBy,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';
import {
  BackupData,
  BusinessInfo,
  DEFAULT_BUSINESS_INFO,
  Product,
} from './types';

const PRODUCTS_COLLECTION = 'products';
const SETTINGS_COLLECTION = 'settings';
const BUSINESS_DOC_ID = 'business';

export function subscribeProducts(
  onData: (products: Product[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db) {
    onData([]);
    return () => {};
  }

  const q = query(collection(db, PRODUCTS_COLLECTION), orderBy('name'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: Product[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name || ''),
          category: data.category || 'Verduras',
          image: String(data.image || '🥬'),
          unit: data.unit || 'unidad',
          price: Number(data.price || 0),
          available: data.available !== false,
          updatedAt: Number(data.updatedAt || Date.now()),
        };
      });
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export function subscribeBusinessInfo(
  onData: (info: BusinessInfo) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!db) {
    onData(DEFAULT_BUSINESS_INFO);
    return () => {};
  }

  const ref = doc(db, SETTINGS_COLLECTION, BUSINESS_DOC_ID);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_BUSINESS_INFO);
        return;
      }
      const data = snap.data();
      onData({
        name: String(data.name || DEFAULT_BUSINESS_INFO.name),
        schedule: String(data.schedule || DEFAULT_BUSINESS_INFO.schedule),
        address: String(data.address || DEFAULT_BUSINESS_INFO.address),
        whatsapp: String(data.whatsapp || DEFAULT_BUSINESS_INFO.whatsapp),
        updatedAt: Number(data.updatedAt || Date.now()),
      });
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export async function createProduct(
  product: Omit<Product, 'id' | 'updatedAt'>
): Promise<string> {
  if (!db) throw new Error('Firebase no está configurado');
  const docRef = await addDoc(collection(db, PRODUCTS_COLLECTION), {
    ...product,
    updatedAt: Date.now(),
  });
  return docRef.id;
}

export async function updateProduct(
  id: string,
  changes: Partial<Omit<Product, 'id'>>
): Promise<void> {
  if (!db) throw new Error('Firebase no está configurado');
  await updateDoc(doc(db, PRODUCTS_COLLECTION, id), {
    ...changes,
    updatedAt: Date.now(),
  });
}

export async function removeProduct(id: string): Promise<void> {
  if (!db) throw new Error('Firebase no está configurado');
  await deleteDoc(doc(db, PRODUCTS_COLLECTION, id));
}

export async function saveBusinessInfo(
  info: Omit<BusinessInfo, 'updatedAt'>
): Promise<void> {
  if (!db) throw new Error('Firebase no está configurado');
  await setDoc(doc(db, SETTINGS_COLLECTION, BUSINESS_DOC_ID), {
    ...info,
    updatedAt: Date.now(),
  });
}

export async function restoreBackupData(
  backup: BackupData,
  existingProductIds: string[],
  replaceAll: boolean
): Promise<void> {
  if (!db) throw new Error('Firebase no está configurado');
  const batch = writeBatch(db);

  if (replaceAll) {
    for (const oldId of existingProductIds) {
      batch.delete(doc(db, PRODUCTS_COLLECTION, oldId));
    }
  }

  for (const item of backup.products) {
    const newRef = doc(collection(db, PRODUCTS_COLLECTION));
    batch.set(newRef, {
      name: item.name,
      category: item.category,
      image: item.image,
      unit: item.unit,
      price: Number(item.price),
      available: item.available !== false,
      updatedAt: item.updatedAt || Date.now(),
    });
  }

  if (backup.business) {
    batch.set(doc(db, SETTINGS_COLLECTION, BUSINESS_DOC_ID), {
      name: backup.business.name,
      schedule: backup.business.schedule,
      address: backup.business.address,
      whatsapp: backup.business.whatsapp,
      updatedAt: Date.now(),
    });
  }

  await batch.commit();
}
