import type { CSSProperties, ReactNode } from 'react';
import { Candidate } from '../schemas';
import { LuAward, LuBookmark, LuBookmarkCheck, LuBriefcase, LuCode, LuContact, LuGraduationCap, LuLanguages, LuLightbulb, LuMapPin } from 'react-icons/lu';

type HeadingLevel = 'h2' | 'h3' | 'h4'

const statusStyles: Record<string, string> = {
    new: 'bg-blue-50 text-blue-700 ring-blue-600/20',
    contacted: 'bg-violet-50 text-violet-700 ring-violet-600/20',
    interview: 'bg-amber-50 text-amber-800 ring-amber-600/25',
    offer: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    discard: 'bg-slate-100 text-slate-600 ring-slate-500/20',
}

function matchTone (value: number): { text: string, bg: string } {
    if (value >= 75) return { text: 'text-emerald-600', bg: 'bg-emerald-500' }
    if (value >= 50) return { text: 'text-amber-500', bg: 'bg-amber-500' }
    return { text: 'text-rose-500', bg: 'bg-rose-500' }
}

function clamp (value: number): number {
    return Math.min(100, Math.max(0, Number(value) || 0))
}

export function StatusBadge ({ status }: { status: string }) {
    const style = statusStyles[status?.toLowerCase()] ?? 'bg-slate-100 text-slate-700 ring-slate-500/20'
    return (
        <span className={'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ' + style}>
            <span aria-hidden className='size-1.5 rounded-full bg-current' />
            {status}
        </span>
    )
}

export function SavedBadge ({ saved }: { saved: boolean }) {
    return saved ? (
        <span className='inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-pink-50 px-2.5 py-1 text-xs font-semibold text-pink-700 ring-1 ring-inset ring-pink-600/20'>
            <LuBookmarkCheck aria-hidden size={13} />Saved
        </span>
    ) : (
        <span className='inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-inset ring-slate-500/20'>
            <LuBookmark aria-hidden size={13} />Not saved
        </span>
    )
}

// Ring that fills up to the match percentage (animates when it appears and when the value changes).
export function MatchScore ({ value }: { value: number }) {
    const score = clamp(value)
    return (
        <div
            role='img'
            aria-label={`Match: ${value}%`}
            style={{ '--target': `${score}%` } as CSSProperties}
            className={'relative grid size-24 shrink-0 place-items-center rounded-full bg-[conic-gradient(currentColor_var(--score),var(--color-muted)_0)] [--score:var(--target)] starting:[--score:0%] transition-[--score] duration-700 ease-out motion-reduce:transition-none ' + matchTone(score).text}>
            <div className='absolute inset-[7px] rounded-full bg-card' />
            <p aria-hidden className='relative flex flex-col items-center leading-none'>
                <span className='font-heading text-2xl font-bold tabular-nums text-foreground'>{value}%</span>
                <span className='mt-1 text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground'>Match</span>
            </p>
        </div>
    )
}

export function MatchBar ({ value }: { value: number }) {
    return (
        <span aria-hidden className='block h-1.5 w-full overflow-hidden rounded-full bg-muted'>
            <span className={'block h-full rounded-full ' + matchTone(clamp(value)).bg} style={{ width: `${clamp(value)}%` }} />
        </span>
    )
}

function Section ({ title, icon, heading, className, children }: { title: string, icon: ReactNode, heading: HeadingLevel, className?: string, children: ReactNode }) {
    const Heading = heading
    return (
        <section className={'rounded-2xl border border-border bg-card p-4 sm:p-5 ' + (className ?? '')}>
            <Heading className='mb-3 flex items-center gap-2 font-heading text-sm font-semibold uppercase tracking-wide text-primary'>
                <span aria-hidden className='grid size-7 place-items-center rounded-lg bg-muted'>{icon}</span>
                {title}
            </Heading>
            {children}
        </section>
    )
}

function NotSpecified () {
    return <p className='text-sm text-muted-foreground'>Not specified.</p>
}

function Chips ({ items, tone }: { items: string[], tone: 'blue' | 'slate' }) {
    if (!items.length) return <NotSpecified />
    const style = tone === 'blue' ? 'bg-blue-50 text-blue-700 ring-blue-600/15' : 'bg-slate-100 text-slate-700 ring-slate-500/15'
    return (
        <ul className='flex flex-wrap gap-1.5'>
            {items.map((item, i) => (
                <li key={i} className={'rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ' + style}>{item}</li>
            ))}
        </ul>
    )
}

