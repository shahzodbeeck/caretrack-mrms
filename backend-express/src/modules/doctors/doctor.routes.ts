import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { adminOrReadOnlyClinician } from "../../middleware/permissions";
import {
  createDoctor,
  deleteDoctor,
  doctorPatients,
  listDoctors,
  retrieveDoctor,
  updateDoctor,
} from "./doctor.controller";

// Mounted at /api/doctors
const router = Router();

router.use(requireAuth);

// Reads: any authenticated user (needed for dropdowns, dashboards, reception)
router.get("/", listDoctors);
router.get("/:id/patients/", doctorPatients);
router.get("/:id/", retrieveDoctor);

// Writes: admin full; clinician/doctor blocked from create & delete
router.post("/", adminOrReadOnlyClinician, createDoctor);
router.patch("/:id/", adminOrReadOnlyClinician, updateDoctor);
router.put("/:id/", adminOrReadOnlyClinician, updateDoctor);
router.delete("/:id/", adminOrReadOnlyClinician, deleteDoctor);

export default router;
