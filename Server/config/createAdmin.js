const User = require("../models/userSchema");

const createDefaultAdmin = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      console.log("ADMIN_EMAIL / ADMIN_PASSWORD not configured; skipping default admin seed.");
      return;
    }

    const adminExists = await User.findOne({ role: "admin" });

    if (!adminExists) {
      const admin = new User({
        fullname: process.env.ADMIN_NAME || "Default Admin",
        email: adminEmail,
        password: adminPassword,
        role: "admin",
        department: "Administration",
        age: 22,
      });

      await admin.save();
      console.log(`Default admin created: ${adminEmail}`);
    } else {
      console.log("Admin already exists");
    }
  } catch (error) {
    console.error("Error creating default admin:", error.message);
  }
};

module.exports = createDefaultAdmin;
