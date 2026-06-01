import { Prisma } from "@prisma/client";

export const doctorInclude = {
  department: true,
  _count: { select: { patients: true } },
} satisfies Prisma.DoctorInclude;

type DoctorWithRels = Prisma.DoctorGetPayload<{ include: typeof doctorInclude }>;

function department(d: DoctorWithRels) {
  return d.department ? { id: d.department.id, name: d.department.name } : null;
}

/** DoctorListSerializer */
export function toDoctorList(d: DoctorWithRels) {
  return {
    id: d.id,
    first_name: d.firstName,
    last_name: d.lastName,
    full_name: `${d.firstName} ${d.lastName}`,
    specialty: d.specialty,
    department: department(d),
    phone: d.phone,
    email: d.email,
    photo: d.photo,
    is_active: d.isActive,
    patient_count: d._count.patients,
    created_at: d.createdAt.toISOString(),
  };
}

/** DoctorDetailSerializer (all fields) */
export function toDoctorDetail(d: DoctorWithRels) {
  return {
    id: d.id,
    first_name: d.firstName,
    last_name: d.lastName,
    full_name: `${d.firstName} ${d.lastName}`,
    specialty: d.specialty,
    department: department(d),
    phone: d.phone,
    email: d.email,
    photo: d.photo,
    branch: d.branchId,
    is_active: d.isActive,
    patient_count: d._count.patients,
    created_at: d.createdAt.toISOString(),
    updated_at: d.updatedAt.toISOString(),
  };
}
