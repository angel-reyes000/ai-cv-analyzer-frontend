"use client"

import { FaPlus, FaSave } from 'react-icons/fa';
import { FiTrash2 } from 'react-icons/fi';
import { useCallback, useEffect, useState } from 'react';
import type { SubmitEvent } from 'react';
import { JobVacancy } from '@/app/schemas';
import Modal from '@/app/components/modal';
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
                    console.log("Error in getJobVacancies")
                    return
                }

                setJobVacancies(data)

            } catch (error) {
                console.log("Error in getJobVacancies: ", error)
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
                console.log(`Error in ${isEdit ? 'updateJobVacancy' : 'postJobVacancy'}`)
                setMessage(apiErrorMessage(data, 'Error to save job vacancy.'))
                return
            }

            setJobVacancies(prev => isEdit ? prev?.map(v => v.id === data.id ? data : v) : [...prev ?? [], data])
            closeModal()

        } catch (error) {
            console.log("Error in saveJobVacancy: ", error)
            setMessage('Error to save job vacancy.')
        }
    }

    async function deleteJobVacancy () {

        if (typeof vacancyId !== 'number') return

        if (!confirm(`Delete the job vacancy "${form?.title}"? Its analyzed candidates will be kept without vacancy. This can't be undone.`)) return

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
                console.log("Error in deleteJobVacancy")
                setMessage(apiErrorMessage(data, 'Error to delete job vacancy.'))
                return
            }

            setJobVacancies(prev => prev?.filter(v => v.id !== data.id))
            closeModal()

        } catch (error) {
            console.log("Error in deleteJobVacancy: ", error)
            setMessage('Error to delete job vacancy.')
        }
    }

    return (
        <>
            <div className='flex flex-col p-5 gap-5'>
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="font-bold text-3xl">Job vacancies</h1>
                        <p className="text-[0.9rem] text-gray-300 font-semibold">Define what you search and which weight it each critery, this is used to calculate match</p>
                    </div>
                    <button onClick={() => openModal()} className="flex items-center p-2 bg-pink-400 font-semibold cursor-pointer active:scale-98 gap-2"><FaPlus size={20} />New job vacancy</button>
                </div>
                <div className='grid grid-cols-[1fr_1fr_1fr] gap-2'>
                    {jobVacancies?.map(vacancy => (
                        <div key={vacancy.id} onClick={() => openModal(vacancy)} className='flex flex-col bg-blue-900 px-5 py-3 gap-3 cursor-pointer hover:border-1 active:scale-99'>
                            <div>
                                <h1 className='font-semibold text-[1.2rem]'>{vacancy.title}</h1>
                                <p className='text-[0.9rem]'>{vacancy.area} · {vacancy.work_arrangement} · {vacancy.location}</p>
                            </div>
                            <p>{vacancy.description}</p>
                            <div>
                                <p className='font-semibold'>Required skills</p>
                                <div className="flex flex-wrap gap-1">
                                    {vacancy.required_skills.split(',').map(skill => skill.trim()).filter(Boolean).map((skill, i) => (
                                        <p key={i} className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">{skill}</p>
                                    ))}
                                </div>
                            </div>
                            <p>Experiencia mínima: {vacancy.minimum_experience} · {vacancy.education_level} · {vacancy.lenguages}</p>
                        </div>
                    ))}
                </div>
            </div>
            {form ? (
                <Modal title={typeof vacancyId === 'number' ? 'Edit job vacancy' : 'New job vacancy'} onClose={closeModal}>
                    <form onSubmit={(e) => saveJobVacancy(e)} noValidate className='grid grid-cols-[1fr_1fr] bg-blue-900 p-5 gap-4'>
                        {fields.map(field => {
                            const maxLength = LIMITS.job_vacancy[field.key]
                            const inputClass = 'border-1 rounded-sm p-2 bg-blue-900' + (errors[field.key] ? ' border-red-400 ' : ' border-gray-300 ')
                            return (
                                <label key={field.key} className={'flex flex-col gap-1' + (field.textarea ? ' col-span-2 ' : '')}>
                                    <span className='font-semibold text-[0.9rem]'>{field.label}: <span className='text-red-400'>*</span></span>
                                    {field.textarea ? (
                                        <textarea value={form[field.key]} onChange={(e) => setForm({...form, [field.key]: e.target.value})} placeholder={field.placeholder} maxLength={maxLength} required className={inputClass + ' min-h-[120px]'}></textarea>
                                    ) : (
                                        <input value={form[field.key]} onChange={(e) => setForm({...form, [field.key]: e.target.value})} placeholder={field.placeholder} maxLength={maxLength} required className={inputClass}></input>
                                    )}
                                    <div className='flex justify-between text-[0.8rem]'>
                                        <p className='text-red-400'>{errors[field.key]}</p>
                                        {maxLength ? <p className='text-gray-300'>{form[field.key].length}/{maxLength}</p> : null}
                                    </div>
                                </label>
                            )
                        })}
                        <div className='flex justify-end items-center col-span-2 gap-3'>
                            <p className='text-[0.9rem] text-red-400 font-semibold'>{message}</p>
                            {typeof vacancyId === 'number' ? (
                                <button type='button' onClick={() => deleteJobVacancy()} className='flex items-center py-2 px-4 bg-red-600 font-semibold cursor-pointer active:scale-98 gap-2'><FiTrash2 size={20} />Delete job vacancy</button>
                            ) : null}
                            <button type='button' onClick={closeModal} className='py-2 px-4 bg-gray-600 font-semibold cursor-pointer active:scale-98'>Cancel</button>
                            <button type='submit' className='flex items-center py-2 px-4 bg-green-600 font-semibold cursor-pointer active:scale-98 gap-2'><FaSave size={20} />{typeof vacancyId === 'number' ? 'Save changes' : 'Create job vacancy'}</button>
                        </div>
                    </form>
                </Modal>
            ) : null}
        </>
    )
}
