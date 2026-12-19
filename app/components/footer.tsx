import { LuShieldCheck } from 'react-icons/lu';

export default function Footer () {
    return (
        <footer className="border-t border-white/15 bg-aurora-base/60 backdrop-blur-sm">
            <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-8 sm:px-6 md:flex-row md:gap-8 lg:px-8">
                <p className="flex shrink-0 items-center gap-2 font-heading font-semibold text-white">
                    <LuShieldCheck aria-hidden size={20} />
                    Privacy
                </p>
                <p className="max-w-4xl text-sm leading-relaxed text-aurora-muted">
                    Los datos de cada candidato se conservan 6 meses desde
                    su análisis y después se eliminan solos. Puedes borrar los datos de un candidato en cualquier momento desde
                    su ficha, para atender solicitudes de acceso, rectificación, cancelación u oposición (derechos ARCO, LFPDPPP).
                    La coincidencia solo usa habilidades, experiencia, educación e idiomas. Criba no considera foto, edad, género
                    ni estado civil.
                </p>
            </div>
        </footer>
    )
}
