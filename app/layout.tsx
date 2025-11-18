// app/layout.tsx
import type { Metadata } from 'next';
import { AuthProvider } from '@/lib/authContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'ระบบจัดการเอกสารฝ่ายระเบียนวินัย',
  description: 'ระบบจัดการเอกสารฝ่ายระเบียนวินัย ตำรวจ',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}