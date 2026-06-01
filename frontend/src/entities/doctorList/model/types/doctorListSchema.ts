export interface Doctor {
    id: number;
    first_name: string;
    last_name: string;
    full_name: string;
    specialty: string;
    department: { id: number; name: string } | null;
    phone: string;
    email: string;
    photo: string | null;
    is_active: boolean;
    patient_count: number;
    created_at: string;
}

export interface DoctorListSchema {
    data: Doctor[];
    loading: boolean;
    error?: string;
    search: string;
}
