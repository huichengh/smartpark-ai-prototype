import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, useNavigate, useLocation } from 'react-router-dom'
import App from '@/App'
import { NAV_ITEMS } from '@/config/nav'
import { version } from '../package.json'

const pages = [...NAV_ITEMS, { path: '/projects/1', label: '项目详情' }, { path: '/login', label: '登录页' }]

function Gallery() {
  const nav = useNavigate()
  const { pathname } = useLocation()
  const [notice, show] = useState(false)
  useEffect(() => {
    let timer
    const alert = () => {
      clearTimeout(timer)
      show(true)
      timer = setTimeout(() => show(false), 3000)
    }
    window.addEventListener('readonly', alert)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('readonly', alert)
    }
  }, [])
  return <>
    <div className="demo-nav">
      <strong>只读预览 v{version}</strong>
      <select aria-label="切换预览页面" value={pathname.startsWith('/projects/') ? '/projects/1' : pathname}
        onChange={e => nav(e.target.value)}>
        {pages.map(({ path, label }) => <option key={path} value={path}>{label}</option>)}
      </select>
      <span>集团视角 · {NAV_ITEMS.length} 个菜单 · {pages.length} 个页面 · 操作与完整明细请使用本地服务</span>
    </div>
    {notice && <div role="status" className="demo-note">此操作需要本地服务，预览仅收录部分演示数据。</div>}
    <App />
  </>
}

createRoot(document.getElementById('root')).render(
  <MemoryRouter initialEntries={['/dashboard']}><Gallery /></MemoryRouter>
)
