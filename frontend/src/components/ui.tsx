/** 全站通用展示组件。指标与状态由调用页面提供。 */
import { useEffect, useRef, type ReactNode, type CSSProperties } from 'react'
import { AlertTriangle, Inbox, Loader2, RefreshCw } from 'lucide-react'
import type { ApiException } from '@/api/client'

export const cx = (...parts: (string | false | null | undefined)[]) =>
  parts.filter(Boolean).join(' ')

/**
 * 统一色调词表（全站组件的单一数据源）。
 *
 * 历史坑：KpiCard 之前只接受 'risk'、ProgressBar 只接受 'danger'，
 * 二者语义相同却互不兼容，导致「同一个 tone 变量喂给两个组件」时编译失败。
 * 现在统一为 Tone，danger ≡ risk（同色），info/muted 仅作弱化标签用。
 */
export const TONES = [
  'brand',
  'ai',
  'ok',
  'warn',
  'risk',
  'danger',
  'info',
  'muted',
] as const
export type Tone = (typeof TONES)[number]

// ================================================================ 面板
export function Panel({
  children,
  className = '',
  title,
  subtitle,
  extra,
  icon,
  padded = true,
  style,
}: {
  children?: ReactNode
  className?: string
  title?: ReactNode
  subtitle?: ReactNode
  extra?: ReactNode
  icon?: ReactNode
  padded?: boolean
  style?: CSSProperties
}) {
  return (
    <section
      className={cx(
        'relative min-w-0 rounded-card border border-white/8 bg-panel-grad',
        'shadow-glass',
        className,
      )}
      style={style}
    >
      {(title || extra) && (
        <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-white/6 px-4 py-4 sm:px-5">
          <div className="flex min-w-0 items-start gap-2.5">
            {icon && <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center text-brand-400">{icon}</span>}
            <div className="min-w-0">
              <h3 className="text-[15px] font-semibold text-slate-100">{title}</h3>
              {subtitle && (
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{subtitle}</p>
              )}
            </div>
          </div>
          {extra && <div className="max-w-full">{extra}</div>}
        </header>
      )}
      <div className={padded ? 'p-4 sm:p-5' : ''}>{children}</div>
    </section>
  )
}

// ================================================================ KPI 卡
export function KpiCard({
  label,
  value,
  unit,
  delta,
  deltaLabel,
  hint,
  explain,
  tone = 'brand',
  icon,
  loading,
}: {
  label: string
  value: ReactNode
  unit?: string
  /** 环比/同比数值；正负号决定配色（涨红跌绿，符合国内业务语境） */
  delta?: number | null
  deltaLabel?: string
  hint?: ReactNode
  /** 悬停才显示的口径说明：卡片上只留一句人话，算法藏在提示里 */
  explain?: string
  tone?: Tone
  icon?: ReactNode
  loading?: boolean
}) {
  const toneText: Record<string, string> = {
    brand: 'text-slate-50',
    ai: 'text-ai-light',
    ok: 'text-state-ok',
    warn: 'text-state-warn',
    risk: 'text-state-danger',
    danger: 'text-state-danger',
    info: 'text-brand-300',
    muted: 'text-slate-300',
  }

  const text = typeof value === 'string' || typeof value === 'number' ? String(value) : ''
  const suffix = unit === '元' && /[万亿]$/.test(text) ? text.slice(-1) : ''

  return (
    <div
      className="metric relative h-full min-w-0 rounded-card border border-white/8 bg-panel-grad p-3.5 shadow-glass sm:p-4"
      title={explain}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="text-[13px] font-medium text-slate-400">{label}</span>
        {icon && <span className={cx('shrink-0', tone === 'brand' ? 'text-brand-400' : toneText[tone])}>{icon}</span>}
      </div>
      <div className="mt-2.5 flex flex-wrap items-baseline gap-x-1">
        {loading ? (
          <span className="inline-block h-8 w-20 animate-shimmer rounded bg-white/8 bg-[length:200%_100%]" />
        ) : (
          <>
            <span
              className={cx('metric-value font-num font-semibold', toneText[tone])}
              data-long={text.length - suffix.length >= 6}
            >
              {suffix ? text.slice(0, -1).trim() : value}
            </span>
            {unit && <span className="whitespace-nowrap text-xs text-slate-400">{suffix}{unit}</span>}
          </>
        )}
      </div>
      {(delta != null || hint) && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
          {delta !== undefined && delta !== null && (
            <span
              className={cx(
                'rounded px-1.5 py-0.5 font-num font-medium',
                delta > 0
                  ? 'bg-state-danger/12 text-state-danger'
                  : delta < 0
                    ? 'bg-state-ok/12 text-state-ok'
                    : 'bg-white/8 text-slate-400',
              )}
            >
              {delta > 0 ? '+' : ''}
              {delta}%{deltaLabel ? ` ${deltaLabel}` : ''}
            </span>
          )}
          {hint && <span className="leading-snug text-slate-500">{hint}</span>}
        </div>
      )}
    </div>
  )
}

