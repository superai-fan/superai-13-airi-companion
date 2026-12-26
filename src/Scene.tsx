import { useId } from 'react'
import type { CompanionEmotion } from './domain'

// Reproducible window lights keep the skyline still during speech updates.
const rand = (i: number) => Math.abs(Math.sin(i * 38.73 + 8.62) * 20539) % 1
export function Skyline() {
  const uid = useId()
  return (
    <div className="scenery" aria-hidden="true">
      <svg viewBox="0 0 900 640" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id={uid + 'a'} x2="0" y2="1">
            <stop stopColor="#777ed7" />
            <stop offset="1" stopColor="#161c42" />
          </linearGradient>
          <pattern id={uid + 'b'} width="28" height="44" patternUnits="userSpaceOnUse">
            <path
              stroke="#a7dbff"
              strokeWidth="3"
              d="M3 3h3m4 0h3m3 0h3M3 10h3m10 0h3m4 0h3M3 24h3m4 0h3m3 0h3M3 31h3m10 0h3M10 38h3"
            />
            <path stroke="#e3a1ff" strokeWidth="2" d="M10 17h3m3 0h3m4 0h3M10 31h3m9 7h3" />
          </pattern>
          <linearGradient id={uid + 'c'} x2="0" y2="1">
            <stop stopColor="#b9caff" stopOpacity="0" />
            <stop offset="1" stopColor="#77bfff" />
          </linearGradient>
        </defs>
        {Array.from({ length: 150 }, (_, i) => (
          <circle
            key={i}
            cx={rand(i) * 900}
            cy={rand(i + 300) * 460}
            r={rand(i + 580) * 1.5}
            fill="white"
            opacity={rand(i + 120)}
          />
        ))}
        <path
          fill={`url(#${uid}a)`}
          opacity=".35"
          d="M0 415l90-32 30 4 50-27 95 32 355 4 50-31 28 13 100-46 102 52v200H0Z"
        />
        {[0, 1, 2].map((n) => (
          <g key={n} opacity={[0.4, 0.75, 1][n]}>
            {Array.from({ length: 32 }, (_, i) => {
              const y = 318 + n * 68 + rand(i + n * 49) * 130,
                w = 20 + rand(11 + i) * 39
              return (
                <g key={i} transform={`translate(${i * 31 - 18 * n} ${y})`}>
                  <path
                    d={`M0 290V0h6v-5h9v5h${w - 15}v290`}
                    fill={['#465390', '#202854', '#0f142d'][n]}
                  />
                  <rect
                    width={w - 4}
                    height="264"
                    x="2"
                    y="4"
                    fill={`url(#${uid}b)`}
                    opacity={rand(i + n) * 0.75}
                  />
                  {i % 3 === 0 && (
                    <path
                      d="M3 115V2h15m-7-6v-19"
                      stroke={i % 2 ? '#86dfff' : '#d3a1ff'}
                      strokeWidth="1.4"
                      opacity=".8"
                    />
                  )}
                </g>
              )
            })}
          </g>
        ))}
        <path
          fill="none"
          stroke={`url(#${uid}c)`}
          strokeWidth="1.5"
          d="M32 220L241 67M740 147l94-72M620 151l188-138M110 306l94-72"
        />
        {[
          ['206', '144'],
          ['679', '252'],
          ['137', '307'],
          ['738', '106'],
          ['172', '390'],
          ['765', '394'],
          ['296', '87'],
        ].map(([x, y], i) => (
          <path
            key={x}
            className="twinkle"
            style={{ animationDelay: `-${i * 0.63}s` }}
            transform={`translate(${x} ${y}) scale(${i % 2 ? 0.55 : 1})`}
            fill="#efffff"
            d="M0-13Q1-1 9 0Q1 1 0 13Q-1 1-9 0Q-1-1 0-13"
          />
        ))}
      </svg>
      <div className="halo" />
      <div className="horizon" />
    </div>
  )
}

export function Face({ mood }: { mood: CompanionEmotion }) {
  const id = useId()
  const shy = mood === 'shy',
    sleep = mood === 'sleepy',
    wow = mood === 'excited',
    think = mood === 'thinking'
  return (
    <svg className="face" viewBox="0 0 32 32" aria-hidden="true">
      <radialGradient id={id} cx="42%" cy="20%" r="82%">
        <stop stopColor={shy ? '#ffe4cb' : '#fff6a0'} />
        <stop offset=".67" stopColor={shy ? '#ffb486' : '#ffcf41'} />
        <stop offset="1" stopColor={shy ? '#ff7973' : '#ff9523'} />
      </radialGradient>
      <circle cx="16" cy="16" r="14" fill={`url(#${id})`} />
      <g stroke="#60341e" strokeWidth="2.3" strokeLinecap="round" fill="none">
        {shy || sleep ? (
          <path d="M7 14q3 3 6 0m6 0q3 3 6 0" />
        ) : wow || think ? (
          <path strokeWidth="3.5" d={think ? 'M10 13v2m10-3v2' : 'M10 12v3m12-3v3'} />
        ) : (
          <path d="M7 14q3-6 6 0m6 0q3-6 6 0" />
        )}
        {wow || sleep ? (
          <ellipse cx="16" cy="22" rx="2" ry="3" fill="#60341e" />
        ) : (
          <path d={think ? 'M11 22l6-2' : shy ? 'M13 21q3 3 6 0' : 'M10 19q6 8 12 0'} />
        )}
        {think && <path d="M7 9l5 1m6-2l5-2" />}
      </g>
      {!think &&
        !sleep &&
        [7, 25].map((x) => (
          <ellipse key={x} cx={x} cy="18" rx="3.2" ry="2.1" opacity={shy ? 1 : 0.6} fill="#fd625c" />
        ))}
      {sleep && <path d="M20 5h8l-7 6h8" fill="none" stroke="#57b3ff" strokeWidth="3" />}
      {think && <path fill="#ffde61" stroke="#dc8125" d="M16 31q-5-4 0-7l7-2 4-6q4 1 1 9l-6 6z" />}
    </svg>
  )
}
