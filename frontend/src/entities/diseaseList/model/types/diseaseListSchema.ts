export interface Disease {
    id: number;
    icd_code: string;
    name: string;
    description: string;
    severity: string;
    patient: number;
    patient_name: string | null;
    doctor: number | null;
    doctor_name: string | null;
    diagnosed_date: string;
    is_active: boolean;
    notes: string;
    created_at: string;
}

export interface DiseaseListSchema {
    data: Disease[];
    loading: boolean;
    error?: string;
    search: string;
}
