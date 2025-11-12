import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./db.js";
import User from "./models/User.js";
import bcrypt from "bcryptjs";

import authRoutes from "./routes/authRoutes.js";
import donorRoutes from "./routes/donorRoutes.js";
import requestRoutes from "./routes/requestRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import patientRoutes from "./routes/patientRoutes.js"; 

dotenv.config();
connectDB();

// Create a single admin user from environment variables if configured and missing
const createAdminUser = async () => {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) {
    return;
  }
  try {
    const existing = await User.findOne({ email: adminEmail.toLowerCase() });
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(adminPassword, salt);
    if (!existing) {
      const admin = new User({
        name: "Admin",
        email: adminEmail.toLowerCase(),
        passwordHash,
        role: "admin",
      });
      await admin.save();
      console.log("Admin user created:", adminEmail);
    } else {
      existing.passwordHash = passwordHash;
      await existing.save();
      console.log("Admin user password updated:", adminEmail);
    }
  } catch (err) {
    console.error("Error creating admin user:", err.message);
  }
};

createAdminUser();

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" })); 
app.use(express.urlencoded({ limit: "10mb", extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/donors", donorRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/patients", patientRoutes); 

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong on the server" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
