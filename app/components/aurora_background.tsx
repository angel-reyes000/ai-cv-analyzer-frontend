// Decorative background of the analyzer sections: blend of colors (bg-aurora in globals.css) and thin wave lines.

const WIDTH = 1920
const HEIGHT = 560
const LINES = 16
const STEP = 96

// Lines of a twisted ribbon: they cross near the middle and open again towards both sides.
function wavePath (line: number): string {
    const spread = (line / (LINES - 1)) * 2 - 1
    const points: [number, number][] = []
    for (let x = -STEP; x <= WIDTH + STEP; x += STEP) {
        const t = x / WIDTH
        const center = 375 - 230 * t + 175 * t * t + 15 * Math.sin(t * Math.PI * 2)
        const width = 135 * Math.cos((t * Math.PI) / 1.04) * (1 + 0.6 * t)
        const ripple = 18 * Math.sin(t * Math.PI * 3 + spread)
        points.push([x, center + width * spread + ripple])
    }
    // Smooth curve through the points (Catmull-Rom to cubic Bézier).
    const round = (n: number) => Math.round(n)
    let d = `M${round(points[1][0])} ${round(points[1][1])}`
    for (let i = 1; i < points.length - 2; i++) {
        const [p0, p1, p2, p3] = [points[i - 1], points[i], points[i + 1], points[i + 2]]
        d += `C${round(p1[0] + (p2[0] - p0[0]) / 6)} ${round(p1[1] + (p2[1] - p0[1]) / 6)} ${round(p2[0] - (p3[0] - p1[0]) / 6)} ${round(p2[1] - (p3[1] - p1[1]) / 6)} ${round(p2[0])} ${round(p2[1])}`
    }
    return d
}

const WAVES = Array.from({ length: LINES }, (_, line) => ({
    d: wavePath(line),
    // Lines in the middle of the ribbon are a bit brighter.
    opacity: 0.08 + 0.14 * (1 - Math.abs((line / (LINES - 1)) * 2 - 1)),
}))

export default function AuroraBackground ({ className }: { className: string }) {
    return (
        <div aria-hidden className={'pointer-events-none overflow-hidden bg-aurora ' + className}>
            <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio='xMidYMax slice' className='absolute inset-x-0 bottom-0 h-[60%] w-full forced-colors:hidden'>
                <g fill='none' stroke='white' strokeWidth={1}>
                    {WAVES.map((wave, i) => <path key={i} d={wave.d} strokeOpacity={wave.opacity} vectorEffect='non-scaling-stroke' />)}
                </g>
            </svg>
        </div>
    )
}
