import express from "express";
import { RazorpayOrder, verifyPayment } from "../controllers/order.controller.js";

import { verifyUser } from "../middlewares/auth.middleware.js";
const paymentRouter = express.Router();

paymentRouter.post("/razorpay-order", verifyUser, RazorpayOrder);
paymentRouter.post("/verifypayment", verifyUser, verifyPayment);

export { paymentRouter };
