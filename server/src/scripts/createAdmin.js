import mongoose from "mongoose";
import dotenv from "dotenv";
import { Admin } from "../models/admin.model.js";

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.DB_URI);

    const existingAdmin = await Admin.findOne({
      email: "admin@growthos.com",
    });

    if (existingAdmin) {
      console.log("Admin already exists");
      process.exit();
    }

    await Admin.create({
      name: "Super Admin",
      email: "admin@growthos.com",
      password: "Admin@123", 
    });

    console.log("Admin created successfully");
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

createAdmin();