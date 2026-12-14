import Image from "next/image";
import { LuFileUp } from "react-icons/lu";
import { FiCheck, FiEye, FiTrash2 } from "react-icons/fi";

export default function Analyzer () {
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
              <input className="hidden" type='file'></input>
            </label>
            <div className="flex flex-col gap-4 p-5 bg-blue-900">
              <p className="text-xl font-semibold">Job vacancy</p>
              <label className="flex flex-col gap-1">
                <select className="py-1 px-5 w-fit border-1 rounded-sm cursor-pointer">
                  <option>Whitout vacancy ~ Only resume</option>
                </select>
                <p className="text-[0.8rem] text-gray-300 font-semibold">Choose de job vacancy.</p>                
              </label>
              <label className="flex items-center cursor-pointer gap-2">
                <input type="checkbox" className="h-[20px] w-[20px] cursor-pointer"></input>
                The candidates recieved privacity notice and accept the threatment of their data for this process.
              </label>
              <div className="">
                <button className="bg-blue-500 p-1 w-[20%] text-white font-semibold cursor-pointer active:scale-98">Analyze CV</button>
              </div>
            </div>
          </div>
        </section>
        <section className="flex flex-col gap-1">
          <h2 className="text-[1.5rem] font-bold">Candidates</h2>
          <div className="flex">
            <div className="flex flex-col w-[40%] px-2 gap-1">
              <div className="flex flex-col bg-blue-900 p-5 rounded-md gap-2">
                <div className="flex flex-col">
                    <p className="font-semibold">Angel Reyes</p>
                    <p className="text-gray-200">Full Stack Developer</p>
                </div>                
                <div className="flex gap-1">
                  <p className="bg-blue-500 py-1 px-3 rounded-2xl text-[0.9rem] font-semibold">Contactado</p>
                  <p className="bg-blue-500 py-1 px-3 rounded-2xl text-[0.9rem] font-semibold">Guardado</p>
                </div>
              </div>
              <div className="flex flex-col bg-blue-900 p-5 rounded-md gap-2">
                <div className="flex flex-col">
                    <p className="font-semibold">Angel Reyes</p>
                    <p className="text-gray-200">Full Stack Developer</p>
                </div>                
                <div className="flex gap-1">
                  <p className="bg-blue-500 py-1 px-3 rounded-2xl text-[0.9rem] font-semibold">Contactado</p>
                  <p className="bg-blue-500 py-1 px-3 rounded-2xl text-[0.9rem] font-semibold">Guardado</p>
                </div>
              </div>               
            </div>
            <div className="bg-blue-900 w-[60%] p-5">
              <div className="flex justify-between items-center w-full">
                <div>
                  <p className="font-bold text-[1.5rem]">Angel Reyes</p>
                  <p>Full Stack Developer ~ 4 years experience</p>
                </div>
                <p className="font-bold text-[1.2rem]">Compability: <span className="text-[1.8rem]">93%</span></p>
              </div>
              <div className="flex flex-col gap-3">
                <p className="font-semibold text-[1.2rem]">State:</p>
                <div className="flex flex-wrap gap-2">
                  <select className="border-1 p-1 w-[200px] rounded-sm cursor-pointer">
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
                    <p className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">Python</p>
                    <p className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">TypeScript</p>
                    <p className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">React</p>
                    <p className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">AWS</p>
                  </div>
                </div>  
                <div className="flex flex-col border-1 rounded-sm p-2 gap-1">
                  <p className="font-semibold text-[1.2rem]">Experience</p>
                  <div className="flex flex-col gap-3">
                    <div>
                      <div className="flex justify-between">
                        <p className="font-semibold text-[1.1rem]">Full Stack Developer</p>
                        <p>2023 - actual</p>
                      </div>
                      <p>Modela riesgo de cartera y mantiene 12 tableros de Power BI para dirección.</p>
                      <p>Modela riesgo de cartera y mantiene 12 tableros de Power BI para dirección.</p>
                    </div> 
                    <div>
                      <div className="flex justify-between">
                        <p className="font-semibold text-[1.1rem]">Full Stack Developer</p>
                        <p>2023 - actual</p>
                      </div>
                      <p>Modela riesgo de cartera y mantiene 12 tableros de Power BI para dirección.</p>
                      <p>Modela riesgo de cartera y mantiene 12 tableros de Power BI para dirección.</p>
                    </div>                    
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
                      <li>Microsoft Certified: power BI Data Analyst (2023)</li>
                      <li>Google Data Analytics Certificate (2022)</li>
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
                      <p className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">Estadistica</p>
                      <p className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">Design</p>
                      <p className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">POO</p>
                      <p className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">Architecture</p>
                    </div>
                  </div>
                  <div className="flex flex-col border-1 rounded-sm p-2 gap-1">
                    <p className="font-semibold text-[1.2rem]">Location</p>
                    <div>
                      <p className="font-semibold text-[1.1rem]">Monterrey, Nuevo Leon, Mexico.</p>
                      <p>Dispuesto a reubicarse</p>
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
