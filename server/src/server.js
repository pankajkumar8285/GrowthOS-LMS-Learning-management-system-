import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { app } from './app.js';

dotenv.config({
    path: './.env',
    override: true
});

const port = process.env.PORT || 6000;


connectDB().then(() => {
    app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
    });

    app.on("error", (error) => {
        console.log("ERR", error);
        throw error;
    });
}).catch((error) => {
    console.log(`MongoDB connection failed !!! ${error}`);
});
