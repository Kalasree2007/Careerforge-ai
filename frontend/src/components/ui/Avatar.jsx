/**
 * Avatar — user image or initials fallback
 * sizes: xs(24) | sm(32) | md(40) | lg(48) | xl(64) | 2xl(96)
 */

const sizeMap = {
  xs:  { outer: 'w-6 h-6',   text: 'text-[10px]' },
  sm:  { outer: 'w-8 h-8',   text: 'text-xs' },
  md:  { outer: 'w-10 h-10', text: 'text-sm' },
  lg:  { outer: 'w-12 h-12', text: 'text-base' },
  xl:  { outer: 'w-16 h-16', text: 'text-xl' },
  '2xl': { outer: 'w-24 h-24', text: 'text-3xl' },
}

const gradients = [
  'from-blue-600 to-cyan-500',
  'from-cyan-500 to-blue-600',
  'from-emerald-500 to-teal-600',
  'from-orange-500 to-rose-600',
  'from-pink-500 to-purple-600',
  'from-yellow-500 to-orange-600',
]

function getGradient(name = '') {
  const idx = (name.charCodeAt(0) || 0) % gradients.length
  return gradients[idx]
}

export default function Avatar({
  src,
  name = '',
  size = 'md',
  status,      // 'online' | 'away' | 'offline'
  ring = false,
  className = '',
}) {
  const { outer, text } = sizeMap[size] || sizeMap.md
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('')

  const statusColors = {
    online:  'bg-emerald-500',
    away:    'bg-yellow-500',
    offline: 'bg-slate-500',
  }

  return (
    <div className={`relative shrink-0 ${className}`}>
      <div
        className={`
          ${outer} rounded-full overflow-hidden
          ${ring ? 'ring-2 ring-indigo-500/60 ring-offset-1 ring-offset-[#0a0a0f]' : ''}
        `}
      >
        {src ? (
          <img src={src} alt={name} className="w-full h-full object-cover" />
        ) : (
          <div className={`w-full h-full rounded-full bg-gradient-to-br ${getGradient(name)} flex items-center justify-center`}>
            <span className={`${text} font-semibold text-white leading-none`}>
              {initials || '?'}
            </span>
          </div>
        )}
      </div>

      {status && (
        <span
          className={`absolute bottom-0 right-0 block rounded-full border-2 border-[#0a0a0f]
                      ${statusColors[status] || statusColors.offline}
                      ${size === 'xs' || size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5'}`}
        />
      )}
    </div>
  )
}

/* ─── Avatar group (overlapping stack) ──────────────────────────────────── */
export function AvatarGroup({ users = [], max = 4, size = 'sm' }) {
  const visible = users.slice(0, max)
  const extra = users.length - max

  return (
    <div className="flex items-center">
      {visible.map((u, i) => (
        <div key={i} className="-ml-2 first:ml-0 ring-2 ring-[#0a0a0f] rounded-full">
          <Avatar src={u.avatar} name={u.name} size={size} />
        </div>
      ))}
      {extra > 0 && (
        <div className={`
          -ml-2 ring-2 ring-[#0a0a0f] rounded-full
          flex items-center justify-center
          bg-[#1e1e2e] text-[#5a7a9a] font-medium
          ${sizeMap[size]?.outer || 'w-8 h-8'}
          ${sizeMap[size]?.text || 'text-xs'}
        `}>
          +{extra}
        </div>
      )}
    </div>
  )
}
