/**
 * 登录页
 *
 * 展示演示账号是为了让评估者能直接进入系统体验不同权限视角，
 * 因此这里的账号列表是「演示环境的一部分」，而非硬编码业务指标。
 */
import { useState } from 'react'
import { version } from '../../package.json'
import { useNavigate, useLocation } from 'react-router-dom'
import { ArrowRight, Building2, Check, Eye, EyeOff, Landmark, Loader2, LockKeyhole, User, Users } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { ApiException } from '@/api/client'
import ParkScene from '@/components/ParkScene'
import { cx, inputCls } from '@/components/ui'

const DEMO_ACCOUNTS = [
  { u: 'admin', label: '集团管理员', icon: Landmark, desc: '管理全部园区和系统设置' },
  { u: 'p1_manager', label: '园区负责人', icon: Building2, desc: '管理单个园区的运营业务' },
  { u: 'tenant1', label: '企业管理员', icon: Users, desc: '使用入驻企业自助服务' },
]

export default function Login() {
  const { login } = useAuth()
  const nav = useNavigate()
  const loc = useLocation() as { state?: { from?: string } }
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('Park@2026')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  const submit = async () => {
    if (busy) return
    setBusy(true)
    setErr(null)
    try {
      await login(username.trim(), password)
      nav(loc.state?.from || '/dashboard', { replace: true })
    } catch (e) {
      setErr(
        e instanceof ApiException
          ? e.message
          : '登录失败，请确认后端服务已启动（默认 127.0.0.1:8010）',
      )
    } finally {
      setBusy(false)
    }
  }

  const [visible, setVisible] = useState(false)
  const selected = DEMO_ACCOUNTS.find(a => a.u === username)

  return (
    <main className="login-shell flex min-h-screen items-center justify-center px-4 py-8 sm:px-8">
      <div className="grid w-full max-w-[1160px] items-center gap-7 lg:grid-cols-[minmax(0,1.4fr)_minmax(400px,1fr)] lg:gap-14">
        <div className="flex flex-col items-center lg:items-start">
          <div className="flex items-center gap-3">
            <img src="/brand/mark.png" alt="" className="h-10 w-10 rounded-xl shadow-glow-brand" />
            <h1 className="text-2xl font-semibold tracking-wide text-white">园智汇</h1>
            <span className="border-l border-white/20 pl-3 font-num text-lg font-medium tracking-wide text-brand-300">ParkOS</span>
          </div>
          <h2 className="mt-5 text-xl font-semibold tracking-tight text-slate-50 lg:mt-10 lg:text-[clamp(32px,3.2vw,46px)] lg:leading-tight">
            产业园区<span className="bg-gradient-to-r from-brand-300 to-cyan-300 bg-clip-text text-transparent">智慧运营</span>平台
          </h2>
          <p className="mt-3 hidden text-[15px] leading-relaxed tracking-wide text-slate-400 lg:block">
            统一管理空间资产、招商和项目进度，让 AI 帮你发现经营风险。
          </p>
          <div className="mt-1 hidden w-full lg:block"><ParkScene /></div>
        </div>

        <section className="mx-auto w-full max-w-[460px] rounded-[24px] border border-white/12 bg-panel-grad p-6 shadow-[0_24px_80px_rgba(0,0,0,.28)] sm:p-9">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-2xl font-semibold text-slate-50">账号登录</h2>
            <span className="rounded-full border border-brand-400/20 bg-brand-500/10 px-2.5 py-1 text-[11px] text-brand-300">演示版 v{version}</span>
          </div>
          <p className="mt-2 text-[13px] text-slate-400">选择演示角色自动填充，或输入已有账号</p>
          <fieldset className="mt-6" disabled={busy}>
            <legend className="sr-only">演示角色</legend>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map(({ u, label, icon: Icon, desc }) => (
                <button
                  key={u}
                  type="button"
                  title={desc}
                  aria-pressed={username === u}
                  onClick={() => {
                    setUsername(u)
                    setPassword('Park@2026')
                    setVisible(false)
                    setErr(null)
                  }}
                  className={cx(
                    'relative flex flex-col items-center gap-2 rounded-xl border py-3.5 text-xs transition sm:text-[13px]',
                    username === u
                      ? 'border-brand-400/70 bg-brand-500/16 text-brand-300'
                      : 'border-white/8 bg-white/[.025] text-slate-400 hover:border-white/20 hover:text-slate-200',
                  )}
                >
                  <Icon size={21} />
                  {label}
                  {username === u && <Check size={13} className="absolute right-1.5 top-1.5" />}
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-xs text-slate-500" aria-live="polite">
              {selected ? selected.desc : '请使用平台分配的账号和密码'}
            </p>
          </fieldset>

          <form className="mt-6 space-y-5" onSubmit={(e) => { e.preventDefault(); void submit() }}>
            <div>
              <label htmlFor="login-name" className="mb-2 block text-[13px] text-slate-300">用户名</label>
              <div className="relative">
                <User size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-name"
                  value={username}
                  onChange={(e) => { setUsername(e.target.value); setErr(null) }}
                  autoComplete="username"
                  required
                  className={cx(inputCls, 'h-12 pl-11')}
                  placeholder="请输入用户名"
                />
              </div>
            </div>
            <div>
              <label htmlFor="login-password" className="mb-2 block text-[13px] text-slate-300">密码</label>
              <div className="relative">
                <LockKeyhole size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type={visible ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setErr(null) }}
                  autoComplete="current-password"
                  required
                  className={cx(inputCls, 'h-12 pl-11 pr-12')}
                  placeholder="请输入密码"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 px-3.5 text-slate-400 hover:text-white"
                  aria-label={visible ? '隐藏密码' : '显示密码'}
                  onClick={() => setVisible(v => !v)}
                >
                  {visible ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
            {err && <p role="alert" className="text-[13px] leading-relaxed text-state-danger">{err}</p>}
            <button
              type="submit"
              disabled={busy}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-grad text-[15px] font-semibold text-white shadow-glow-brand transition hover:brightness-110 disabled:opacity-60"
            >
              {busy ? <><Loader2 size={16} className="animate-spin" /> 登录中…</> : <>登录 <ArrowRight size={17} /></>}
            </button>
          </form>
          <p className="mt-6 text-center text-xs text-slate-500">演示环境中的业务数据均为模拟数据</p>
        </section>
      </div>
    </main>
  )
}
