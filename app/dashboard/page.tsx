'use client';

export default function Dashboard() {
  const chartData = [
    { name: 'ม.ค.', count: 45 },
    { name: 'ก.พ.', count: 52 },
    { name: 'มี.ค.', count: 38 },
    { name: 'เม.ย.', count: 61 },
    { name: 'พ.ค.', count: 55 },
    { name: 'มิ.ย.', count: 70 },
  ];

  const documentTypes = [
    { type: 'รายงานประจำวัน', count: 125, percentage: 51 },
    { type: 'บันทึกข้อเท็จจริง', count: 62, percentage: 25 },
    { type: 'หนังสือเวียน', count: 48, percentage: 20 },
    { type: 'อื่น ๆ', count: 10, percentage: 4 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center justify-center md:justify-start gap-4 mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-sky-600 rounded-2xl flex items-center justify-center text-3xl shadow-lg">
              📊
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-sky-600 bg-clip-text text-transparent">
              Dashboard ระบบเก็บเอกสาร
            </h1>
          </div>
          <p className="text-gray-700 text-lg text-center md:text-left">ภาพรวมและสถิติการใช้งานระบบ</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
            <div className="text-5xl font-bold mb-3">245</div>
            <p className="text-blue-50 text-lg font-semibold mb-2">เอกสารทั้งหมด</p>
            <p className="text-sm text-blue-100">↑ 12% จากเดือนที่แล้ว</p>
          </div>
          <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
            <div className="text-5xl font-bold mb-3">230</div>
            <p className="text-green-50 text-lg font-semibold mb-2">อนุมัติแล้ว</p>
            <p className="text-sm text-green-100">94% ของทั้งหมด</p>
          </div>
          <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
            <div className="text-5xl font-bold mb-3">12</div>
            <p className="text-yellow-50 text-lg font-semibold mb-2">รออนุมัติ</p>
            <p className="text-sm text-yellow-100">5% ของทั้งหมด</p>
          </div>
          <div className="bg-gradient-to-br from-red-500 to-red-600 text-white p-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
            <div className="text-5xl font-bold mb-3">3</div>
            <p className="text-red-50 text-lg font-semibold mb-2">ถูกปฏิเสธ</p>
            <p className="text-sm text-red-100">1% ของทั้งหมด</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Document Type Chart */}
          <div className="lg:col-span-2 bg-white rounded-3xl shadow-xl p-10 border border-blue-100">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-sky-600 rounded-xl flex items-center justify-center text-2xl">
                📈
              </div>
              <h2 className="text-2xl font-bold text-gray-900">จำนวนเอกสารตามประเภท</h2>
            </div>
            <div className="space-y-6">
              {documentTypes.map((doc, idx) => (
                <div key={doc.type} className="group">
                  <div className="flex justify-between mb-3">
                    <span className="text-gray-900 font-semibold text-lg">{doc.type}</span>
                    <span className="text-gray-700 font-medium">{doc.count} เอกสาร ({doc.percentage}%)</span>
                  </div>
                  <div className="w-full bg-gradient-to-r from-blue-100 to-sky-100 rounded-full h-4 overflow-hidden shadow-inner">
                    <div
                      className={`h-4 rounded-full transition-all duration-700 ${
                        idx === 0 ? 'bg-gradient-to-r from-blue-500 to-blue-600' :
                        idx === 1 ? 'bg-gradient-to-r from-sky-500 to-sky-600' :
                        idx === 2 ? 'bg-gradient-to-r from-blue-400 to-blue-500' :
                        'bg-gradient-to-r from-slate-400 to-slate-500'
                      }`}
                      style={{ width: `${doc.percentage * 2}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Stats */}
          <div className="bg-white rounded-3xl shadow-xl p-10 border border-blue-100">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-gradient-to-br from-sky-500 to-blue-600 rounded-xl flex items-center justify-center text-2xl">
                📅
              </div>
              <h2 className="text-2xl font-bold text-gray-900">สถิติรายเดือน</h2>
            </div>
            <div className="space-y-5">
              {chartData.map((data, idx) => (
                <div key={data.name} className="flex items-center justify-between group">
                  <span className="text-gray-900 font-semibold text-lg w-16">{data.name}</span>
                  <div className="flex items-center gap-3 flex-1">
                    <div className="flex-1 bg-gradient-to-r from-blue-100 to-sky-100 rounded-full h-3 overflow-hidden shadow-inner">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-sky-600 h-3 rounded-full transition-all duration-700"
                        style={{ width: `${(data.count / 70) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-gray-900 font-bold text-lg w-10 text-right">{data.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Activity Log */}
        <div className="bg-white rounded-3xl shadow-xl p-10 border border-blue-100">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-sky-500 rounded-xl flex items-center justify-center text-2xl">
              ⏱️
            </div>
            <h2 className="text-2xl font-bold text-gray-900">ประวัติกิจกรรมล่าสุด</h2>
          </div>
          <div className="space-y-4">
            {[
              { time: '10:30', user: 'ร.ต.สมชาย', action: 'อัพโหลดเอกสารประเมิน #245' },
              { time: '09:15', user: 'สารวัต ปรีชา', action: 'อนุมัติเอกสาร #244' },
              { time: '08:45', user: 'ร.ต.สมศรี', action: 'ค้นหาเอกสารจากปี 2024' },
              { time: '08:00', user: 'สารวัต ปรีชา', action: 'ออกจากระบบ' },
              { time: '07:30', user: 'ร.ต.สมชาย', action: 'เข้าสู่ระบบ' },
            ].map((log, idx) => (
              <div key={idx} className="flex items-start gap-5 p-5 border-l-4 border-blue-500 bg-gradient-to-r from-blue-50 to-transparent rounded-xl hover:shadow-md transition-all duration-200">
                <div className="text-base font-mono text-gray-700 font-semibold min-w-fit bg-blue-100 px-3 py-1 rounded-lg">
                  {log.time}
                </div>
                <div className="flex-1">
                  <p className="text-gray-900 font-bold text-lg mb-1">{log.user}</p>
                  <p className="text-gray-700">{log.action}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}