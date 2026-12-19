// Background of the login page: blend of colors (bg-login in globals.css) and thin lines that move like a wave.
// Drawn on a 1920x1080 canvas that covers its container, like a bg-cover image.

const STEP = 120
// Height of the top line every STEP px, from x = -STEP. It is longer than the canvas because every line
// is the same curve moved to the left and down.
const CURVE = [696, 760, 822, 862, 864, 840, 812, 796, 801, 801, 772, 731, 688, 648, 627, 648, 701, 759, 800, 814, 809, 798, 794, 799, 805, 808]
const LINES = 14
const LINE_OFFSET = { x: -61.5, y: 23.5 }

const FRAMES = 16
const DURATION = '14s'
// Swells that travel to the right. Each one moves a whole number of wavelengths per loop, so the loop has no jump.
const SWELLS = [
    { height: 24, length: 1150, cycles: 1 },
    { height: 8, length: 620, cycles: 2 },
]

// progress: 0 to 1 along the loop. Without it, the line stays still as in the original artwork.
function wavePath (progress?: number): string {
    const points = CURVE.map((base, i) => {
        const x = (i - 1) * STEP
        if (progress === undefined) return [x, base]
        const swell = SWELLS.reduce((sum, { height, length, cycles }) => sum + height * Math.sin(2 * Math.PI * (x / length - cycles * progress)), 0)
        return [x, base + swell]
    })
    // Smooth curve through the points (Catmull-Rom as smooth cubic Béziers).
    const round = (n: number) => Math.round(n * 10) / 10
    let d = `M${points[1][0]} ${round(points[1][1])}`
    for (let i = 2; i < points.length - 1; i++) {
        const slope = (points[i + 1][1] - points[i - 1][1]) / 6
        d += `S${points[i][0] - STEP / 3} ${round(points[i][1] - slope)} ${points[i][0]} ${round(points[i][1])}`
    }
    return d
}

const STILL = wavePath()
const WAVE = Array.from({ length: FRAMES + 1 }, (_, frame) => wavePath((frame % FRAMES) / FRAMES))

function Lines ({ href, className }: { href: string, className: string }) {
    return (
        <g className={className}>
            {Array.from({ length: LINES }, (_, line) => (
                // The lines fade out towards the bottom one.
                <use key={line} href={href} x={line * LINE_OFFSET.x} y={line * LINE_OFFSET.y} strokeOpacity={0.28 - 0.17 * (line / (LINES - 1))} />
            ))}
        </g>
    )
}

export default function LoginBackground () {
    return (
        <div aria-hidden className='pointer-events-none absolute inset-0 overflow-clip bg-login-base forced-colors:hidden'>
            <div className='absolute left-1/2 top-1/2 aspect-video min-h-full min-w-full -translate-1/2 bg-login' />
            {/* Own layer: the moving lines do not repaint the gradient. Keep them 1px wide, thicker ones are much slower to animate. */}
            <svg viewBox='0 0 1920 1080' preserveAspectRatio='xMidYMid slice' fill='none' stroke='white' strokeWidth={1} className='absolute inset-0 size-full will-change-transform'>
                <defs>
                    <path id='login-still' d={STILL} vectorEffect='non-scaling-stroke' />
                    <path id='login-wave' d={WAVE[0]} vectorEffect='non-scaling-stroke'>
                        {/* SVG animation because Safari does not animate the CSS d property. */}
                        <animate attributeName='d' values={WAVE.join(';')} dur={DURATION} repeatCount='indefinite' />
                    </path>
                </defs>
                <Lines href='#login-wave' className='motion-reduce:hidden' />
                <Lines href='#login-still' className='hidden motion-reduce:block' />
            </svg>
        </div>
    )
}
