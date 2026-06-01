import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { requireAdmin } from "../../middleware/permissions";
import patientRouter from "../patients/patient.routes";
import {
  createStaff,
  deleteStaff,
  listDeletedStaff,
  listStaff,
  retrieveStaff,
  updateStaff,
  updateStaffPassword,
} from "./staff.controller";
import {
  checkUsernameQuery,
  updateUser,
  usernameCheck,
  usernameCheckAuthorized,
} from "./user.controller";

// Mounted at /api/user
const router = Router();

// Patient endpoints (/api/user/patient/...)
router.use("/patient", patientRouter);

// Username availability checks
router.post("/username-check/", usernameCheck);
router.post("/username-check-authorized/", requireAuth, usernameCheckAuthorized);
router.get("/users/get/check_username/", requireAuth, checkUsernameQuery);
router.patch("/users/crud/update/:id", requireAuth, updateUser);
router.put("/users/crud/update/:id", requireAuth, updateUser);

// Staff CRUD (admin-managed); reads require auth
router.get("/staff/crud/get_list/", requireAuth, listStaff);
router.get("/staff/crud/get_deleted_list/", requireAuth, listDeletedStaff);
router.get("/staff/crud/get_detail/:id", requireAuth, retrieveStaff);
router.post("/staff/crud/create/", requireAuth, requireAdmin, createStaff);
router.patch("/staff/crud/update/:id", requireAuth, updateStaff);
router.put("/staff/crud/update/:id", requireAuth, updateStaff);
router.patch("/staff/crud/update_password/:id", requireAuth, updateStaffPassword);
router.put("/staff/crud/update_password/:id", requireAuth, updateStaffPassword);
router.delete("/staff/crud/delete/:id", requireAuth, requireAdmin, deleteStaff);

export default router;
