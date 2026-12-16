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
    name: string
    last_name: string
    status: string
    role: string
    time_experience: string
    compability: number
    job_vacancy_id: number
    saved: boolean
	experience: Array<{
		title: string
        start_year: string,
        end_year: string,
        description: Array<string>
	}>
    technical_skills: Array<string>
    certifications: Array<string>
    languages: Array<string>
    specific_knowledges: Array<string>
    location: string
    user_id: number
}
