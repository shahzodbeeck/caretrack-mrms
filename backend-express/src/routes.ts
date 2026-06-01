import { Router } from "express";
import authRouter from "./modules/auth/auth.routes";
import doctorRouter from "./modules/doctors/doctor.routes";
import diseaseRouter from "./modules/diseases/disease.routes";
import userRouter from "./modules/staff/user.routes";
import jobRouter from "./modules/jobs/job.routes";
import branchRouter from "./modules/branches/branch.routes";

// Everything is mounted under /api (matches the Django config.urls layout).
const router = Router();

router.get("/health/", (_req, res) => res.json({ status: "ok" }));

router.use("/token", authRouter);
router.use("/doctors", doctorRouter);
router.use("/diseases", diseaseRouter);
router.use("/user", userRouter);
router.use("/job_info", jobRouter);
router.use("/branch_info", branchRouter);

export default router;
