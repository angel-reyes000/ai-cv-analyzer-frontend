"use client"

import Image from "next/image";
import { LuFileUp } from "react-icons/lu";
import { FiCheck, FiEye, FiTrash2 } from "react-icons/fi";
import { useState, useEffect } from "react";
import { JobVacancy, Candidate } from "../schemas"; 

export default function Analyzer () {
  const [jobVacancies, setJobVacancies] = useState<JobVacancy[]>();
  const [jobVacancyId, setJobVacancyId] = useState<number>();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [candidate, setCandidate] = useState<Candidate>()
  const [files, setFiles] = useState<File[]>();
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

  }, [])

  async function uploadDocuments () {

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
        return 
      }

      console.log(data)
      setCandidates(prev => [...prev, ...data])

    } catch (error) {
      console.log("Error in uploadDocuments: ", error)
    }
  }

  return (
    <>
      <main className="flex flex-col px-5 gap-5">
        <section className="flex flex-col gap-10">
          <div className="">
            <h1 className="font-bold text-3xl">CVs analysis vs your jobs vacancy.</h1>
            <p className="text-[0.9rem] text-gray-300 font-semibold">Upload one or more CVs, choose the job vacancy and get a structured resume of each candidate.</p>
          </div>
          <div className="grid grid-cols-[1fr_1fr] place-items-center">
            <label className="flex flex-col items-center justify-center border-2 border-dashed px-5 py-20 w-[80%] cursor-pointer">
              <LuFileUp size={50} />
              Drag your files here.
              <input onChange={(e) => setFiles(prev => [...prev ?? [], ...Array.from(e.target.files ?? [])])} className="hidden" type='file' multiple></input>
            </label>
            <div className="flex flex-col gap-4 p-5 bg-blue-900">
              <p className="text-xl font-semibold">Job vacancy</p>
              <label className="flex flex-col gap-1">
                <select value={jobVacancyId} onChange={(e) => setJobVacancyId(Number(e.target.value))} className="py-1 px-5 w-fit border-1 rounded-sm cursor-pointer">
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
              </div>
            </div>
            <div className="flex col-span-2 py-5 text-[0.9rem] w-full max-w-full gap-2">
              {files?.map(file => (
                <p className="[overflow-wrap:anywhere] bg-white w-[120px] h-[150px] p-2 border-3 border-red-800 text-black">{file.name}</p>
              ))}
            </div>            
          </div>
        </section>
        <section className="flex flex-col gap-1">
          <h2 className="text-[1.5rem] font-bold">Candidates</h2>
          <div className="flex">
            <div className="flex flex-col w-[40%] px-2 gap-1">
              {candidates?.map(candidate => (
                <div onClick={() => setCandidate(candidate)} className="flex flex-col bg-blue-900 p-5 rounded-md cursor-pointer hover:border-3 hover:border-gray-400 active:scale-99 gap-2">
                  <div className="flex flex-col">
                      <p className="font-semibold">{candidate.name}</p>
                      <p className="text-gray-200">{candidate.role}</p>
                  </div>                
                  <div className="flex gap-1">
                    <p className="bg-blue-500 py-1 px-3 rounded-2xl text-[0.9rem] font-semibold">{candidate.status}</p>
                    <p className="bg-blue-500 py-1 px-3 rounded-2xl text-[0.9rem] font-semibold">{candidate.saved ? "Saved" : "Don't saved"}</p>
                  </div>
                </div>
              ))}              
            </div>
            <div className="bg-blue-900 w-[60%] p-5">
              <div className="flex justify-between items-center w-full">
                <div>
                  <p className="font-bold text-[1.5rem]">{candidate?.name ?? 'Candidate name'}</p>
                  <p>{candidate?.role ?? 'Candidate role'} ~ {candidate?.time_experience ?? 'Time experience'} experience</p>
                </div>
                <p className="font-bold text-[1.2rem]">Compability: <span className="text-[1.8rem]">{candidate?.compability ?? '0'}%</span></p>
              </div>
              <div className="flex flex-col gap-3">
                <p className="font-semibold text-[1.2rem]">State:</p>
                <div className="flex flex-wrap gap-2">
                  <select value={candidate?.status} className="border-1 p-1 w-[200px] rounded-sm cursor-pointer">
                    <option>New</option>
                    <option>Contacted</option>
                  </select> 
                  <button className="flex items-center bg-blue-400 py-2 px-4 font-semibold cursor-pointer active:scale-98 gap-2"><FiCheck size={20}/>Saved contact</button>
                  <button className="flex items-center bg-blue-400 py-2 px-4 font-semibold cursor-pointer active:scale-98 gap-2"><FiEye size={20}/> View original CV</button>
                  <button className="flex items-center bg-blue-400 py-2 px-4 font-semibold cursor-pointer active:scale-98 gap-2"><FiTrash2 size={20}/>Delete data</button>
                </div>  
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
                    <div>
                      <p className="font-semibold text-[1.1rem]">Ingenieria en Desarrollo de Software</p>
                      <p>Tecmilenio ~ 2023 - 2027</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[1.1rem]">Ingenieria en Desarrollo de Software</p>
                      <p>Tecmilenio ~ 2023 - 2027</p>
                    </div>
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
                    <div className="flex justify-between">
                      <p className="font-semibold text-[1.1rem]">Spanish</p>
                      <p>Native</p>
                    </div>
                    <div className="flex justify-between">
                      <p className="font-semibold text-[1.1rem]">English</p>
                      <p>B2 - high middle</p>
                    </div>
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
                      <div>
                        <p>Email</p>
                        <p className="font-semibold">ar731684@gmail.com</p>        
                      </div>
                      <div>
                        <p>Phone number</p>
                        <p className="font-semibold">+52 8131013783</p>        
                      </div> 
                      <div>
                        <p>Linkedin</p>
                        <p className="font-semibold">https://link-linkedin.com</p>        
                      </div>                                     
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
