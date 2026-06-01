import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import {
  createBranch,
  createLocation,
  listBranches,
  listLocations,
} from "./branch.controller";

// Mounted at /api/branch_info
const router = Router();

router.use(requireAuth);

router.get("/branch_get/", listBranches);
router.post("/branch/", createBranch);
router.get("/location/get/", listLocations);
router.post("/location/", createLocation);

export default router;
