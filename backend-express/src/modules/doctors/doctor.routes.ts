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

router.use(requireAuth, adminOrReadOnlyClinician);

router.get("/", listDoctors);
router.post("/", createDoctor);
router.get("/:id/patients/", doctorPatients);
router.get("/:id/", retrieveDoctor);
router.patch("/:id/", updateDoctor);
router.put("/:id/", updateDoctor);
router.delete("/:id/", deleteDoctor);

export default router;
