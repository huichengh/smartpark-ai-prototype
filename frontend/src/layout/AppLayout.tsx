/**
 * 全局框架：左侧导航 + 顶部栏 + 内容区
 *
 * 顶栏的园区切换器把当前园区写入 AuthContext，
 * 各页面统一通过 useParkQuery() 取用，避免每个页面各自维护一份筛选状态。
 */
import { version } from '../../package.json'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
  MapPin,
  UserCircle2,
  X,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { SideNavigation, matchesModule } from './SideNavigation'
import { NAV_ITEMS, type NavItem } from '@/config/nav'
import { approvalApi, authApi, notificationApi } from '@/api/modules'
import { cx, Loading } from '@/components/ui'
import { useAsync } from '@/hooks/useAsync'
import { useToasts } from '@/hooks/useAsync'

/** 顶栏 · 园区切换 */
function ParkSwitcher() {
  const { user, activeParkId, setActiveParkId } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { data } = useAsync(() => authApi.parks(), [user?.id])
  const nav = useNavigate()
  const loc = useLocation()
  const selectPark = (id: number | null) => {
    if (activeParkId !== id && ['/space', '/enterprise'].includes(loc.pathname) && loc.search) nav(loc.pathname, { replace: true })
    setActiveParkId(id)
    setOpen(false)
  }

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const parks = data?.items ?? []
  if (!user || !data || !parks.length) return null
  if (!data.can_switch || parks.length === 1) {
    return <span className="max-w-[168px] truncate text-[13px] text-slate-200">{parks[0].park_name}</span>
  }
  const current = parks.find(p => p.id === activeParkId)

  return (
    <div ref={ref} className="relative min-w-0" onKeyDown={e => { if (e.key === 'Escape') setOpen(false) }}>
      <button
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex max-w-full items-center gap-2 rounded-lg py-2 text-sm font-medium text-slate-100 transition hover:text-brand-300"
      >
        <MapPin size={17} className="shrink-0 text-brand-400" />
        <span className="max-w-[168px] truncate">{current?.park_name ?? '全部园区'}</span>
        <ChevronDown size={13} className={cx('transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div
          className="absolute left-0 top-full mt-1.5 w-[min(260px,calc(100vw-76px))] animate-fade-up overflow-hidden rounded-xl border border-white/10 bg-nav-panel py-1 shadow-2xl shadow-black/50"
          style={{ zIndex: 9100, backgroundColor: '#0D1B2A' }}
        >
          <button
            onClick={() => {
              selectPark(null)
            }}
            className={cx(
              'block w-full px-3.5 py-2 text-left text-[13px] transition',
              activeParkId === null
                ? 'bg-brand-500/16 text-brand-300'
                : 'text-slate-300 hover:bg-white/6',
            )}
          >
            全部园区（按权限汇总）
          </button>
          <div className="my-1 h-px bg-white/8" />
          {parks.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                selectPark(p.id)
              }}
              className={cx(
                'block w-full px-3.5 py-2 text-left transition',
                activeParkId === p.id
                  ? 'bg-brand-500/16 text-brand-300'
                  : 'text-slate-300 hover:bg-white/6',
              )}
            >
              <span className="block truncate text-[13px]">{p.park_name}</span>
              <span className="font-num text-[11px] text-slate-500">{p.park_code}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** 顶栏 · 未读通知 */
function useCounts(canApprove: boolean) {
  const { data: messages, reload: reloadMessages } = useAsync(() => notificationApi.unreadCount())
  const { data: todo, reload: reloadTodo } = useAsync(() => approvalApi.todoCount(), [], { enabled: canApprove })
  useEffect(() => {
    const refresh = () => {
      reloadMessages()
      if (canApprove) reloadTodo()
    }
    const timer = window.setInterval(() => { if (!document.hidden) refresh() }, 60000)
    window.addEventListener('parkos:counts', refresh)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('parkos:counts', refresh)
    }
  }, [canApprove, reloadMessages, reloadTodo])
  return { '/notification': messages?.unread ?? 0, '/approval': canApprove ? todo?.total ?? 0 : 0 }
}

function NotifyBell({ count }: { count: number }) {
  const nav = useNavigate()
  return (
    <button
      onClick={() => nav('/notification')}
      title={count > 0 ? `${count} 条未读` : '消息通知'}
      className="relative rounded-full p-2 text-slate-300 transition hover:bg-white/6"
    >
      <Bell size={19} />
      {count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-state-danger px-1 font-num text-[10px] font-semibold text-white">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </button>
  )
}

/** 顶栏 · 用户菜单 */
function UserMenu() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const nav = useNavigate()

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  if (!user) return null

  return (
    <div ref={ref} className="relative min-w-0" onKeyDown={e => { if (e.key === 'Escape') setOpen(false) }}>
      <button
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        aria-label="用户菜单"
        className="flex items-center gap-2 rounded-xl p-1 transition hover:bg-white/6"
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-500/22 text-brand-300"><UserCircle2 size={20} /></span>
        <span className="hidden text-[13px] text-slate-200 sm:block">{user.real_name}</span>
        <ChevronDown size={13} className="hidden text-slate-400 sm:block" />
      </button>
      {open && (
        <div
          className="absolute right-0 top-full mt-1.5 w-64 animate-fade-up overflow-hidden rounded-xl border border-white/10 bg-nav-panel shadow-2xl shadow-black/50"
          style={{ zIndex: 9100, backgroundColor: '#0D1B2A' }}
        >
          <div className="border-b border-white/8 px-4 py-3">
            <p className="text-sm font-medium text-slate-100">{user.real_name}</p>
            <p className="mt-0.5 font-num text-[11px] text-slate-500">{user.username}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              <span className="rounded border border-ai/32 bg-ai/14 px-1.5 py-0.5 text-[10px] text-ai-light">
                {user.role_label ?? '未分配角色'}
              </span>
              <span className="rounded border border-white/12 bg-white/6 px-1.5 py-0.5 text-[10px] text-slate-400">
                范围 {user.data_scope ?? '—'}
              </span>
            </div>
            {user.department && (
              <p className="mt-1.5 text-[11px] text-slate-500">
                {user.department}
                {user.position ? ` · ${user.position}` : ''}
              </p>
            )}
          </div>
          <button
            onClick={async () => {
              await logout()
              nav('/login', { replace: true })
            }}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-[13px] text-slate-300 transition hover:bg-state-danger/12 hover:text-state-danger"
          >
            <LogOut size={14} /> 退出登录
          </button>
        </div>
      )}
    </div>
  )
}

function Toasts() {
  const items = useToasts()
  if (items.length === 0) return null
  return (
    <div role="status" className="pointer-events-none fixed bottom-5 right-4 z-[100] max-w-[calc(100vw-32px)] space-y-2">
      {items.map((t) => (
        <div
          key={t.id}
          className={cx(
            'animate-fade-up rounded-xl border px-4 py-2.5 text-[13px] shadow-glass backdrop-blur-xl',
            t.kind === 'ok' && 'border-state-ok/35 bg-state-ok/12 text-state-ok',
            t.kind === 'err' && 'border-state-danger/35 bg-state-danger/12 text-state-danger',
            t.kind === 'info' && 'border-brand-500/35 bg-brand-500/12 text-brand-300',
          )}
        >
          {t.text}
        </div>
      ))}
    </div>
  )
}

function ModuleSearch({ items, canAsk }: { items: NavItem[]; canAsk: boolean }) {
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const nav = useNavigate()
  const text = query.trim()
  const options = items.filter(n => matchesModule(n, text)).slice(0, 6)
    .map(n => ({ ...n, ask: false }))
  if (canAsk) options.push({ label: '带到 AI 对话', path: '/ai', icon: Sparkles, group: '', ask: true })
  const go = (item: typeof options[number]) => {
    if (!item) return
    setQuery('')
    input.current?.blur()
    nav(item.path, { state: item.ask ? { question: text } : null })
  }
  useEffect(() => {
    const shortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && input.current?.offsetWidth && !document.querySelector('dialog[open]')) {
        e.preventDefault()
        input.current.focus()
        input.current.select()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])
  return (
    <div className="relative hidden w-full max-w-[340px] md:block"
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setQuery('') }}
      onKeyDown={e => { if (e.key === 'Escape') { setQuery(''); input.current?.blur() } }}>
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
      <input type="search" ref={input} aria-label="查找功能" aria-keyshortcuts="Control+k Meta+k" value={query}
        onChange={e => { setQuery(e.target.value); setIndex(0) }}
        placeholder={canAsk ? '查找功能或向 AI 提问' : '查找功能'}
        className="w-full rounded-xl border border-white/10 bg-white/4 py-2 pl-10 pr-3 text-[13px] text-slate-200 placeholder:text-slate-400 focus:border-brand-400/50 focus:outline-none"
        onKeyDown={e => {
          if (e.nativeEvent.isComposing || !text || !options.length) return
          if (e.key === 'Enter') go(options[index])
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            setIndex((index + (e.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length)
          }
        }}
      />
      {!query && <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-white/10 px-1.5 py-0.5 font-sans text-[10px] text-slate-400 xl:block">Ctrl K</kbd>}
      {text && (
        <div className="absolute inset-x-0 top-full mt-2 max-h-[65vh] overflow-y-auto rounded-xl border border-white/10 bg-nav-panel p-1.5 text-[13px] shadow-2xl">
          {options.map((item, i) => (
            <button key={item.label} className={cx('flex w-full items-center gap-2 rounded-lg p-2.5 text-left hover:bg-white/8',
              i === index && 'bg-brand-500/20', item.ask && 'text-ai-light')}
              onClick={() => go(item)}><item.icon size={15} />{item.label}
              <span className="ml-auto text-[11px] text-slate-400">{item.group}</span>
            </button>
          ))}
          {!options.length && <p className="p-2 text-slate-400">未找到匹配的功能</p>}
        </div>
      )}
    </div>
  )
}

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const loc = useLocation()
  const { can, user, activeParkId } = useAuth()
  const counts = useCounts(can('approval', 'VIEW'))
  const personal = ['/approval', '/notification', '/system', '/audit', '/data'].includes(loc.pathname)
  const detail = loc.pathname.startsWith('/projects/')
  const main = useRef<HTMLElement>(null)
  const compact = collapsed && !mobileOpen

  // 按权限过滤菜单（仅隐藏，真实边界由后端控制）
  const visibleNav = useMemo(
    () => NAV_ITEMS.filter((n) => !n.perm || can(n.perm[0], n.perm[1])),
    [can],
  )

  // 路由切换时收起移动端抽屉
  useEffect(() => {
    setMobileOpen(false)
    main.current?.scrollTo(0, 0)
  }, [loc.pathname])

  useEffect(() => {
    if (!mobileOpen) return
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') setMobileOpen(false) }
    const wide = window.matchMedia('(min-width: 1024px)')
    const onWide = () => { if (wide.matches) setMobileOpen(false) }
    wide.addEventListener('change', onWide)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('keydown', close)
      wide.removeEventListener('change', onWide)
    }
  }, [mobileOpen])

  const sidebar = (
    <aside
      className={cx(
        'flex h-full flex-col border-r border-white/8 bg-nav-base transition-[width] duration-300',
        compact ? 'w-[72px]' : 'w-[252px] lg:w-[228px]',
      )}
    >
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-white/8 px-[18px]">
        <img src="/brand/mark.png" alt="园智汇 ParkOS" className="h-9 w-9 rounded-xl shadow-glow-brand" />
        {!compact && (
          <p className="whitespace-nowrap text-lg font-semibold text-white">
            园智汇 <span className="ml-1 font-num text-sm font-medium text-brand-300">ParkOS</span>
          </p>
        )}
        {mobileOpen && <button aria-label="关闭导航" className="ml-auto p-1" onClick={() => setMobileOpen(false)}><X size={16} /></button>}
      </div>

      <SideNavigation key={user?.id} account={String(user?.id)} items={visibleNav} counts={counts}
        compact={compact} close={() => setMobileOpen(false)} />

      <button
        onClick={() => setCollapsed((v) => !v)}
        className="hidden h-12 shrink-0 items-center justify-center gap-3 border-t border-white/8 px-5 text-slate-500 transition hover:bg-white/5 hover:text-slate-300 lg:flex"
        aria-label={collapsed ? '展开导航' : '收起导航'}
        title={collapsed ? '展开导航' : '收起导航'}
      >
        {collapsed ? <PanelLeftOpen size={17} /> : (
          <><PanelLeftClose size={17} /><span className="mr-auto text-xs">收起导航</span><span className="font-num text-xs">v{version}</span></>
        )}
      </button>
    </aside>
  )

  return (
    <div className="workspace flex h-dvh overflow-hidden text-slate-200">
      {mobileOpen && (
        <button aria-label="关闭遮罩" className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)} />
      )}
      <div className={cx('lg:relative lg:z-20 lg:block', mobileOpen ? 'fixed inset-y-0 left-0 z-50' : 'hidden')}>
        {sidebar}
      </div>

      <div className="relative flex min-w-0 flex-1 flex-col">
        {/* 顶栏 */}
        <header className="relative z-40 flex h-16 shrink-0 items-center gap-3 border-b border-white/8 bg-nav-base/90 px-4 backdrop-blur-xl lg:gap-6 lg:px-6">
          <button aria-label="打开导航" onClick={() => setMobileOpen(true)} className="py-2 text-slate-300 lg:hidden">
            <Menu size={20} />
          </button>
          {personal || detail ? (
            <span className="flex shrink-0 items-center gap-2 text-[13px] text-slate-300">
              <MapPin size={16} className="text-brand-400" />{detail ? '当前项目' : '账号权限范围'}
            </span>
          ) : <ParkSwitcher />}
          <ModuleSearch items={visibleNav} canAsk={can('ai', 'VIEW') && can('ai', 'AI')} />
          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-4">
            {can('ai', 'VIEW') && (
              <NavLink to="/ai" className="hidden items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] text-ai-light hover:bg-ai/12 sm:flex">
                <Sparkles size={16} /> AI 智能体
              </NavLink>
            )}
            <NotifyBell count={counts['/notification']} />
            <div className="hidden h-5 w-px bg-white/10 sm:block" />
            <UserMenu />
          </div>
        </header>

        <main ref={main} className="relative min-w-0 flex-1 overflow-y-auto px-4 py-5 lg:p-6">
          {/* 页面按路由拆包：首次进入某页时在正文区显示加载占位，侧边栏与顶栏保持不动 */}
          <Suspense fallback={<Loading text="页面加载中…" />}>
            <Outlet key={loc.pathname === '/operating' ? 'operating' : activeParkId ?? 'all'} />
          </Suspense>
        </main>
      </div>

      <Toasts />
    </div>
  )
}

export { X }
