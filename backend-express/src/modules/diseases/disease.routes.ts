import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import { adminOrReadOnlyClinician } from "../../middleware/permissions";
import {
  createDisease,
  deleteDisease,
  listDiseases,
  retrieveDisease,
  updateDisease,
} from "./disease.controller";

// Mounted at /api/diseases
const router = Router();

router.use(requireAuth, adminOrReadOnlyClinician);

router.get("/", listDiseases);
router.post("/", createDisease);
router.get("/:id/", retrieveDisease);
router.patch("/:id/", updateDisease);
router.put("/:id/", updateDisease);
router.delete("/:id/", deleteDisease);

export default router;
