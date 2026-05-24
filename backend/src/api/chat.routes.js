import express from "express";
import { handleChatRequest } from "./chat.controller.js";
import { safetyCheckMiddleware } from "../middleware/safety.js";

const router = express.Router();

// Main chat route - executes safety validations before routing to controllers
router.post("/", safetyCheckMiddleware, handleChatRequest);

export default router;
