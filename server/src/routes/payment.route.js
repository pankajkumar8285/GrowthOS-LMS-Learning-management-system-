import express from "express";
import { RazorpayOrder, verifyPayment } from "../controllers/order.controller.js";

const paymentRouter = express.Router();

paymentRouter.post("/razorpay-order", RazorpayOrder);
paymentRouter.post("/verifypayment", verifyPayment);

export { paymentRouter };
