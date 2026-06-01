import {ROLES} from "shared/const/roles";

export interface MenuItem {
    to: string;
    icon: string;
    label: string;
    roles: string[];
    group?: "main" | "manage" | "ops";
}

export const menuConfig: MenuItem[] = [
    // ---- Core MRMS ----
    {
        to: "dashboard",
        icon: "fa-solid fa-gauge-high",
        label: "Dashboard",
        roles: [ROLES.admin, ROLES.mainAdmin, ROLES.operator, ROLES.reception, ROLES.clinician, ROLES.doctor],
        group: "main",
    },
    {
        to: "patient",
        icon: "fa-solid fa-hospital-user",
        label: "Patients",
        roles: [ROLES.admin, ROLES.mainAdmin, ROLES.operator, ROLES.clinician, ROLES.doctor, ROLES.reception],
        group: "main",
    },
    {
        to: "doctorPage",
        icon: "fa-solid fa-user-doctor",
        label: "Doctors",
        roles: [ROLES.admin, ROLES.mainAdmin, ROLES.clinician, ROLES.doctor],
        group: "main",
    },
    {
        to: "diseasePage",
        icon: "fa-solid fa-notes-medical",
        label: "Diagnoses",
        roles: [ROLES.admin, ROLES.mainAdmin, ROLES.operator, ROLES.clinician, ROLES.doctor],
        group: "main",
    },

    // ---- Management ----
    {
        to: "staff",
        icon: "fa-solid fa-users",
        label: "Staff",
        roles: [ROLES.admin, ROLES.mainAdmin],
        group: "manage",
    },
    {
        to: "jobPage",
        icon: "fa-solid fa-id-badge",
        label: "Roles",
        roles: [ROLES.admin, ROLES.mainAdmin],
        group: "manage",
    },
];
