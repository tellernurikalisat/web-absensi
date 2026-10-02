'use client'

import { useEffect, useState, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { useUI } from './ui/GlobalUI'
import { QRCodeCanvas } from 'qrcode.react'

export default function App() {
  const [sidebar, setSidebar] = useState(false)
  const [tab, setTab] = useState('dashboard')
  const [data, setData] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const { showLoading, hideLoading, showToast } = useUI()
  const { showDialog } = useUI()
  const [isActive, setIsActive] = useState(true)
  const [users, setUsers] = useState<any[]>([])
  const [absensi, setAbsensi] = useState<any[]>([])
  const [dataIzin, setDataIzin] = useState<any[]>([])
  const [viewTable, setViewTable] = useState<any[] | null>(null)
  const [titleTable, setTitleTable] = useState('')
  const [dataizin, setIzin] = useState<any[]>([])

  const totalUser = users.length
  const userAktif = users.filter(u => u.is_active).length
  const userNonaktif = users.filter(u => !u.is_active).length

  const checkin = absensi.filter(a => a.absen_masuk).length
  const checkout = absensi.filter(a => a.absen_keluar).length
  const alpha = absensi.filter(a => a.status_absen_masuk === 'Alpha').length
  const izin = absensi.filter(a => a.status_absen_masuk === 'Izin').length
  const telat = absensi.filter(a => a.status_absen_masuk === 'Telat').length
  const bolos = absensi.filter(a => a.status_absen_masuk === 'Bolos').length
  const tepatWaktu = absensi.filter(a => a.status_absen_masuk === 'Tepat Waktu').length
  const [tableMode, setTableMode] = useState<'users' | 'absensi' | null>(null)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [settingMenu, setSettingMenu] = useState<string | null>(null)
  

  useEffect(() => {
    if (tab === 'dashboard') getDashboardData()
    if (tab === 'absensi') getData()
    if (tab === 'izin') getIzin()
  }, [tab])

  
  async function getData() {
    showLoading()
  
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
  
      if (error) throw error
  
      setSettings(data || [])
  
    } catch (err: any) {
      console.error('Gagal mengambil settings:', err)
  
      showDialog(
        err?.message || 'Gagal memuat pengaturan',
        'error'
      )
  
    } finally {
      hideLoading()
    }
  }

  async function getDashboardData() {
    showLoading()

    const { data: userData } = await supabase.from('users').select('*')
    const { data: absensiData } = await supabase.from('lap_absensi').select('*')
    const { data: izinData } = await supabase.from('izin').select('*')

    if (userData) setUsers(userData)
    if (absensiData) setAbsensi(absensiData)
    if (izinData) setDataIzin(izinData)

    hideLoading()
  }

  function openTable(title: string, data: any[], mode: 'users' | 'absensi') {
    setTitleTable(title)
    setViewTable(data)
    setTableMode(mode)
  }

    async function getIzin() {
    showLoading()

    const { data, error } = await supabase
      .from('izin')
      .select('*')
      .order('created_at', { ascending: false })

    if (data) setDataIzin(data)

    hideLoading()
  }

  async function updateStatus(id: string, status: string) {
    showLoading()

    const { error } = await supabase
      .from('izin')
      .update({ status })
      .eq('id', id)

    if (!error) {
      showDialog('Berhasil update status', 'success')
      getIzin()
    } else {
      showDialog('Gagal update', 'error')
    }

    hideLoading()
  }

  async function hapusIzin(id: string) {
    const confirmHapus = confirm('Yakin ingin hapus data ini?')
    if (!confirmHapus) return

    showLoading()

    const { error } = await supabase
      .from('izin')
      .delete()
      .eq('id', id)

    if (!error) {
      showDialog('Data berhasil dihapus', 'success')
      getIzin()
    } else {
      showDialog('Gagal menghapus', 'error')
    }

    hideLoading()
  }

  const filtered = data.filter(d =>
    d.nama?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-200">

      {/* TOPBAR */}
      <div className="fixed top-0 left-0 right-0 h-[50px] bg-[#457aa5] text-white flex items-center px-4 z-50">
        <button onClick={() => setSidebar(!sidebar)} className="text-xl mr-3">
          ☰
        </button>
        <h1 className="font-bold text-[18px]">LAPORAN KEHADIRAN</h1>
      </div>

      {/* SIDEBAR */}
      <div className={`fixed top-[50px] left-0 w-[220px] h-full bg-[#64a7df] text-white p-4 transition-all duration-300 
        ${sidebar ? 'translate-x-0' : '-translate-x-full'}`}>

        <ul className="space-y-3 text-[14px]">
          <li onClick={() => setTab('dashboard')} className="hover:bg-blue-700 p-2 rounded cursor-pointer">Dashboard</li>
          <li onClick={() => setTab('absensi')} className="hover:bg-blue-700 p-2 rounded cursor-pointer">Absensi</li>
          <li onClick={() => setTab('users')} className="hover:bg-blue-700 p-2 rounded cursor-pointer">Users</li>
          <li onClick={() => setTab('izin')} className="hover:bg-blue-700 p-2 rounded cursor-pointer">Izin</li>
          <li onClick={() => setTab('Setting')}
            className="hover:bg-blue-700 p-2 rounded cursor-pointer"
          >
            Setting
          </li>

          {tab === 'Setting' && (
            <ul className="ml-4 mt-2 space-y-2 text-[13px]">

              <li
                onClick={() => setSettingMenu('jadwal')}
                className="hover:bg-blue-600 p-2 rounded cursor-pointer"
              >
                Jadwal Absensi
              </li>

              <li
                onClick={() => setSettingMenu('qr')}
                className="hover:bg-blue-600 p-2 rounded cursor-pointer"
              >
                QR Absensi
              </li>

              <li
                onClick={() => setSettingMenu('lokasi')}
                className="hover:bg-blue-600 p-2 rounded cursor-pointer"
              >
                Lokasi Absen
              </li>

              <li
                onClick={() => setSettingMenu('radius')}
                className="hover:bg-blue-600 p-2 rounded cursor-pointer"
              >
                Radius
              </li>

              <li
                onClick={() => setSettingMenu('libur')}
                className="hover:bg-blue-600 p-2 rounded cursor-pointer"
              >
                Libur
              </li>

            </ul>
          )}
          <li onClick={() => setTab('Logout')} className="hover:bg-blue-700 p-2 rounded cursor-pointer">Logout</li>
        </ul>
      </div>

      {/* DASHBOARD */}
      <div className={`pt-[60px] p-6 transition-all ${sidebar ? 'ml-[220px]' : ''}`}>

        {/* DASHBOARD */}
        {tab === 'dashboard' && (
          <div className='text-black'>
            <h1 className="text-[32px] font-bold mb-4">Dashboard</h1>

            <div className="flex items-center gap-2 mb-4 text-[12px] mb-8">

            <span>Dari Tanggal</span>

              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-white py-1 px-5 h-6 shadow-lg"
              />

              <span>Sampai Tanggal</span>

              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-white py-1 px-5 h-6 shadow-lg"
              />

              <button
                onClick={() => getDashboardData()}
                className="bg-white px-3 py-1 rounded ml-10 shadow-lg"
              >
                Cari
              </button>

              <button
                onClick={() => {
                  setStartDate('')
                  setEndDate('')
                  getDashboardData()
                }}
                className="bg-white px-3 py-1 rounded shadow-lg"
              >
                Reset
              </button>
            </div>

            <div className="grid grid-cols-5 gap-4 text-[12px] text-center">

            <div
              onClick={() => openTable('Semua User', users, 'users')}
              className="bg-white p-4 rounded-xl shadow cursor-pointer"
            >
              <p>Total User</p>
              <h2 className="text-[24px] font-bold">{totalUser}</h2>
            </div>

            <div
              onClick={() => openTable('User Aktif', users.filter(u => u.is_active), 'users')}
              className="bg-white p-4 rounded-xl shadow cursor-pointer"
            >
              <p>User Aktif</p>
              <h2 className="text-[24px] font-bold">{userAktif}</h2>
            </div>

            <div
              onClick={() => openTable('User Nonaktif', users.filter(u => !u.is_active), 'users')}
              className="bg-white p-4 rounded-xl shadow cursor-pointer"
            >
              <p>User Nonaktif</p>
              <h2 className="text-[24px] font-bold">{userNonaktif}</h2>
            </div>

            <div
              onClick={() => openTable('Checkin', absensi.filter(a => a.absen_masuk), 'absensi')}
              className="bg-white p-4 rounded-xl shadow cursor-pointer"
            >
              <p>Check In</p>
              <h2 className="text-[24px] font-bold">{checkin}</h2>
            </div>

            <div
              onClick={() => openTable('Checkout', absensi.filter(a => a.absen_keluar), 'absensi')}
              className="bg-white p-4 rounded-xl shadow cursor-pointer"
            >
              <p>Check Out</p>
              <h2 className="text-[24px] font-bold">{checkout}</h2>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-4 mt-2 text-[12px] text-center">

            <div
              onClick={() => openTable('Tepat Waktu', absensi.filter(a => a.status_absen_masuk === 'Tepat Waktu'), 'absensi')}
              className="bg-white p-4 rounded-xl shadow-xl cursor-pointer"
            >
              <p>Tepat Waktu</p>
              <h2 className="text-[24px] font-bold">{tepatWaktu}</h2>
            </div>

            <div
              onClick={() => openTable('Izin', absensi.filter(a => a.status_absen_masuk === 'Izin'), 'absensi')}
              className="bg-white p-4 rounded-xl shadow cursor-pointer"
            >
              <p>Izin</p>
              <h2 className="text-[24px] font-bold">{izin}</h2>
            </div>

            <div
              onClick={() => openTable('Telat', absensi.filter(a => a.status_absen_masuk === 'Telat'), 'absensi')}
              className="bg-white p-4 rounded-xl shadow cursor-pointer"
            >
              <p>Telat</p>
              <h2 className="text-[24px] font-bold">{telat}</h2>
            </div>

            <div
              onClick={() => openTable('Bolos', absensi.filter(a => a.status_absen_masuk === 'Bolos'), 'absensi')}
              className="bg-white p-4 rounded-xl shadow cursor-pointer"
            >
              <p>Bolos</p>
              <h2 className="text-[24px] font-bold">{bolos}</h2>
            </div>

            <div
              onClick={() => openTable('Alpha', absensi.filter(a => a.status_absen_masuk === 'Alpha'), 'absensi')}
              className="bg-white p-4 rounded-xl shadow cursor-pointer"
            >
              <p>Alpha</p>
              <h2 className="text-[24px] font-bold">{alpha}</h2>
            </div>

          </div>

          </div>
        )}

        {/* ABSENSI */}
        {tab === 'absensi' && (
          <div className='text-black'>
            <h1 className="text-[32px] font-bold mb-4">Data Absensi</h1>
            
            <input
              placeholder="Cari nama..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white p-1 mt-0 m-2 rounded w-[300px] shadow-lg"
            />

            <input
              placeholder="Bulan"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white p-1 mt-0 m-2 rounded w-[150px] shadow-lg mb-6"
            />

            <input
              placeholder="Tahun"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white p-1 mt-0 m-2 rounded w-[150px] shadow-lg mb-6"
            />

            <div className="bg-white rounded-l shadow overflow-hidden shadow-lg">
              <table className="w-full text-[12px]">
                <thead className="bg-blue-400 text-white">
                  <tr>
                    <th className="p-3">No</th>
                    <th className="p-3">Tanggal</th>
                    <th className="p-3">Username</th>
                    <th className="p-3">Nama</th>
                    <th className="p-3">Absen Masuk</th>
                    <th className="p-3">Keterangan</th>
                    <th className="p-3">Absen Keluar</th>
                    <th className="p-3">Keterangan</th>
                    <th className="p-3">Status Lokasi</th>
                    <th className="p-3">Tanggal Izin</th>
                    <th className="p-3">Jenis Izin</th>
                    <th className="p-3">Keterangan Izin</th>
                  </tr>
                </thead>

                <tbody>
                  {filtered.map((item, i) => (
                      <tr key={i} className="hover:bg-blue-50 shadow-sm">
                        <td className="p-3 text-center">{i+1}</td>
                        <td className="p-3 text-center">{item.tanggal}</td>
                        <td className="p-3 text-center">{item.username}</td>
                        <td className="p-3">{item.nama}</td>
                        <td className="p-3 text-center">
                          {item.absen_masuk || ' '}{' '}
                          {item.status_absen_masuk && (
                            <>
                              {' '}
                              <span
                                className={
                                  item.status_absen_masuk === 'Tepat Waktu'
                                    ? 'text-white bg-green-600 rounded p-1'
                                    : item.status_absen_masuk === 'Izin'
                                    ? 'text-white bg-blue-400 rounded p-1'
                                    : item.status_absen_masuk === 'Telat'
                                    ? 'text-white bg-orange-400 rounded p-1 '
                                    : item.status_absen_masuk === 'Alpha'
                                    ? 'text-white bg-red-600 rounded p-1'
                                    : item.status_absen_masuk === 'Tidak Absen'
                                    ? 'text-white bg-red-400 rounded p-1'
                                    : ''
                                }
                              >
                                {item.status_absen_masuk}
                              </span>
                            </>
                          )}
                        </td>
                        <td className="p-3">{item.keterangan_checkin}</td>
                        <td className="p-3 text-center">
                          {item.absen_keluar || ' '}{' '}
                          {item.status_absen_keluar && (
                            <>
                              {'  '}
                              <span
                                className={
                                  item.status_absen_keluar === 'Tepat Waktu'
                                    ? 'text-white bg-green-600 rounded p-1'
                                    : item.status_absen_keluar === 'Izin'
                                    ? 'text-white bg-blue-400 rounded p-1'
                                    : item.status_absen_keluar === 'Bolos'
                                    ? 'text-white bg-orange-400 rounded p-1 '
                                    : item.status_absen_keluar === 'Alpha'
                                    ? 'text-white bg-red-600 rounded p-1'
                                    : item.status_absen_keluar === 'Tidak Absen'
                                    ? 'text-white bg-red-400 rounded p-1'
                                    : ''
                                }
                              >
                                {item.status_absen_keluar}
                              </span>
                            </>
                          )}
                        </td>
                        <td className="p-3">{item.keterangan_checkout}</td>
                        <td className="p-3 text-center">
                          <span
                            className={
                              item.lokasi_masuk === 'In'
                                ? 'text-green-600'
                                : item.lokasi_masuk === 'Out'
                                ? 'text-red-600'
                                : ''
                            }
                          >
                            {item.lokasi_masuk || '-'}
                          </span>

                          {' / '}

                          <span
                            className={
                              item.lokasi_keluar === 'In'
                                ? 'text-green-600 font-bold'
                                : item.lokasi_keluar === 'Out'
                                ? 'text-red-600 font-bold'
                                : ''
                            }
                          >
                            {item.lokasi_keluar || '-'}
                          </span>
                        </td>
                        <td className="p-3 text-center">
                          {item.tgl_awal_izin || '-'}
                          {' / '}
                          {item.tgl_akhir_izin || '-'}
                        </td>
                        <td className="p-3 text-center">{item.jenis_izin || '-'}</td>
                        <td className="p-3">{item.ket_izin || '-'}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* USERS */}
        {tab === 'users' && <Users />}

        {tab === 'izin' && (
          <div className="text-black">
            <h1 className="text-[32px] font-bold mb-4">Data Izin</h1>

            <div className="bg-white shadow-xl rounded">
              <table className="w-full text-[12px]">
                <thead className="bg-blue-500 text-white">
                  <tr>
                    <th className='text-center p-2' >No</th>
                    <th className='text-center p-2' >Nama</th>
                    <th className='text-center p-2' >Tanggal</th>
                    <th className='text-center p-2' >Jenis</th>
                    <th className='text-center p-2' >Keterangan</th>
                    <th className='text-center p-2' >Status</th>
                    <th className='text-center p-2' >Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {dataIzin.map((i, idx) => (
                    <tr key={i.id}>
                      <td className='text-center p-1'>{idx + 1}</td>
                      <td className='text-center p-1'>{i.nama}</td>
                      <td className='text-center p-1'>{i.tanggal_mulai} - {i.tanggal_selesai}</td>
                      <td className='text-center p-1'>{i.jenis}</td>
                      <td className='text-center p-1'>{i.keterangan}</td>

                      {/* STATUS */}
                      <td className='text-center p-1'>
                        <span className={
                          i.status === 'pending'
                            ? 'bg-yellow-400 text-white p-1 rounded'
                            : i.status === 'diterima'
                            ? 'bg-green-500 text-white px-1 rounded'
                            : 'bg-red-500 text-white px-1 rounded'
                        }>
                          {i.status}
                        </span>
                      </td>

                      {/* AKSI */}
                      <td>
                        {i.status === 'pending' && (
                          <div className="flex gap-2 justify-center">
                            <button
                              onClick={() => updateStatus(i.id, 'diterima')}
                              className="bg-green-500 text-white px-2 rounded"
                            >
                              Terima
                            </button>

                            <button
                              onClick={() => updateStatus(i.id, 'ditolak')}
                              className="bg-red-500 text-white px-2 rounded"
                            >
                              Tolak
                            </button>
                          </div>
                        )}
                         <button
                          onClick={() => hapusIzin(i.id)}
                          className="bg-gray-600 text-white px-2 rounded hover:bg-red-600"
                        >
                          Hapus
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'Setting' && <Setting menu={settingMenu} />}


      </div>
    </div>
  )

}

function Setting({ menu }: { menu: string | null }) {
  const [settings, setSettings] = useState<any[]>([])
  const [selected, setSelected] = useState<any>(null)
  const [jadwal, setJadwal] = useState<any[]>([])
  const [tipeUser, setTipeUser] = useState('siswa')
  const { showLoading, hideLoading, showDialog } = useUI()
  const [libur, setLibur] = useState<any[]>([])
  const [openLibur, setOpenLibur] = useState(false)
  const [editLiburId, setEditLiburId] = useState<string | null>(null)

  // 🔥 CONFIG MENU
  const SETTING_MENU = [
    {
      key: 'jadwal_harian',
      label: 'Jadwal Absensi',
      type: 'jadwal'
    },
    {
      key: ['QR_GURU', 'QR_SISWA'],
      label: 'QR Absensi',
      type: 'group'
    },
    {
      key: ['lat_wjb', 'long_wjb'],
      label: 'Lokasi Absen',
      type: 'group'
    },
    {
      key: 'radius',
      label: 'Radius Lokasi',
      type: 'single'
    },
    {
      key: 'libur',
      label: 'Libur',
      type: 'custom'
    }
  ]

  useEffect(() => {
    getData()
  }, [])

  useEffect(() => {
    if (!menu) return

    if (menu === 'libur') {
      setSelected({ type: 'libur', label: 'Libur' })
      getLibur()
    }

    if (menu === 'jadwal') {
      setSelected({ type: 'jadwal', label: 'Jadwal Absensi' })
      getJadwal()
    }

    if (menu === 'qr') {
      const values: any = {};

      ['QR_GURU', 'QR_SISWA'].forEach((k) => {
        const found = settings.find((s) => s.key === k)

        let parsed = { value: '', label: '' }

        if (found?.value) {
          try {
            const temp = JSON.parse(found.value)

            // kalau memang object
            if (typeof temp === 'object') {
              parsed = temp
            } else {
              parsed = { value: found.value, label: '' }
            }

          } catch {
            // kalau gagal parse → berarti string biasa
            parsed = { value: found.value, label: '' }
          }
        }

        values[k] = parsed
      })

      setSelected({
        type: 'group',
        label: 'QR Absensi',
        values
      })
    }

    if (menu === 'lokasi') {
      const values: any = {}

      ;['lat_wjb', 'long_wjb'].forEach((k) => {
        const found = settings.find((s) => s.key === k)
        values[k] = found?.value || ''
      })

      setSelected({
        type: 'group',
        label: 'Lokasi Absen',
        values
      })
    }

    if (menu === 'radius') {
      const data = settings.find((s) => s.key === 'radius')
      setSelected({ ...data, type: 'single', label: 'Radius Lokasi' })
    }

  }, [menu, settings])

  async function getData() {
    showLoading()

    const { data } = await supabase.from('settings').select('*')
    if (data) setSettings(data)

    hideLoading()
  }

  async function getJadwal() {
    showLoading()

    const { data } = await supabase
      .from('jadwal_harian')
      .select('*')

    if (data) {
      const full: any[] = []

      const HARI = [
        'senin','selasa','rabu','kamis','jumat','sabtu','minggu'
      ]

      const TIPE = ['siswa', 'guru']

      HARI.forEach((h) => {
        TIPE.forEach((t) => {
          const found = data.find(
            (d) => d.hari === h && d.tipe_user === t
          )

          full.push(
            found || {
              hari: h,
              tipe_user: t,
              jam_masuk: '',
              jam_keluar: '',
              is_active: false
            }
          )
        })
      })

      setJadwal(full)
    }

    hideLoading()
  }

  async function getLibur() {
    showLoading()

    const { data } = await supabase
      .from('libur')
      .select('*')
      .order('tanggal_mulai', { ascending: false })

    if (data) setLibur(data)

    hideLoading()
  }

  // 🔥 SIMPAN (SUPPORT GROUP)
  
  
  async function simpan() {
    if (!selected) {
      showDialog('Pilih pengaturan terlebih dahulu', 'error')
      return
    }
  
    showLoading()
  
    try {
      if (selected.type === 'group') {
        const updates = Object.entries(selected.values).map(
          ([key, item]: [string, any]) => ({
            key,
            value:
              item !== null && typeof item === 'object'
                ? JSON.stringify(item)
                : String(item ?? '')
          })
        )
  
        if (updates.length === 0) {
          throw new Error('Tidak ada data pengaturan untuk disimpan')
        }
  
        const { error } = await supabase
          .from('settings')
          .upsert(updates, {
            onConflict: 'key'
          })
  
        if (error) throw error
  
      } else if (selected.type === 'single') {
        if (!selected.key) {
          throw new Error('Key pengaturan tidak ditemukan')
        }
  
        const { error } = await supabase
          .from('settings')
          .upsert(
            [
              {
                key: selected.key,
                value: String(selected.value ?? '')
              }
            ],
            {
              onConflict: 'key'
            }
          )
  
        if (error) throw error
  
      } else {
        throw new Error('Jenis pengaturan tidak valid')
      }
  
      await getData()
  
      showDialog(
        'Pengaturan berhasil disimpan',
        'success'
      )
  
    } catch (err: any) {
      console.error('Kesalahan menyimpan pengaturan:', err)
  
      showDialog(
        err?.message || 'Pengaturan gagal disimpan',
        'error'
      )
  
    } finally {
      hideLoading()
    }
  }

  async function simpanJadwal() {
    showLoading()

    try {
      const payload = jadwal.map((j) => ({
        hari: j.hari,
        tipe_user: j.tipe_user,
        jam_masuk: j.is_active ? j.jam_masuk : null,
        jam_keluar: j.is_active ? j.jam_keluar : null,
        is_active: j.is_active
      }))

      console.log('PAYLOAD:', payload) // 🔥 DEBUG

      const { error } = await supabase
        .from('jadwal_harian')
        .upsert(payload, { onConflict: 'hari,tipe_user' })

      if (error) throw error

      showDialog('Jadwal berhasil disimpan', 'success')
      getJadwal()

    } catch (err: any) {
      console.log(err) // 🔥 LIHAT ERROR ASLI
      showDialog('Gagal simpan jadwal', 'error')
    }

    hideLoading()
  }

    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [ket, setKet] = useState('')

    async function tambahLibur() {
      if (!startDate || !endDate) return

      showLoading()

      await supabase.from('libur').insert([{
        tanggal_mulai: startDate,
        tanggal_selesai: endDate,
        keterangan: ket
      }])

      setStartDate('')
      setEndDate('')
      setKet('')

      getLibur()
      hideLoading()
    }

    async function hapusLibur(id: string) {
      await supabase.from('libur').delete().eq('id', id)
      getLibur()
    }

  function downloadQR() {
    const canvas = document.querySelector('canvas') as HTMLCanvasElement
    const url = canvas.toDataURL('image/png')

    const a = document.createElement('a')
    a.href = url
    a.download = 'qr.png'
    a.click()
  }

  const HARI = [
  'senin',
  'selasa',
  'rabu',
  'kamis',
  'jumat',
  'sabtu',
  'minggu'
]

  return (
    <div className="text-black">
      
      {/* DETAIL */}
        {selected && (
          <div >

            <h2 className="font-bold text-lg">{selected.label}</h2>

            {/* radius */}
            {selected.type === 'single' && selected.key !== 'libur_bulanan' && (
              <div>
                <h1 className="text-xl font-bold mb-6">
                </h1>

                <input
                  placeholder={
                    selected.key === 'radius'
                      ? 'Masukkan radius (meter)'
                      : selected.key === 'libur_bulanan'
                      ? 'Contoh: minggu, sabtu'
                      : ''
                  }
                  value={selected.value || ''}
                  onChange={(e) =>
                    setSelected({ ...selected, value: e.target.value })
                  }
                  className="border px-2 rounded w-[100px]"
                />
              </div>
            )}

            {/* GROUP QR */}
            {/* GROUP */}
            <div className='flex gap-4 p-4 shadow-xl w-[700px]'>
            {selected.type === 'group' && selected.label !== 'QR Absensi' && (
              Object.keys(selected.values).map((key) => (
                <div key={key}>
                  <label className="text-sm capitalize">
                    {key.replace('_', ' ')}
                  </label>

                  <input
                    type={
                      key.includes('jam')
                        ? 'time'
                        : key.includes('lat') || key.includes('long')
                        ? 'number'
                        : 'text'
                    }
                    value={selected.values[key] || ''}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        values: {
                          ...selected.values,
                          [key]: e.target.value
                        }
                      })
                    }
                    className="border p-2 rounded w-full"
                  />
                </div>
              ))
            )}

            {/* QR GROUP */}
            {selected.label === 'QR Absensi' && (
              Object.keys(selected.values).map((key) => (
                <div key={key} className="space-y-2 border p-3 rounded">

                  <h3 className="font-semibold">{key.replace('_', ' ')}</h3>

                  {/* VALUE QR */}
                  <input
                    placeholder="Isi QR"
                    value={selected.values[key]?.value || ''}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        values: {
                          ...selected.values,
                          [key]: {
                            ...selected.values[key],
                            value: e.target.value
                          }
                        }
                      })
                    }
                    className="border p-2 rounded w-full"
                  />

                  {/* LABEL */}
                  <input
                    placeholder="Keterangan QR"
                    value={selected.values[key]?.label || ''}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        values: {
                          ...selected.values,
                          [key]: {
                            ...selected.values[key],
                            label: e.target.value
                          }
                        }
                      })
                    }
                    className="border p-2 rounded w-full"
                  />

                  {/* PREVIEW */}
                  {selected.values[key]?.value && (
                    <div className="flex flex-col items-center gap-2 mt-2">
                      <QRCodeCanvas value={selected.values[key].value} size={150} />

                      <p className="text-sm text-gray-600">
                        {selected.values[key].label}
                      </p>

                      <button
                        onClick={() => downloadQRStyled(selected.values[key])}
                        className="bg-green-600 text-white px-3 py-1 rounded"
                      >
                        Download QR
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}

            {/* QR */}
            {selected.key === 'qr_absensi' && selected.value && (
              <div className="flex flex-col items-center gap-3">
                <QRCodeCanvas value={selected.value} size={200} />

                <button
                  onClick={downloadQR}
                  className="bg-green-600 text-white px-4 py-2 rounded"
                >
                  Download QR
                </button>
              </div>
            )}

            
            {/* TOMBOL SIMPAN SETTINGS */}
            {(selected.type === 'single' ||
              selected.type === 'group') && (
              <div className="mt-6 flex gap-3">
            
                <button
                  onClick={simpan}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg shadow"
                >
                  Simpan Settings
                </button>
            
              </div>
            )}
              
            </div>

            {selected?.type === 'jadwal' && (
              <div className="space-y-2 shadow-lg w-[450px] h-[500px] p-4">
                

                {/* TAB */}
                <div className="flex gap-2 m-4">
                  <button
                    onClick={() => setTipeUser('siswa')}
                    className={`px-3 py-1 rounded ${
                      tipeUser === 'siswa' ? 'bg-blue-500 text-white' : 'bg-gray-200'
                    }`}
                  >
                    Siswa
                  </button>

                  <button
                    onClick={() => setTipeUser('guru')}
                    className={`px-3 py-1 rounded ${
                      tipeUser === 'guru' ? 'bg-blue-500 text-white' : 'bg-gray-200'
                    }`}
                  >
                    Guru
                  </button>
                </div>

                {/* LIST HARI */}
                {HARI.map((hari) => {
                  const item = jadwal.find(
                    (j) => j.hari === hari && j.tipe_user === tipeUser
                  ) || {
                    hari,
                    jam_masuk: '',
                    jam_keluar: '',
                    is_active: false
                  }

                  return (
                    <div key={hari} className="flex items-center gap-2 m-4">

                      <input
                        type="checkbox"
                        checked={item.is_active}
                        onChange={(e) => {
                          const updated = jadwal.map((j) =>
                          j.hari === hari && j.tipe_user === tipeUser
                            ? { ...j, is_active: e.target.checked }
                            : j
                        )
                          setJadwal(updated)
                        }}
                      />

                      <span className="w-20 capitalize">{hari}</span>

                      {item.is_active && (
                        <>
                          <input
                            type="time"
                            step="1"
                            value={item.jam_masuk || ''}
                            onChange={(e) => {
                              const updated = jadwal.map((j) =>
                                j.hari === hari && j.tipe_user === tipeUser
                                  ? { ...j, jam_masuk: e.target.value }
                                  : j
                              )
                              setJadwal(updated)
                            }}
                            className="shadow-xl px-2 rounded"
                          />

                          <span> -</span>

                          <input
                            type="time"
                            step="1"
                            value={item.jam_keluar || ''}
                            onChange={(e) => {
                              const updated = jadwal.map((j) =>
                                j.hari === hari && j.tipe_user === tipeUser
                                  ? { ...j, jam_keluar: e.target.value }
                                  : j
                              )
                              setJadwal(updated)
                            }}
                            className="shadow-xl px-2 rounded"
                          />
                        </>
                      )}
                  </div>
                  )
                })}

                {/* SIMPAN */}
                <button
                  onClick={simpanJadwal}
                  className="bg-blue-300 hover:bg-blue-600 text-white w-[150px] py-2 rounded"
                >
                  Simpan Jadwal
                </button>

              </div>
            )}

            {selected?.type === 'libur' && (
              <div className="space-y-4 w-[500px]">

                {/* HEADER */}
                <div className="flex justify-between items-center">

                  <button
                    onClick={() => {
                      setEditLiburId(null)
                      setStartDate('')
                      setEndDate('')
                      setKet('')
                      setOpenLibur(true)
                    }}
                    className="bg-blue-600 text-white px-3 py-1 rounded"
                  >
                    + Tambah Libur
                  </button>
                </div>

                {/* LIST */}
                <div className="space-y-1 rounded p-2">
                  {libur.map((l) => (
                    <div key={l.id} className="bg-white shadow-lg p-2 flex justify-between items-center">

                      <div>
                        <p>{l.tanggal_mulai} s/d {l.tanggal_selesai}</p>
                        <p className="text-sm text-gray-600">{l.keterangan}</p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditLiburId(l.id)
                            setStartDate(l.tanggal_mulai)
                            setEndDate(l.tanggal_selesai)
                            setKet(l.keterangan)
                            setOpenLibur(true)
                          }}
                          className="bg-yellow-300 hover:bg-yellow-500 shadow-sm text-white px-3 py-1 rounded"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => hapusLibur(l.id)}
                          className="bg-red-300 hover:bg-red-600 shadow-sm text-white px-3 py-1 rounded"
                        >
                          Hapus
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* DRAWER LIBUR */}
            <div className={`fixed top-0 right-0 h-full w-[350px]  bg-blue-100 shadow-2xl p-6 transition-all duration-300 z-50
              ${openLibur ? 'translate-x-0' : 'translate-x-full'}`}>

              <h2 className="text-xl font-bold mb-4">
                {editLiburId ? 'Edit Libur' : 'Tambah Libur'}
              </h2>

              <div className="space-y-3">

                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="shadow-lg bg-white p-2 rounded w-full"
                />

                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="shadow-lg bg-white p-2 rounded w-full"
                />

                <input
                  placeholder="Keterangan"
                  value={ket}
                  onChange={(e) => setKet(e.target.value)}
                  className="shadow-lg bg-white p-2 rounded w-full"
                />

                <button
                  onClick={async () => {
                    if (!startDate || !endDate) return

                    showLoading()

                    if (editLiburId) {
                      await supabase.from('libur')
                        .update({
                          tanggal_mulai: startDate,
                          tanggal_selesai: endDate,
                          keterangan: ket
                        })
                        .eq('id', editLiburId)
                    } else {
                      await supabase.from('libur').insert([{
                        tanggal_mulai: startDate,
                        tanggal_selesai: endDate,
                        keterangan: ket
                      }])
                    }

                    setOpenLibur(false)
                    getLibur()
                    hideLoading()
                  }}
                  className="bg-blue-300 hover:bg-blue-600 text-white w-full py-2 rounded"
                >
                  Simpan
                </button>

                <button
                  onClick={() => setOpenLibur(false)}
                  className="w-full py-2 text-gray-500"
                >
                  Batal
                </button>

              </div>
            </div>

            {/* BACKDROP */}
            {openLibur && (
            <div
                onClick={() => setOpenLibur(false)}
                className="fixed inset-0 bg-black/30 z-40"
              />
            )}
        
          </div>
        )}
      </div>
  )
}

function Users() {
  const [users, setUsers] = useState<any[]>([])
  const { showLoading, hideLoading, showToast } = useUI()

  const [open, setOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [nama, setNama] = useState('')
  const [role, setRole] = useState('siswa')
  const { showDialog } = useUI()
  const [isActive, setIsActive] = useState(true)

  useEffect(() => {
    getUsers()
  }, [])

  async function getUsers() {
    showLoading()
    const { data } = await supabase.from('users').select('*').order('created_at', { ascending: false })
    if (data) setUsers(data)
    hideLoading()
  }

  function openTambah() {
    setEditId(null)
    setUsername('')
    setPassword('')
    setNama('')
    setRole('siswa')
    setIsActive(true)
    setOpen(true)
  }

  function openEdit(user: any) {
    setEditId(user.id)
    setUsername(user.username)
    setPassword(user.password)
    setNama(user.nama)
    setRole(user.role)
    setIsActive(user.is_active)
    setOpen(true)
  }

  async function simpanUser() {
  if (!username || !nama) {
    showDialog('Lengkapi Data !', 'Alert')
    return
  }

  showLoading()

  try {
    if (editId) {
      const { error } = await supabase
        .from('users')
        .update({ username, password, nama, role, is_active: isActive })
        .eq('id', editId)

      if (error) throw error

      showDialog('User berhasil diupdate', 'success')
    } else {
      const { error } = await supabase
        .from('users')
        .insert([{ username, password, nama, role, is_active: isActive }])

      if (error) throw error

      showDialog('User berhasil ditambahkan', 'success')
    }

    setOpen(false)
    getUsers()

  } catch (err) {
    showDialog('Gagal menyimpan user', 'error')
  } finally {
    hideLoading()
  }
}

  async function hapusUser(id: string) {
    if (!confirm('Yakin hapus user?')) return

    await supabase.from('users').delete().eq('id', id)
    getUsers()
  }

  async function toggleActive(user: any) {
    showLoading()

    try {
      const { error } = await supabase
        .from('users')
        .update({ is_active: !user.is_active })
        .eq('id', user.id)

      if (error) throw error

      showDialog(
        user.is_active ? 'User dinonaktifkan' : 'User diaktifkan',
        'success'
      )

      getUsers()
    } catch (err) {
      showDialog('Gagal update status', 'error')
    } finally {
      hideLoading()
    }
  }

  return (
    //page Users
    <div className='text-black'>
      {/* HEADER */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-[32px] font-bold">Manajemen User</h1>

        <button
          onClick={openTambah}
          className="bg-blue-600 text-[12px] text-white px-4 py-2 rounded-lg shadow-lg hover:bg-blue-700"
        >
          + Tambah User
        </button>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-l shadow-lg overflow-hidden">
        <table className="w-full text-[14px]">
          <thead className="bg-blue-500 text-white">
            <tr>
              <th className="p-3">No</th>
              <th className="p-3">Username</th>
              <th className="p-3">Nama</th>
              <th className="p-3">Role</th>
              <th className="p-3">Status</th>
              <th className="p-3">Aksi</th>
            </tr>
          </thead>

          <tbody>
            {users.map((u,i) => (
              <tr key={u.id} className="shadow-sm hover:bg-gray-50 text-[12px]">
                <td className="p-3 text-center">{i + 1}</td>
                <td className="p-3 text-center">{u.username}</td>
                <td className="p-3">{u.nama}</td>
                <td className="p-3 text-center">{u.role}</td>
                <td className="p-3 text-center">
                  {u.is_active ? (
                    <span className="text-green-600 font-semibold">Aktif</span>
                  ) : (
                    <span className="text-red-500 font-semibold">Nonaktif</span>
                  )}
                </td>
                <td className="p-2 flex justify-center gap-2">
                  <button
                    onClick={() => toggleActive(u)}
                    className={`px-3 py-1 rounded text-white ${
                      u.is_active ? 'shadow-sm bg-gray-500 hover:bg-blue-300 hover:text-black' : 'bg-green-500'
                    }`}
                  >
                    {u.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                  <button
                    onClick={() => openEdit(u)}
                    className="bg-yellow-400 px-3 py-1 rounded text-white shadow-sm bg-gray-500 hover:bg-blue-300 hover:text-black"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => hapusUser(u.id)}
                    className="bg-red-500 px-3 py-1 rounded text-white shadow-sm bg-gray-500 hover:bg-blue-300 hover:text-black"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* DRAWER FORM */}
      <div className={`fixed top-0 right-0 h-full w-[350px] bg-white shadow-2xl p-6 transition-all duration-300 z-50
        ${open ? 'translate-x-0' : 'translate-x-full'}`}>

        <h2 className="text-xl font-bold mb-4">
          {editId ? 'Edit User' : 'Tambah User'}
        </h2>

        <div className="space-y-3">
          <input
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="border p-2 rounded w-full"
          />

          <input
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border p-2 rounded w-full"
          />

          <input
            placeholder="Nama"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            className="border p-2 rounded w-full"
          />

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="border p-2 rounded w-full"
          >
            <option value="siswa">Siswa</option>
            <option value="guru">Guru</option>
            <option value="admin">Admin</option>
          </select>

          <select
            value={isActive ? 'true' : 'false'}
            onChange={(e) => setIsActive(e.target.value === 'true')}
            className="border p-2 rounded w-full"
          >
            <option value="true">Aktif</option>
            <option value="false">Nonaktif</option>
          </select>

          <button
            onClick={simpanUser}
            className="bg-blue-600 text-white w-full py-2 rounded"
          >
            Simpan
          </button>

          <button
            onClick={() => setOpen(false)}
            className="w-full py-2 text-gray-500"
          >
            Batal
          </button>
        </div>
      </div>

      {/* BACKDROP */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 bg-black/30 z-40"
        />
      )}
    </div>
  )
}

function downloadQRStyled(qr: { value: string; label: string }) {
  const canvas = document.createElement('canvas')
  const size = 300

  canvas.width = size
  canvas.height = size + 60

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const qrCanvas = document.querySelector('canvas')
  if (!qrCanvas) return

  ctx.drawImage(qrCanvas, 25, 20, 250, 250)

  ctx.strokeStyle = '#000'
  ctx.lineWidth = 2
  ctx.strokeRect(20, 15, 260, 260)

  ctx.fillStyle = '#000'
  ctx.font = '16px Arial'
  ctx.textAlign = 'center'
  ctx.fillText(qr.label || '', canvas.width / 2, 300)

  const link = document.createElement('a')
  link.download = 'qr-custom.png'
  link.href = canvas.toDataURL()
  link.click()
}

