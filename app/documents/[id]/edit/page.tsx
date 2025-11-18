// app/documents/[id]/edit/page.tsx
'use client';

import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ProtectedPageWrapper } from '@/lib/protectedPage';
import { getDocumentById, updateDocument, uploadFile } from '@/lib/firebaseUtils';

interface FormDataType {
  documentName: string;
  documentType: string;
  description: string;
  file: File | null;
  currentFileUrl: string;
  currentFileName: string;
  currentFileSize: number;
}

export default function EditDocumentPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [formData, setFormData] = useState<FormDataType>({
    documentName: '',
    documentType: '',
    description: '',
    file: null,
    currentFileUrl: '',
    currentFileName: '',
    currentFileSize: 0,
  });

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (id) {
      loadDocument();
    }
  }, [id]);

  const loadDocument = async () => {
    try {
      setLoading(true);
      const docData = await getDocumentById(id);
      if (docData) {
        setFormData({
          documentName: docData.documentName || '',
          documentType: docData.documentType || '',
          description: docData.description || '',
          file: null,
          currentFileUrl: docData.fileUrl || '',
          currentFileName: docData.fileName || '',
          currentFileSize: docData.fileSize || 0,
        });
      } else {
        setError('ไม่พบเอกสารที่ระบุ');
      }
    } catch (err) {
      console.error('Error loading document:', err);
      setError('เกิดข้อผิดพลาดในการโหลดข้อมูล');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) {
        setError('❌ ไฟล์ใหญ่เกินไป (สูงสุด 50MB)');
        return;
      }
      setError('');
      setFormData((prev) => ({
        ...prev,
        file,
      }));
    }
  };

  const formatFileSize = (bytes: number) => {
    if (!bytes || bytes === 0) return 'N/A';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);
    setUploadProgress(0);

    try {
      if (!formData.documentName || !formData.documentType) {
        throw new Error('กรุณากรอกข้อมูลให้ครบถ้วน');
      }

      let fileUrl = formData.currentFileUrl;
      let fileName = formData.currentFileName;
      let fileSize = formData.currentFileSize;

      // ถ้ามีการเลือกไฟล์ใหม่
      if (formData.file) {
        console.log('📤 กำลังอัพโหลดไฟล์ใหม่...');
        setUploadProgress(50);
        fileUrl = await uploadFile(formData.file);
        fileName = formData.file.name;
        fileSize = formData.file.size;
        setUploadProgress(100);
        console.log('✅ อัพโหลดไฟล์สำเร็จ');
      }

      // อัพเดตข้อมูล
      console.log('💾 กำลังบันทึกข้อมูล...');
      await updateDocument(
        id,
        formData.documentName,
        formData.documentType,
        formData.description,
        formData.file ? fileUrl : undefined,
        formData.file ? fileName : undefined,
        formData.file ? fileSize : undefined
      );

      console.log('✅ อัพเดตข้อมูลสำเร็จ');
      setSuccess('✅ แก้ไขเอกสารสำเร็จ!');
      setIsSubmitting(false);

      setTimeout(() => {
        router.push(`/documents/${id}`);
      }, 1500);
    } catch (err: any) {
      setIsSubmitting(false);
      setUploadProgress(0);
      const errorMsg = err.message || 'เกิดข้อผิดพลาด';
      setError('❌ ' + errorMsg);
      console.error('Update error:', err);
    }
  };

  if (loading) {
    return (
      <ProtectedPageWrapper>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mb-4"></div>
            <p className="text-blue-600 text-lg font-medium">กำลังโหลดข้อมูล...</p>
          </div>
        </div>
      </ProtectedPageWrapper>
    );
  }

  if (error && !formData.documentName) {
    return (
      <ProtectedPageWrapper>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center border-2 border-red-200">
            <div className="text-6xl mb-4">❌</div>
            <p className="text-red-600 text-xl font-semibold mb-6">{error}</p>
            <Link href="/documents" className="inline-block px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-200 font-medium shadow-md hover:shadow-lg">
              กลับไปหน้ารายการ
            </Link>
          </div>
        </div>
      </ProtectedPageWrapper>
    );
  }

  return (
    <ProtectedPageWrapper>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <div className="mb-6">
            <Link href={`/documents/${id}`} className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition-all duration-200 hover:gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              กลับไปหน้ารายละเอียด
            </Link>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <span className="text-blue-500">✏️</span>
              แก้ไขเอกสาร
            </h1>
            <p className="text-gray-600">
              แก้ไขข้อมูลเอกสารและเลือกไฟล์ใหม่ (ถ้าต้องการ)
            </p>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-blue-100">
            {error && (
              <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-xl">
                <p className="text-red-700 font-medium">{error}</p>
              </div>
            )}

            {success && (
              <div className="mb-6 p-4 bg-green-50 border-2 border-green-200 rounded-xl">
                <p className="text-green-700 font-medium">{success}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Document Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  ชื่อเอกสาร <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="documentName"
                  value={formData.documentName}
                  onChange={handleInputChange}
                  placeholder="เช่น รายงานประจำวัน #245"
                  required
                  disabled={isSubmitting}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 text-black placeholder-gray-400 transition-all"
                />
              </div>

              {/* Document Type */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  ประเภทเอกสาร <span className="text-red-500">*</span>
                </label>
                <select
                  name="documentType"
                  value={formData.documentType}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 text-black transition-all"
                >
                  <option value="รายงานประจำวัน">รายงานประจำวัน</option>
                  <option value="บันทึกข้อเท็จจริง">บันทึกข้อเท็จจริง</option>
                  <option value="หนังสือเวียน">หนังสือเวียน</option>
                  <option value="ใบสั่งการ">ใบสั่งการ</option>
                  <option value="อื่น ๆ">อื่น ๆ</option>
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  รายละเอียด
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="อธิบายเกี่ยวกับเอกสาร..."
                  rows={4}
                  disabled={isSubmitting}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 resize-none text-black placeholder-gray-400 transition-all"
                />
              </div>

              {/* Current File Info */}
              <div className="bg-blue-50 rounded-xl p-5 border-2 border-blue-100">
                <h3 className="text-blue-700 font-bold text-sm mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  ไฟล์ปัจจุบัน
                </h3>
                <div className="space-y-2 text-sm">
                  <p className="text-gray-700">
                    <span className="font-semibold">ชื่อไฟล์:</span> {formData.currentFileName}
                  </p>
                  <p className="text-gray-700">
                    <span className="font-semibold">ขนาด:</span> {formatFileSize(formData.currentFileSize)}
                  </p>
                </div>
              </div>

              {/* New File Upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  เปลี่ยนไฟล์ใหม่ (ถ้าต้องการ)
                </label>
                <div className="border-2 border-dashed border-blue-300 rounded-xl p-8 text-center hover:bg-blue-50 transition cursor-pointer bg-white">
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-input"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.png"
                    disabled={isSubmitting}
                  />
                  <label htmlFor="file-input" className="cursor-pointer block">
                    <div className="text-4xl mb-3">
                      {formData.file ? '📄' : '📁'}
                    </div>
                    <p className="text-gray-700 font-medium mb-2">
                      {formData.file
                        ? `✅ เลือกไฟล์ใหม่: ${formData.file.name}`
                        : 'คลิกเพื่อเลือกไฟล์ใหม่'}
                    </p>
                    {formData.file && (
                      <p className="text-gray-500 text-sm">
                        ขนาด: {(formData.file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    )}
                    {!formData.file && (
                      <p className="text-gray-500 text-sm mt-2">
                        ถ้าไม่เลือกไฟล์ใหม่ ระบบจะใช้ไฟล์เดิม
                      </p>
                    )}
                  </label>
                </div>
              </div>

              {/* Upload Progress */}
              {isSubmitting && uploadProgress > 0 && (
                <div className="bg-blue-50 p-4 rounded-xl border-2 border-blue-200">
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    กำลังอัพโหลด...
                  </p>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-blue-500 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    {uploadProgress}% เสร็จสิ้น
                  </p>
                </div>
              )}

              {/* Form Actions */}
              <div className="flex gap-4 pt-6 border-t-2 border-gray-200">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-400 transition-all font-semibold shadow-lg hover:shadow-xl disabled:cursor-not-allowed"
                >
                  {isSubmitting ? '⏳ กำลังบันทึก...' : '✓ บันทึกการแก้ไข'}
                </button>
                <Link
                  href={`/documents/${id}`}
                  className="flex-1 px-6 py-3 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-all font-semibold text-center shadow-lg hover:shadow-xl"
                >
                  ← ยกเลิก
                </Link>
              </div>
            </form>
          </div>

          {/* Info Box */}
          <div className="mt-8 bg-gradient-to-r from-blue-50 to-blue-100 border-l-4 border-blue-500 p-6 rounded-xl shadow-md">
            <h3 className="text-lg font-bold text-blue-900 mb-3 flex items-center gap-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              ข้อมูลเพิ่มเติม
            </h3>
            <ul className="text-blue-900 space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span>หากไม่เลือกไฟล์ใหม่ ระบบจะคงไฟล์เดิมไว้</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span>ขนาดไฟล์สูงสุด 50MB</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span>ไฟล์ที่รองรับ: PDF, Word, Excel, รูปภาพ</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 font-bold">•</span>
                <span>ตรวจสอบข้อมูลให้ถูกต้องก่อนบันทึก</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </ProtectedPageWrapper>
  );
}