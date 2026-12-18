export interface User {
	id?: number
	name?: string
	last_name?: string 
	email: string
	password?: string
    confirm_password?: string
	new_password?: undefined | boolean
}

export interface JobVacancy {
	id: number
	title: string
	area: string
	work_arrangement: string
	location: string
	minimum_experience: string
	education_level: string
	required_skills: string
	lenguages: string
	description: string
	user_id: number
}

export interface Candidate {
	id: number
    name: string
    last_name: string
    status: string
    role: string
    time_experience: string
    compability: number
    job_vacancy_id: number
    saved: boolean
	experience: Array<Experience>
    technical_skills: Array<string>
    certifications: Array<string>
    specific_knowledges: Array<string>
	education: Array<Education>
	languages: Array<Languages>
    location: string
	contact: Array<Contact>
	note: string
    user_id: number
	updated_at: string
}

interface Experience {
	title: string
	start_year: string,
	end_year: string,
	description: Array<string>
}

interface Education {
	title: string
	description: string
}

interface Languages {
	language: string
	level: string
}

interface Contact {
	type_contact: string
    data_contact: string
}

export interface Status {
	id: number
	status: string
}

export interface SavedCandidate extends Candidate {
	title: string | null // null when its job vacancy was deleted
}