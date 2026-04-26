import express from 'express'
import cors from 'cors';
import cookieParser from 'cookie-parser'


// import Routes
import { authRouter } from './routes/userAuth.route.js';
import { userRouter } from './routes/user.route.js';
import { courseRouter } from './routes/course.route.js';
import { paymentRouter } from './routes/payment.route.js'
import { reviewRouter } from './routes/review.route.js';
import { testRouter } from './routes/test.route.js';
import { chatRouter } from './routes/chat.route.js';
import { adminRouter } from './routes/admin.router.js';



const app = express();

app.use(express.json());
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));
app.use(express.urlencoded({
    extended: true,
    limit: "60kb"
}));
app.use(express.static("public"));
app.use(cookieParser());


//use Router
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/user", userRouter);
app.use("/api/v1/course", courseRouter);
app.use("/api/v1/order", paymentRouter);
app.use("/api/v1/review", reviewRouter);
app.use("/api/v1/test", testRouter);
app.use("/api/v1/chat", chatRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/progress", paymentRouter)



export { app };