/**
 * 术语注解：术语照留（专业感与答辩深度不丢），白话解释悬停才出现。
 *
 * 为什么不做成常显：界面上「口径」「净经营贡献」这类词一多，非专业读者会卡住；
 * 但全改成大白话又会让懂行的人觉得不严谨。折中就是——字面上保留行业说法，
 * 鼠标移上去给一句人话。虚线底纹是「这里有解释」的可见提示，否则没人会去悬停。
 */
export function Term({ children, explain }: { children: ReactNode; explain: ReactNode }) {
  return (
    <span className="group/term relative inline-block cursor-help border-b border-dashed border-slate-500/50 leading-tight">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-0 z-30 mb-1.5 hidden w-64 rounded-lg border border-white/12 bg-[#0A1628] px-3 py-2 text-[11px] font-normal leading-relaxed text-slate-300 shadow-xl group-hover/term:block"
      >
        {explain}
      </span>
    </span>
  )
}

// ================================================================ 状态三态
export function Loading({ text = '加载中…', inline }: { text?: string; inline?: boolean }) {
  return (
    <div
      className={cx(
        'flex items-center justify-center gap-2 text-slate-400',
        inline ? 'py-6' : 'py-16',
      )}
    >
      <Loader2 size={16} className="animate-spin" />
      <span className="text-sm">{text}</span>
    </div>
  )
}

export function EmptyState({
  text = '暂无数据',
  hint,
  action,
}: {
  text?: string
  hint?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-14 text-center">
      <Inbox size={30} className="text-slate-600" />
      <p className="text-sm text-slate-400">{text}</p>
      {hint && <p className="max-w-md text-xs text-slate-500">{hint}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}

/**
 * 错误态：显式区分「字段权限不足 / 数据不足 / 服务异常」，
 * 并把后端的 error.type 与 message 原样展示，便于定位而非掩盖问题。
 */
export function ErrorState({
  error,
  onRetry,
}: {
  error: ApiException | null
  onRetry?: () => void
}) {
  if (!error) return null
  const isPerm = error.code === 403 || error.type === 'FORBIDDEN'
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
      <AlertTriangle size={28} className={isPerm ? 'text-state-warn' : 'text-state-danger'} />
      <p className="text-sm font-medium text-slate-200">
        {isPerm ? '没有访问权限' : '数据加载失败'}
      </p>
      <p className="max-w-lg text-xs leading-relaxed text-slate-400">{error.message}</p>
      <p className="font-num text-[11px] text-slate-600">
        {error.type}
        {error.code ? ` · ${error.code}` : ''}
        {error.path ? ` · ${error.path}` : ''}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/5 px-3 py-1.5 text-xs text-slate-200 transition hover:border-brand-400/50 hover:bg-brand-500/12"
        >
          <RefreshCw size={13} /> 重新加载
        </button>
      )}
    </div>
  )
}

