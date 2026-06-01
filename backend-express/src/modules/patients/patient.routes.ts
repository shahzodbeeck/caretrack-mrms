import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { requireAdmin, requireAdminOrReception } from "../../middleware/permissions";
import {
  createPatient,
  deletePatient,
  listPatients,
  listPatientsMinimal,
  retrievePatientProfile,
  updatePatientProfile,
} from "./patient.controller";

// Mounted at /api/user/patient
const router = Router();

router.use(requireAuth);

router.get("/list/", listPatients);
router.delete("/delete/:id/", requireAdmin, deletePatient);
router.get("/profile/:id/", retrievePatientProfile);
router.patch("/profile/:id/", updatePatientProfile);
router.put("/profile/:id/", updatePatientProfile);
router.post("/", requireAdminOrReception, createPatient);
router.get("/", listPatientsMinimal);

export default router;
