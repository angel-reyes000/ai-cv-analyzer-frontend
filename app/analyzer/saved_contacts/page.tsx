"use client"

import { SavedCandidate, Status } from "@/app/schemas";
import { useCallback, useEffect, useState } from "react"
import Link from "next/link";
import Modal from "@/app/components/modal";
import { useConfirm } from "@/app/components/confirm";
import CandidateProfile, { MatchBar, MatchScore, StatusBadge } from "@/app/components/candidate_profile";
import { apiErrorMessage, validateCandidateUpdate } from "@/app/validations";
import { LuArrowRight, LuBookmark, LuBookmarkX, LuCircleAlert, LuCircleCheck, LuSave, LuTrash2, LuUser } from "react-icons/lu";

const fieldClass = "w-full rounded-xl border border-border bg-card px-3.5 text-sm text-foreground shadow-xs transition-[border-color,box-shadow] focus:border-secondary focus:outline-none focus:ring-4 focus:ring-blue-500/15"

const cellClass = "flex items-start justify-between gap-4 text-sm before:shrink-0 before:text-xs before:font-semibold before:uppercase before:tracking-wide before:text-muted-foreground before:content-[attr(data-label)] @5xl:table-cell @5xl:border-b @5xl:border-border @5xl:px-4 @5xl:py-3.5 @5xl:align-middle @5xl:before:content-none"