// ================================================================ 标签 / 徽标
const TONE_MAP: Record<string, string> = {
  ok: 'bg-state-ok/12 text-state-ok border-state-ok/25',
  info: 'bg-brand-500/14 text-brand-300 border-brand-500/30',
  warn: 'bg-state-warn/12 text-state-warn border-state-warn/25',
  risk: 'bg-state-risk/14 text-state-risk border-state-risk/28',
  danger: 'bg-state-danger/14 text-state-danger border-state-danger/28',
  ai: 'bg-ai/16 text-ai-light border-ai/32',
  muted: 'bg-white/6 text-slate-400 border-white/10',
}

export function Tag({
  children,
  tone = 'muted',
  className = '',
}: {
  children: ReactNode
  tone?: keyof typeof TONE_MAP | string
  className?: string
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[11px] font-medium',
        TONE_MAP[tone] ?? TONE_MAP.muted,
        className,
      )}
    >
      {children}
    </span>
  )
}

/** 演示数据水印：所有模拟数据必须显式标注（需求文档硬性要求） */
export function DemoBadge({ className = '' }: { className?: string }) {
  return (
    <span
      className={cx(
        'inline-flex shrink-0 items-center rounded-md border border-state-warn/20 bg-state-warn/8 px-2 py-0.5 text-[11px] font-medium text-state-warn',
        className,
      )}
      title="该平台当前运行于演示环境，数据为模拟生成"
    >
      演示数据
    </span>
  )
}

// ================================================================ 进度条
export function ProgressBar({
  value,
  max = 100,
  tone = 'brand',
  height = 6,
  showText,
}: {
  value: number | null | undefined
  max?: number
  tone?: Tone
  height?: number
  showText?: boolean
}) {
  const v = value ?? 0
  const pct = max > 0 ? Math.min(100, Math.max(0, (v / max) * 100)) : 0
  const bg: Record<string, string> = {
    brand: 'bg-brand-grad',
    ok: 'bg-state-ok',
    warn: 'bg-state-warn',
    risk: 'bg-state-danger',
    danger: 'bg-state-danger',
    ai: 'bg-ai-grad',
    info: 'bg-brand-500',
    muted: 'bg-white/30',
  }
  return (
    <div className="flex items-center gap-2">
      <div
        className="flex-1 overflow-hidden rounded-full bg-white/8"
        style={{ height }}
      >
        <div
          className={cx('h-full rounded-full transition-[width] duration-500', bg[tone] ?? bg.brand)}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showText && (
        <span className="w-11 shrink-0 text-right font-num text-xs text-slate-300">
          {value === null || value === undefined ? '—' : `${v.toFixed(1)}%`}
        </span>
      )}
    </div>
  )
}

/** 原生对话框负责限制键盘焦点，关闭时还原焦点到触发入口。 */
export function Overlay({ label, drawer = false, wide = false, onClose, children }: {
  label: string
  drawer?: boolean
  wide?: boolean
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} aria-label={label} aria-modal="true"
      onCancel={e => { e.preventDefault(); onClose() }}
      onClick={e => {
        if (e.target !== e.currentTarget) return
        const rect = e.currentTarget.getBoundingClientRect()
        if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) onClose()
      }}
      className={cx('park-overlay overflow-y-auto overscroll-contain border-white/10 bg-nav-panel text-slate-200 shadow-2xl',
        drawer ? 'm-0 ml-auto h-dvh max-h-none w-full max-w-md border-l'
          : wide ? 'm-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-6xl rounded-panel border'
          : 'm-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg rounded-panel border p-5')}>
      {children}
    </dialog>
  )
}

