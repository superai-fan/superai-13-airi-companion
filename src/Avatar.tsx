import { useId } from 'react'
import type { CompanionEmotion } from './domain'

interface Props {
  look: number
  mood?: CompanionEmotion
  speaking?: boolean
  portrait?: boolean
  idle?: boolean
  beat?: number
}
const palettes = [
  ['#fffcff', '#dddfff', '#a3a8e6', '#6468ad', '#363667', '#a7ff48', '#60fff1', '#087595'],
  ['#b8edff', '#6099dc', '#394a93', '#282554', '#12132c', '#4bdcff', '#ebbbff', '#7238a7'],
  ['#fff2df', '#ffd1df', '#e694ba', '#9e5997', '#562e62', '#ffd068', '#ffd56f', '#a04159'],
]

export function Avatar({
  look,
  mood = 'happy',
  speaking = false,
  portrait = false,
  idle = false,
  beat = 0,
}: Props) {
  const uid = useId()
  const paint = (s: string) => `url(#${uid + s})`
  const [white, light, mid, shade, ink, neon, gem, deep] = palettes[look]
  const hair = paint('hair'),
    skin = paint('skin'),
    jacket = paint('jacket'),
    iris = paint('iris')
  const shy = mood === 'shy',
    wow = mood === 'excited',
    think = mood === 'thinking',
    sleep = mood === 'sleepy'
  const mirrored = (draw: (side: number) => React.ReactNode) =>
    [-1, 1].map((side) => (
      <g key={side} transform={side === 1 ? 'translate(600 0) scale(-1 1)' : undefined}>
        {draw(side)}
      </g>
    ))
  return (
    <svg
      aria-hidden="true"
      className={'avatar' + (idle ? ' idle' : '')}
      viewBox={portrait ? '118 64 364 335' : '0 0 600 550'}
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <linearGradient id={uid + 'hair'} x1=".33" y1="0" x2=".64" y2="1">
          <stop stopColor={white} />
          <stop offset=".28" stopColor={light} />
          <stop offset=".56" stopColor={mid} />
          <stop offset=".85" stopColor={shade} />
          <stop offset="1" stopColor={mid} />
        </linearGradient>
        <linearGradient id={uid + 'jacket'} x1="0" y1="0" x2=".4" y2="1">
          <stop stopColor="#595a80" />
          <stop offset=".3" stopColor="#2a2e49" />
          <stop offset="1" stopColor="#101121" />
        </linearGradient>
        <radialGradient id={uid + 'skin'} cx="50%" cy="66%" r="54%">
          <stop stopColor="#fff9ef" />
          <stop offset=".65" stopColor="#ffeae0" />
          <stop offset="1" stopColor="#f6a7ac" />
        </radialGradient>
        <linearGradient id={uid + 'iris'} x2="0" y2="1">
          <stop stopColor="#111338" />
          <stop offset=".4" stopColor={deep} />
          <stop offset=".88" stopColor={gem} />
          <stop offset="1" stopColor="#eafffd" />
        </linearGradient>
        <radialGradient id={uid + 'blush'}>
          <stop stopColor="#ff7285" stopOpacity={shy ? '.87' : '.48'} />
          <stop offset="1" stopColor="#ff7b97" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g stroke={ink} strokeWidth="1.5">
        <path fill={shade} d="M144 230Q99 407 163 522H456Q486 378 442 203Z" />
        {mirrored(() => (
          <g className="locks">
            <path
              fill={hair}
              d="M191 126C70 97 109 298 58 355Q44 374 13 368Q52 387 80 356Q57 389 12 403Q53 408 81 391C9 439 106 493 31 543Q80 530 82 485Q91 531 68 547C229 485 122 324 202 258Z"
            />
            <path
              fill={shade}
              stroke="none"
              d="M160 163C86 183 145 323 58 391Q93 369 108 347Q50 425 110 477Q86 417 143 365L132 468L193 286Z"
            />
            <path
              fill={light}
              stroke="none"
              d="M149 151C97 178 132 326 36 379C105 351 97 229 121 177Q136 153 149 151M123 316C104 403 23 397 85 494C36 397 130 420 123 316"
            />
            <path stroke={white} d="M159 133C62 160 148 299 24 350M99 380C25 447 127 453 43 527" />
            <path stroke={mid} strokeWidth="3" d="M124 347Q24 394 56 463M102 464Q125 504 82 539" />
          </g>
        ))}
        <path
          fill="#ffcfbf"
          stroke="#994e69"
          d="M264 284L259 360L184 394L300 505L416 394L341 360L336 284"
        />
        <path fill="#da7b89" stroke="none" d="M262 328L305 365L339 336V291H265Z" />
        <path fill="#151624" d="M260 339Q300 358 340 339L343 365Q300 388 257 365Z" />
        <path stroke={neon} d="M262 359Q300 376 338 359" />
        <path fill="#1c2035" d="M190 383L300 424L410 383L463 565H137Z" />
        <path fill={light} d="M214 408L300 438L386 408L355 555H245Z" />
        {mirrored(() => (
          <g>
            <path
              fill={jacket}
              stroke="#0b0d1b"
              strokeWidth="3"
              d="M256 345Q206 316 153 345L118 374L123 411Q79 422 81 465L50 560H264L281 489Z"
            />
            <path
              fill="#424663"
              stroke="none"
              d="M122 414L90 447L73 522L104 503L97 530L154 451L199 506L185 433Z"
            />
            <path stroke={mid} strokeWidth="3" d="M65 512L86 440L121 414L119 375" />
            <path
              fill="#121426"
              stroke="#08091a"
              strokeWidth="3"
              d="M250 348L207 341Q124 340 124 383L143 435L216 479L273 549L255 436Z"
            />
            <path
              fill={neon}
              stroke="none"
              d="M245 353L219 346Q157 365 177 387L245 425L258 499L273 541L253 408Z"
            />
            <path
              fill={jacket}
              stroke="#0e0c21"
              strokeWidth="3"
              d="M213 345Q148 353 170 381L239 418L253 500L271 548L219 488L141 448L110 375L154 340L193 333Z"
            />
            <path
              fill="#56597e"
              stroke="none"
              d="M195 339Q141 354 160 383L228 421L151 392L116 374L156 343Z"
            />
            <path stroke="#9eacd7" d="M114 375L166 401L222 423M243 496L231 438" />
            <path stroke={neon} strokeWidth="4" d="M109 469L95 502M117 474L108 495M122 378L148 391" />
            <circle fill="#0e1020" stroke="#9faac8" strokeWidth="3" cx="204" cy="435" r="8" />
            <path stroke="#0b0e1d" strokeWidth="7" d="M204 435Q196 455 208 527" />
            <path stroke={neon} strokeWidth="3" d="M203 435Q195 455 207 527" />
            <path fill="#b1bad1" d="M202 517L212 516L216 541L206 542Z" />
            <path stroke="#111225" strokeWidth="4" d="M168 548L155 473L131 448" />
          </g>
        ))}
        <path fill={neon} stroke="#171824" strokeWidth="4" d="M300 351L318 365L300 388L282 365Z" />
        <path
          fill="#fff"
          stroke="none"
          d="M300 354L304 363L314 365L304 368L300 381L296 368L286 365L296 363Z"
        />
        <path stroke={ink} strokeWidth="5" d="M300 438V550" />
        <path fill="#242944" d="M290 457H310L307 489H293Z" />
        <path stroke={neon} strokeWidth="4" d="M300 468V480" />
      </g>
      <g
        className="head-pose"
        style={{ transform: `rotate(${shy ? 6 : think ? -6 : sleep ? 4 : -2}deg)` }}
      >
        {mirrored(() => (
          <g stroke="#121326" strokeWidth="3">
            <path fill="#242640" d="M130 179Q123 84 143 17Q146 9 154 13L251 75Z" />
            <path fill="#4e5373" d="M134 149L147 22L240 78L222 93L156 55L149 139Z" />
            <path fill="#101228" d="M152 41L219 90L143 165Z" />
            <path fill={neon} stroke="none" d="M156 57L205 94L193 102L162 76L154 128L149 134Z" />
            <path stroke={white} strokeWidth="2" d="M129 143Q125 88 143 17L150 13L201 44" />
          </g>
        ))}
        <path
          fill={hair}
          stroke={ink}
          strokeWidth="2.5"
          d="M139 193C136 89 204 46 272 44Q295 36 320 45C434 48 480 147 455 243L449 322Q456 373 486 399Q447 397 419 358L426 384Q361 330 301 323Q183 340 156 395L166 354Q143 385 111 394Q155 309 139 193Z"
        />
        <path stroke={white} strokeWidth="3" d="M151 136Q185 42 283 45M321 45Q402 49 434 116" />
        <path
          fill={light}
          stroke={shade}
          strokeWidth="1.3"
          d="M291 59C294 7 367 -5 395 31Q332 5 302 66M298 53Q267 4 217 41Q267 20 287 63"
        />
        <path
          fill={skin}
          stroke="#a96075"
          strokeWidth="2"
          d="M175 183C180 237 184 275 219 297C242 312 281 333 300 334C319 333 360 312 381 297C416 275 420 237 425 183Q392 87 300 94Q198 90 175 183Z"
        />
        <path
          fill="#df8294"
          opacity=".44"
          d="M193 234L245 164L226 203Q269 188 281 164L286 196L324 146Q346 193 382 205L376 183L405 238L428 139L355 81L231 87L166 155Z"
        />
        {mirrored((side) => (
          <g>
            <ellipse cx="218" cy="264" rx="51" ry={shy ? 26 : 18} fill={paint('blush')} />
            <path stroke="#e78787" strokeWidth="1.3" d="M216 262l-3 6m10-7l-3 6m10-6l-3 6" />
            <path
              stroke="#855e7d"
              strokeWidth="3"
              d={
                wow
                  ? 'M205 182Q234 155 268 179'
                  : shy
                    ? 'M205 195Q237 197 267 181'
                    : 'M208 188Q234 175 267 191'
              }
            />
            {sleep || shy ? (
              <path
                stroke="#382137"
                strokeWidth="6"
                d={sleep ? 'M203 232Q229 255 264 237' : 'M202 237Q233 207 264 236'}
              />
            ) : (
              <g className={portrait ? '' : 'blink'}>
                <g transform={wow ? 'translate(0 -27) scale(1 1.12)' : undefined}>
                  <path fill="#fffcf9" d="M201 216Q230 190 257 215Q271 228 267 247Q243 263 213 250Z" />
                  <path fill="#c7badd" d="M202 217Q237 190 258 218Q215 208 212 240Z" />
                  <g transform={`translate(${think ? side * 6 : 0} ${think ? -4 : 0})`}>
                    <ellipse
                      cx="238"
                      cy="230"
                      rx="23"
                      ry="26"
                      fill={iris}
                      stroke="#1f2743"
                      strokeWidth="2.3"
                    />
                    <path stroke={gem} strokeWidth="3.5" d="M220 235Q223 249 237 251M247 248L255 241" />
                    <ellipse fill="#101630" cx="238" cy="227" rx="10" ry="17" />
                    <path fill={gem} d="M231 240Q238 246 246 240Q239 253 231 240" />
                    <circle fill="#fff" cx="227" cy="217" r="7.5" />
                    <circle fill={white} cx="249" cy="225" r="3.3" />
                    <path
                      fill="white"
                      d="M250 233L252 240L258 242L252 244L250 250L248 244L242 242L248 240Z"
                    />
                    <circle fill="white" cx="223" cy="240" r="2.5" />
                  </g>
                  <path
                    fill="#281b37"
                    d="M195 201L208 209L201 196L216 205Q254 190 269 229Q245 194 209 221L212 240Q205 234 202 221L191 211L202 214Z"
                  />
                  <path
                    stroke="#89485c"
                    strokeWidth="1.6"
                    d="M215 250L222 253M256 252L263 250M222 195Q249 187 260 208"
                  />
                </g>
              </g>
            )}
          </g>
        ))}
        <path stroke="#dc8b8c" strokeWidth="1.7" d="M298 266l-2 3" />
        <path fill="white" d="M293 264l3-2 7 2-6 1Z" />
        {speaking || wow || sleep ? (
          <ellipse
            cx="300"
            cy="295"
            rx={speaking ? 12 : 8}
            ry={speaking ? 4 + beat * 9 : 11}
            fill="#b6465c"
            stroke="#81394d"
            strokeWidth="2"
          />
        ) : think ? (
          <path stroke="#883f57" strokeWidth="2.5" d="M291 296Q300 292 309 295" />
        ) : shy ? (
          <path stroke="#883f57" strokeWidth="2.5" d="M287 294Q300 304 313 294" />
        ) : (
          <g>
            <path
              fill="#a43553"
              stroke="#87314a"
              strokeWidth="1.7"
              d="M277 286Q301 294 323 286Q303 325 277 286Z"
            />
            <path fill="#ff8897" d="M285 294Q299 290 316 295Q303 309 285 294Z" />
            <path fill="white" d="M280 287Q302 293 320 287L316 291Q300 295 284 291Z" />
          </g>
        )}
        {mirrored(() => (
          <g>
            <path stroke="#14142a" strokeWidth="28" d="M158 209Q123 89 258 52" />
            <path stroke="#777eaa" strokeWidth="4" d="M146 159Q148 88 221 63" />
            <path
              fill="#181a2e"
              stroke="#0e1125"
              strokeWidth="3"
              d="M155 161L117 178L109 243L141 279L170 269L184 185Z"
            />
            <path fill="#464d6d" d="M132 172L118 181L114 238L129 254L125 228Z" />
            <path stroke={neon} strokeWidth="4" d="M140 188L133 228L143 249" />
            <path
              fill={hair}
              stroke={shade}
              strokeWidth="1.6"
              d="M203 105Q142 144 148 263C155 323 140 375 116 392Q172 368 179 310Q180 364 154 391Q194 378 201 317Q199 374 232 407Q211 354 218 323Q193 218 220 161Z"
            />
            <path
              fill={light}
              d="M182 182Q155 307 186 346Q167 288 191 217Q178 317 216 373Q198 300 208 221L221 151Z"
            />
            <path
              stroke={white}
              strokeWidth="2.5"
              d="M172 174C147 233 186 304 139 357M194 226Q180 292 211 339"
            />
            <path fill={white} d="M165 213L162 242L168 234L171 209L176 204L177 185Z" />
            <path stroke={shade} d="M164 323Q174 285 164 238M221 347Q193 254 222 193" />
          </g>
        ))}
        <g stroke={shade} strokeWidth="1.25" fill={hair}>
          <path d="M285 53Q210 43 174 116Q149 155 161 221Q169 200 197 188L189 212Q235 183 257 153L246 190Q274 176 302 128" />
          <path d="M303 57Q352 30 404 91Q459 144 422 225Q415 204 387 183L396 208Q341 183 331 151L337 175Q297 148 298 100" />
          <path d="M271 64C243 91 283 149 258 178Q281 168 286 146L287 200Q337 145 326 103Q339 160 379 181Q339 124 354 91Q339 53 301 53" />
        </g>
        <path
          fill={light}
          d="M196 152Q223 66 295 56Q316 46 361 70L390 122L328 104Q320 142 293 181L295 123L279 151L278 103L243 143L251 120L210 166L214 144Z"
        />
        <path
          fill={white}
          opacity=".78"
          d="M184 140Q197 99 250 74Q223 95 214 119L210 109L202 126L201 117ZM229 110L243 88L242 99Q273 76 283 77L271 88L283 85L263 99L265 94L257 104L254 97ZM283 91Q301 82 316 83L314 91L303 96L305 99L291 104L294 99L286 100ZM344 84Q387 91 402 119L387 110L390 119L372 104L374 113L353 98Z"
        />
        <path
          stroke={shade}
          strokeWidth="1.5"
          d="M283 59C241 88 235 153 198 182M302 63Q319 97 291 162M332 71Q353 167 409 191M270 78Q273 147 236 177M384 107Q411 165 426 175"
        />
        <path
          stroke={white}
          strokeWidth="2.2"
          d="M255 69Q204 94 180 173M318 74Q329 123 299 170M259 91Q251 142 217 162M368 85Q418 109 420 168"
        />
        <g transform="translate(402 154) rotate(27)">
          <rect x="-19" y="-12" width="48" height="23" rx="7" fill="#25223d" />
          <path stroke={neon} strokeWidth="4" d="M5-6l6 12M15-6l6 12" />
          <path
            fill={neon}
            stroke="#1d1c35"
            strokeWidth="3"
            d="M-14-24L-7-7L10 0L-7 7L-14 24L-21 7L-38 0L-21-7Z"
          />
          <path stroke="white" strokeWidth="3" d="M-14-12V8M-24 0H-7" />
        </g>
        <g stroke="#25223c" strokeWidth="6">
          <path d="M177 151l32-13M176 163l30-13" />
        </g>
        <path stroke={neon} strokeWidth="2" d="M177 151l24-10" />
        <path stroke="#1b1c32" strokeWidth="6" d="M132 249Q148 303 230 300" />
        <path stroke="#7883b3" strokeWidth="2" d="M131 249Q145 298 216 298" />
        <rect x="216" y="292" rx="7" width="33" height="15" fill="#232438" />
        <path stroke={neon} strokeWidth="3" d="M232 297h10" />
      </g>
    </svg>
  )
}
