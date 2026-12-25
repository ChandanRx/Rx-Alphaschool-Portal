const Registration = require("../models/registrationSchema");
const User = require("../models/userSchema");
const nodemailer = require("nodemailer");

const registerStudent = async (req, res) => {
  try { 
    const loggedInEmail = req.user.email;
    const user = await User.findOne({ email: loggedInEmail });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const {
      fullName,
      rollNumber,
      year,
      branch,
      age,
      dob,
      gender,
      bloodGroup,
      contact,
      address,
      sport,
      experienceLevel,
      jerseySize,
      medicalConditions,
      achievements,
      declarationAccepted,
    } = req.body;

    const alreadyRegistered = await Registration.findOne({
      user: user._id,
      sport
    });
    if (alreadyRegistered) {
      return res.status(400).json({ message: "Already registered for this sport" });
    }

    const newRegistration = new Registration({
      user: user._id,
      fullName,
      rollNumber,
      year,
      branch,
      age,
      dob,
      gender,
      bloodGroup,
      contact,
      address,
      sport,
      experienceLevel,
      jerseySize,
      medicalConditions: medicalConditions || "None",
      achievements,
      declarationAccepted: declarationAccepted === true || declarationAccepted === "true",
      email: user.email,
      profilePic: user.profilePic || ""
    });

    await newRegistration.save();
    res.status(201).json({
      message: "Registration successful",
      registration: newRegistration
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

const getAllRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find()
      .populate("user", "fullname email")
      .sort({ createdAt: -1 });
    res.json(registrations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getRegistrationById = async (req, res) => {
  try {
    const reg = await Registration.findById(req.params.id).populate("user", "fullname email");
    if (!reg) {
      return res.status(404).json({ message: "Registration not found" });
    }
    res.json(reg);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


const getAcceptedRegistrationsBySport = async (req, res) => {
  try {

    const allSports = [
      "Football", "Cricket", "Basketball", "Volleyball",
      "Kabaddi", "Athletics", "Table Tennis", "Badminton",
      "Hockey", "Swimming"
    ];

    const registrations = await Registration.find({ status: "accepted" }).populate(
      "user",
      "fullname email profilePic"
    );

    const sportsMap = {};
    allSports.forEach((sportName) => {
      sportsMap[sportName] = {
        name: sportName,
        maxPlayers: 16,
        players: [],
      };
    });

    registrations.forEach((reg) => {
      if (sportsMap[reg.sport]) {
        sportsMap[reg.sport].players.push({
          name: reg.fullName,
          age: reg.age,
          branch: reg.branch,
          profilePic: reg.profilePic || "",
        });
      }
    });

    res.json(Object.values(sportsMap));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

const updateRegistrationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; 

    if (!["accepted", "rejected", "pending"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const reg = await Registration.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!reg) {
      return res.status(404).json({ message: "Registration not found" });
    }

    res.json({ message: "Status updated successfully", registration: reg });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};



const buildTrialEmailDraft = ({ mailType = "trial", fullName, sport, branch, year, place, date, time, feedback }) => {
  if (mailType === "selected") {
    return {
      subject: `Congratulations! Selected for ${sport || "Sports"} Team | Alpha Portal`,
      body: `Dear ${fullName || "Student"},

Congratulations!

Following your recent ${sport || "Sports"} trial${branch ? ` (${branch}${year ? `, ${year}` : ""})` : ""}, we are delighted to inform you that you have been SELECTED for the Alpha ${sport || "Sports"} Team!

Please report to the Sports Department office with your Student ID to complete your team kit sizing and practice schedule registration.

Welcome to the squad!

Best regards,
Sports Department Coordinator
Alpha School & College Sports Portal`,
    };
  }

  if (mailType === "rejected") {
    return {
      subject: `Update on Your ${sport || "Sports"} Trial | Alpha Portal`,
      body: `Dear ${fullName || "Student"},

Thank you for participating in the ${sport || "Sports"} selection trial${branch ? ` (${branch}${year ? `, ${year}` : ""})` : ""}.

After careful evaluation by our coaching panel, we regret to inform you that you have not been selected for the final squad this time.${feedback ? `\n\nCoach Feedback: ${feedback}` : ""}

We appreciate your effort and sportsmanship, and we strongly encourage you to keep practicing and apply again for upcoming events and next semester's trials.

Best regards,
Sports Department Coordinator
Alpha School & College Sports Portal`,
    };
  }

  const formattedDate = date
    ? new Date(date + "T00:00:00").toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : date;

  const subject = `Sports Trial Invitation – ${sport || "Sports Department"} | Alpha Portal`;
  const body = `Dear ${fullName || "Student"},

Greetings from the Alpha Sports Department!

We are pleased to invite you for the upcoming ${sport || "Sports"} selection trial based on your registration${branch ? ` (${branch}${year ? `, ${year}` : ""})` : ""}.

Trial Schedule & Venue:
• Sport: ${sport || "Sports"}
• Date: ${formattedDate}
• Time: ${time}
• Place / Venue: ${place}

Important Instructions:
1. Please report at least 20 minutes before the scheduled time.
2. Wear proper sports attire and carry your Student ID card.
3. Bring your own personal water bottle and any required gear.

We look forward to seeing your performance on the field!

Best regards,
Sports Department Coordinator
Alpha School & College Sports Portal`;

  return { subject, body };
};

const sendTrialEmail = async (req, res) => {
  try {
    const {
      mailType = "trial",
      registrationId,
      studentName,
      studentEmail,
      sport,
      branch,
      year,
      place,
      date,
      time,
      feedback,
      mode,
      customSubject,
      customBody,
    } = req.body;

    if (mailType === "trial" && (!place || !date || !time)) {
      return res.status(400).json({ message: "Place, date, and time are required for trial mail" });
    }

    const draft = buildTrialEmailDraft({
      mailType,
      fullName: studentName,
      sport,
      branch,
      year,
      place,
      date,
      time,
      feedback,
    });

    const subject = customSubject?.trim() || draft.subject;
    const body = customBody?.trim() || draft.body;

    if (mode === "generate") {
      return res.json({ subject, body });
    }

    if (!studentEmail) {
      return res.status(400).json({ message: "Student email is required to send mail" });
    }

    let simulated = true;
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: studentEmail,
        subject,
        text: body,
      });
      simulated = false;
    }

    if (registrationId) {
      const nextStatus = mailType === "rejected" ? "rejected" : "accepted";
      await Registration.findByIdAndUpdate(registrationId, { status: nextStatus });
    }

    res.json({
      message: simulated
        ? `${mailType} email prepared for ${studentEmail} (configure SMTP_* in Server/.env for live delivery)`
        : `${mailType} email sent to ${studentEmail}`,
      simulated,
      to: studentEmail,
      subject,
      body,
    });
  } catch (err) {
    console.error("Trial email error:", err);
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  registerStudent,
  getAllRegistrations,
  getRegistrationById,
  getAcceptedRegistrationsBySport,
  updateRegistrationStatus,
  sendTrialEmail,
};