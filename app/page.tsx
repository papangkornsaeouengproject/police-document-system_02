// app/page.tsx
'use client';

import { ProtectedPageWrapper } from '@/lib/protectedPage';

export default function Home() {
  return (
    <ProtectedPageWrapper>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">ระบบจัดการเอกสารฝ่ายระเบียนวินัย</h1>
          <p className="text-lg text-gray-700">สารวัตอำนวยความสะดวก ในการจัดเก็บและค้นหาข้อมูลเอกสารต่าง ๆ</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500 hover:shadow-lg transition">
            <div className="text-3xl font-bold text-blue-600 mb-2">245</div>
            <p className="text-gray-800 font-medium">เอกสารทั้งหมด</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-sky-500 hover:shadow-lg transition">
            <div className="text-3xl font-bold text-sky-600 mb-2">42</div>
            <p className="text-gray-800 font-medium">เอกสารที่เพิ่มใหม่</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-400 hover:shadow-lg transition">
            <div className="text-3xl font-bold text-blue-500 mb-2">18</div>
            <p className="text-gray-800 font-medium">รออนุมัติ</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-slate-500 hover:shadow-lg transition">
            <div className="text-3xl font-bold text-slate-600 mb-2">5</div>
            <p className="text-gray-800 font-medium">เอกสารหมดอายุ</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-md p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">การทำงานที่สำคัญ</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a 
              href="/documents/upload"
              className="p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl hover:shadow-lg transition transform hover:scale-105 block"
            >
              <div className="text-4xl mb-3">📤</div>
              <h3 className="text-xl font-bold mb-2">มอบฝากเอกสาร</h3>
              <p className="text-blue-50">อัพโหลดเอกสารใหม่ลงในระบบ</p>
            </a>
            <a 
              href="/documents"
              className="p-6 bg-gradient-to-br from-sky-500 to-sky-600 text-white rounded-xl hover:shadow-lg transition transform hover:scale-105 block"
            >
              <div className="text-4xl mb-3">📋</div>
              <h3 className="text-xl font-bold mb-2">ค้นหาเอกสาร</h3>
              <p className="text-sky-50">ดูรายการเอกสารทั้งหมด</p>
            </a>
            <a 
              href="/dashboard"
              className="p-6 bg-gradient-to-br from-blue-400 to-blue-500 text-white rounded-xl hover:shadow-lg transition transform hover:scale-105 block"
            >
              <div className="text-4xl mb-3">📊</div>
              <h3 className="text-xl font-bold mb-2">ดูสถิติ</h3>
              <p className="text-blue-50">แสดงภาพรวมของระบบ</p>
            </a>
          </div>
        </div>

        {/* Recent Documents */}
        <div className="bg-white rounded-xl shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">เอกสารล่าสุด</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-blue-50 border-b-2 border-blue-200">
                <tr>
                  <th className="px-6 py-3 text-left text-gray-900 font-semibold">ชื่อเอกสาร</th>
                  <th className="px-6 py-3 text-left text-gray-900 font-semibold">วันที่</th>
                  <th className="px-6 py-3 text-left text-gray-900 font-semibold">ผู้มอบฝาก</th>
                  <th className="px-6 py-3 text-left text-gray-900 font-semibold">สถานะ</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5].map((item) => (
                  <tr key={item} className="border-b border-blue-100 hover:bg-blue-50 transition">
                    <td className="px-6 py-4 text-gray-900 font-medium">เอกสารประเมิน #{item}</td>
                    <td className="px-6 py-4 text-gray-700">2025-11-{10 + item}</td>
                    <td className="px-6 py-4 text-gray-700">ร.ต.{item}</td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-blue-100 text-blue-900 rounded-full text-sm font-semibold">
                        ✓ อนุมัติแล้ว
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </ProtectedPageWrapper>
  );
}