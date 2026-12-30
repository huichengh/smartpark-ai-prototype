import { useState } from 'react'
import { TrendingUp, Users } from 'lucide-react'
import { AXIS, Chart, lineOption } from './Charts'
import { EmptyState, Panel, Segmented } from './ui'

type FinanceMonth = {
  month: string
  receivable: number | null
  received: number | null
  arrears: number | null
}

const financeSeries = [
  { key: 'receivable', name: '应收', color: '#549AFF' },
  { key: 'received', name: '实收', color: '#35D5C1' },
  { key: 'arrears', name: '欠费', color: '#FFAF66' },
] as const

export function FinanceTrend({ rows }: { rows: FinanceMonth[] }) {
  const [period, setPeriod] = useState('12')
  const months = rows.slice(-Number(period))
  const option = lineOption({
    x: months.map(row => row.month),
    series: financeSeries.map(({ key, name, color }) => ({
      name,
      color,
      data: months.map(row => row[key] == null ? null : Number((row[key] / 10000).toFixed(2))),
    })),
    area: true,
  })

  return (
    <Panel
      icon={<TrendingUp size={17} />}
      title="应收与实收趋势"
      extra={rows.length > 6 && (
        <Segmented size="sm" value={period} onChange={setPeriod} options={[
          { value: '6', label: '近 6 月' },
          { value: '12', label: rows.length >= 12 ? '近 12 月' : '全部' },
        ]} />
      )}
    >
      <Chart
        height={240}
        empty={!months.length}
        option={{
          ...option,
          legend: {
            top: 0, right: 0,
            // 默认聚焦收款走势，点击图例可叠加量级较小的欠费曲线。
            selected: { 欠费: false },
            inactiveColor: '#7E91AF',
          },
          grid: { top: 44, bottom: 4, left: 0, right: 16 },
          xAxis: {
            ...AXIS, type: 'category', data: months.map(row => row.month),
            boundaryGap: false, splitLine: { show: false },
            axisLabel: { ...AXIS.axisLabel, margin: 14, formatter: (month: string) => month.slice(5) + '月' },
          },
          yAxis: {
            ...AXIS, type: 'value', scale: true, splitNumber: 4,
            name: '万元', nameGap: 22, nameTextStyle: { color: '#A4B3CA', align: 'right' },
          },
        }}
      />
    </Panel>
  )
}

type Status = { key: string; name: string; value: number }
const statusColors: Record<string, string> = {
  SETTLED: '#5195FF', POTENTIAL: '#37D2C2', GROWING: '#A18BFF', EXITED: '#FABC72',
}

export function EnterpriseMix({ rows }: { rows: Status[] }) {
  const total = rows.reduce((sum, row) => sum + row.value, 0)
  const data = [...rows].sort((a, b) => b.value - a.value).map(row => ({
    ...row, itemStyle: { color: statusColors[row.key] ?? '#8EA4C1' },
  }))
  return (
    <Panel title="企业构成" icon={<Users size={17} />} extra={<span className="flex h-[34px] items-center text-xs text-slate-500">按经营状态</span>}>
      {total === 0 ? <EmptyState text="当前没有企业记录" /> : (
        <div className="flex min-h-[240px] flex-wrap items-center justify-center gap-x-5 gap-y-3">
          <div className="relative min-w-[145px] max-w-[208px] flex-1">
            <Chart height={202} option={{
              tooltip: { trigger: 'item', formatter: '{b} · {c} 家 ({d}%)' },
              legend: { show: false },
              series: [{
                type: 'pie', data, radius: ['66%', '91%'],
                label: { show: false }, labelLine: { show: false },
                itemStyle: { borderColor: '#111E34', borderRadius: 5, borderWidth: 3 },
              }],
            }} />
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5">
              <strong className="font-num text-[28px] font-semibold text-white">{total}</strong>
              <span className="text-xs text-slate-400">企业总数</span>
            </div>
          </div>
          <ul className="min-w-[162px] flex-1 divide-y divide-white/6">
            {data.map(row => (
              <li key={row.key} className="flex items-center gap-2 py-3 text-xs text-slate-400">
                <span className="h-2 w-2 rounded-full" style={{ background: row.itemStyle.color }} />
                {row.name}
                <span className="ml-auto font-num text-sm font-semibold text-white">{row.value}</span>
                <span className="w-11 text-right font-num">{(row.value * 100 / total).toFixed(1)}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Panel>
  )
}
