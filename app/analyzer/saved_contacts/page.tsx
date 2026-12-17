"use client"

import { Candidate } from "@/app/schemas";
import { useEffect, useState } from "react"

export default function SavedContacts () {
    const [savedCandidates, setSavedCandidates] = useState<Candidate[]>();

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

    }, [])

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
                            <th>Candidate</th>
                            <th>Contact</th>
                            <th>Location</th>
                            <th>Status</th>
                            <th>Match</th>
                            <th>Note</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr className="border-y-1 cursor-pointer hover:bg-blue-900">
                            <td className="py-4 px-2">Angel Reyes - Full Stack developer</td>
                            <td className="py-4 px-2">ar731684@gmail.com</td>
                            <td className="py-4 px-2">Monterrey, Nuevo leon, Mexico</td>
                            <td className="py-4 px-2">Contacted</td>
                            <td className="py-4 px-2">80%</td>
                            <td className="py-4 px-2">alguna nota</td>
                        </tr>
                        <tr className="border-y-1 cursor-pointer hover:bg-blue-900">
                            <td className="py-4 px-2">Angel Reyes - Full Stack developer</td>
                            <td className="py-4 px-2">ar731684@gmail.com</td>
                            <td className="py-4 px-2">Monterrey, Nuevo leon, Mexico</td>
                            <td className="py-4 px-2">Contacted</td>
                            <td className="py-4 px-2">80%</td>
                            <td className="py-4 px-2">alguna nota</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </>
    )
}