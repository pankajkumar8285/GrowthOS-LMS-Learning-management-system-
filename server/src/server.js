import 'dotenv/config';
import { connectDB } from './config/db.js';
import { app } from './app.js';



const port = process.env.PORT || 6000;


connectDB().then(() => {
    app.listen(port, "0.0.0.0", () => {
        console.log(`Server is running on port ${port}`);
    });

    app.on("error", (error) => {
        console.log("ERR", error);
        throw error;
    });
}).catch((error) => {
    console.error("MongoDB connection failed", error.message);
    process.exit(1);
});
