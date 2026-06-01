import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { requireAdmin } from "../../middleware/permissions";
import {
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
router.get("/", listPatientsMinimal);

export default router;
