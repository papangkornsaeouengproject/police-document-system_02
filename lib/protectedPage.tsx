// lib/protectedPage.tsx
'use client';

import { useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './authContext';
import Link from 'next/link';

interface ProtectedPageWrapperProps {
  children: ReactNode;
}

export function ProtectedPageWrapper({ children }: ProtectedPageWrapperProps) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">⏳</div>
          <p className="text-gray-600">กำลังโหลด...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-blue-900 text-white shadow-lg flex flex-col">
        <div className="p-6 border-b border-blue-800">
          <h1 className="text-2xl font-bold">ระบบเก็บเอกสาร</h1>
          <p className="text-sm text-blue-200">ฝ่ายระเบียนวินัย</p>
        </div>

        <nav className="p-4 flex-1">
          <ul className="space-y-2">
            <li>
              <Link
                href="/"
                className="block px-4 py-3 rounded-lg hover:bg-blue-800 transition"
              >
                🏠 หน้าแรก
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard"
                className="block px-4 py-3 rounded-lg hover:bg-blue-800 transition"
              >
                📊 Dashboard
              </Link>
            </li>
            <li>
              <Link
                href="/documents"
                className="block px-4 py-3 rounded-lg hover:bg-blue-800 transition"
              >
                📄 เอกสารทั้งหมด
              </Link>
            </li>
            <li>
              <Link
                href="/documents/upload"
                className="block px-4 py-3 rounded-lg hover:bg-blue-800 transition"
              >
                📤 มอบฝากเอกสาร
              </Link>
            </li>
            <li>
              <Link
                href="/admin"
                className="block px-4 py-3 rounded-lg hover:bg-blue-800 transition"
              >
                ⚙️ ตั้งค่าระบบ
              </Link>
            </li>
          </ul>
        </nav>

        {/* User Info & Logout */}
        <div className="p-4 border-t border-blue-800">
          <div className="mb-4 p-3 bg-blue-800 rounded-lg">
            <p className="text-sm text-blue-200">ผู้ใช้</p>
            <p className="font-semibold truncate text-sm">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition font-medium text-sm"
          >
            🚪 ออกจากระบบ
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Top Navbar */}
        <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
          <div className="px-8 py-4 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-800">
              ยินดีต้อนรับสู่ระบบจัดการเอกสาร
            </h2>
            <div className="flex items-center gap-4">
              <span className="text-gray-600">👤 {user?.email}</span>
            </div>
          </div>
        </nav>

        {/* Page Content */}
        <div className="p-8 bg-gray-50 min-h-full">
          {children}
        </div>
      </main>
    </div>
  );
}