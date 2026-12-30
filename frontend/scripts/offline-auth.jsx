import { createContext, useContext, useState } from 'react'

const PreviewContext = createContext(null)
const user = { id: 'offline', real_name: '集团管理员', username: '演示', role_label: '只读演示', data_scope: 'GROUP' }
const can = (_, action) => ['VIEW', 'AI'].includes(action)
export const useAuth = () => useContext(PreviewContext)
export function AuthProvider({ children }) {
  const [activeParkId, setActiveParkId] = useState(null)
  const value = {
    user, activeParkId, setActiveParkId, visibleParkIds: null, can, loading: false,
    login: async () => user, logout: async () => setActiveParkId(null),
  }
  return <PreviewContext.Provider value={value}>{children}</PreviewContext.Provider>
}
