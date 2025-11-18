// app/documents/page.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ProtectedPageWrapper } from '@/lib/protectedPage';
import { getAllDocuments } from '@/lib/firebaseUtils';

interface Document {
  id: string;
  documentName: string;
  documentType: string;
  officer: string;
  uploadedAt: Date;
  status: string;
  fileSize: number;
  fileUrl: string;
  fileName: string;
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const docs = await getAllDocuments();
      setDocuments(docs);
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredDocuments = documents.filter((doc) => {
    const matchSearch =
      doc.documentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.officer.toLowerCase().includes(searchTerm.toLowerCase());

    const matchStatus =
      filterStatus === 'all' || doc.status === filterStatus;

    return matchSearch && matchStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'approved':
        return '✓ อนุมัติแล้ว';
      case 'pending':
        return '⏳ รออนุมัติ';
      case 'rejected':
        return '✕ ปฏิเสธ';
      default:
        return status;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i)) + ' ' + sizes[i];
  };

  const formatDate = (date: Date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  // ฟังก์ชันดาวน์โหลดไฟล์
  const handleDownload = async (fileUrl: string, fileName: string) => {
    try {
      const response = await fetch(fileUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading file:', error);
      alert('ไม่สามารถดาวน์โหลดไฟล์ได้');
    }
  };

  // ฟังก์ชันดูไฟล์
  const handleView = (fileUrl: string) => {
    window.open(fileUrl, '_blank');
  };

  return (
    <ProtectedPageWrapper>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          📋 รายการเอกสารทั้งหมด
        </h1>

        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                🔍 ค้นหา
              </label>
              <input
                type="text"
                placeholder="ชื่อเอกสาร, ผู้มอบฝาก..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black placeholder-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                สถานะ
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
              >
                <option value="all">ทั้งหมด</option>
                <option value="approved">อนุมัติแล้ว</option>
                <option value="pending">รออนุมัติ</option>
                <option value="rejected">ปฏิเสธ</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button
                onClick={loadDocuments}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
              >
                🔄 รีโหลด
              </button>
              <Link
                href="/documents/upload"
                className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition text-center"
              >
                ➕ อัพโหลด
              </Link>
            </div>
          </div>
        </div>

        {/* Documents Table */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin text-4xl mb-4">⏳</div>
            <p className="text-gray-600">กำลังโหลดข้อมูล...</p>
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <p className="text-gray-600 text-lg">📭 ไม่พบเอกสาร</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left font-semibold">#</th>
                    <th className="px-6 py-4 text-left font-semibold">
                      ชื่อเอกสาร  
                    </th>
                    <th className="px-6 py-4 text-left font-semibold">ประเภท</th>
                    <th className="px-6 py-4 text-left font-semibold">
                      ผู้มอบฝาก
                    </th>
                    <th className="px-6 py-4 text-left font-semibold">วันที่</th>
                    <th className="px-6 py-4 text-left font-semibold">
                      สถานะ
                    </th>
                    <th className="px-6 py-4 text-left font-semibold">ขนาด</th>
                    <th className="px-6 py-4 text-left font-semibold">
                      การกระทำ
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredDocuments.map((doc, index) => (
                    <tr key={doc.id} className="hover:bg-blue-50 transition">
                      <td className="px-6 py-4 text-black font-medium">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4 text-black font-medium">
                        {doc.documentName}
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                          {doc.documentType}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-black">{doc.officer}</td>
                      <td className="px-6 py-4 text-black">
                        {formatDate(doc.uploadedAt)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                            doc.status
                          )}`}
                        >
                          {getStatusLabel(doc.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-black">
                        {formatFileSize(doc.fileSize)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <Link
                            href={`/documents/${doc.id}`}
                            className="px-3 py-1 border border-gray-300 text-gray-700 rounded hover:bg-gray-100 text-sm transition"
                          >
                            รายละเอียด
                          </Link>
                          <button
                            onClick={() => handleView(doc.fileUrl)}
                            className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm transition"
                          >
                            ดูไฟล์
                          </button>
                          <button
                            onClick={() =>
                              handleDownload(doc.fileUrl, doc.fileName)
                            }
                            className="px-3 py-1 border border-blue-500 text-blue-600 rounded hover:bg-blue-50 text-sm transition"
                          >
                            ดาวน์โหลด
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </ProtectedPageWrapper>
  );
}