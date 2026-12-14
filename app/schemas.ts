export interface User {
	id?: number
	name?: string
	last_name?: string 
	email: string
	password?: string
    confirm_password?: string
	new_password?: undefined | boolean
}