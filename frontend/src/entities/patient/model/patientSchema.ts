export interface IPatient {
    deleted: false
    id: number
    name: string
    phone_number: string
    surname: string
    user_id: number | null,
    age: number,
    status: boolean,
    assigned_doctor?: number | null,
    assigned_doctor_name?: string | null,
}

export interface IPatientSchema {
    data?: IPatient[],
    loading: boolean,
    error?: "error",

}
