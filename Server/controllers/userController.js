const User = require("../models/userSchema");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generateToken = (user) => {
  return jwt.sign(
  { id: user._id, role: user.role, fullname: user.fullname, email: user.email },
  process.env.JWT_SECRET,
  { expiresIn: "7d" }
)
};

const registerUser = async (req, res) => {
  const { fullname, email, password, age, department, sport } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: "User already exists" });

    const profilePic = req.file ? req.file.path : null;

    const user = await User.create({
      fullname,
      email,
      password,
      age,
      department,
      sport,
      profilePic,
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        fullname: user.fullname,
        email: user.email,
        role: user.role,
        token: generateToken(user)  // pass entire user, not just id
      });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const googleAuth = async (req, res) => {
  const { credential } = req.body;

  if (!credential) {
    return res.status(400).json({ message: "Google credential token is required" });
  }

  if (!process.env.GOOGLE_CLIENT_ID) {
    return res.status(500).json({ message: "GOOGLE_CLIENT_ID is not configured on the server" });
  }

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture, email_verified } = payload || {};

    if (!email || !email_verified) {
      return res.status(400).json({ message: "Google account email is not verified" });
    }

    let user = await User.findOne({ $or: [{ googleId }, { email }] });

    if (!user) {
      user = await User.create({
        fullname: name || email.split("@")[0],
        email,
        googleId,
        authProvider: "google",
        profilePic: picture || null,
      });
    } else {
      let updated = false;
      if (!user.googleId) {
        user.googleId = googleId;
        updated = true;
      }
      if (!user.profilePic && picture) {
        user.profilePic = picture;
        updated = true;
      }
      if (updated) {
        await user.save();
      }
    }

    res.json({
      _id: user._id,
      fullname: user.fullname,
      email: user.email,
      role: user.role,
      profilePic: user.profilePic,
      token: generateToken(user),
    });
  } catch (err) {
    res.status(401).json({ message: "Invalid Google token" });
  }
};

const demoLogin = async (req, res) => {
  try {
    let user = await User.findOne({ email: "demo@alpha.com" });
    if (!user) {
      user = await User.create({
        fullname: "Demo Student",
        email: "demo@alpha.com",
        password: "demo123",
        role: "student",
        age: 20,
        department: "Computer Science",
        sport: "Cricket",
        contactNumber: "9876543210",
        status: "accepted",
      });
    }

    res.json({
      _id: user._id,
      fullname: user.fullname,
      email: user.email,
      role: user.role,
      token: generateToken(user),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const viewProfile = async (req, res) => {
 try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all students (Admin)
const getAllStudents = async (req, res) => {
  try {
    const students = await User.find({ role: "student" });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Approve/Reject student (Admin)
const updateStudentStatus = async (req, res) => {
  const { status } = req.body;
  const { id } = req.params;

  if (!["accepted", "rejected"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  try {
    const student = await User.findById(id);
    if (!student) return res.status(404).json({ message: "Student not found" });

    student.status = status;
    await student.save();

    res.json({ message: `Student ${status} successfully`, student });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateProfile = async (req, res) => {
  const userId = req.params.id; // or get from auth token: req.user.id
  const {
    fullname,
    email,
    age,
    department,
    year,
    rollNumber,
    bloodGroup,
    bio,
    sport,
    contactNumber,
  } = req.body;

  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Update fields if provided
    if (fullname !== undefined) user.fullname = fullname;
    if (email !== undefined) user.email = email;
    if (age !== undefined) user.age = age;
    if (department !== undefined) user.department = department;
    if (year !== undefined) user.year = year;
    if (rollNumber !== undefined) user.rollNumber = rollNumber;
    if (bloodGroup !== undefined) user.bloodGroup = bloodGroup;
    if (bio !== undefined) user.bio = bio;
    if (sport !== undefined) user.sport = sport;
    if (contactNumber !== undefined) user.contactNumber = contactNumber;

    // Update profilePic if file uploaded
    if (req.file) {
      user.profilePic = req.file.path;
    }

    await user.save();

    res.json({
      _id: user._id,
      fullname: user.fullname,
      email: user.email,
      role: user.role,
      status: user.status,
      age: user.age,
      department: user.department,
      year: user.year,
      rollNumber: user.rollNumber,
      bloodGroup: user.bloodGroup,
      bio: user.bio,
      sport: user.sport,
      contactNumber: user.contactNumber,
      profilePic: user.profilePic,
      createdAt: user.createdAt,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


module.exports = {
  registerUser,
  loginUser,
  googleAuth,
  demoLogin,
  getAllStudents,
  updateStudentStatus,
  viewProfile,
  updateProfile
};
