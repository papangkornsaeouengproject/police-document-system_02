// app/documents/upload/page.tsx
'use client';

import { useState, ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { ProtectedPageWrapper } from '@/lib/protectedPage';
import { saveDocument, uploadFile } from '@/lib/firebaseUtils';

interface FormDataType {
  documentName: string;
  documentType: string;
  description: string;
  file: File | null;
}

export default function UploadPage() {
  const [formData, setFormData] = useState<FormDataType>({
    documentName: '',
    documentType: 'รายงานประจำวัน',
    description: '',
    file: null,
  });

  const [uploadProgress, setUploadProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { user } = useAuth();
  const router = useRouter();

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

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);
    setUploadProgress(0);

    try {
      if (
        !formData.documentName ||
        !formData.documentType ||
        !formData.file ||
        !user
      ) {
        throw new Error('กรุณากรอกข้อมูลให้ครบถ้วน');
      }

      console.log('📤 กำลังอัพโหลดไฟล์...');
      setUploadProgress(50);

      // อัพโหลดไฟล์
      const fileUrl = await uploadFile(formData.file);
      setUploadProgress(100);

      console.log('✅ อัพโหลดไฟล์สำเร็จ');

      // บันทึกข้อมูลลง Firestore
      console.log('💾 กำลังบันทึกข้อมูล...');
      const docId = await saveDocument(
        formData.documentName,
        formData.documentType,
        formData.description,
        user.email || 'Unknown',
        user.uid,
        fileUrl,
        formData.file.name,
        formData.file.size
      );

      console.log('✅ บันทึกข้อมูลสำเร็จ:', docId);

      setSuccess('📤 มอบฝากเอกสารสำเร็จ!');
      setIsLoading(false);

      setTimeout(() => {
        router.push('/documents');
      }, 1500);
    } catch (err: any) {
      setIsLoading(false);
      setUploadProgress(0);
      const errorMsg = err.message || 'เกิดข้อผิดพลาด';
      setError('❌ ' + errorMsg);
      console.error('Upload error:', err);
    }
  };

  return (
    <ProtectedPageWrapper>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          📤 มอบฝากเอกสารใหม่
        </h1>
        <p className="text-gray-600 mb-8">
          กรอกข้อมูลและเลือกไฟล์เพื่อมอบฝากเอกสาร
        </p>

        <div className="bg-white rounded-lg shadow-lg p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 font-medium">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-700 font-medium">{success}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Document Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ชื่อเอกสาร <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="documentName"
                value={formData.documentName}
                onChange={handleInputChange}
                placeholder="เช่น รายงานประจำวัน #245"
                required
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 text-black placeholder-white"
              />
            </div>

            {/* Document Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ประเภทเอกสาร <span className="text-red-500">*</span>
              </label>
              <select
                name="documentType"
                value={formData.documentType}
                onChange={handleInputChange}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 text-black"
              >
                <option value="รายงานประจำวัน" className="text-black">รายงานประจำวัน</option>
                <option value="บันทึกข้อเท็จจริง" className="text-black">บันทึกข้อเท็จจริง</option>
                <option value="หนังสือเวียน" className="text-black">หนังสือเวียน</option>
                <option value="ใบสั่งการ" className="text-black">ใบสั่งการ</option>
                <option value="อื่น ๆ" className="text-black">อื่น ๆ</option>
              </select>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                รายละเอียด
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="อธิบายเกี่ยวกับเอกสาร..."
                rows={4}
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 resize-none text-black placeholder-white"
              />
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                เลือกไฟล์ <span className="text-red-500">*</span>
              </label>
              <div className="border-2 border-dashed border-blue-300 rounded-lg p-8 text-center hover:bg-blue-50 transition cursor-pointer">
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-input"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.png"
                  disabled={isLoading}
                />
                <label htmlFor="file-input" className="cursor-pointer block">
                  <div className="text-4xl mb-3">📁</div>
                  <p className="text-gray-700 font-medium mb-2">
                    {formData.file
                      ? formData.file.name
                      : 'คลิกหรือลาก-วางไฟล์ที่นี่'}
                  </p>
                  {formData.file && (
                    <p className="text-gray-500 text-sm">
                      ขนาด: {(formData.file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  )}
                  <p className="text-gray-500 text-sm mt-2">
                    ไฟล์ที่รองรับ: PDF, DOC, DOCX, XLS, XLSX, JPG, PNG
                  </p>
                </label>
              </div>
            </div>

            {/* Upload Progress */}
            {isLoading && uploadProgress > 0 && (
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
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
            <div className="flex gap-4 pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-400 transition font-medium"
              >
                {isLoading ? '⏳ กำลังบันทึก...' : '✓ มอบฝากเอกสาร'}
              </button>
              <a
                href="/documents"
                className="flex-1 px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition font-medium text-center"
              >
                ← กลับไป
              </a>
            </div>
          </form>
        </div>

        {/* Info Box */}
        <div className="mt-8 bg-blue-50 border-l-4 border-blue-500 p-6 rounded">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            ℹ️ ข้อมูลเพิ่มเติม
          </h3>
          <ul className="text-blue-800 space-y-2">
            <li>• ตรวจสอบให้แน่ใจว่าข้อมูลทั้งหมดถูกต้องก่อนส่ง</li>
            <li>• เอกสารจะต้องผ่านการตรวจสอบของผู้ดูแลระบบ</li>
            <li>• ขนาดไฟล์สูงสุด 50MB</li>
            <li>• ไฟล์ที่รองรับ: PDF, Word, Excel, รูปภาพ</li>
          </ul>
        </div>
      </div>
    </ProtectedPageWrapper>
  );
}