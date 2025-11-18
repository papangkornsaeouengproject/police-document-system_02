// app/api/upload/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '@/lib/firebase';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'ไม่พบไฟล์' },
        { status: 400 }
      );
    }

    // แปลง File เป็น Buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // สร้างชื่อไฟล์
    const timestamp = Date.now();
    const fileName = `${timestamp}_${file.name}`;
    const filePath = `documents/${fileName}`;

    // อัพโหลดไปยัง Firebase Storage
    const fileRef = ref(storage, filePath);
    await uploadBytes(fileRef, buffer);

    // ดึง Download URL
    const downloadURL = await getDownloadURL(fileRef);

    return NextResponse.json({
      success: true,
      fileUrl: downloadURL,
      fileName: file.name,
      fileSize: file.size,
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: error.message || 'เกิดข้อผิดพลาด' },
      { status: 500 }
    );
  }
}