// Shows the backend timestamp in the user's locale; keeps the original text if it is not a date.
function formatDate (value: string): string {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

export default function SavedContacts () {
    const [savedCandidates, setSavedCandidates] = useState<SavedCandidate[]>();
    const [status, setStatus] = useState<Status[]>();
    const [candidate, setCandidate] = useState<SavedCandidate>();
    const [message, setMessage] = useState<{ text: string, error: boolean }>();
    const [confirmDialog, confirmAction] = useConfirm();

    useEffect(() => {

        const token = localStorage.getItem('token');

        async function getSavedCandidates () {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_CONNECTION}/candidates/getSavedCandidates`, {
                    method: 'GET',
                    headers: {
                        'content-type': 'application/json',
                        authorization: `Bearer ${token}`,
                    }
                })

                const data = await response.json()

                if (response.status != 200) {
                    //console.log("Error in getSavedCandidates")
                    return
                }

                setSavedCandidates(data)
                //console.log("CANDIDATES: ", data)

            } catch (error) {
                //console.log("Error in getSavedCandidates: ", error)
            }
        }

        getSavedCandidates();

        async function getStatus () {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_CONNECTION}/status/getStatus`, {
                    method: 'GET',
                    headers: {
                        'content-type': 'application/json',
                        authorization: `Bearer ${token}`,
                    }
                })

                const data = await response.json()

                if (response.status != 200) {
                    //console.log("Error in getStatus")
                    return
                }

                setStatus(data)

            } catch (error) {
                //console.log("Error in getStatus: ", error)
            }
        }

        getStatus();

    }, [])

    const closeModal = useCallback(() => {
        setCandidate(undefined)
        setMessage(undefined)
    }, [])

    async function updateCandidate () {

        const validationError = validateCandidateUpdate({ id: candidate?.id, status: candidate?.status, note: candidate?.note }, status)
        if (validationError) {
            setMessage({ text: validationError, error: true })
            return
        }

        const token = localStorage.getItem('token')

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_CONNECTION}/candidates/updateCandidate`, {
                method: 'PUT',
                headers: {
                    'content-type': 'application/json',
                    authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    id: candidate?.id,
                    status: candidate?.status,
                    saved: candidate?.saved,
                    note: candidate?.note,
                })
            })

            const data = await response.json();

            if (response.status != 200) {
                //console.log("Error in updateCandidate")
                setMessage({ text: apiErrorMessage(data, 'Error to update candidate.'), error: true })
                return
            }

            setSavedCandidates(prev => prev?.map(obj => obj.id === data.id ? {...obj, status: data.status, note: data.note, updated_at: data.updated_at} : obj))
            setCandidate(prev => prev ? {...prev, status: data.status, note: data.note, updated_at: data.updated_at} : prev)
            setMessage({ text: 'Changes saved.', error: false })

        } catch (error) {
            //console.log("Error in updateCandidate: ", error)
            setMessage({ text: 'Error to update candidate.', error: true })
        }
    }

    // Quita el candidato de guardados conservando su estado y nota ya guardados (no los cambios sin guardar del modal).
    async function removeFromSaved () {

        const saved = savedCandidates?.find(obj => obj.id === candidate?.id)
        if (!saved) return

        if (!(await confirmAction(`Remove ${saved.name} ${saved.last_name} from saved contacts?`, { title: 'Remove from saved', confirmLabel: 'Remove' }))) return

        const token = localStorage.getItem('token')

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_CONNECTION}/candidates/updateCandidate`, {
                method: 'PUT',
                headers: {
                    'content-type': 'application/json',
                    authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    id: saved.id,
                    status: saved.status,
                    saved: false,
                    note: saved.note,
                })
            })

            const data = await response.json();

            if (response.status != 200) {
                //console.log("Error in removeFromSaved")
                setMessage({ text: apiErrorMessage(data, 'Error to remove from saved contacts.'), error: true })
                return
            }

            setSavedCandidates(prev => prev?.filter(obj => obj.id !== data.id))
            closeModal()

        } catch (error) {
            //console.log("Error in removeFromSaved: ", error)
            setMessage({ text: 'Error to remove from saved contacts.', error: true })
        }
    }

    async function deleteCandidate () {

        if (!candidate?.id) return

        if (!(await confirmAction(`Delete ${candidate.name} ${candidate.last_name}? This can't be undone.`, { title: 'Delete candidate' }))) return

        const token = localStorage.getItem('token')

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_CONNECTION}/candidates/deleteCandidate/${candidate.id}`, {
                method: 'DELETE',
                headers: {
                    'content-type': 'application/json',
                    authorization: `Bearer ${token}`,
                }
            })

            const data = await response.json();

            if (response.status != 200) {
                //console.log("Error in deleteCandidate")
                setMessage({ text: apiErrorMessage(data, 'Error to delete candidate.'), error: true })
                return
            }

            setSavedCandidates(prev => prev?.filter(obj => obj.id !== data.id))
            closeModal()

        } catch (error) {
            //console.log("Error in deleteCandidate: ", error)
            setMessage({ text: 'Error to delete candidate.', error: true })
        }
    }

    return (
        <>
            <div className='flex flex-col gap-8'>
                <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end motion-safe:animate-fade-up">
                    <div>
                        <p className="flex items-center gap-2 text-sm font-semibold text-aurora-accent"><LuBookmark aria-hidden size={16} />Shortlist</p>
                        <h1 id="saved-title" className="mt-2 font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">Saved contacts</h1>
                        <p className="mt-2 max-w-2xl text-aurora-muted">Candidates you are interested in, with their contact, status and your notes.</p>
                    </div>
                    {savedCandidates ? <span className="w-fit rounded-full bg-white/10 px-3 py-1 text-sm font-semibold tabular-nums text-white ring-1 ring-inset ring-white/20">{savedCandidates.length} saved</span> : null}
                </header>
                {savedCandidates?.length === 0 ? (
                    <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center">
                        <span aria-hidden className="grid size-14 place-items-center rounded-2xl bg-muted text-primary"><LuBookmark size={26} /></span>
                        <p className="mt-4 font-heading text-lg font-semibold">No saved contacts yet</p>
                        <p className="mt-1 max-w-sm text-sm text-muted-foreground">In Analysis, open a candidate, press Save contact and then Save changes.</p>
                        <Link href="/analyzer" className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">Go to Analysis<LuArrowRight aria-hidden size={18} /></Link>
                    </div>
                ) : null}
                {savedCandidates?.length ? (
                    <div tabIndex={0} role="region" aria-labelledby="saved-title" className="@container -m-1 overflow-x-auto rounded-3xl p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-safe:animate-fade-up">
                        <table className="block w-full border-separate border-spacing-0 text-left @5xl:table @5xl:rounded-3xl @5xl:border @5xl:border-border @5xl:bg-card @5xl:shadow-sm">
                            <thead className="hidden @5xl:table-header-group">
                                <tr className="text-xs uppercase tracking-wide text-muted-foreground">
                                    <th scope="col" className="rounded-tl-3xl border-b border-border bg-background px-4 py-3 font-semibold">Candidate</th>
                                    <th scope="col" className="border-b border-border bg-background px-4 py-3 font-semibold">Job vacancy</th>
                                    <th scope="col" className="border-b border-border bg-background px-4 py-3 font-semibold">Contact</th>
                                    <th scope="col" className="border-b border-border bg-background px-4 py-3 font-semibold">Location</th>
                                    <th scope="col" className="border-b border-border bg-background px-4 py-3 font-semibold">Status</th>
                                    <th scope="col" className="border-b border-border bg-background px-4 py-3 font-semibold">Match</th>
                                    <th scope="col" className="rounded-tr-3xl border-b border-border bg-background px-4 py-3 font-semibold">Note</th>
                                </tr>
                            </thead>
                            <tbody className="grid gap-3 @xl:grid-cols-2 @5xl:table-row-group">
                                {savedCandidates?.map(candidate => (
                                    <tr key={candidate.id} onClick={() => setCandidate(candidate)} className="grid cursor-pointer gap-2.5 rounded-2xl border border-border bg-card p-4 shadow-sm transition-colors hover:bg-blue-50/50 @5xl:table-row @5xl:rounded-none @5xl:border-0 @5xl:p-0 @5xl:bg-transparent @5xl:shadow-none @5xl:hover:bg-blue-50/50 [&:last-child>*]:@5xl:border-b-0">
                                        <th scope="row" className="mb-1 text-left font-normal @5xl:table-cell @5xl:border-b @5xl:border-border @5xl:px-4 @5xl:py-3.5 @5xl:align-middle">
                                            <button type="button" onClick={() => setCandidate(candidate)} className="flex cursor-pointer items-center gap-3 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                                                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-primary font-heading text-sm font-semibold uppercase text-white">{(candidate.name?.[0] ?? '') + (candidate.last_name?.[0] ?? '')}</span>
                                                <span className="min-w-0">
                                                    <span className="block font-semibold text-foreground">{candidate.name + ' ' + candidate.last_name}</span>
                                                    <span className="block text-sm text-muted-foreground">{candidate.role}</span>
                                                </span>
                                            </button>
                                        </th>
                                        <td data-label="Job vacancy" className={cellClass}><span className="text-right @5xl:text-left">{candidate.title ?? 'Without vacancy'}</span></td>
                                        <td data-label="Contact" className={cellClass}><span className="text-right [overflow-wrap:anywhere] @5xl:text-left">{candidate.contact[0].type_contact + ': ' + candidate.contact[0].data_contact}</span></td>
                                        <td data-label="Location" className={cellClass}><span className="text-right @5xl:text-left">{candidate.location}</span></td>
                                        <td data-label="Status" className={cellClass}><StatusBadge status={candidate.status} /></td>
                                        <td data-label="Match" className={cellClass}>
                                            <span className="flex min-w-28 items-center gap-2">
                                                <MatchBar value={candidate.compability} />
                                                <span className="w-10 shrink-0 text-right font-semibold tabular-nums">{candidate.compability}%</span>
                                            </span>
                                        </td>
                                        <td data-label="Note" className={cellClass}><span title={candidate.note ?? undefined} className="line-clamp-2 text-right text-muted-foreground @5xl:max-w-56 @5xl:text-left">{candidate.note}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : null}
            </div>
            {candidate ? (
                <Modal
                    title={`${candidate.name} ${candidate.last_name}`}
                    description={`${candidate.role} · ${candidate.time_experience} experience`}
                    icon={<LuUser size={20} />}
                    onClose={closeModal}>
                    <div className="flex flex-col-reverse justify-between gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:p-6 motion-safe:animate-fade-up">
                        <dl className="grid gap-3 text-sm sm:grid-cols-2 sm:gap-x-8">
                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Job vacancy</dt>
                                <dd className="mt-0.5 font-semibold">{candidate.title ?? 'Without vacancy'}</dd>
                            </div>
                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Last update</dt>
                                <dd className="mt-0.5 font-semibold">{formatDate(candidate.updated_at)}</dd>
                            </div>
                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Status</dt>
                                <dd className="mt-1"><StatusBadge status={candidate.status} /></dd>
                            </div>
                        </dl>
                        <MatchScore value={candidate.compability} />
                    </div>

                    <section aria-labelledby="evaluation-title" className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6 motion-safe:animate-fade-up">
                        <h2 id="evaluation-title" className="font-heading text-sm font-semibold uppercase tracking-wide text-primary">Your evaluation</h2>
                        <div className="grid gap-4 md:grid-cols-[1fr_14rem]">
                            <label className="flex flex-col gap-1.5">
                                <span className="text-sm font-semibold">Your note about {candidate.name}</span>
                                <textarea value={candidate.note ?? ''} onChange={(e) => setCandidate({...candidate, note: e.target.value})} rows={4} placeholder="Write what stood out in this candidate…" className={fieldClass + " min-h-28 resize-y py-2.5"}></textarea>
                            </label>
                            <label className="flex flex-col gap-1.5">
                                <span className="text-sm font-semibold">Status</span>
                                <select value={candidate.status} onChange={(e) => setCandidate({...candidate, status: e.target.value})} className={fieldClass + " h-11 cursor-pointer"}>
                                    {status?.map(s => (
                                        <option key={s.id} value={s.status}>{s.status[0].toUpperCase() + s.status.slice(1,)}</option>
                                    ))}
                                </select>
                            </label>
                        </div>
                        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                            <button type="button" onClick={() => deleteCandidate()} className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-200 bg-card px-4 text-sm font-semibold text-destructive transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destructive active:scale-[0.98]"><LuTrash2 aria-hidden size={18}/>Delete candidate</button>
                            <button type="button" onClick={() => removeFromSaved()} className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"><LuBookmarkX aria-hidden size={18}/>Remove from saved</button>
                            <button type="button" onClick={() => updateCandidate()} className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-white shadow-md shadow-accent/20 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98] sm:ml-auto"><LuSave aria-hidden size={18}/>Save changes</button>
                        </div>
                        <p role="status" className={"flex min-h-5 items-center gap-2 text-sm font-medium" + (message?.error ? ' text-destructive ' : ' text-accent ')}>
                            {message ? <>{message.error ? <LuCircleAlert aria-hidden size={16} className="shrink-0" /> : <LuCircleCheck aria-hidden size={16} className="shrink-0" />}{message.text}</> : null}
                        </p>
                    </section>

                    <CandidateProfile candidate={candidate} heading="h2" />
                </Modal>
            ) : null}
            {confirmDialog}
        </>
    )
}
