import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { requireAdmin } from "../../middleware/permissions";
import {
  createJob,
  deleteJob,
  listDoctorClients,
  listDoctorUsers,
  listJobs,
  retrieveJob,
  updateJob,
} from "./job.controller";

// Mounted at /api/job_info
const router = Router();

router.use(requireAuth);

// job_get
router.get("/job_get/job_list/", listJobs);
router.get("/job_get/doctor_list/", listDoctorUsers);
router.get("/job_get/doctor_clients/", listDoctorClients);
router.get("/job_get/:id", retrieveJob);

// job_crud (admin-managed)
router.post("/job_crud/create/", requireAdmin, createJob);
router.patch("/job_crud/update/:id", requireAdmin, updateJob);
router.put("/job_crud/update/:id", requireAdmin, updateJob);
router.delete("/job_crud/delete/:id", requireAdmin, deleteJob);

export default router;
