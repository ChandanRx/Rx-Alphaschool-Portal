const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    rollNumber: {
      type: String,
      trim: true,
      default: "",
    },
    year: {
      type: String,
      enum: ["1st Year", "2nd Year", "3rd Year", "4th Year"],
      required: true,
    },
    branch: {
      type: String,
      enum: ["Computer Science", "Mechanical", "Electrical", "Civil", "Chemical"],
      required: true,
    },
    age: {
      type: Number,
      required: true,
      min: 14,
      max: 30,
    },
    dob: {
      type: String,
      default: "",
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      default: "Male",
    },
    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-", ""],
      default: "",
    },
    contact: {
      type: String,
      trim: true,
      default: "",
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    sport: {
      type: String,
      enum: [
        "Football",
        "Cricket",
        "Basketball",
        "Volleyball",
        "Kabaddi",
        "Athletics",
        "Table Tennis",
        "Badminton",
        "Hockey",
        "Swimming",
      ],
      required: true,
    },
    experienceLevel: {
      type: String,
      enum: [
        "Beginner",
        "School / College Level",
        "District Level",
        "State Level",
        "National Level",
      ],
      default: "Beginner",
    },
    jerseySize: {
      type: String,
      enum: ["XS", "S", "M", "L", "XL", "XXL", ""],
      default: "",
    },
    medicalConditions: {
      type: String,
      trim: true,
      default: "None",
    },
    achievements: {
      type: String,
      trim: true,
      default: "",
    },
    declarationAccepted: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    profilePic: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Registration", registrationSchema);
