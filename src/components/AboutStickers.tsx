import { useEffect, useRef, type ReactNode } from 'react'
import { bindSticker } from '../lib/stickerBoard'
import type { GithubPublic } from '../lib/githubPublic'
import { siteConfig } from '../data/siteConfig'

type StickerProps = {
  id: string
  kind: string
  x: number
  y: number
  scale: number
  rotation: number
  color?: string
  label: string
  children: ReactNode
}

function Sticker({ id, kind, x, y, scale, rotation, color, label, children }: StickerProps) {
  const rootRef = useRef<HTMLButtonElement>(null)
  const backRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const back = backRef.current
    if (!root || !back) return
    return bindSticker({ id, root, back, rotation })
  }, [id, rotation])

  return (
    <button
      ref={rootRef}
      type="button"
      className="st-at"
      style={{ left: `${x}%`, top: `${y}%` }}
      aria-label={`${label}. Drag to peel and stick it somewhere else.`}
    >
      <span
        className={`st st-${kind}`}
        style={{ ['--k' as string]: color, ['--s' as string]: scale, ['--rot' as string]: `${rotation}deg` }}
      >
        <span className="st-in">{children}</span>
        <span className="st-flap">
          <span ref={backRef} className="st-back" />
        </span>
      </span>
    </button>
  )
}

const SEAL = 'NORTH JAKARTA · INDONESIA · WIB · NORTH JAKARTA · INDONESIA · WIB · '

