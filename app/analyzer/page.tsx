"use client"

import Image from "next/image";
import { LuFileUp } from "react-icons/lu";
import { FiCheck, FiEye, FiTrash2 } from "react-icons/fi";
import { useState, useEffect } from "react";
import { JobVacancy, Candidate, Status } from "../schemas"; 
import { FaPlus, FaSave } from "react-icons/fa"; 
import { apiErrorMessage, validateCandidateUpdate, validateCvFiles } from "../validations";

export default function Analyzer () {
  const [jobVacancies, setJobVacancies] = useState<JobVacancy[]>();
  const [jobVacancyId, setJobVacancyId] = useState<number>();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [candidate, setCandidate] = useState<Candidate>()
  const [candidateId, setCandidateId] = useState<number>()
  const [status, setStatus] = useState<Status[]>();
  const [files, setFiles] = useState<File[]>();
  const [uploadMessages, setUploadMessages] = useState<string[]>([]);
  const [candidateMessage, setCandidateMessage] = useState<string>("");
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
          console.log("Error in getJobVacancies")
          return
        }

        //console.log(data)
        setJobVacancies(data)

      } catch (error) {
        console.log("Error in getJobVacancies: ", error)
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
          console.log("Error in getCandidates")
          return
        }

        setCandidates(data)
        console.log("CANDIDATES: ", data)

      } catch (error) {
        console.log("Error in getCandidates: ", error)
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
          console.log("Error in getStatus")
          return
        }

        setStatus(data)
        console.log("STATUS: ", data)

      } catch (error) {
        console.log("Error in getStatus: ", error)
      }
    }

    getStatus();

  }, [])

  async function uploadDocuments () {

    if (!files?.length) {
      setUploadMessages(["Upload at least one PDF file."])
      return
    }
    setUploadMessages([])

    const token = localStorage.getItem('token');

    files?.map(file => formData.append("files", file))

    const vacancy = jobVacancies?.filter(vacancy => vacancy.id === jobVacancyId ? vacancy : null)[0]
    console.log(vacancy)

    formData.append("data", JSON.stringify(vacancy))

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
        console.log("Error in uploadDocuments")
        setUploadMessages(Array.isArray(data?.detail) && data.detail.every((d: unknown) => typeof d === 'string') ? data.detail : [apiErrorMessage(data, "Error to process documents.")])
        return 
      }

      console.log(data)
      setCandidates(prev => [...prev, ...data])
      setFiles([]);

    } catch (error) {
      console.log("Error in uploadDocuments: ", error)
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
    console.log(candidate)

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
        setCandidateMessage(apiErrorMessage(data, "Error to update candidate."))
        return
      }

      console.log(data)
      setCandidates(prev => prev.map(obj => obj.id === data.id ? {...obj, status: data.status, saved: data.saved} : obj))

    } catch (error) {
      console.log("Error in updateCandidate: ", error)
    }
  }

  async function deleteCandidate () {

    if (!candidate?.id) {
      setCandidateMessage("Select a candidate first.")
      return
    }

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
        setCandidateMessage(apiErrorMessage(data, "Error to delete candidate."))
        return
      }

      setCandidates(prev => prev.filter(obj => obj.id !== data.id))
      setCandidate(undefined)
      setCandidateId(undefined)
      setCandidateMessage("")

    } catch (error) {
      console.log("Error in deleteCandidate: ", error)
    }
  }

  function addFiles (selected: File[]) {
    const { valid, errors } = validateCvFiles(selected, files ?? [])
    setFiles(prev => [...prev ?? [], ...valid])
    setUploadMessages(errors)
  }

  return (
    <>
      <main className="flex flex-col px-5 gap-5">
        <section className="flex flex-col gap-10">
          <div className="">
            <h1 onClick={() => console.log(files)} className="font-bold text-3xl">CVs analysis vs your jobs vacancy.</h1>
            <p className="text-[0.9rem] text-gray-300 font-semibold">Upload one or more CVs, choose the job vacancy and get a structured resume of each candidate.</p>
          </div>
          <div className="grid grid-cols-[1fr_1fr] place-items-center">
            <label className="flex flex-col items-center justify-center border-2 border-dashed px-5 py-20 w-[80%] cursor-pointer">
              <LuFileUp size={50} />
              Drag your files here.
              <input onChange={(e) => {
                addFiles(Array.from(e.target.files ?? []))
                e.target.value = ''
              }} type='file' accept=".pdf,application/pdf" className="hidden" multiple></input>
            </label>
            <div className="flex flex-col gap-4 p-5 bg-blue-900">
              <p className="text-xl font-semibold">Job vacancy</p>
              <label className="flex flex-col gap-1">
                <select value={jobVacancyId} onChange={(e) => setJobVacancyId(Number(e.target.value))} className="py-1 px-5 w-fit border-1 rounded-sm cursor-pointer bg-blue-900">
                  <option>Whitout vacancy ~ Only resume</option>
                  {jobVacancies?.map(vacancy => (
                    <option value={vacancy.id} key={vacancy.id}>{vacancy.title}</option>
                  ))}
                </select>
                <p className="text-[0.8rem] text-gray-300 font-semibold">Choose de job vacancy.</p>                
              </label>
              <label className="flex items-center cursor-pointer gap-2">
                <input type="checkbox" className="h-[20px] w-[20px] cursor-pointer"></input>
                The candidates recieved privacity notice and accept the threatment of their data for this process.
              </label>
              <div className="">
                <button onClick={() => uploadDocuments()} className="bg-blue-500 p-1 w-[20%] text-white font-semibold cursor-pointer active:scale-98">Analyze CV</button>
                {uploadMessages.map((msg, i) => (
                  <p key={i} className="text-[0.8rem] text-red-400 font-semibold">{msg}</p>
                ))}
              </div>
            </div>
            <div className="flex col-span-2 py-5 text-[0.9rem] w-full max-w-full gap-2">
              {files?.map(file => (
                <>                  
                  <div className="[overflow-wrap:anywhere] bg-white w-[120px] h-[150px] border-3 border-red-800 text-black relative">
                    <button onClick={() => setFiles(prev => prev?.filter(doc => doc.name !== file.name))} className="absolute top-[-10] right-[-10] flex justify-center items-center bg-gray-900 text-white font-bold text-[1.1rem] rounded-2xl p-2 cursor-pointer active:scale-95"><FaPlus className="rotate-45" size={15} /></button>
                    <p className="py-5 px-2">{file.name}</p>
                  </div>
                </>                
              ))}
            </div>            
          </div>
        </section>
        <section className="flex flex-col gap-1">
          <h2 className="text-[1.5rem] font-bold">Candidates</h2>
          <div className="flex">
            <div className="flex flex-col w-[40%] max-h-[600px] overflow-y-scroll px-2 gap-1">
              {candidates?.map(candidate => (
                <div onClick={() => {
                  setCandidate(candidate)
                  setCandidateId(candidate.id)
                  setCandidateMessage("")
                }} className={"flex flex-col bg-blue-900 p-5 rounded-md cursor-pointer hover:border-3 hover:border-gray-200 active:scale-99 gap-2" + (candidate.id === candidateId ? ' border-3 border-gray-200 ' : '')}>
                  <div className="flex justify-between">
                    <div className="flex flex-col">
                      <p className="font-semibold">{candidate.name}</p>
                      <p className="text-gray-200">{candidate.role}</p>
                    </div>
                    <p>Compability: {candidate.compability}%</p>
                  </div>                
                  <div className="flex gap-1">
                    <p className="bg-blue-500 py-1 px-3 rounded-2xl text-[0.9rem] font-semibold">{candidate.status}</p>
                    <p className="bg-blue-500 py-1 px-3 rounded-2xl text-[0.9rem] font-semibold">{candidate.saved ? "Saved" : "Don't saved"}</p>
                  </div>
                </div>
              ))}              
            </div>
            <div className="flex flex-col bg-blue-900 w-[60%] max-h-[600px] overflow-y-scroll p-5 gap-2">
              <div className="flex justify-between items-center w-full">
                <div>
                  <p className="font-bold text-[1.5rem] whitespace-pre-wrap">{candidate?.name ?? 'Candidate name'} {candidate?.last_name ?? 'Candidate last name'}</p>
                  <p>{candidate?.role ?? 'Candidate role'} ~ {candidate?.time_experience ?? 'Time experience'} experience</p>
                </div>
                <p className="font-bold text-[1.2rem]">Compability: <span className="text-[1.8rem]">{candidate?.compability ?? '0'}%</span></p>
              </div>
              <div className="flex flex-col gap-2">
                <p className="font-semibold text-[1.2rem]">Your note about {candidate?.name}:</p>
                <textarea value={candidate?.note ?? ''} onChange={(e) => setCandidate({...candidate!, note: e.target.value})} className="border-1 border-gray-300 p-2"></textarea>
              </div>
              <div className="flex flex-col gap-3">
                <p className="font-semibold text-[1.2rem]">State:</p>
                <div className="flex flex-wrap gap-2">
                  <select value={candidate?.status} onChange={(e) => setCandidate({...candidate!, status: e.target.value})} className="border-1 p-1 w-[200px] rounded-sm cursor-pointer bg-blue-900">
                    {status?.map(s => (
                      <option key={s.id} value={s.status}>{s.status[0].toUpperCase() + s.status.slice(1,)}</option>
                    ))}
                  </select> 
                  <button onClick={() => setCandidate({...candidate!, saved: !candidate?.saved})} className={"py-2 px-4 font-semibold cursor-pointer active:scale-98" + (candidate?.saved ? ' bg-blue-400 ' : ' bg-red-600 ')}>{candidate?.saved ? <p className="flex items-center gap-2"><FiCheck size={20}/>Saved contact</p> : <p className="flex items-center gap-2"><FaSave size={20}/>Save contact</p>}</button>
                  <button className="flex items-center bg-blue-400 py-2 px-4 font-semibold cursor-pointer active:scale-98 gap-2"><FiEye size={20}/> View original CV</button>
                  <button onClick={() => deleteCandidate()} className="flex items-center bg-blue-400 py-2 px-4 font-semibold cursor-pointer active:scale-98 gap-2"><FiTrash2 size={20}/>Delete data</button>
                  <button onClick={() => updateCandidate()} className="flex items-center bg-green-600 py-2 px-4 font-semibold cursor-pointer active:scale-98 gap-2"><FaSave size={20}/>Save changes</button>
                </div>  
                {candidateMessage ? <p className="text-[0.9rem] text-red-400 font-semibold">{candidateMessage}</p> : null}
                <hr />
                <div className="flex flex-col border-1 rounded-sm p-2 gap-2">
                  <p className="font-semibold text-[1.2rem]">Technical skills</p>
                  <div className="flex flex-wrap gap-1">
                    {candidate?.technical_skills.map(skill => (
                      <p className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">{skill}</p>
                    ))}
                  </div>
                </div>  
                <div className="flex flex-col border-1 rounded-sm p-2 gap-1">
                  <p className="font-semibold text-[1.2rem]">Experience</p>
                  <div className="flex flex-col gap-3">
                    {candidate?.experience.map(exp => (
                      <div className="px-5">
                        <div className="flex justify-between">
                          <p className="font-semibold text-[1.1rem]">{exp.title}</p>
                          <p>{exp.start_year} - {exp.end_year}</p>
                        </div>
                        <ul className="list-disc text-[0.9rem]">
                          {exp.description.map(text => (
                            <li>{text}</li>
                          ))}
                        </ul>
                        
                      </div>
                    ))}                    
                  </div>
                </div> 
                <div className="grid grid-cols-[1fr_1fr] gap-3">
                  <div className="flex flex-col border-1 rounded-sm p-2 gap-1">
                    <p className="font-semibold text-[1.2rem]">Education</p>
                    {candidate?.education.map(edu => (
                      <div>
                        <p className="font-semibold text-[1.1rem]">{edu.title}</p>
                        <p>{edu.description}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col border-1 rounded-sm p-2 gap-1">
                    <p className="font-semibold text-[1.2rem]">Certifications</p>
                    <ul className="list-disc pl-5">
                      {candidate?.certifications.map(certification => (
                        <li>{certification}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-col border-1 rounded-sm p-2 gap-1">
                    <p className="font-semibold text-[1.2rem]">Lenguages</p>
                    <table className="flex flex-col justify-between gap-1">
                      <thead>
                        <tr className="border-b-1">
                          <th className="px-2">Language</th>
                          <th className="px-2">Level</th>
                        </tr>
                      </thead>
                      <tbody>
                          {candidate?.languages.map(language => (
                            <tr>
                              <td className="font-semibold">{language.language}</td>
                              <td>{language.level}</td>
                            </tr>
                         ))}
                      </tbody>
                    </table>                    
                  </div>
                  <div className="flex flex-col border-1 rounded-sm p-2 gap-2">
                    <p className="font-semibold text-[1.2rem]">Specific kwnoledges</p>
                    <div className="flex flex-wrap gap-1">                      
                      {candidate?.specific_knowledges.map(knowledge => (
                        <p className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">{knowledge}</p>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col border-1 rounded-sm p-2 gap-1">
                    <p className="font-semibold text-[1.2rem]">Location</p>
                    <div>
                      <p className="font-semibold text-[1.1rem]">{candidate?.location}</p>
                    </div>
                  </div>
                  <div className="flex flex-col border-1 rounded-sm p-2 gap-1">
                    <p className="font-semibold text-[1.2rem]">Contact</p>
                    <div className="flex flex-col gap-1">
                      {candidate?.contact.map(cont => (
                        <div>
                          <p>{cont.type_contact}</p>
                          <p className="font-semibold">{cont.data_contact}</p>        
                        </div> 
                      ))}                                    
                    </div>
                  </div>
                </div>
              </div>                
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
