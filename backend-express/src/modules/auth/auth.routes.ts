import { Router } from "express";
import { obtainToken, refreshToken, verifyTokenView } from "./auth.controller";

// Mounted at /api/token
const router = Router();

router.post("/", obtainToken);
router.post("/refresh/", refreshToken);
router.post("/verify/", verifyTokenView);

export default router;
