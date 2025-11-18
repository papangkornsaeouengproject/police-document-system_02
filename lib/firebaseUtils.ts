// lib/firebaseUtils.ts
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  Timestamp,
  doc,
  getDoc,
  deleteDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from './firebase';

// ==================== INTERFACES ====================

export interface Document {
  id: string;
  documentName: string;
  documentType: string;
  description: string;
  officer: string;
  officerId: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  status: string;
  uploadedAt: Date;
  updatedAt?: Date;
}

// ==================== UPLOAD FILE (ใช้ Object URL) ====================

export async function uploadFile(file: File): Promise<string> {
  try {
    // สร้าง Object URL จากไฟล์
    const objectUrl = URL.createObjectURL(file);
    console.log('✅ File ready:', objectUrl);
    return objectUrl;
  } catch (error) {
    console.error('❌ Upload error:', error);
    throw error;
  }
}

// ==================== GET DOCUMENT BY ID ====================

export async function getDocumentById(id: string): Promise<Document | null> {
  try {
    const docRef = doc(db, 'documents', id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        documentName: data.documentName,
        documentType: data.documentType,
        description: data.description,
        officer: data.officer,
        officerId: data.officerId,
        fileUrl: data.fileUrl,
        fileName: data.fileName,
        fileSize: data.fileSize,
        status: data.status,
        uploadedAt: data.uploadedAt?.toDate(),
        updatedAt: data.updatedAt?.toDate(),
      } as Document;
    } else {
      console.log('No such document!');
      return null;
    }
  } catch (error) {
    console.error('❌ Get document by ID error:', error);
    throw error;
  }
}

// ==================== SAVE DOCUMENT ====================

export async function saveDocument(
  documentName: string,
  documentType: string,
  description: string,
  officer: string,
  officerId: string,
  fileUrl: string,
  fileName: string,
  fileSize: number
): Promise<string> {
  try {
    const docRef = await addDoc(collection(db, 'documents'), {
      documentName,
      documentType,
      description,
      officer,
      officerId,
      fileUrl,
      fileName,
      fileSize,
      status: 'pending',
      uploadedAt: Timestamp.now(),
    });
    console.log('✅ Document saved:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('❌ Save error:', error);
    throw error;
  }
}

// ==================== UPDATE DOCUMENT ====================

export async function updateDocument(
  id: string,
  documentName: string,
  documentType: string,
  description: string,
  fileUrl?: string,
  fileName?: string,
  fileSize?: number
): Promise<void> {
  try {
    const docRef = doc(db, 'documents', id);
    const updateData: any = {
      documentName,
      documentType,
      description,
      updatedAt: Timestamp.now(),
    };

    // ถ้ามีการอัพโหลดไฟล์ใหม่
    if (fileUrl && fileName && fileSize) {
      updateData.fileUrl = fileUrl;
      updateData.fileName = fileName;
      updateData.fileSize = fileSize;
    }

    await updateDoc(docRef, updateData);
    console.log('✅ Document updated:', id);
  } catch (error) {
    console.error('❌ Update error:', error);
    throw error;
  }
}

// ==================== DELETE DOCUMENT ====================

export async function deleteDocument(id: string): Promise<void> {
  try {
    const docRef = doc(db, 'documents', id);
    
    // ดึงข้อมูลเอกสารก่อนลบ เพื่อจัดการ Object URL
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      
      // ถ้าใช้ Object URL ให้ revoke มัน
      if (data.fileUrl && data.fileUrl.startsWith('blob:')) {
        URL.revokeObjectURL(data.fileUrl);
        console.log('🗑️ Object URL revoked');
      }
    }

    // ลบเอกสารจาก Firestore
    await deleteDoc(docRef);
    console.log('✅ Document deleted:', id);
  } catch (error) {
    console.error('❌ Delete error:', error);
    throw error;
  }
}

// ==================== GET ALL DOCUMENTS ====================

export async function getAllDocuments(): Promise<Document[]> {
  try {
    const q = query(
      collection(db, 'documents'),
      orderBy('uploadedAt', 'desc')
    );
    const snapshot = await getDocs(q);
    const documents: Document[] = [];

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      documents.push({
        id: docSnap.id,
        documentName: data.documentName,
        documentType: data.documentType,
        description: data.description,
        officer: data.officer,
        officerId: data.officerId,
        fileUrl: data.fileUrl,
        fileName: data.fileName,
        fileSize: data.fileSize,
        status: data.status,
        uploadedAt: data.uploadedAt?.toDate(),
        updatedAt: data.updatedAt?.toDate(),
      } as Document);
    });

    return documents;
  } catch (error) {
    console.error('❌ Get documents error:', error);
    return [];
  }
}