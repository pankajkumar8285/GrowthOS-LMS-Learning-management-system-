import mongoose from 'mongoose'

const connectDB = async() => {
    try {
        const connectionInstances = await mongoose.connect(process.env.DB_URI);
        console.log(`\nMongoDB connected !! DB HOST: ${connectionInstances.connection.host}`);
}
     catch (error) {
        console.log(`MongoDB connection error ${ error }`);
        process.exit(0);
     }
    
}

export { connectDB };