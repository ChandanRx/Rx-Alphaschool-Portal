const User = require("../models/userSchema");
const Sport = require("../models/sportSchema");
const Event = require("../models/eventSchema");
const Registration = require("../models/registrationSchema");

const DEMO_EMAIL = "demo@alpha.com";

const seedDemoData = async () => {
  try {
    let demoUser = await User.findOne({ email: DEMO_EMAIL });

    if (!demoUser) {
      demoUser = await User.create({
        fullname: "Demo Student",
        email: DEMO_EMAIL,
        password: "demo123",
        role: "student",
        age: 20,
        department: "Computer Science",
        year: "3rd Year",
        rollNumber: "CS2026-042",
        bloodGroup: "O+",
        bio: "Varsity cricket all-rounder & inter-department sports captain.",
        sport: "Cricket",
        contactNumber: "9876543210",
        status: "accepted",
      });
      console.log("Demo account created: demo@alpha.com / demo123");
    } else if (!demoUser.rollNumber) {
      demoUser.year = demoUser.year || "3rd Year";
      demoUser.rollNumber = "CS2026-042";
      demoUser.bloodGroup = demoUser.bloodGroup || "O+";
      demoUser.bio = demoUser.bio || "Varsity cricket all-rounder & inter-department sports captain.";
      await demoUser.save();
    }

    let sports = await Sport.find();
    if (sports.length === 0) {
      sports = await Sport.insertMany([
        { name: "Cricket", maxPlayers: 15 },
        { name: "Football", maxPlayers: 16 },
        { name: "Basketball", maxPlayers: 12 },
        { name: "Badminton", maxPlayers: 8 },
      ]);
      console.log("Demo sports seeded");
    }

    const eventCount = await Event.countDocuments();
    if (eventCount === 0 && sports.length > 0) {
      const sportByName = Object.fromEntries(sports.map((s) => [s.name, s._id]));
      const fallbackSportId = sports[0]._id;

      await Event.insertMany([
        {
          title: "Inter-Department Cricket Cup",
          description: "Annual T20 knockout tournament across all engineering departments.",
          date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          registrationDeadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
          time: "09:30 AM",
          venue: "Alpha Main Ground",
          eligibility: "All Years",
          sport: sportByName["Cricket"] || fallbackSportId,
        },
        {
          title: "Alpha Football Championship",
          description: "7-a-side evening league matches under floodlights.",
          date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          registrationDeadline: new Date(Date.now() + 11 * 24 * 60 * 60 * 1000),
          time: "04:00 PM",
          venue: "North Turf Arena",
          eligibility: "All Students",
          sport: sportByName["Football"] || fallbackSportId,
        },
        {
          title: "Campus Basketball Invitational",
          description: "3v3 and 5v5 showcase games for registered student athletes.",
          date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
          registrationDeadline: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
          time: "11:00 AM",
          venue: "Indoor Sports Complex",
          eligibility: "All Years",
          sport: sportByName["Basketball"] || fallbackSportId,
        },
      ]);
      console.log("Demo events seeded");
    }

    const regCount = await Registration.countDocuments();
    if (regCount === 0) {
      await Registration.insertMany([
        {
          user: demoUser._id,
          fullName: "Demo Student",
          year: "3rd Year",
          branch: "Computer Science",
          age: 20,
          address: "Alpha Campus Hostel B-204",
          sport: "Cricket",
          status: "accepted",
          email: DEMO_EMAIL,
        },
        {
          user: demoUser._id,
          fullName: "Aarav Sharma",
          year: "2nd Year",
          branch: "Mechanical",
          age: 19,
          address: "Alpha Campus Hostel A-112",
          sport: "Football",
          status: "accepted",
          email: "aarav.demo@alpha.com",
        },
        {
          user: demoUser._id,
          fullName: "Priya Verma",
          year: "4th Year",
          branch: "Electrical",
          age: 21,
          address: "Alpha Campus Hostel C-305",
          sport: "Basketball",
          status: "pending",
          email: "priya.demo@alpha.com",
        },
      ]);
      console.log("Demo registrations seeded");
    }
  } catch (error) {
    console.error("Error seeding demo data:", error.message);
  }
};

module.exports = seedDemoData;
