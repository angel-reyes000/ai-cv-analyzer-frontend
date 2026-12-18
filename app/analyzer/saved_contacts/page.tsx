"use client"

import { SavedCandidate, Status } from "@/app/schemas";
import { useCallback, useEffect, useState } from "react"
import Modal from "@/app/components/modal";
import { apiErrorMessage, validateCandidateUpdate } from "@/app/validations";
import { FaRegBookmark, FaSave } from "react-icons/fa";
import { FiTrash2 } from "react-icons/fi";

export default function SavedContacts () {
    const [savedCandidates, setSavedCandidates] = useState<SavedCandidate[]>();
    const [status, setStatus] = useState<Status[]>();
    const [candidate, setCandidate] = useState<SavedCandidate>();
    const [message, setMessage] = useState<{ text: string, error: boolean }>();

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
                    console.log("Error in getSavedCandidates")
                    return
                }

                setSavedCandidates(data)
                console.log("CANDIDATES: ", data)

            } catch (error) {
                console.log("Error in getSavedCandidates: ", error)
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
                    console.log("Error in getStatus")
                    return
                }

                setStatus(data)

            } catch (error) {
                console.log("Error in getStatus: ", error)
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
                console.log("Error in updateCandidate")
                setMessage({ text: apiErrorMessage(data, 'Error to update candidate.'), error: true })
                return
            }

            setSavedCandidates(prev => prev?.map(obj => obj.id === data.id ? {...obj, status: data.status, note: data.note, updated_at: data.updated_at} : obj))
            setCandidate(prev => prev ? {...prev, status: data.status, note: data.note, updated_at: data.updated_at} : prev)
            setMessage({ text: 'Changes saved.', error: false })

        } catch (error) {
            console.log("Error in updateCandidate: ", error)
            setMessage({ text: 'Error to update candidate.', error: true })
        }
    }

    // Quita el candidato de guardados conservando su estado y nota ya guardados (no los cambios sin guardar del modal).
    async function removeFromSaved () {

        const saved = savedCandidates?.find(obj => obj.id === candidate?.id)
        if (!saved) return

        if (!confirm(`Remove ${saved.name} ${saved.last_name} from saved contacts?`)) return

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
                console.log("Error in removeFromSaved")
                setMessage({ text: apiErrorMessage(data, 'Error to remove from saved contacts.'), error: true })
                return
            }

            setSavedCandidates(prev => prev?.filter(obj => obj.id !== data.id))
            closeModal()

        } catch (error) {
            console.log("Error in removeFromSaved: ", error)
            setMessage({ text: 'Error to remove from saved contacts.', error: true })
        }
    }

    async function deleteCandidate () {

        if (!candidate?.id) return

        if (!confirm(`Delete ${candidate.name} ${candidate.last_name}? This can't be undone.`)) return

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
                console.log("Error in deleteCandidate")
                setMessage({ text: apiErrorMessage(data, 'Error to delete candidate.'), error: true })
                return
            }

            setSavedCandidates(prev => prev?.filter(obj => obj.id !== data.id))
            closeModal()

        } catch (error) {
            console.log("Error in deleteCandidate: ", error)
            setMessage({ text: 'Error to delete candidate.', error: true })
        }
    }

    return (
        <>
            <div className='flex flex-col p-5 gap-5'>
                <div>
                    <h1 className="font-bold text-3xl">Saved contacts</h1>
                    <p className="text-[0.9rem] text-gray-300 font-semibold">Candidates what you interesant, with their contacts, status and your notes.</p>
                </div>
                <table className="text-left">
                    <thead>
                        <tr>
                            <th className="px-2">Candidate</th>
                            <th className="px-2">Job vacancy</th>
                            <th className="px-2">Contact</th>
                            <th className="px-2">Location</th>
                            <th className="px-2">Status</th>
                            <th className="px-2">Match</th>
                            <th className="px-2">Note</th>
                        </tr>
                    </thead>
                    <tbody>
                        {savedCandidates?.map(candidate => (
                            <tr key={candidate.id} onClick={() => setCandidate(candidate)} className="border-y-1 cursor-pointer hover:bg-blue-900">
                                <td className="py-4 px-2">{candidate.name + ' ' + candidate.last_name} - {candidate.role}</td>
                                <td className="py-4 px-2">{candidate.title ?? 'Without vacancy'}</td>
                                <td className="py-4 px-2">{candidate.contact[0].type_contact + ': ' + candidate.contact[0].data_contact}</td>
                                <td className="py-4 px-2">{candidate.location}</td>
                                <td className="py-4 px-2">{candidate.status}</td>
                                <td className="py-4 px-2">{candidate.compability}%</td>
                                <td className="py-4 px-2">{candidate.note}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {candidate ? (
                <Modal title={`${candidate.name} ${candidate.last_name}`} onClose={closeModal}>
                    <div className="flex justify-between items-center w-full">
                        <div>
                            <p className="font-bold text-[1.5rem] whitespace-pre-wrap">{candidate.name} {candidate.last_name}</p>
                            <p>{candidate.role} ~ {candidate.time_experience} experience</p>
                            <p className="text-gray-300 text-[0.9rem]">Job vacancy: <span className="font-semibold">{candidate.title ?? 'Without vacancy'}</span> · Last update: {candidate.updated_at}</p>
                        </div>
                        <p className="font-bold text-[1.2rem]">Compability: <span className="text-[1.8rem]">{candidate.compability}%</span></p>
                    </div>
                    <div className="flex flex-col bg-blue-900 p-5 gap-3">
                        <label className="flex flex-col gap-2">
                            <span className="font-semibold text-[1.2rem]">Your note about {candidate.name}:</span>
                            <textarea value={candidate.note ?? ''} onChange={(e) => setCandidate({...candidate, note: e.target.value})} className="border-1 border-gray-300 p-2 min-h-[100px]"></textarea>
                        </label>
                        <label className="flex flex-col gap-2">
                            <span className="font-semibold text-[1.2rem]">Status:</span>
                            <div className="flex flex-wrap items-center gap-2">
                                <select value={candidate.status} onChange={(e) => setCandidate({...candidate, status: e.target.value})} className="border-1 p-1 w-[200px] rounded-sm cursor-pointer bg-blue-900">
                                    {status?.map(s => (
                                        <option key={s.id} value={s.status}>{s.status[0].toUpperCase() + s.status.slice(1,)}</option>
                                    ))}
                                </select>
                                <button type="button" onClick={() => updateCandidate()} className="flex items-center bg-green-600 py-2 px-4 font-semibold cursor-pointer active:scale-98 gap-2"><FaSave size={20}/>Save changes</button>
                                <button type="button" onClick={() => removeFromSaved()} className="flex items-center bg-blue-400 py-2 px-4 font-semibold cursor-pointer active:scale-98 gap-2"><FaRegBookmark size={20}/>Remove from saved</button>
                                <button type="button" onClick={() => deleteCandidate()} className="flex items-center bg-red-600 py-2 px-4 font-semibold cursor-pointer active:scale-98 gap-2"><FiTrash2 size={20}/>Delete candidate</button>
                                {message ? <p className={"text-[0.9rem] font-semibold" + (message.error ? ' text-red-400 ' : ' text-green-300 ')}>{message.text}</p> : null}
                            </div>
                        </label>
                    </div>
                    <div className="flex flex-col border-1 rounded-sm p-2 gap-2">
                        <p className="font-semibold text-[1.2rem]">Technical skills</p>
                        <div className="flex flex-wrap gap-1">
                            {candidate.technical_skills.map((skill, i) => (
                                <p key={i} className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">{skill}</p>
                            ))}
                        </div>
                    </div>
                    <div className="flex flex-col border-1 rounded-sm p-2 gap-1">
                        <p className="font-semibold text-[1.2rem]">Experience</p>
                        <div className="flex flex-col gap-3">
                            {candidate.experience.map((exp, i) => (
                                <div key={i} className="px-5">
                                    <div className="flex justify-between">
                                        <p className="font-semibold text-[1.1rem]">{exp.title}</p>
                                        <p>{exp.start_year} - {exp.end_year}</p>
                                    </div>
                                    <ul className="list-disc text-[0.9rem]">
                                        {exp.description.map((text, j) => (
                                            <li key={j}>{text}</li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="grid grid-cols-[1fr_1fr] gap-3">
                        <div className="flex flex-col border-1 rounded-sm p-2 gap-1">
                            <p className="font-semibold text-[1.2rem]">Education</p>
                            {candidate.education.map((edu, i) => (
                                <div key={i}>
                                    <p className="font-semibold text-[1.1rem]">{edu.title}</p>
                                    <p>{edu.description}</p>
                                </div>
                            ))}
                        </div>
                        <div className="flex flex-col border-1 rounded-sm p-2 gap-1">
                            <p className="font-semibold text-[1.2rem]">Certifications</p>
                            <ul className="list-disc pl-5">
                                {candidate.certifications.map((certification, i) => (
                                    <li key={i}>{certification}</li>
                                ))}
                            </ul>
                        </div>
                        <div className="flex flex-col border-1 rounded-sm p-2 gap-1">
                            <p className="font-semibold text-[1.2rem]">Lenguages</p>
                            <table className="text-left">
                                <thead>
                                    <tr className="border-b-1">
                                        <th className="px-2">Language</th>
                                        <th className="px-2">Level</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {candidate.languages.map((language, i) => (
                                        <tr key={i}>
                                            <td className="px-2 font-semibold">{language.language}</td>
                                            <td className="px-2">{language.level}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="flex flex-col border-1 rounded-sm p-2 gap-2">
                            <p className="font-semibold text-[1.2rem]">Specific kwnoledges</p>
                            <div className="flex flex-wrap gap-1">
                                {candidate.specific_knowledges.map((knowledge, i) => (
                                    <p key={i} className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">{knowledge}</p>
                                ))}
                            </div>
                        </div>
                        <div className="flex flex-col border-1 rounded-sm p-2 gap-1">
                            <p className="font-semibold text-[1.2rem]">Location</p>
                            <p className="font-semibold text-[1.1rem]">{candidate.location}</p>
                        </div>
                        <div className="flex flex-col border-1 rounded-sm p-2 gap-1">
                            <p className="font-semibold text-[1.2rem]">Contact</p>
                            <div className="flex flex-col gap-1">
                                {candidate.contact.map((cont, i) => (
                                    <div key={i}>
                                        <p>{cont.type_contact}</p>
                                        <p className="font-semibold">{cont.data_contact}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </Modal>
            ) : null}
        </>
    )
}
