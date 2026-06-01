import { Prisma } from "@prisma/client";
import { calculateAge, dateOnly } from "../../utils/helpers";
import { doctorInclude, toDoctorList } from "../doctors/doctor.serializer";
import { toDiseaseList, diseaseInclude } from "../diseases/disease.serializer";

export const patientListInclude = {
  userJobs: true,
  assignedDoctor: { include: doctorInclude },
} satisfies Prisma.UserInclude;

export const patientProfileInclude = {
  assignedDoctor: { include: doctorInclude },
  diseases: { where: { isActive: true }, include: diseaseInclude, orderBy: { diagnosedDate: "desc" } },
} satisfies Prisma.UserInclude;

type PatientList = Prisma.UserGetPayload<{ include: typeof patientListInclude }>;
type PatientProfile = Prisma.UserGetPayload<{ include: typeof patientProfileInclude }>;

/** PatientSerializer (minimal) */
export function toPatient(u: { id: number; name: string; surname: string; phoneNumber: string; userId: bigint | null }) {
  return {
    id: u.id,
    name: u.name,
    surname: u.surname,
    phone_number: u.phoneNumber,
    user_id: u.userId,
  };
}

/** PatientListSerializer */
export function toPatientList(u: PatientList) {
  return {
    id: u.id,
    name: u.name,
    surname: u.surname,
    phone_number: u.phoneNumber,
    user_id: u.userId,
    deleted: u.deleted,
    age: calculateAge(u.birthDate),
    status: u.userJobs[0]?.paid ?? false,
    assigned_doctor: u.assignedDoctorId,
    assigned_doctor_name: u.assignedDoctor
      ? `${u.assignedDoctor.firstName} ${u.assignedDoctor.lastName}`
      : null,
  };
}

/** PatientProfileSerializer */
export function toPatientProfile(u: PatientProfile) {
  return {
    id: u.id,
    name: u.name,
    surname: u.surname,
    phone_number: u.phoneNumber,
    user_id: u.userId,
    birth_date: dateOnly(u.birthDate),
    address: u.address,
    sex: u.sex,
    photo: u.photo,
    weight: u.weight,
    height: u.height,
    blood_group: u.bloodGroup,
    blood_type: u.bloodType,
    age: calculateAge(u.birthDate),
    assigned_doctor: u.assignedDoctorId,
    assigned_doctor_info: u.assignedDoctor ? toDoctorList(u.assignedDoctor) : null,
    diseases: u.diseases.map(toDiseaseList),
  };
}