export function AboutStickers({ github }: { github: GithubPublic | null }) {
  return (
    <div className="st-field" role="group" aria-label="Profile stickers">
      <svg className="st-defs" aria-hidden="true">
        <filter id="st-silhouette" colorInterpolationFilters="sRGB">
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" />
        </filter>
        <filter id="st-paper" colorInterpolationFilters="sRGB">
          <feColorMatrix values="1 0 0 0 0  0.985 0 0 0 0  0.955 0 0 0 0  1 0 0 0 0" />
          <feComponentTransfer>
            <feFuncA type="table" tableValues="0 1 1" />
          </feComponentTransfer>
        </filter>
        <defs>
          <linearGradient id="st-pink" x2="0" y2="1">
            <stop offset="0" stopColor="#ffabd4" />
            <stop offset="0.33" stopColor="#ff8ccc" />
            <stop offset="0.66" stopColor="#ff6dbb" />
            <stop offset="1" stopColor="#ff91c5" />
          </linearGradient>
          <linearGradient id="st-edge" x2="0" y2="1">
            <stop offset="0" stopColor="#ff5050" />
            <stop offset="0.5" stopColor="#ff1223" />
            <stop offset="1" stopColor="#e91522" />
          </linearGradient>
          <linearGradient id="st-shine" x2="1" y2="0.45">
            <stop offset="0" stopColor="#ffffff90" />
            <stop offset="0.2" stopColor="#ffffff11" />
            <stop offset="0.4" stopColor="#ffffff00" />
            <stop offset="0.6" stopColor="#ffffff44" />
            <stop offset="0.8" stopColor="#ffffff00" />
            <stop offset="1" stopColor="#ffffff00" />
          </linearGradient>
          <linearGradient id="st-green" x2="0.5" y2="1">
            <stop offset="0" stopColor="#5ad28b" />
            <stop offset="0.33" stopColor="#12aa61" />
            <stop offset="0.66" stopColor="#0d9050" />
            <stop offset="1" stopColor="#25b66b" />
          </linearGradient>
          <linearGradient id="st-foil" x2="1" y2="0.55">
            <stop offset="0" stopColor="#ffffb4" />
            <stop offset="0.25" stopColor="#ffd151" />
            <stop offset="0.5" stopColor="#fffd9b" />
            <stop offset="0.75" stopColor="#ffd263" />
            <stop offset="1" stopColor="#fff9b9" />
          </linearGradient>
          <linearGradient id="st-matteHeart" x2="0.36" y2="1">
            <stop offset="0" stopColor="#ff527d" />
            <stop offset="0.5" stopColor="#ff366b" />
            <stop offset="1" stopColor="#f52c5b" />
          </linearGradient>
          <linearGradient id="st-gold" x2="0.4" y2="1">
            <stop offset="0" stopColor="#fff5a2" />
            <stop offset="0.5" stopColor="#ffeb33" />
            <stop offset="1" stopColor="#ffbd00" />
          </linearGradient>
          <linearGradient id="st-spark" x2="1" y2="0.65">
            <stop offset="0" stopColor="#fff0ff" />
            <stop offset="0.25" stopColor="#ef9aff" />
            <stop offset="0.5" stopColor="#a54bc6" />
            <stop offset="0.75" stopColor="#7339ce" />
            <stop offset="1" stopColor="#e5a0ff" />
          </linearGradient>
        </defs>
      </svg>

      <Sticker id="photo" kind="photo" x={16} y={17} scale={0.92} rotation={-6} label={`Portrait of ${siteConfig.name}`}>
        <img src={siteConfig.assets.sticker} alt="" width={412} height={472} draggable={false} />
      </Sticker>

      <Sticker id="wolfe" kind="wolfe" x={84} y={48} scale={0.7} rotation={11} label="Wolfe logo">
        <img src={siteConfig.assets.wolfe} alt="Wolfe logo" width={512} height={512} draggable={false} />
      </Sticker>

      <Sticker id="id" kind="id" x={50} y={12} scale={0.92} rotation={-4} color="#202125" label="IT Supervisor at PT Rubiyat Indonesia">
        <b>IT Supervisor</b>
        <span>Ramadian Jasdya / PT Rubiyat</span>
      </Sticker>

      <Sticker id="heart" kind="heart" x={88} y={8} scale={0.62} rotation={14} color="#fff1f2" label="Heart sticker">
        <svg className="st-char" viewBox="0 0 98 84" aria-hidden="true">
          <path
            d="M48 80C42 77 3 53 3 27C3 11 13 2 26 2C38 2 45 9 49 17C55 7 64 1 75 3C89 5 97 17 94 32C91 49 72 65 52 79Q50 81 48 80Z"
            fill="url(#st-matteHeart)"
            stroke="currentColor"
            strokeWidth="7"
            strokeLinejoin="round"
            paintOrder="stroke"
          />
        </svg>
      </Sticker>

      <Sticker id="star" kind="star" x={6} y={38} scale={0.48} rotation={-10} color="#f18721" label="Star sticker">
        <svg className="st-char" viewBox="0 0 100 84" aria-hidden="true">
          <path
            d="M50 1L63 28L94 32L71 53L77 83L50 69L22 83L28 53L6 32L37 28Z"
            fill="url(#st-gold)"
            stroke="currentColor"
            strokeWidth="12"
            strokeLinejoin="round"
            paintOrder="stroke"
          />
          <path d="M50 6L50 45L38 31L11 34L39 29Z" className="st-highlight" opacity=".6" />
          <path d="M50 45L72 79L50 65L26 79Z" fill="currentColor" opacity=".42" />
          <path d="M50 45L89 34L68 53Z" className="st-highlight" opacity=".4" />
        </svg>
      </Sticker>

      <Sticker id="poster" kind="poster" x={90} y={28} scale={0.74} rotation={8} color="#f21429" label="Odoo implemented from scratch at PT Rubiyat Indonesia">
        <span className="st-fl-top">
          <small>PT Rubiyat</small>
          <b>Odoo</b>
          <b>from</b>
          <b>scratch</b>
        </span>
        <span className="st-fl-tabs">
          <i>ERP →</i>
          <i>ERP →</i>
          <i>ERP →</i>
          <i>ERP →</i>
          <i>ERP →</i>
        </span>
      </Sticker>

      <Sticker id="word" kind="word" x={40} y={46} scale={0.72} rotation={-6} label="Ramadian">
        <svg viewBox="0 0 640 200" aria-hidden="true">
          <text className="st-depth" x="320" y="150">
            Ramadian.
          </text>
          <text x="320" y="138">
            Ramadian.
          </text>
          <text className="st-gloss" x="320" y="138">
            Ramadian.
          </text>
        </svg>
      </Sticker>

      {github ? (
        <Sticker
          id="prs"
          kind="free"
          x={15}
          y={66}
          scale={1}
          rotation={-8}
          color="oklch(0.97 0.12 105)"
          label={`${github.mergedPullRequests} merged pull requests on GitHub`}
        >
          <svg className="st-bg" viewBox="-100 -100 200 200" aria-hidden="true">
            <polygon points={badgePoints()} />
          </svg>
          <i>Merged</i>
          <b>{github.mergedPullRequests}</b>
          <i>PRs</i>
        </Sticker>
      ) : null}

      {github ? (
        <Sticker id="table" kind="table" x={46} y={78} scale={0.82} rotation={4} color="oklch(0.4 0.234 285)" label="Live GitHub totals">
          <span className="st-table-head">
            <span>GitHub</span>
            <span>Total</span>
          </span>
          <b>
            <i>Repos</i>
            <span>{github.repos}</span>
          </b>
          <b>
            <i>PRs</i>
            <span>{github.mergedPullRequests}</span>
          </b>
          <b>
            <i>Contrib</i>
            <span>{github.lastYear}</span>
          </b>
        </Sticker>
      ) : null}

      <Sticker id="pill" kind="pill" x={68} y={60} scale={0.72} rotation={-4} color="oklch(0.26 0.175 265)" label="Odoo and Lua">
        <b>Odoo · Lua</b>
      </Sticker>

      <Sticker id="seal" kind="seal" x={84} y={86} scale={0.82} rotation={12} color="oklch(0.3 0.105 40)" label="Based in North Jakarta">
        <svg className="st-bg st-ring" viewBox="-100 -100 200 200" aria-hidden="true">
          <path id="st-ring-path" d="M0 -76A76 76 0 1 1 -0.1 -76" fill="none" />
          <text>
            <textPath href="#st-ring-path" textLength="474" lengthAdjust="spacing">
              {SEAL}
            </textPath>
          </text>
        </svg>
        <svg className="st-bg" viewBox="-100 -100 200 200" aria-hidden="true">
          <circle r="58" />
        </svg>
        <b>JKT</b>
      </Sticker>

      <Sticker id="gpa" kind="key" x={22} y={90} scale={0.72} rotation={-7} color="oklch(0.52 0.201 35)" label="S1 Information Technology, GPA 3.75">
        <b>3.75</b>
      </Sticker>

      <Sticker id="cursor" kind="logo" x={73} y={22} scale={0.72} rotation={-8} label="Cursor logo">
        <img src={siteConfig.assets.cursorLogo} alt="Cursor logo" width={96} height={96} draggable={false} />
      </Sticker>

      <Sticker id="roblox" kind="logo" x={62} y={32} scale={0.7} rotation={10} label="Roblox logo">
        <img src={siteConfig.assets.robloxLogo} alt="Roblox logo" width={96} height={96} draggable={false} />
      </Sticker>

      <Sticker id="pokeball" kind="pokeball" x={8} y={50} scale={0.64} rotation={-12} label="Poké Ball">
        <img src={siteConfig.assets.pokeball} alt="Poké Ball" width={256} height={256} draggable={false} />
      </Sticker>

      <Sticker id="vinzee" kind="vinzee" x={35} y={34} scale={0.58} rotation={-8} label="Vinzee wolf">
        <img src={siteConfig.assets.vinzee} alt="Vinzee wolf" width={420} height={343} draggable={false} />
      </Sticker>

      <Sticker id="ayr" kind="ayr" x={78} y={71} scale={0.7} rotation={8} label="AYR logo">
        <img src={siteConfig.assets.ayr} alt="AYR logo" width={270} height={289} draggable={false} />
      </Sticker>

      <Sticker id="bersocial" kind="bersocial" x={46} y={93} scale={0.72} rotation={-3} label="BERSOCIAL">
        <img src={siteConfig.assets.bersocial} alt="BERSOCIAL" width={248} height={57} draggable={false} />
      </Sticker>

      <Sticker id="spark" kind="spark" x={95} y={64} scale={0.42} rotation={20} label="Spark sticker">
        <svg viewBox="-50 -50 100 100" aria-hidden="true">
          <path d="M0 -48C4 -15 15 -4 48 0 15 4 4 15 0 48 -4 15 -15 4 -48 0 -15 -4 -4 -15 0 -48Z" />
        </svg>
      </Sticker>
    </div>
  )
}

function badgePoints() {
  return Array.from({ length: 32 }, (_, index) => {
    const radius = index % 2 ? 86 : 99
    const angle = (index / 32) * Math.PI * 2
    return `${(radius * Math.cos(angle)).toFixed(1)},${(radius * Math.sin(angle)).toFixed(1)}`
  }).join(' ')
}
