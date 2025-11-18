// app/login/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/authContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!email || !password) {
        setError('กรุณากรอกอีเมลและรหัสผ่าน');
        setLoading(false);
        return;
      }

      await login(email, password);
      router.push('/');
    } catch (err: any) {
      setLoading(false);
      let errorMsg = 'เข้าสู่ระบบล้มเหลว';

      if (err.code === 'auth/user-not-found') {
        errorMsg = 'ไม่พบบัญชีผู้ใช้นี้';
      } else if (err.code === 'auth/wrong-password') {
        errorMsg = 'รหัสผ่านไม่ถูกต้อง';
      } else if (err.code === 'auth/invalid-email') {
        errorMsg = 'รูปแบบอีเมลไม่ถูกต้อง';
      }

      setError(errorMsg);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🚔</div>
          <h1 className="text-4xl font-bold text-white mb-2">ระบบจัดการเอกสาร</h1>
          <p className="text-blue-100">ฝ่ายระเบียนวินัย</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-xl shadow-2xl p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">เข้าสู่ระบบ</h2>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm font-medium">❌ {error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                📧 อีเมล
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                🔑 รหัสผ่าน
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg transition disabled:opacity-50"
            >
              {loading ? '⏳ กำลังเข้าสู่ระบบ...' : '✓ เข้าสู่ระบบ'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600 mb-3">ยังไม่มีบัญชี?</p>
            <Link
              href="/register"
              className="inline-block w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded-lg transition"
            >
              📝 สมัครสมาชิก
            </Link>
          </div>
        </div>

        <p className="text-center text-blue-200 text-xs mt-6">
          © 2025 สำนักงานตำรวจแห่งชาติ
        </p>
      </div>
    </div>
  );
}