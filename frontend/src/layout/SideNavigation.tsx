import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, History, Search, Star } from 'lucide-react'
import { cx } from '@/components/ui'
import { findNav, NAV_GROUPS, type NavItem } from '@/config/nav'

export function matchesModule(item: NavItem, query: string) {
  return [item.label, item.desc, item.group].some(s => s?.toLowerCase().includes(query.trim().toLowerCase()))
}

// 每个账户只保留模块路径，不记录项目编号、搜索内容或业务数据。
function useSavedList(key: string) {
  const [list, setList] = useState<string[]>(() => {
    try {
      const data = JSON.parse(localStorage.getItem(key) || '[]')
      if (Array.isArray(data)) return data.filter(v => typeof v === 'string')
    } catch { /* 浏览器禁用存储时仍可使用当前会话 */ }
    return []
  })
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(list)) } catch { /* 仅在内存中保留 */ }
  }, [key, list])
  return [list, setList] as const
}

type Mode = '全部' | '收藏' | '最近'
const toggle = (list: string[], key: string) =>
  list.includes(key) ? list.filter(v => v !== key) : [key, ...list]

export function SideNavigation({ account, items, compact, close, counts }: {
  account: string
  items: NavItem[]
  compact: boolean
  close: () => void
  counts: Record<string, number>
}) {
  const prefix = 'parkos.nav.' + account
  const [stars, setStars] = useSavedList(prefix + '.stars')
  const [recent, setRecent] = useSavedList(prefix + '.recent')
  const [folded, setFolded] = useSavedList(prefix + '.folded')
  const [mode, setMode] = useState<Mode>('全部')
  const [query, setQuery] = useState('')
  const { pathname } = useLocation()
  const current = findNav(pathname)
  const menu = useRef<HTMLElement>(null)
  const [more, setMore] = useState(false)
  useEffect(() => {
    const node = menu.current!
    const update = () => setMore(node.scrollHeight - node.scrollTop > node.clientHeight + 8)
    const observer = new ResizeObserver(update)
    observer.observe(node)
    update()
    node.addEventListener('scroll', update)
    return () => {
      observer.disconnect()
      node.removeEventListener('scroll', update)
    }
  }, [items, compact, mode, folded, query])
  const active = items.find(n => n.path === current?.path)
  useEffect(() => {
    if (!active) return
    setRecent(prev => [active.path, ...prev.filter(p => p !== active.path)].slice(0, 5))
    setFolded(prev => prev.filter(g => g !== active.group))
    setQuery('')
  }, [active, pathname])
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      menu.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' })
    })
    return () => cancelAnimationFrame(id)
  }, [pathname, compact, mode, folded, recent])

  const sections = NAV_GROUPS.filter(g => items.some(n => n.group === g))
  const foldedAny = sections.some(g => folded.includes(g))
  const saved = (paths: string[]) => paths.flatMap(path => items.filter(n => n.path === path))
  const searching = !compact && !!query.trim()
  const grouped = compact || (!searching && mode === '全部')
  const quick = searching ? items.filter(n => matchesModule(n, query)) : saved(mode === '收藏' ? stars : recent)

  function row(n: NavItem) {
    const Icon = n.icon
    const selected = active === n
    const starred = stars.includes(n.path)
    const count = counts[n.path]
    return (
      <div key={n.path} className="group relative">
        <NavLink to={n.path} aria-label={n.label} title={compact ? n.label : n.desc}
          onClick={() => { setQuery(''); close() }}
          className={cx('relative flex h-10 items-center gap-2.5 rounded-lg px-3 transition-colors lg:h-9',
            compact ? 'justify-center' : 'pr-8',
            selected ? 'bg-gradient-to-r from-brand-500/30 to-brand-500/10 text-brand-200'
              : 'text-slate-300 hover:bg-white/6 hover:text-white')}>
          {selected && <span className="absolute left-0 h-5 w-[3px] rounded-r bg-brand-400" />}
          <Icon size={16} className={cx('shrink-0', selected ? 'text-brand-300' : 'text-slate-400')} />
          {!compact && <span className="truncate text-[13px] font-medium">{n.label}</span>}
          {count > 0 && <span aria-hidden className={cx('rounded-full bg-brand-500/20 px-1.5 font-num text-[11px] text-brand-200',
            compact ? 'absolute right-0 top-0 bg-brand-700 text-white' : 'ml-auto')}>{count > 99 ? '99+' : count}</span>}
        </NavLink>
        {!compact && (
          <button type="button" title={starred ? '取消收藏' : '加入收藏'} aria-pressed={starred}
            aria-label={(starred ? '取消收藏' : '收藏') + n.label}
            onClick={() => setStars(prev => toggle(prev, n.path))}
            className={cx('absolute right-0 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg hover:bg-white/10',
              starred ? 'text-amber-300' : 'text-slate-500 hover:text-amber-200 focus-visible:opacity-100 lg:opacity-0 lg:group-hover:opacity-100')}>
            <Star size={14} fill={starred ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>
    )
  }

  return (
    <>
      {!compact && <div className="shrink-0 px-3 pb-1 pt-3">
        <label className="relative mb-2 block lg:hidden">
          <Search size={14} className="absolute left-3 top-3 text-slate-400" />
          <input type="search" value={query} onChange={e => setQuery(e.target.value)}
            aria-label="搜索菜单" placeholder="搜索菜单"
            className="w-full rounded-lg border border-white/10 bg-white/5 py-2 pl-9 pr-2 text-sm" />
        </label>
        <div className="flex rounded-lg border border-white/10 bg-nav-deep p-0.5 text-xs">
          {(['全部', '收藏', '最近'] as const).map(key => (
            <button key={key} aria-pressed={!searching && mode === key}
              className={cx('flex flex-1 items-center justify-center gap-1 rounded-md py-2 lg:py-1.5',
                !searching && mode === key ? 'bg-brand-500/20 text-brand-200' : 'text-slate-400 hover:text-white')}
              onClick={() => { setMode(key); setQuery('') }}>
              {key === '收藏' && <Star size={12} />}{key === '最近' && <History size={12} />}
              {key}{key === '全部' && <span className="font-num text-[11px]">{items.length}</span>}
            </button>
          ))}
        </div>
        {grouped && <div className="flex items-center justify-between px-1 pt-2 text-[11px] text-slate-400">
          <span>{sections.length} 个分组</span>
          <button onClick={() => setFolded(foldedAny ? [] : [...sections])} className="hover:text-brand-200">
            {foldedAny ? '全部展开' : '全部折叠'}
          </button>
        </div>}
      </div>}
      <nav ref={menu} aria-label="功能导航" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 pb-3">
        {grouped ? sections.map(g => {
          const open = compact || !folded.includes(g)
          return (
            <div key={g} className={cx('pt-1', compact && 'mt-1 border-t border-white/10 first:border-none')}>
              {!compact && <button onClick={() => setFolded(prev => toggle(prev, g))} aria-expanded={open}
                className={cx('flex h-7 w-full items-center justify-between px-3 text-[11px] font-medium tracking-wider hover:text-slate-200',
                  active?.group === g ? 'text-brand-300' : 'text-slate-400')}>
                {g}<ChevronDown size={12} className={cx('transition-transform', !open && '-rotate-90')} />
              </button>}
              {open && items.filter(n => n.group === g).map(row)}
            </div>
          )
        }) : quick.length ? quick.map(row) : (
          <p className="px-3 py-5 text-xs leading-6 text-slate-400">
            {searching ? '没有匹配的功能' : mode === '收藏' ? '在「全部」中点击菜单右侧的星标，常用功能会出现在这里。' : '还没有访问记录'}
          </p>
        )}
      </nav>
      {!compact && grouped && more && (
        <button className="flex h-8 shrink-0 items-center justify-center gap-1 border-t border-white/5 bg-nav-base text-[11px] text-brand-300 hover:bg-white/5"
          onClick={() => menu.current?.scrollBy({ top: menu.current.clientHeight * .75 })}>
          更多功能 <ChevronDown size={13} />
        </button>
      )}
    </>
  )
}
