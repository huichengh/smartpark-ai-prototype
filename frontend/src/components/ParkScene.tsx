/**
 * 登录页园区插画。用同一组斜轴绘制楼面、玻璃幕墙和道路，
 * 在不同屏幕密度下保持边缘清晰。场景不代表业务数据。
 */
const project = (x: number, y: number, z = 0) =>
  [400 + x - y, 139 + (x + y) * 0.41 - z] as const

function Block({ x, y, w, d, h, base = 0, glass = false, beacon = false }: {
  x: number; y: number; w: number; d: number; h: number
  base?: number; glass?: boolean; beacon?: boolean
}) {
  const [left, top] = project(x, y, base + h)
  const roof = `0,0 ${w},${w * .41} ${w-d},${(w+d) * .41} ${-d},${d * .41}`
  return (
    <g transform={`translate(${left} ${top})`} strokeLinejoin="round">
      {([1, -1] as const).map(side => {
        const width = side === 1 ? w : d
        const offset = side === 1 ? d : w
        return (
          <g key={side} transform={`translate(${-side * offset} ${offset * .41}) matrix(${side} .41 0 1 0 0)`}>
            <rect width={width} height={h} fill={glass ? side === 1 ? 'url(#day)' : 'url(#shade)' : '#0c2d63'} stroke="#458de8" />
            {glass && <>
              <rect width={width} height={h} fill="url(#windows)" />
              <path d={`M0 0V${h} M${width-1} 0V${h}`} stroke="#71e0ff" opacity=".8" />
              <path d={`M0 3H${width} M0 ${h-4}H${width}`} stroke="#8cfaff" strokeWidth="2"/>
              {h > 80 && <path d={`M0 ${h * .64}H${width}`} stroke="#89faff" strokeWidth="2" />}
            </>}
          </g>
        )
      })}
      <polygon points={roof} fill={glass ? 'url(#roof)' : '#103871'} stroke="#77dbff" strokeWidth="1.3" />
      {glass && <polygon points={roof} transform={`translate(${(w-d)*.1} ${(w+d)*.041}) scale(.8)`} fill="#11498f" stroke="#8effff" />}
      {beacon && (
        <g transform={`translate(${(w-d)*.5} ${(w+d)*.205})`}>
          <path d="M0 0v-32" stroke="#87faff" strokeDasharray="3 3" />
          <circle cy="-36" r="14" fill="url(#flare)" />
          <circle cy="-36" r="4" fill="white" stroke="#33e5ff" strokeWidth="2"/>
        </g>
      )}
    </g>
  )
}

const buildings = [
  [32, 32, 72, 44, 74], [128, 24, 48, 66, 112], [25, 111, 54, 65, 95],
  [202, 26, 74, 66, 54], [116, 112, 60, 64, 174], [24, 206, 78, 48, 45],
  [209, 124, 49, 64, 78], [121, 206, 50, 64, 100], [205, 220, 66, 42, 36],
]

export default function ParkScene() {
  return (
    <svg viewBox="0 0 800 450" aria-hidden="true" className="pointer-events-none w-full select-none">
      <defs>
        <linearGradient id="day" x2="0.35" y2="1">
          <stop stopColor="#54dfff"/><stop offset=".4" stopColor="#2883ee"/><stop offset="1" stopColor="#153776"/>
        </linearGradient>
        <linearGradient id="shade" x2="0" y2="1">
          <stop stopColor="#284eaf"/><stop offset="1" stopColor="#081e48"/>
        </linearGradient>
        <linearGradient id="roof">
          <stop stopColor="#339df4"/><stop offset="1" stopColor="#b2feff"/>
        </linearGradient>
        <radialGradient id="flare">
          <stop stopColor="#8dfeff"/><stop offset="1" stopColor="#0085ff" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="fade">
          <stop offset=".42" stopColor="white"/><stop offset="1" stopColor="white" stopOpacity="0"/>
        </radialGradient>
        <pattern id="windows" width="20" height="14" patternUnits="userSpaceOnUse">
          <path d="M0 0h20M0 7h20M0 0v14M10 0v14" stroke="#081e48" strokeWidth="1.5" opacity=".7"/>
          <path d="M2 3h6M12 10h6" stroke="#b8fbff" opacity=".55" strokeWidth="2"/>
        </pattern>
        <pattern id="roads" width="96" height="39.36" patternUnits="userSpaceOnUse">
          <path d="M0 19.68 48 0l48 19.68L48 39.36Z" stroke="#439aff" strokeWidth=".8" fill="none"/>
        </pattern>
        <mask id="floor"><ellipse cx="400" cy="262" rx="405" ry="184" fill="url(#fade)" /></mask>
      </defs>
      <ellipse cx="400" cy="245" rx="365" ry="190" fill="url(#flare)" opacity=".35"/>
      <g mask="url(#floor)">
        <rect width="800" height="450" fill="url(#roads)" opacity=".38"/>
        <path d="M-12 178 400 10 812 178 400 347Z M-10 381l334-137m153 0 334 137" fill="none" stroke="#36adff" strokeWidth="2"/>
        <ellipse cx="400" cy="262" rx="356" ry="155" stroke="#4c96ff" strokeDasharray="4 8" fill="none"/>
      </g>
      <Block x={0} y={0} w={300} d={300} h={6} base={-22}/>
      <Block x={0} y={0} w={300} d={300} h={12} base={-12}/>
      <g transform="matrix(1 .41 -1 .41 400 139)">
        <rect x="6" y="6" width="288" height="288" fill="url(#roads)" stroke="#36dcff" strokeWidth="3"/>
        <path d="M95 10v280M191 10v280M10 100h280M10 195h280" stroke="#78bbff" strokeWidth="3" strokeDasharray="4 4"/>
      </g>
      {buildings.map(([x, y, w, d, h], i) => (
        <g key={i}>
          <Block x={x - 5} y={y - 5} w={w + 10} d={d + 10} h={7}/>
          <Block x={x} y={y} w={w} d={d} h={h} base={7} glass beacon={i === 2 || i === 4 || i === 6}/>
          <Block x={x + w * .3} y={y + d * .3} w={w * .4} d={d * .4} h={6} base={h + 7}/>
        </g>
      ))}
      <g fill="none" stroke="#56dfff" strokeWidth="1.4">
        <path d="M123 283Q202 79 398 166Q562 114 698 265" opacity=".5" strokeDasharray="5 5" />
        <path d="M214 310Q351 98 585 326" opacity=".7"/>
      </g>
      {[[123,283],[214,310],[585,326],[698,265],[346,215],[549,168]].map(([x,y]) =>
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r="25" fill="url(#flare)" opacity=".85"/><circle r="3" fill="#fff"/>
        </g>
      )}
    </svg>
  )
}
