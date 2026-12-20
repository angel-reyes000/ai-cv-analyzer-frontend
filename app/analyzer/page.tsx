"use client"

import { LuBookmark, LuBookmarkCheck, LuCircleAlert, LuEye, LuFileText, LuFileUp, LuInbox, LuLoaderCircle, LuSave, LuShieldCheck, LuSparkles, LuTrash2, LuUserSearch, LuX } from "react-icons/lu";
import { useState, useEffect } from "react";
import { JobVacancy, Candidate, Status } from "../schemas"; 
import { apiErrorMessage, validateCandidateUpdate, validateCvFiles, validatePrivacyAccepted } from "../validations";
import CandidateProfile, { MatchBar, MatchScore, SavedBadge, StatusBadge } from "../components/candidate_profile";
import { useConfirm } from "../components/confirm";

const fieldClass = "w-full rounded-xl border border-border bg-card px-3.5 text-sm text-foreground shadow-xs transition-[border-color,box-shadow] focus:border-secondary focus:outline-none focus:ring-4 focus:ring-blue-500/15"

function fileSize (bytes: number): string {
  return bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export default function Analyzer () {
  const [jobVacancies, setJobVacancies] = useState<JobVacancy[]>();
  const [jobVacancyId, setJobVacancyId] = useState<number>();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [candidate, setCandidate] = useState<Candidate>()
  const [candidateId, setCandidateId] = useState<number>()
  const [status, setStatus] = useState<Status[]>();
  const [files, setFiles] = useState<File[]>();
  const [uploadMessages, setUploadMessages] = useState<string[]>([]);
  const [privacyAccepted, setPrivacyAccepted] = useState<boolean>(false);
  const [privacyError, setPrivacyError] = useState<string>();
  const [candidateMessage, setCandidateMessage] = useState<string>("");
  const [uploading, setUploading] = useState<boolean>(false);
  const [dragging, setDragging] = useState<boolean>(false);
  const [confirmDialog, confirmAction] = useConfirm();
  const formData = new FormData();

  useEffect(() => {

    const token = localStorage.getItem('token');

    async function getJobVacancies () {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_CONNECTION}/jobVacancy/getJobVacancies`, {
          method: 'GET',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${token}`,
          }
        })

        const data = await response.json()

        if (response.status != 200) {
          //console.log("Error in getJobVacancies")
          return
        }

        //console.log(data)
        setJobVacancies(data)

      } catch (error) {
        //console.log("Error in getJobVacancies: ", error)
      }
    }

    getJobVacancies();

    async function getCandidates () {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_CONNECTION}/candidates/getCandidates`, {
          method: 'GET',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${token}`,
          }
        })

        const data = await response.json()

        if (response.status != 200) {
          //console.log("Error in getCandidates")
          return
        }

        setCandidates(data)
        //console.log("CANDIDATES: ", data)

      } catch (error) {
        //console.log("Error in getCandidates: ", error)
      }
    }

    getCandidates();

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
        //console.log("STATUS: ", data)

      } catch (error) {
        //console.log("Error in getStatus: ", error)
      }
    }

    getStatus();

  }, [])

  async function uploadDocuments () {

    const privacyValidation = validatePrivacyAccepted(privacyAccepted)
    setPrivacyError(privacyValidation)

    if (!files?.length) {
      setUploadMessages(["Upload at least one PDF file."])
      return
    }
    setUploadMessages([])
    if (privacyValidation) return

    const token = localStorage.getItem('token');

    files?.map(file => formData.append("files", file))

    const vacancy = jobVacancies?.filter(vacancy => vacancy.id === jobVacancyId ? vacancy : null)[0]
    //console.log(vacancy)

    formData.append("data", JSON.stringify(vacancy))
    formData.append("privacy_accepted", String(privacyAccepted))

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_CONNECTION}/analyzer/uploadDocuments`, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${token}`
        },
        body: formData
      })

      const data = await response.json()

      if (response.status != 200) {
        //console.log("Error in uploadDocuments")
        setUploadMessages(Array.isArray(data?.detail) && data.detail.every((d: unknown) => typeof d === 'string') ? data.detail : [apiErrorMessage(data, "Error to process documents.")])
        return 
      }

      //console.log(data)
      setCandidates(prev => [...prev, ...data])
      setFiles([]);
      setPrivacyAccepted(false) // The confirmation is for these candidates, the next CVs need their own.

    } catch (error) {
      //console.log("Error in uploadDocuments: ", error)
    }
  }

  async function updateCandidate () {

    const validationError = validateCandidateUpdate({ id: candidate?.id, status: candidate?.status, note: candidate?.note }, status)
    if (validationError) {
      setCandidateMessage(validationError)
      return
    }
    setCandidateMessage("")

    const token = localStorage.getItem('token')
    //console.log(candidate)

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
        setCandidateMessage(apiErrorMessage(data, "Error to update candidate."))
        return
      }

      //console.log(data)
      setCandidates(prev => prev.map(obj => obj.id === data.id ? {...obj, status: data.status, saved: data.saved} : obj))

    } catch (error) {
      //console.log("Error in updateCandidate: ", error)
    }
  }

  async function deleteCandidate () {

    if (!candidate?.id) {
      setCandidateMessage("Select a candidate first.")
      return
    }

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
        setCandidateMessage(apiErrorMessage(data, "Error to delete candidate."))
        return
      }

      setCandidates(prev => prev.filter(obj => obj.id !== data.id))
      setCandidate(undefined)
      setCandidateId(undefined)
      setCandidateMessage("")

    } catch (error) {
      //console.log("Error in deleteCandidate: ", error)
    }
  }

  async function getCandidateCv () {

    if (!candidate?.id) {
      setCandidateMessage("Select a candidate first.")
      return
    }
    setCandidateMessage("")

    // Opened before the request: after it, the browser would block the new tab as a pop-up.
    const tab = window.open('', '_blank')
    if (!tab) {
      setCandidateMessage("Allow pop-ups for this site to open the CV.")
      return
    }
    tab.document.title = 'Original CV'
    tab.document.body.textContent = 'Loading CV…'

    const token = localStorage.getItem('token')

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_CONNECTION}/candidates/getCandidateCv/${candidate.id}`, {
        method: 'GET',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${token}`,
        }
      })

      if (response.status != 200) {
        //console.log("Error in getCandidateCv")
        const data = await response.json();
        tab.close()
        setCandidateMessage(apiErrorMessage(data, "Error to get the original CV."))
        return
      }

      // The endpoint needs the token, so the tab shows the downloaded PDF. The URL is not revoked so the tab can be reloaded.
      tab.location.replace(URL.createObjectURL(await response.blob()))

    } catch (error) {
      //console.log("Error in getCandidateCv: ", error)
      tab.close()
      setCandidateMessage("Error to get the original CV.")
    }
  }

  function addFiles (selected: File[]) {
    const { valid, errors } = validateCvFiles(selected, files ?? [])
    setFiles(prev => [...prev ?? [], ...valid])
    setUploadMessages(errors)
  }

  return (
    <>
      <div className="flex flex-col gap-10">
        <header className="motion-safe:animate-fade-up">
          <p className="flex items-center gap-2 text-sm font-semibold text-aurora-accent"><LuSparkles aria-hidden size={16} />AI analysis</p>
          <h1 /* onClick={() => console.log(files)} */ className="mt-2 font-heading text-3xl font-semibold tracking-tight text-balance text-white sm:text-4xl">CV analysis against your job vacancies</h1>
          <p className="mt-2 max-w-2xl text-aurora-muted">Upload one or more CVs, choose the job vacancy and get a structured summary of each candidate.</p>
        </header>

        <section aria-labelledby="upload-title" className="grid gap-6 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6 lg:grid-cols-[1.2fr_1fr] lg:gap-8 motion-safe:animate-fade-up">
          <div className="flex flex-col gap-4">
            <label
              onDragEnter={() => setDragging(true)}
              onDragLeave={() => setDragging(false)}
              onDrop={() => setDragging(false)}
              className={"group relative flex min-h-60 cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors duration-200 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring "
                + (dragging ? "border-secondary bg-blue-50" : "border-border bg-background hover:border-secondary/60 hover:bg-blue-50/50")}>
              <span className={"grid size-16 place-items-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/25 transition-transform duration-200 motion-safe:group-hover:-translate-y-1 " + (dragging ? "motion-safe:-translate-y-1" : "")}>
                <LuFileUp aria-hidden size={28} />
              </span>
              <span className="font-heading text-lg font-semibold">Drag your files here</span>
              <span className="text-sm text-muted-foreground">or <span className="font-semibold text-secondary underline-offset-4 group-hover:underline">browse your computer</span> · PDF only, several files at once</span>
              <input onChange={(e) => {
                addFiles(Array.from(e.target.files ?? []))
                e.target.value = ''
              }} type='file' accept=".pdf,application/pdf" aria-label="Upload CV files (PDF)" className="absolute inset-0 cursor-pointer opacity-0" multiple></input>
            </label>
            {files?.length ? (
              <div className="flex flex-col gap-2">
                <p className="text-sm font-semibold text-muted-foreground">{files.length} {files.length === 1 ? 'file' : 'files'} ready to analyze</p>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {files.map(file => (
                    <li key={file.name} className="flex items-center gap-3 rounded-xl border border-border bg-card p-2.5 pl-3 motion-safe:animate-fade-up">
                      <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-lg bg-red-50 text-red-600"><LuFileText size={20} /></span>
                      <span className="min-w-0 flex-1">
                        <span title={file.name} className="block truncate text-sm font-semibold">{file.name}</span>
                        <span className="block text-xs text-muted-foreground">{fileSize(file.size)} · PDF</span>
                      </span>
                      <button onClick={() => setFiles(prev => prev?.filter(doc => doc.name !== file.name))} disabled={uploading} aria-label={`Remove ${file.name}`} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors enabled:hover:bg-red-50 enabled:hover:text-destructive focus-visible:outline-2 focus-visible:outline-ring enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"><LuX aria-hidden size={18} /></button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-5">
            <div>
              <h2 id="upload-title" className="font-heading text-xl font-semibold">Job vacancy</h2>
              <p className="mt-1 text-sm text-muted-foreground">The match is calculated against the vacancy you choose.</p>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold">Vacancy</span>
              <select value={jobVacancyId} onChange={(e) => setJobVacancyId(Number(e.target.value))} className={fieldClass + " h-12 cursor-pointer"}>
                <option>Without vacancy ~ Only resume</option>
                {jobVacancies?.map(vacancy => (
                  <option value={vacancy.id} key={vacancy.id}>{vacancy.title}</option>
                ))}
              </select>
              <span className="text-xs text-muted-foreground">Choose the job vacancy.</span>
            </label>
            <div className="flex flex-col gap-1.5">
              <label className={"flex cursor-pointer items-start gap-3 rounded-xl border bg-background p-3.5 text-sm leading-relaxed transition-colors " + (privacyError ? "border-destructive" : "border-border hover:border-slate-400")}>
                <input checked={privacyAccepted} onChange={(e) => {
                  setPrivacyAccepted(e.target.checked)
                  setPrivacyError(undefined)
                }} type="checkbox" required aria-invalid={privacyError ? true : undefined} aria-describedby="privacy-error" className="mt-0.5 size-5 shrink-0 cursor-pointer"></input>
                <span className="flex gap-2"><LuShieldCheck aria-hidden size={18} className="mt-0.5 shrink-0 text-primary" />The candidates received the privacy notice and accept the processing of their data for this process.</span>
              </label>
              <p id="privacy-error" role="alert" className="flex items-center gap-1 text-xs font-medium text-destructive empty:hidden">{privacyError ? <><LuCircleAlert aria-hidden size={14} className="shrink-0" />{privacyError}</> : null}</p>
            </div>
            <div className="mt-auto flex flex-col gap-3">
              <button
                onClick={async () => {
                  setUploading(true)
                  try {
                    await uploadDocuments()
                  } finally {
                    setUploading(false)
                  }
                }}
                disabled={uploading}
                className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-5 font-semibold text-white shadow-lg shadow-primary/25 transition-[background-color,transform,opacity] hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98] disabled:cursor-wait disabled:opacity-80">
                {uploading ? (
                  <><LuLoaderCircle aria-hidden size={20} className="motion-safe:animate-spin motion-reduce:animate-[spin_3s_linear_infinite]" />Analyzing CVs…</>
                ) : (
                  <><LuSparkles aria-hidden size={20} />Analyze CV</>
                )}
              </button>
              <p role="status" className="sr-only">{uploading ? 'Analyzing CVs, this can take a moment.' : ''}</p>
              {uploadMessages.length ? (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800 motion-safe:animate-fade-in">
                  <ul className="flex flex-col gap-1.5">
                    {uploadMessages.map((msg, i) => (
                      <li key={i} className="flex gap-2"><LuCircleAlert aria-hidden size={16} className="mt-0.5 shrink-0" />{msg}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        </section>

        <section aria-labelledby="candidates-title" className="flex flex-col gap-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="candidates-title" className="font-heading text-2xl font-semibold tracking-tight text-white">Candidates</h2>
              <p className="mt-1 text-sm text-aurora-muted">Select a candidate to review the profile, add a note and update the status.</p>
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-semibold tabular-nums text-white ring-1 ring-inset ring-white/20">{candidates.length} {candidates.length === 1 ? 'candidate' : 'candidates'}</span>
          </div>

          {candidates.length === 0 ? (
            <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center">
              <span aria-hidden className="grid size-14 place-items-center rounded-2xl bg-muted text-primary"><LuInbox size={26} /></span>
              <p className="mt-4 font-heading text-lg font-semibold">No candidates yet</p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">Upload CVs and press Analyze CV. Each analyzed candidate will appear here.</p>
            </div>
          ) : (
            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
              <ul aria-label="Candidates list" className="flex max-h-[70dvh] flex-col gap-2.5 overflow-y-auto overscroll-contain p-1 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-8rem)]">
                {candidates?.map(candidate => (
                  <li key={candidate.id} className="motion-safe:animate-fade-up stagger-delay">
                    <button
                      type="button"
                      aria-current={candidate.id === candidateId ? 'true' : undefined}
                      onClick={() => {
                        setCandidate(candidate)
                        setCandidateId(candidate.id)
                        setCandidateMessage("")
                        if (window.matchMedia('(max-width: 1023px)').matches) document.getElementById('candidate-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }}
                      className={"flex w-full cursor-pointer flex-col gap-3 rounded-2xl border p-4 text-left transition-[border-color,box-shadow,background-color,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.99] "
                        + (candidate.id === candidateId ? "border-secondary bg-blue-50 shadow-md ring-2 ring-secondary/20" : "border-border bg-card hover:border-slate-400 hover:shadow-md")}>
                      <span className="flex items-start justify-between gap-3">
                        <span className="min-w-0">
                          <span className="block truncate font-heading font-semibold">{candidate.name} {candidate.last_name}</span>
                          <span className="block truncate text-sm text-muted-foreground">{candidate.role}</span>
                        </span>
                        <span className="shrink-0 text-right leading-none">
                          <span className="block font-heading text-lg font-bold tabular-nums">{candidate.compability}%</span>
                          <span className="mt-1 block text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground">Match</span>
                        </span>
                      </span>
                      <MatchBar value={candidate.compability} />
                      <span className="flex flex-wrap gap-1.5">
                        <StatusBadge status={candidate.status} />
                        <SavedBadge saved={candidate.saved} />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <div id="candidate-detail" className="min-w-0 scroll-mt-44 sm:scroll-mt-28">
                {candidate ? (
                  <article key={candidate.id} aria-labelledby="candidate-name" className="flex flex-col gap-5 rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6 motion-safe:animate-fade-in">
                    <div className="flex flex-col-reverse justify-between gap-4 sm:flex-row sm:items-center">
                      <div className="min-w-0">
                        <h3 id="candidate-name" className="font-heading text-2xl font-semibold tracking-tight whitespace-pre-wrap [overflow-wrap:anywhere]">{candidate?.name} {candidate?.last_name}</h3>
                        <p className="mt-1 text-muted-foreground">{candidate?.role} · {candidate?.time_experience} experience</p>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <StatusBadge status={candidate.status} />
                          <SavedBadge saved={candidate.saved} />
                        </div>
                      </div>
                      <MatchScore value={candidate?.compability ?? 0} />
                    </div>

                    <div className="flex flex-col gap-4 rounded-2xl bg-background p-4 ring-1 ring-border sm:p-5">
                      <div className="grid gap-4 md:grid-cols-[1fr_14rem]">
                        <label className="flex flex-col gap-1.5">
                          <span className="text-sm font-semibold">Your note about {candidate?.name}</span>
                          <textarea value={candidate?.note ?? ''} onChange={(e) => setCandidate({...candidate!, note: e.target.value})} rows={3} placeholder="Write what stood out in this candidate…" className={fieldClass + " min-h-24 resize-y py-2.5"}></textarea>
                        </label>
                        <label className="flex flex-col gap-1.5">
                          <span className="text-sm font-semibold">Status</span>
                          <select value={candidate?.status} onChange={(e) => setCandidate({...candidate!, status: e.target.value})} className={fieldClass + " h-11 cursor-pointer"}>
                            {status?.map(s => (
                              <option key={s.id} value={s.status}>{s.status[0].toUpperCase() + s.status.slice(1,)}</option>
                            ))}
                          </select>
                        </label>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button onClick={() => setCandidate({...candidate!, saved: !candidate?.saved})} aria-pressed={candidate?.saved} className={"inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98] " + (candidate?.saved ? "border-pink-200 bg-pink-50 text-pink-700 hover:bg-pink-100" : "border-border bg-card text-foreground hover:bg-muted")}>
                          {candidate?.saved ? <><LuBookmarkCheck aria-hidden size={18} />Saved contact</> : <><LuBookmark aria-hidden size={18} />Save contact</>}
                        </button>
                        <button onClick={() => getCandidateCv()} className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"><LuEye aria-hidden size={18} />View original CV</button>
                        <div className="flex w-full flex-wrap gap-2 sm:ml-auto sm:w-auto">
                          <button onClick={() => deleteCandidate()} className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-200 bg-card px-4 text-sm font-semibold text-destructive transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destructive active:scale-[0.98] sm:flex-none"><LuTrash2 aria-hidden size={18} />Delete data</button>
                          <button onClick={() => updateCandidate()} className="inline-flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-white shadow-md shadow-accent/20 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98] sm:flex-none"><LuSave aria-hidden size={18} />Save changes</button>
                        </div>
                      </div>
                      {candidateMessage ? <p role="alert" className="flex items-center gap-2 text-sm font-medium text-destructive motion-safe:animate-fade-in"><LuCircleAlert aria-hidden size={16} className="shrink-0" />{candidateMessage}</p> : null}
                    </div>

                    <CandidateProfile candidate={candidate} heading="h4" />
                  </article>
                ) : (
                  <div className="hidden min-h-96 flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card px-8 py-14 text-center lg:flex">
                    <span aria-hidden className="grid size-14 place-items-center rounded-2xl bg-muted text-primary"><LuUserSearch size={26} /></span>
                    <p className="mt-4 font-heading text-lg font-semibold">No candidate selected</p>
                    <p className="mt-1 max-w-sm text-sm text-muted-foreground">Choose a candidate from the list to see the match, the full profile and your evaluation.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
      {confirmDialog}
    </>
  );
}
