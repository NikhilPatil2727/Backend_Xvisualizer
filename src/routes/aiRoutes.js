// routes/aiRoutes.js
import express from "express";
import { askDoubt,analyzeCodeController } from "../controllers/aiController.js";

const router = express.Router();

router.post("/doubt", askDoubt);

router.post("/analyze", analyzeCodeController);

export default router;
