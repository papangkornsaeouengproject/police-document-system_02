// app/documents/[id]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ProtectedPageWrapper } from '@/lib/protectedPage';
import { getDocumentById, deleteDocument } from '@/lib/firebaseUtils';

interface Document {
  id: string;
  documentName: string;
  documentType: string;
  description: string;
  officer: string;
  uploadedAt: Date;
  status: string;
  fileSize: number;
  fileUrl: string;
  fileName: string;
}

export default function DocumentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [document, setDocument] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (id) {
      const fetchDocument = async () => {
        try {
          setLoading(true);
          const docData = await getDocumentById(id);
          if (docData) {
            setDocument(docData as Document);
          } else {
            setError('ไม่พบเอกสารที่ระบุ');
          }
        } catch (err) {
          console.error('Error fetching document:', err);
          setError('เกิดข้อผิดพลาดในการดึงข้อมูลเอกสาร');
        } finally {
          setLoading(false);
        }
      };

      fetchDocument();
    }
  }, [id]);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await deleteDocument(id);
      alert('✅ ลบเอกสารสำเร็จ');
      router.push('/documents');
    } catch (err) {
      console.error('Error deleting document:', err);
      alert('❌ เกิดข้อผิดพลาดในการลบเอกสาร');
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (!bytes || bytes === 0) return 'N/A';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (date: Date) => {
    if (!date) return '-';
    return new Date(date).toLocaleString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    const statusColors: { [key: string]: string } = {
      'รอดำเนินการ': 'bg-yellow-100 text-yellow-800 border-yellow-300',
      'กำลังดำเนินการ': 'bg-blue-100 text-blue-800 border-blue-300',
      'เสร็จสิ้น': 'bg-green-100 text-green-800 border-green-300',
      'ยกเลิก': 'bg-red-100 text-red-800 border-red-300',
    };
    return statusColors[status] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  if (loading) {
    return (
      <ProtectedPageWrapper>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mb-4"></div>
            <p className="text-blue-600 text-lg font-medium">กำลังโหลดข้อมูลเอกสาร...</p>
          </div>
        </div>
      </ProtectedPageWrapper>
    );
  }

  if (error) {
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

  if (!document) {
    return null;
  }

  return (
    <ProtectedPageWrapper>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 py-8 px-4">
        <div className="max-w-5xl mx-auto">
          {/* Back Button */}
          <div className="mb-6">
            <Link href="/documents" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition-all duration-200 hover:gap-3">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              กลับไปหน้ารายการเอกสาร
            </Link>
          </div>

          {/* Main Card */}
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-blue-100">
            {/* Header Section */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-8 text-white">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h1 className="text-4xl font-bold mb-3">{document.documentName}</h1>
                  <div className="flex items-center gap-4 text-blue-100">
                    <span className="flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                      {document.documentType}
                    </span>
                  </div>
                </div>
                <span className={`px-4 py-2 rounded-full text-sm font-semibold border-2 ${getStatusBadge(document.status)} shadow-md`}>
                  {document.status}
                </span>
              </div>
            </div>

            {/* Content Section */}
            <div className="p-8 space-y-6">
              {/* Info Grid */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* ผู้มอบฝาก */}
                <div className="bg-blue-50 rounded-xl p-5 border-2 border-blue-100 hover:border-blue-300 transition-all duration-200">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="bg-blue-500 rounded-lg p-2">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <span className="text-blue-700 font-semibold text-sm">ผู้มอบฝาก</span>
                  </div>
                  <p className="text-gray-900 font-medium text-lg ml-12">{document.officer}</p>
                </div>

                {/* วันที่อัพโหลด */}
                <div className="bg-blue-50 rounded-xl p-5 border-2 border-blue-100 hover:border-blue-300 transition-all duration-200">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="bg-blue-500 rounded-lg p-2">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <span className="text-blue-700 font-semibold text-sm">วันที่อัพโหลด</span>
                  </div>
                  <p className="text-gray-900 font-medium ml-12">{formatDate(document.uploadedAt)}</p>
                </div>
              </div>

              {/* File Info */}
              <div className="bg-gradient-to-r from-blue-50 to-white rounded-xl p-6 border-2 border-blue-100">
                <h3 className="text-blue-700 font-bold text-lg mb-4 flex items-center gap-2">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  ข้อมูลไฟล์
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center py-2 border-b border-blue-100 gap-4">
                    <span className="text-gray-600 font-medium">ชื่อไฟล์:</span>
                    <span className="text-gray-900 font-medium break-all">{document.fileName}</span>
                  </div>
                  <div className="flex items-center py-2 gap-4">
                    <span className="text-gray-600 font-medium">ขนาดไฟล์:</span>
                    <span className="text-gray-900 font-semibold">{formatFileSize(document.fileSize)}</span>
                  </div>
                </div>
              </div>

              {/* Description */}
            <div className="bg-white rounded-xl p-6 border-2 border-blue-200 shadow-md">
  <h3 className="text-blue-700 font-bold text-lg mb-3 flex items-center gap-2">
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
    </svg>
    รายละเอียด
  </h3>
  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
    {document.description || 'ไม่มีรายละเอียดเพิ่มเติม'}
  </p>
</div>
              {/* Action Buttons */}
              <div className="pt-4 space-y-3">
                {/* View File Button */}
                <a 
                  href={document.fileUrl} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="w-full block text-center px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  <span className="flex items-center justify-center gap-3">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    เปิดดูไฟล์เอกสาร
                  </span>
                </a>

                {/* Edit and Delete Buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href={`/documents/${id}/edit`}
                    className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    แก้ไขเอกสาร
                  </Link>

                  <button
                    onClick={() => setShowDeleteModal(true)}
                    className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    ลบเอกสาร
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 transform transition-all">
            <div className="text-center mb-6">
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
                <svg className="h-8 w-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">ยืนยันการลบเอกสาร</h3>
              <p className="text-gray-600 mb-2">คุณต้องการลบเอกสารนี้หรือไม่?</p>
              <p className="text-red-600 font-semibold">"{document.documentName}"</p>
              <p className="text-sm text-gray-500 mt-2">การดำเนินการนี้ไม่สามารถย้อนกลับได้</p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-all duration-200 font-semibold disabled:opacity-50"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all duration-200 font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isDeleting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    กำลังลบ...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    ยืนยันลบ
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </ProtectedPageWrapper>
  );
}