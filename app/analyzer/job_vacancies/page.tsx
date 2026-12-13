import { FaPlus } from 'react-icons/fa';

export default function JobVacancies () {
    return (
        <>
            <div className='flex flex-col p-5 gap-5'>
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="font-bold text-3xl">Job vacancies</h1>
                        <p className="text-[0.9rem] text-gray-300 font-semibold">Define what you search and which weight it each critery, this is used to calculate match</p>
                    </div>          
                    <button className="flex items-center p-2 bg-pink-400 font-semibold cursor-pointer active:scale-98 gap-2"><FaPlus size={20} />New job vacancy</button>          
                </div>
                <div className='grid grid-cols-[1fr_1fr_1fr] gap-2'>
                    <div className='flex flex-col bg-blue-900 px-5 py-3 gap-3 cursor-pointer hover:border-1 active:scale-99'>
                        <div>
                            <h1 className='font-semibold text-[1.2rem]'>Full stack developer</h1>
                            <p className='text-[0.9rem]'>Tecnología · Híbrido · Monterrey, N.L.</p>
                        </div>
                        <p>Liderar módulos de la plataforma de clientes, del diseño de la API al despliegue.</p>
                        <div>
                            <p className='font-semibold'>Essential</p>
                            <div className="flex flex-wrap gap-1">
                                <p className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">Python</p>
                                <p className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">TypeScript</p>
                                <p className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">React</p>
                                <p className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">AWS</p>
                            </div>
                        </div>
                        <div>
                            <p className='font-semibold'>Required skills</p>
                            <div className="flex flex-wrap gap-1">
                                <p className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">Python</p>
                                <p className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">TypeScript</p>
                                <p className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">React</p>
                                <p className="px-3 py-1 bg-blue-400 rounded-2xl w-fit font-semibold text-[0.9rem]">AWS</p>
                            </div>
                        </div>
                        <p>Experiencia mínima: 5 años · Licenciatura / Ingeniería · Inglés B2 o superior
                            Pesos: indispensables 64 %, deseables 20 %, experiencia 16 %
                        </p>
                        <p className='font-semibold'>10 applicants</p>
                    </div>                    
                </div>
            </div>
        </>
    )
}