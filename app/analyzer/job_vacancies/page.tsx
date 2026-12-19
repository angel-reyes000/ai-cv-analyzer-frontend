"use client"

import { LuBriefcaseBusiness, LuChevronRight, LuCircleAlert, LuClock, LuGraduationCap, LuLanguages, LuLaptop, LuMapPin, LuPlus, LuSave, LuTrash2 } from 'react-icons/lu';
import { useCallback, useEffect, useState } from 'react';
import type { SubmitEvent } from 'react';
import { JobVacancy } from '@/app/schemas';
import Modal from '@/app/components/modal';
import { useConfirm } from '@/app/components/confirm';
import { FormErrors, JobVacancyForm, LIMITS, apiErrorMessage, hasErrors, validateJobVacancy } from '@/app/validations';

const emptyVacancy: JobVacancyForm = {
    title: '',
    area: '',
    work_arrangement: '',
    location: '',
    minimum_experience: '',
    education_level: '',
    required_skills: '',
    lenguages: '',
    description: '',
}

const fields: Array<{ key: keyof JobVacancyForm, label: string, placeholder: string, textarea?: boolean }> = [
    { key: 'title', label: 'Title', placeholder: 'Full stack developer' },
    { key: 'area', label: 'Area', placeholder: 'Technology' },
    { key: 'work_arrangement', label: 'Work arrangement', placeholder: 'On-site, Remote, Hybrid' },
    { key: 'location', label: 'Location', placeholder: 'Monterrey, N.L.' },
    { key: 'minimum_experience', label: 'Minimum experience', placeholder: '5 years' },
    { key: 'education_level', label: 'Education level', placeholder: 'Bachelor degree' },
    { key: 'lenguages', label: 'Languages', placeholder: 'English B2' },
    { key: 'required_skills', label: 'Required skills (comma separated)', placeholder: 'Python, TypeScript, React, AWS', textarea: true },
    { key: 'description', label: 'Description', placeholder: 'Lead the client platform modules, from API design to deployment.', textarea: true },
]

