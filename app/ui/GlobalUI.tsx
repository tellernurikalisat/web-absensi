'use client'

import { createContext, useContext, useState } from 'react'

type ToastType = 'success' | 'error' | 'info'

type Toast = {
  id: number
  message: string
  type: ToastType
}

const UIContext = createContext<any>(null)

export function UIProvider({ children }: any) {

  const [loading, setLoading] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])

  // ✅ PINDAH KE DALAM COMPONENT
  const [dialog, setDialog] = useState<{
    open: boolean
    message: string
    type: 'success' | 'error' | 'info'
  }>({
    open: false,
    message: '',
    type: 'info'
  })

  // ✅ DIALOG FUNCTION
  function showDialog(message: string, type: 'success' | 'error' | 'info' = 'info') {
    setDialog({
      open: true,
      message,
      type
    })
  }

  function closeDialog() {
    setDialog(prev => ({ ...prev, open: false }))
  }

  function showLoading() {
    setLoading(true)
  }

  function hideLoading() {
    setLoading(false)
  }

  function showToast(message: string, type: ToastType = 'info') {
    const id = Date.now()

    setToasts(prev => [...prev, { id, message, type }])

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 3000)
  }

  return (
    <UIContext.Provider value={{ 
      showLoading,
      hideLoading,
      showToast,
      showDialog
    }}>
      {children}

      {/* LOADING */}
      {loading && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[9999]">
          <div className="bg-white px-6 py-4 rounded-xl shadow-xl flex items-center gap-3">
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <span className="font-medium">Loading...</span>
          </div>
        </div>
      )}

      {/* TOAST */}
      <div className="fixed top-5 right-5 space-y-2 z-[9999]">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`px-4 py-3 rounded-lg shadow-lg text-white min-w-[250px]
              ${t.type === 'success' && 'bg-green-500'}
              ${t.type === 'error' && 'bg-red-500'}
              ${t.type === 'info' && 'bg-blue-500'}
            `}
          >
            {t.message}
          </div>
        ))}
      </div>

      {/* ✅ DIALOG (HARUS DI SINI) */}
      {dialog.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[9999]">
          <div className="bg-white rounded-xl shadow-xl w-[300px] p-6 text-center animate-scaleIn">
            
            <h2 className={`text-lg font-bold mb-3
              ${dialog.type === 'success' && 'text-green-600'}
              ${dialog.type === 'error' && 'text-red-600'}
              ${dialog.type === 'info' && 'text-blue-600'}
            `}>
              {dialog.type === 'success' && 'Berhasil'}
              {dialog.type === 'error' && 'Error'}
              {dialog.type === 'info' && 'Informasi'}
            </h2>

            <p className="text-gray-600 mb-5">{dialog.message}</p>

            <button
              onClick={closeDialog}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg w-full hover:bg-blue-700"
            >
              OK
            </button>

          </div>
        </div>
      )}

    </UIContext.Provider>
  )
}

export function useUI() {
  return useContext(UIContext)
}