export function Pagination({ page, pages, onChange, total }: {
  page: number
  pages: number
  total?: number
  onChange: (page: number) => void
}) {
  if (!(pages > 1)) return null
  const jump = (field: HTMLInputElement) => {
    const n = Number(field.value)
    field.value = String(page)
    if (Number.isInteger(n) && n >= 1 && n <= pages && n !== page) onChange(n)
  }
  return (
    <div className="flex max-w-full flex-wrap items-center gap-2 text-xs text-slate-400">
      {total != null && <span className="mr-auto">共 {total} 条</span>}
      <Btn size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>上一页</Btn>
      <span className="inline-flex items-center gap-1.5 font-num">
        <input type="text" inputMode="numeric" key={page} aria-label="跳转页码"
          defaultValue={page} onFocus={e => e.target.select()}
          onKeyDown={e => {
            if (e.key === 'Enter') { e.preventDefault(); jump(e.currentTarget) }
            if (e.key === 'Escape') { e.currentTarget.value = String(page); e.currentTarget.blur() }
          }}
          onBlur={e => { e.target.value = String(page) }}
          className="w-11 rounded-md border border-white/10 bg-nav-deep/60 py-1 text-center text-slate-100" />
        / {pages}
      </span>
      <Btn size="sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>下一页</Btn>
    </div>
  )
}