// Read-only profile extracted from the CV (shared by Analysis and Saved contacts).
export default function CandidateProfile ({ candidate, heading = 'h3' }: { candidate: Candidate, heading?: HeadingLevel }) {
    return (
        <div className='flex flex-col gap-4'>
            <Section title='Technical skills' icon={<LuCode size={16} />} heading={heading}>
                <Chips items={candidate.technical_skills} tone='blue' />
            </Section>

            <Section title='Experience' icon={<LuBriefcase size={16} />} heading={heading}>
                {candidate.experience.length ? (
                    <ol className='flex flex-col gap-5 border-s-2 border-muted ps-5'>
                        {candidate.experience.map((exp, i) => (
                            <li key={i} className='relative'>
                                <span aria-hidden className='absolute -start-[27px] top-1.5 size-3 rounded-full border-2 border-card bg-secondary ring-2 ring-blue-100' />
                                <div className='flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1'>
                                    <p className='font-semibold text-foreground'>{exp.title}</p>
                                    <p className='rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold tabular-nums text-muted-foreground'>{exp.start_year} – {exp.end_year}</p>
                                </div>
                                <ul className='mt-2 flex list-disc flex-col gap-1 ps-4 text-sm leading-relaxed text-muted-foreground marker:text-border'>
                                    {exp.description.map((text, j) => (
                                        <li key={j}>{text}</li>
                                    ))}
                                </ul>
                            </li>
                        ))}
                    </ol>
                ) : <NotSpecified />}
            </Section>

            <div className='grid gap-4 md:grid-cols-2'>
                <Section title='Education' icon={<LuGraduationCap size={16} />} heading={heading}>
                    {candidate.education.length ? (
                        <ul className='flex flex-col gap-3'>
                            {candidate.education.map((edu, i) => (
                                <li key={i}>
                                    <p className='font-semibold text-foreground'>{edu.title}</p>
                                    <p className='text-sm text-muted-foreground'>{edu.description}</p>
                                </li>
                            ))}
                        </ul>
                    ) : <NotSpecified />}
                </Section>

                <Section title='Certifications' icon={<LuAward size={16} />} heading={heading}>
                    {candidate.certifications.length ? (
                        <ul className='flex flex-col gap-2 text-sm'>
                            {candidate.certifications.map((certification, i) => (
                                <li key={i} className='flex gap-2'>
                                    <span aria-hidden className='mt-2 size-1.5 shrink-0 rounded-full bg-secondary' />
                                    {certification}
                                </li>
                            ))}
                        </ul>
                    ) : <NotSpecified />}
                </Section>

                <Section title='Languages' icon={<LuLanguages size={16} />} heading={heading}>
                    {candidate.languages.length ? (
                        <table className='w-full text-left text-sm'>
                            <thead>
                                <tr className='border-b border-border text-xs uppercase tracking-wide text-muted-foreground'>
                                    <th scope='col' className='pb-2 font-semibold'>Language</th>
                                    <th scope='col' className='pb-2 font-semibold'>Level</th>
                                </tr>
                            </thead>
                            <tbody>
                                {candidate.languages.map((language, i) => (
                                    <tr key={i} className='border-b border-muted last:border-0'>
                                        <td className='py-2 font-semibold'>{language.language}</td>
                                        <td className='py-2 text-muted-foreground'>{language.level}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : <NotSpecified />}
                </Section>

                <Section title='Specific knowledge' icon={<LuLightbulb size={16} />} heading={heading}>
                    <Chips items={candidate.specific_knowledges} tone='slate' />
                </Section>

                <Section title='Location' icon={<LuMapPin size={16} />} heading={heading}>
                    <p className='font-semibold'>{candidate.location}</p>
                </Section>

                <Section title='Contact' icon={<LuContact size={16} />} heading={heading}>
                    {candidate.contact.length ? (
                        <dl className='flex flex-col gap-2'>
                            {candidate.contact.map((cont, i) => (
                                <div key={i}>
                                    <dt className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>{cont.type_contact}</dt>
                                    <dd className='font-semibold [overflow-wrap:anywhere]'>{cont.data_contact}</dd>
                                </div>
                            ))}
                        </dl>
                    ) : <NotSpecified />}
                </Section>
            </div>
        </div>
    )
}
