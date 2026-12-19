"use client" // Keeps the long wave paths out of the server payload (the modals already load this file in the browser).

// Decorative background of the analyzer sections: blend of colors (bg-aurora in globals.css) and thin lines that move like a wave.

const WIDTH = 1920
const HEIGHT = 560
const LINES = 16
const STEP = 128

const FRAMES = 12
const DURATION = '14s'
// Swells that travel to the right. Each one moves one wavelength per loop, so the loop has no jump.
const SWELLS = [
    { height: 22, length: 1200 },
    { height: 8, length: 760 },
]

// Lines of a twisted ribbon: they cross near the middle and open again towards both sides.
// progress: 0 to 1 along the loop. Without it, the line stays still.
function wavePath (line: number, progress?: number): string {
    const spread = (line / (LINES - 1)) * 2 - 1
    const points: [number, number][] = []
    for (let x = -STEP; x <= WIDTH + STEP; x += STEP) {
        const t = x / WIDTH
        const center = 375 - 230 * t + 175 * t * t + 15 * Math.sin(t * Math.PI * 2)
        const width = 135 * Math.cos((t * Math.PI) / 1.04) * (1 + 0.6 * t)
        const ripple = 18 * Math.sin(t * Math.PI * 3 + spread)
        const swell = progress === undefined ? 0 : SWELLS.reduce((sum, { height, length }) => sum + height * Math.sin(2 * Math.PI * (x / length - progress) + spread), 0)
        points.push([x, center + width * spread + ripple + swell])
    }
    // Smooth curve through the points (Catmull-Rom as smooth cubic Béziers).
    const round = (n: number) => Math.round(n)
    let d = `M${points[1][0]} ${round(points[1][1])}`
    for (let i = 2; i < points.length - 1; i++) {
        const slope = (points[i + 1][1] - points[i - 1][1]) / 6
        d += `S${round(points[i][0] - STEP / 3)} ${round(points[i][1] - slope)} ${points[i][0]} ${round(points[i][1])}`
    }
    return d
}

const WAVES = Array.from({ length: LINES }, (_, line) => ({
    still: wavePath(line),
    frames: Array.from({ length: FRAMES + 1 }, (_, frame) => wavePath(line, (frame % FRAMES) / FRAMES)),
    // Lines in the middle of the ribbon are a bit brighter.
    opacity: 0.08 + 0.14 * (1 - Math.abs((line / (LINES - 1)) * 2 - 1)),
}))

export default function AuroraBackground ({ className }: { className: string }) {
    return (
        <div aria-hidden className={'pointer-events-none overflow-hidden bg-aurora ' + className}>
            {/* Own layer: the moving lines do not repaint the gradient. Keep them 1px wide, thicker ones are much slower to animate. */}
            <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio='xMidYMax slice' fill='none' stroke='white' strokeWidth={1} className='absolute inset-x-0 bottom-0 h-[60%] w-full will-change-transform forced-colors:hidden'>
                <g className='motion-reduce:hidden'>
                    {WAVES.map((wave, i) => (
                        <path key={i} d={wave.frames[0]} strokeOpacity={wave.opacity} vectorEffect='non-scaling-stroke'>
                            {/* SVG animation because Safari does not animate the CSS d property. */}
                            <animate attributeName='d' values={wave.frames.join(';')} dur={DURATION} repeatCount='indefinite' />
                        </path>
                    ))}
                </g>
                <g className='hidden motion-reduce:block'>
                    {WAVES.map((wave, i) => <path key={i} d={wave.still} strokeOpacity={wave.opacity} vectorEffect='non-scaling-stroke' />)}
                </g>
            </svg>
        </div>
    )
}