// ================================================================ 表格
export function DataTable<T>({
  columns,
  rows,
  loading,
  error,
  onRetry,
  empty = '暂无数据',
  rowKey,
  onRowClick,
  compact,
}: {
  columns: {
    key: string
    title: ReactNode
    width?: number | string
    align?: 'left' | 'right' | 'center'
    render?: (row: T, index: number) => ReactNode
  }[]
  rows: T[] | null | undefined
  loading?: boolean
  error?: ApiException | null
  onRetry?: () => void
  empty?: ReactNode
  rowKey: (row: T, i: number) => string | number
  onRowClick?: (row: T) => void
  compact?: boolean
}) {
  if (loading) return <Loading />
  if (error) return <ErrorState error={error} onRetry={onRetry} />
  if (!rows || rows.length === 0) return <EmptyState text={typeof empty === 'string' ? empty : undefined} />

  const cellPad = compact ? 'px-3 py-2' : 'px-3.5 py-3.5'
  return (
    <div className="max-w-full overflow-x-auto overscroll-x-contain rounded-lg">
      <table className="w-full border-collapse text-[13px] tabular-nums"
        style={{ minWidth: columns.reduce((sum, c) => sum + (typeof c.width === 'number' ? c.width : compact ? 94 : 106), 0) }}>
        <thead className="bg-nav-deep/60">
          <tr className="border-b border-white/8">
            {columns.map((c) => (
              <th scope="col"
                key={c.key}
                style={{ width: c.width }}
                className={cx(
                  'whitespace-nowrap px-3.5 py-3 text-xs font-medium text-slate-400',
                  (!c.align || c.align === 'left') && 'text-left',
                  c.align === 'right' && 'text-right',
                  c.align === 'center' && 'text-center',
                )}
              >
                {c.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={rowKey(r, i)}
              tabIndex={onRowClick ? 0 : undefined}
              onKeyDown={onRowClick ? e => {
                if (e.currentTarget === e.target && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault()
                  onRowClick(r)
                }
              } : undefined}
              onClick={onRowClick ? () => onRowClick(r) : undefined}
              className={cx(
                'border-b border-white/5 transition-colors last:border-0',
                onRowClick
                  ? 'cursor-pointer focus-visible:-outline-offset-2 focus-visible:bg-brand-500/10 hover:bg-brand-500/[0.09]'
                  : 'hover:bg-white/[0.03]',
              )}
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={cx(
                    'align-middle text-slate-200',
                    cellPad,
                    c.align === 'right' && 'text-right font-num',
                    c.align === 'center' && 'text-center',
                  )}
                >
                  {c.render
                    ? c.render(r, i)
                    : ((r as Record<string, any>)[c.key] ?? '—')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ================================================================ 其他小组件
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  size = 'md',
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: ReactNode }[]
  size?: 'sm' | 'md'
}) {
  return (
    <div className="flex w-fit max-w-full flex-wrap gap-1 rounded-xl border border-white/8 bg-nav-deep/60 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cx(
            'whitespace-nowrap rounded-lg font-medium transition-colors',
            size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-[13px]',
            value === o.value
              ? 'bg-brand-500/22 text-brand-200 shadow-[inset_0_0_0_1px_rgba(83,153,255,0.27)]'
              : 'text-slate-400 hover:text-slate-200',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Field({
  label,
  children,
  hint,
}: {
  label: ReactNode
  children: ReactNode
  hint?: ReactNode
}) {
  return (
    <div className="min-w-0 space-y-1">
      <label className="block space-y-1.5">
        <span className="block text-xs font-medium text-slate-400">{label}</span>
        {children}
      </label>
      {hint && <p className="text-[11px] text-slate-500">{hint}</p>}
    </div>
  )
}

export const inputCls =
  'min-h-10 w-full min-w-0 rounded-lg border border-white/10 bg-nav-deep/55 px-3 py-2 text-sm text-slate-100 ' +
  'placeholder:text-slate-500 outline-none transition ' +
  'focus:border-brand-400/60 focus:bg-brand-500/[0.08] focus:ring-2 focus:ring-brand-500/18'

export function Btn({
  children,
  onClick,
  variant = 'default',
  disabled,
  loading,
  size = 'md',
  className = '',
  title,
  type = 'button',
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'default' | 'primary' | 'ai' | 'danger' | 'ghost'
  disabled?: boolean
  loading?: boolean
  size?: 'sm' | 'md'
  className?: string
  title?: string
  type?: 'button' | 'submit'
}) {
  const base =
    'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-all ' +
    'disabled:cursor-not-allowed disabled:opacity-45'
  const sizes = size === 'sm' ? 'min-h-8 px-2.5 py-1 text-xs' : 'min-h-9 px-3.5 py-2 text-[13px]'
  const variants: Record<string, string> = {
    default:
      'border border-white/12 bg-white/[0.06] text-slate-200 hover:border-brand-400/45 hover:bg-brand-500/12',
    primary:
      'bg-brand-grad text-white shadow-glow-brand hover:brightness-110 active:brightness-95',
    ai: 'bg-ai-grad text-white shadow-glow-ai hover:brightness-110 active:brightness-95',
    danger:
      'border border-state-danger/35 bg-state-danger/12 text-state-danger hover:bg-state-danger/20',
    ghost: 'text-slate-300 hover:bg-white/6 hover:text-white',
  }
  return (
    <button
      type={type}
      title={title}
      onClick={onClick}
      disabled={disabled || loading}
      aria-busy={loading}
      className={cx(base, sizes, variants[variant], className)}
    >
      {loading && <Loader2 size={13} className="animate-spin" />}
      {children}
    </button>
  )
}

/** 页面标题区 */
export function PageHeader({
  title,
  desc,
  extra,
  demo,
}: {
  title: ReactNode
  desc?: ReactNode
  extra?: ReactNode
  demo?: boolean
}) {
  return (
    <div className="page-heading grid min-w-0 items-center gap-x-3 gap-y-2">
      <div className="flex min-w-0 flex-wrap items-center gap-2.5">
        <h1 className="min-w-0 text-xl font-semibold text-slate-50 sm:text-[23px]">{title}</h1>
        {demo && <DemoBadge />}
      </div>
      {extra && <div className="page-actions flex max-w-full flex-wrap items-center gap-2">{extra}</div>}
      {desc && <p className="page-description max-w-3xl text-[13px] leading-relaxed text-slate-400">{desc}</p>}
    </div>
  )
}

/** 迷你统计行（用于面板内嵌摘要） */
export function StatLine({
  items,
}: {
  items: { label: string; value: ReactNode; tone?: string }[]
}) {
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-2">
      {items.map((it) => (
        <div key={it.label} className="flex items-baseline gap-1.5">
          <span className="text-xs text-slate-500">{it.label}</span>
          <span
            className={cx(
              'font-num text-sm font-semibold',
              it.tone ? `text-${it.tone}` : 'text-slate-200',
            )}
            style={it.tone ? { color: it.tone } : undefined}
          >
            {it.value}
          </span>
        </div>
      ))}
    </div>
  )
}