export default function JobVacancies () {
    const [jobVacancies, setJobVacancies] = useState<JobVacancy[]>();
    const [vacancyId, setVacancyId] = useState<number>();
    const [form, setForm] = useState<JobVacancyForm>();
    const [errors, setErrors] = useState<FormErrors<JobVacancyForm>>({});
    const [message, setMessage] = useState<string>("");
    const [confirmDialog, confirmAction] = useConfirm();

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

                setJobVacancies(data)

            } catch (error) {
                //console.log("Error in getJobVacancies: ", error)
            }
        }

        getJobVacancies();

    }, [])

    function openModal (vacancy?: JobVacancy) {
        if (vacancy) {
            const { id, user_id, ...data } = vacancy
            void user_id
            setVacancyId(id)
            setForm(data)
        } else {
            setVacancyId(undefined)
            setForm(emptyVacancy)
        }
        setErrors({})
        setMessage("")
    }

    const closeModal = useCallback(() => {
        setForm(undefined)
        setVacancyId(undefined)
    }, [])

    async function saveJobVacancy (e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        if (!form) return

        const validationErrors = validateJobVacancy(form)
        setErrors(validationErrors)
        if (hasErrors(validationErrors)) return

        const token = localStorage.getItem('token');
        const isEdit = typeof vacancyId === 'number'
        const body = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim()]))

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_CONNECTION}/jobVacancy/${isEdit ? 'updateJobVacancy' : 'postJobVacancy'}`, {
                method: isEdit ? 'PUT' : 'POST',
                headers: {
                    'content-type': 'application/json',
                    authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(isEdit ? { id: vacancyId, ...body } : body)
            })

            const data = await response.json()

            if (response.status != 200) {
                //console.log(`Error in ${isEdit ? 'updateJobVacancy' : 'postJobVacancy'}`)
                setMessage(apiErrorMessage(data, 'Error to save job vacancy.'))
                return
            }

            setJobVacancies(prev => isEdit ? prev?.map(v => v.id === data.id ? data : v) : [...prev ?? [], data])
            closeModal()

        } catch (error) {
            //console.log("Error in saveJobVacancy: ", error)
            setMessage('Error to save job vacancy.')
        }
    }

    async function deleteJobVacancy () {

        if (typeof vacancyId !== 'number') return

        if (!(await confirmAction(`Delete the job vacancy "${form?.title}"? Its analyzed candidates will be kept without vacancy. This can't be undone.`, { title: 'Delete job vacancy' }))) return

        const token = localStorage.getItem('token');

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_CONNECTION}/jobVacancy/deleteJobVacancy/${vacancyId}`, {
                method: 'DELETE',
                headers: {
                    'content-type': 'application/json',
                    authorization: `Bearer ${token}`,
                }
            })

            const data = await response.json()

            if (response.status != 200) {
                //console.log("Error in deleteJobVacancy")
                setMessage(apiErrorMessage(data, 'Error to delete job vacancy.'))
                return
            }

            setJobVacancies(prev => prev?.filter(v => v.id !== data.id))
            closeModal()

        } catch (error) {
            //console.log("Error in deleteJobVacancy: ", error)
            setMessage('Error to delete job vacancy.')
        }
    }

    return (
        <>
            <div className='flex flex-col gap-8'>
                <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end motion-safe:animate-fade-up">
                    <div>
                        <p className="flex items-center gap-2 text-sm font-semibold text-aurora-accent"><LuBriefcaseBusiness aria-hidden size={16} />Hiring criteria</p>
                        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">Job vacancies</h1>
                        <p className="mt-2 max-w-2xl text-aurora-muted">Define what you are looking for in each job vacancy. These criteria are used to calculate the match of every CV.</p>
                    </div>
                    <button onClick={() => openModal()} className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-card px-5 font-semibold text-primary shadow-lg shadow-black/25 transition-[background-color,transform] hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98]"><LuPlus aria-hidden size={20} />New job vacancy</button>
                </header>
                {jobVacancies?.length === 0 ? (
                    <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-card px-6 py-14 text-center">
                        <span aria-hidden className="grid size-14 place-items-center rounded-2xl bg-muted text-primary"><LuBriefcaseBusiness size={26} /></span>
                        <p className="mt-4 font-heading text-lg font-semibold">No job vacancies yet</p>
                        <p className="mt-1 max-w-sm text-sm text-muted-foreground">Create your first job vacancy to compare the CVs against it.</p>
                        <button onClick={() => openModal()} className="mt-5 inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"><LuPlus aria-hidden size={18} />Create job vacancy</button>
                    </div>
                ) : null}
                <ul className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
                    {jobVacancies?.map(vacancy => (
                        <li key={vacancy.id} className='motion-safe:animate-fade-up stagger-delay'>
                            <article className='group relative flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition-[border-color,box-shadow,translate] duration-200 hover:border-slate-400 hover:shadow-xl hover:shadow-slate-900/5 focus-within:ring-2 focus-within:ring-ring motion-safe:hover:-translate-y-1'>
                                <div className='flex items-start justify-between gap-3'>
                                    <div className='min-w-0'>
                                        <h2 className='font-heading text-lg font-semibold leading-snug [overflow-wrap:anywhere]'>
                                            <button type='button' onClick={() => openModal(vacancy)} className='cursor-pointer text-left after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none'>{vacancy.title}</button>
                                        </h2>
                                        <p className='mt-0.5 text-sm text-muted-foreground'>{vacancy.area}</p>
                                    </div>
                                    <span aria-hidden className='grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-primary transition-colors group-hover:bg-primary group-hover:text-white'><LuBriefcaseBusiness size={20} /></span>
                                </div>
                                <div className='flex flex-wrap gap-1.5 text-xs font-semibold'>
                                    <span className='inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-muted-foreground'><LuLaptop aria-hidden size={13} />{vacancy.work_arrangement}</span>
                                    <span className='inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-muted-foreground'><LuMapPin aria-hidden size={13} />{vacancy.location}</span>
                                </div>
                                <p className='line-clamp-3 text-sm leading-relaxed text-muted-foreground'>{vacancy.description}</p>
                                <div>
                                    <p className='mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground'>Required skills</p>
                                    <ul className="flex flex-wrap gap-1.5">
                                        {vacancy.required_skills.split(',').map(skill => skill.trim()).filter(Boolean).map((skill, i) => (
                                            <li key={i} className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/15">{skill}</li>
                                        ))}
                                    </ul>
                                </div>
                                <dl className='mt-auto grid gap-2 border-t border-border pt-4 text-sm'>
                                    <div className='flex items-center gap-2'><LuClock aria-hidden size={15} className='shrink-0 text-muted-foreground' /><dt className='sr-only'>Minimum experience</dt><dd>{vacancy.minimum_experience} minimum</dd></div>
                                    <div className='flex items-center gap-2'><LuGraduationCap aria-hidden size={15} className='shrink-0 text-muted-foreground' /><dt className='sr-only'>Education level</dt><dd>{vacancy.education_level}</dd></div>
                                    <div className='flex items-center gap-2'><LuLanguages aria-hidden size={15} className='shrink-0 text-muted-foreground' /><dt className='sr-only'>Languages</dt><dd>{vacancy.lenguages}</dd></div>
                                </dl>
                                <span aria-hidden className='flex items-center gap-1 text-sm font-semibold text-secondary'>Edit job vacancy<LuChevronRight size={16} className='transition-transform motion-safe:group-hover:translate-x-1' /></span>
                            </article>
                        </li>
                    ))}
                </ul>
            </div>
            {form ? (
                <Modal
                    title={typeof vacancyId === 'number' ? 'Edit job vacancy' : 'New job vacancy'}
                    description='Fields marked with * are required.'
                    icon={<LuBriefcaseBusiness size={20} />}
                    onClose={closeModal}>
                    <form onSubmit={(e) => saveJobVacancy(e)} noValidate className='grid gap-x-5 gap-y-5 rounded-3xl border border-border bg-card p-5 shadow-sm sm:grid-cols-2 sm:p-6 lg:p-8 motion-safe:animate-fade-up'>
                        {fields.map((field, index) => {
                            const maxLength = LIMITS.job_vacancy[field.key]
                            const errorId = `vacancy-${field.key}-error`
                            const inputClass = 'w-full rounded-xl border bg-card px-3.5 text-sm text-foreground shadow-xs transition-[border-color,box-shadow] placeholder:text-slate-400 focus:outline-none focus:ring-4 '
                                + (errors[field.key] ? 'border-destructive focus:ring-red-500/15' : 'border-border focus:border-secondary focus:ring-blue-500/15')
                            return (
                                <label key={field.key} className={'flex flex-col gap-1.5' + (field.textarea ? ' sm:col-span-2' : '')}>
                                    <span className='text-sm font-semibold'>{field.label} <span aria-hidden className='text-destructive'>*</span></span>
                                    {field.textarea ? (
                                        <textarea value={form[field.key]} onChange={(e) => setForm({...form, [field.key]: e.target.value})} placeholder={field.placeholder} maxLength={maxLength} required aria-invalid={errors[field.key] ? true : undefined} aria-describedby={errorId} data-autofocus={index === 0 ? true : undefined} className={inputClass + ' min-h-28 resize-y py-2.5'}></textarea>
                                    ) : (
                                        <input value={form[field.key]} onChange={(e) => setForm({...form, [field.key]: e.target.value})} placeholder={field.placeholder} maxLength={maxLength} required aria-invalid={errors[field.key] ? true : undefined} aria-describedby={errorId} data-autofocus={index === 0 ? true : undefined} className={inputClass + ' h-11'}></input>
                                    )}
                                    <span className='flex justify-between gap-3 text-xs'>
                                        <span id={errorId} className='flex items-center gap-1 font-medium text-destructive'>{errors[field.key] ? <><LuCircleAlert aria-hidden size={14} className='shrink-0' />{errors[field.key]}</> : null}</span>
                                        {maxLength ? <span className='shrink-0 tabular-nums text-muted-foreground'>{form[field.key].length}/{maxLength}</span> : null}
                                    </span>
                                </label>
                            )
                        })}
                        <div className='flex flex-col gap-3 border-t border-border pt-5 sm:col-span-2'>
                            {message ? <p role='alert' className='flex items-center gap-2 text-sm font-medium text-destructive'><LuCircleAlert aria-hidden size={16} className='shrink-0' />{message}</p> : null}
                            <div className='flex flex-col-reverse gap-2 sm:flex-row sm:items-center'>
                                {typeof vacancyId === 'number' ? (
                                    <button type='button' onClick={() => deleteJobVacancy()} className='inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-200 bg-card px-4 text-sm font-semibold text-destructive transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destructive active:scale-[0.98] sm:mr-auto'><LuTrash2 aria-hidden size={18} />Delete job vacancy</button>
                                ) : null}
                                <button type='button' onClick={closeModal} className='inline-flex h-11 cursor-pointer items-center justify-center rounded-xl border border-border bg-card px-4 text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98] sm:ml-auto'>Cancel</button>
                                <button type='submit' className='inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-white shadow-md shadow-accent/20 transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]'><LuSave aria-hidden size={18} />{typeof vacancyId === 'number' ? 'Save changes' : 'Create job vacancy'}</button>
                            </div>
                        </div>
                    </form>
                </Modal>
            ) : null}
            {confirmDialog}
        </>
    )
}
