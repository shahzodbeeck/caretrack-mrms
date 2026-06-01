import { Prisma } from "@prisma/client";
import { dateOnly } from "../../utils/helpers";
import { doctorInclude, toDoctorList } from "../doctors/doctor.serializer";

export const diseaseInclude = {
  patient: true,
  doctor: { include: doctorInclude },
} satisfies Prisma.DiseaseInclude;

type DiseaseWithRels = Prisma.DiseaseGetPayload<{ include: typeof diseaseInclude }>;

function patientName(d: DiseaseWithRels) {
  return d.patient ? `${d.patient.name} ${d.patient.surname}` : null;
}

function doctorName(d: DiseaseWithRels) {
  return d.doctor ? `${d.doctor.firstName} ${d.doctor.lastName}` : null;
}

/** DiseaseListSerializer */
export function toDiseaseList(d: DiseaseWithRels) {
  return {
    id: d.id,
    icd_code: d.icdCode,
    name: d.name,
    description: d.description,
    severity: d.severity,
    patient: d.patientId,
    patient_name: patientName(d),
    doctor: d.doctorId,
    doctor_name: doctorName(d),
    diagnosed_date: dateOnly(d.diagnosedDate),
    is_active: d.isActive,
    created_at: d.createdAt.toISOString(),
  };
}

/** DiseaseDetailSerializer (all fields + doctor_info) */
export function toDiseaseDetail(d: DiseaseWithRels) {
  return {
    id: d.id,
    icd_code: d.icdCode,
    name: d.name,
    description: d.description,
    severity: d.severity,
    patient: d.patientId,
    patient_name: patientName(d),
    doctor: d.doctorId,
    doctor_info: d.doctor ? toDoctorList(d.doctor) : null,
    diagnosed_date: dateOnly(d.diagnosedDate),
    notes: d.notes,
    is_active: d.isActive,
    created_at: d.createdAt.toISOString(),
    updated_at: d.updatedAt.toISOString(),
  };
}
