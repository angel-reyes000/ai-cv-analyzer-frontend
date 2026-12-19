import { JobVacancy, Status } from './schemas';

// Limits mirror the SQL tables in ai-cv-analyzer-backend/app/database/001_tables.sql
// and the Pydantic models in ai-cv-analyzer-backend/app/schemas.py. Keep them in sync.
export const LIMITS = {
	users: {
		email: 50,
		passwordMin: 8,
		passwordMax: 72, // bcrypt only accepts up to 72 bytes
	},
	job_vacancy: {
		title: 50,
		area: 50,
		work_arrangement: 50,
		location: 100,
		minimum_experience: 30,
		education_level: 30,
		required_skills: undefined, // TEXT
		lenguages: 100,
		description: undefined, // TEXT
	},
	candidates: {
		status: 20,
	},
} as const;

export type JobVacancyForm = Omit<JobVacancy, 'id' | 'user_id'>
export type FormErrors<T> = Partial<Record<keyof T, string>>

export function validateRequiredText (value: string | null | undefined, maxLength?: number): string | undefined {
	const text = (value ?? '').trim()
	if (!text) return 'This field is required.'
	if (maxLength && text.length > maxLength) return `Maximum ${maxLength} characters.`
	return undefined
}

export function validateJobVacancy (vacancy: JobVacancyForm): FormErrors<JobVacancyForm> {
	const errors: FormErrors<JobVacancyForm> = {}
	for (const key of Object.keys(LIMITS.job_vacancy) as Array<keyof JobVacancyForm>) {
		const error = validateRequiredText(vacancy[key], LIMITS.job_vacancy[key])
		if (error) errors[key] = error
	}
	return errors
}

export function hasErrors (errors: object): boolean {
	return Object.values(errors).some(Boolean)
}

export function validateEmail (email: string): string | undefined {
	const error = validateRequiredText(email, LIMITS.users.email)
	if (error) return error
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Invalid email.'
	return undefined
}

export function validatePassword (password: string | undefined): string | undefined {
	if (!password?.trim()) return 'Password is required.'
	// The backend removes the spaces at the start and end before checking the length.
	if (password.trim().length < LIMITS.users.passwordMin) return `Password must have at least ${LIMITS.users.passwordMin} characters.`
	if (new TextEncoder().encode(password).length > LIMITS.users.passwordMax) return `Password must have at most ${LIMITS.users.passwordMax} characters.`
	return undefined
}

export function validateConfirmPassword (password: string | undefined, confirmPassword: string | undefined): string | undefined {
	if (!confirmPassword) return 'Confirm your password.'
	if (password !== confirmPassword) return 'Passwords do not match.'
	return undefined
}

export function validateCandidateUpdate (candidate: { id?: number, status?: string, note?: string | null }, status?: Status[]): string | undefined {
	if (!candidate.id || candidate.id <= 0) return 'Select a valid candidate.'
	const statusError = validateRequiredText(candidate.status, LIMITS.candidates.status)
	if (statusError) return `Status: ${statusError}`
	if (status && !status.some(s => s.status === candidate.status)) return 'Status: invalid value.'
	return undefined
}

function isPdf (file: File): boolean {
	return file.name.toLowerCase().endsWith('.pdf') && (file.type === '' || file.type === 'application/pdf')
}

function sameFile (a: File, b: File): boolean {
	return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified
}

// Keeps only PDF files that are not already selected (the backend also rejects CVs analyzed before).
export function validateCvFiles (newFiles: File[], currentFiles: File[]): { valid: File[], errors: string[] } {
	const valid: File[] = []
	const errors: string[] = []
	for (const file of newFiles) {
		if (!isPdf(file)) {
			errors.push(`${file.name}: only PDF files are allowed.`)
		} else if (file.size === 0) {
			errors.push(`${file.name}: the file is empty.`)
		} else if ([...currentFiles, ...valid].some(f => sameFile(f, file) || f.name === file.name)) {
			errors.push(`${file.name}: this file is already selected.`)
		} else {
			valid.push(file)
		}
	}
	return { valid, errors }
}

// The backend (uploadDocuments) rejects the CVs without this confirmation, with the same message.
export function validatePrivacyAccepted (accepted: boolean): string | undefined {
	if (!accepted) return 'Confirm that the candidates accepted the privacy notice.'
	return undefined
}

// Turns a FastAPI error body ({detail: string | string[] | {msg}[]}) into a readable message.
export function apiErrorMessage (data: unknown, fallback: string): string {
	const detail = (data as { detail?: unknown } | null)?.detail
	if (typeof detail === 'string') return detail
	if (Array.isArray(detail)) {
		return detail.map(d => {
			if (typeof d === 'string') return d
			const err = d as { msg?: string, loc?: Array<string | number> }
			const field = err.loc?.[err.loc.length - 1]
			return field ? `${field}: ${err.msg}` : err.msg
		}).filter(Boolean).join(' ')
	}
	return fallback
}
