import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useNavigate, Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { API_BASE_URL } from "../config/api";
import { useAuth } from "../context/AuthContext";
import SelectDropdown from "../components/SelectDropdown";
import DatePicker from "../components/DatePicker";

const calculateAgeFromDob = (dob) => {
  if (!dob) return "";
  const birthDate = new Date(dob + "T00:00:00");
  if (Number.isNaN(birthDate.getTime())) return "";
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age >= 0 ? String(age) : "";
};

const sportsOptions = [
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
];

const yearOptions = ["1st Year", "2nd Year", "3rd Year", "4th Year"];
const branchOptions = ["Computer Science", "Mechanical", "Electrical", "Civil", "Chemical"];
const genderOptions = ["Male", "Female", "Other"];
const bloodGroupOptions = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const experienceOptions = [
  "Beginner",
  "School / College Level",
  "District Level",
  "State Level",
  "National Level",
];
const jerseySizeOptions = ["XS", "S", "M", "L", "XL", "XXL"];

const inputClass =
  "w-full px-4 py-2 rounded-md border border-gray-300 dark:border-none bg-gray-50 dark:bg-[#101010] focus:outline-none focus:ring-2 focus:ring-lime-500 dark:focus:ring-lime-400";

const Register = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const formRef = useRef(null);
  const loggedInUserEmail = user?.email || "";

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.fullname || "",
    rollNumber: "",
    year: "",
    branch: "",
    age: "",
    dob: "",
    gender: "",
    bloodGroup: "",
    contact: "",
    address: "",
    email: loggedInUserEmail,
    sport: "",
    experienceLevel: "Beginner",
    jerseySize: "",
    medicalConditions: "",
    achievements: "",
    declarationAccepted: false,
  });

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      email: user?.email || prev.email,
      fullName: prev.fullName || user?.fullname || "",
    }));
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === "dob") {
      setFormData((prev) => ({
        ...prev,
        dob: value,
        age: calculateAgeFromDob(value),
      }));
      return;
    }
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleNextStep = () => {
    if (formRef.current && !formRef.current.reportValidity()) {
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.declarationAccepted) {
      toast.error("Please accept the Sports Department admission declaration.");
      return;
    }

    setLoading(true);
    const token = localStorage.getItem("authToken");

    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
      });

      const res = await fetch(`${API_BASE_URL}/api/register`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: data,
      });

      const result = await res.json();

      if (res.ok) {
        toast.success("Sports Department admission submitted successfully!");
        setFormData({
          fullName: user?.fullname || "",
          rollNumber: "",
          year: "",
          branch: "",
          age: "",
          dob: "",
          gender: "",
          bloodGroup: "",
          contact: "",
          address: "",
          email: loggedInUserEmail,
          sport: "",
          experienceLevel: "Beginner",
          jerseySize: "",
          medicalConditions: "",
          achievements: "",
          declarationAccepted: false,
        });
        setStep(1);
        setTimeout(() => navigate("/teams"), 1200);
      } else {
        toast.error(result.message || "Admission submission failed!");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen font-poppins bg-gray-50 dark:bg-[rgba(34,197,94,0.6)] text-gray-900 dark:text-gray-100 transition-colors duration-500">
      <motion.div
        className="w-[20%] hidden md:flex flex-col justify-center items-center p-10 bg-[rgba(255,237,74,0.6)] dark:bg-black"
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1
          className="text-5xl font-extrabold tracking-widest relative inline-block 
               [writing-mode:vertical-rl] rotate-180 
               font-poppins hover:scale-105 hover:tracking-[0.2em] transition-all duration-300 ease-in-out"
        >
          <span
            className="
              bg-gradient-to-b from-[#14532d] via-[#071f0f] to-[#43544b] 
              dark:from-[#FFFC30] dark:via-[#FFD700] dark:to-[#FFB800] 
              text-transparent bg-clip-text drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)] 
              dark:drop-shadow-[0_2px_4px_rgba(255,255,48,0.6)]
            "
          >
            Admi
          </span>
          <span
            className="
              italic 
              bg-gradient-to-b from-[#43544b] via-[#071f0f] to-[#14532d] 
              dark:from-[#FFB800] dark:via-[#FFD700] dark:to-[#FFFC30] 
              text-transparent bg-clip-text 
            "
          >
            ssion
          </span>
        </h1>
      </motion.div>

      <div className="flex-grow px-4 md:px-10 pt-28 md:pt-32 pb-12 max-w-[92%] md:max-w-[80%] mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 px-1">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-200">
            <Link to="/" className="hover:text-lime-700 dark:hover:text-yellow-300 transition font-medium">
              Home
            </Link>
            <ChevronRight className="w-4 h-4 shrink-0" />
            <span className="font-medium">Sports Admission</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
            <span className="font-semibold text-lime-700 dark:text-yellow-300">
              {step === 1 ? "Student Details" : "Sports & Medical"}
            </span>
          </nav>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-lime-100 text-lime-800 dark:bg-black/60 dark:text-yellow-300">
            Step {step} of 2
          </span>
        </div>

        <motion.form
          ref={formRef}
          onSubmit={handleSubmit}
          className="bg-white dark:bg-black rounded-lg shadow-lg p-8 space-y-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="grid grid-cols-2 gap-3 pb-2">
            <div
              className={`h-2 rounded-full transition-colors ${
                step >= 1 ? "bg-lime-600 dark:bg-lime-400" : "bg-gray-200 dark:bg-gray-800"
              }`}
            />
            <div
              className={`h-2 rounded-full transition-colors ${
                step === 2 ? "bg-lime-600 dark:bg-lime-400" : "bg-gray-200 dark:bg-gray-800"
              }`}
            />
          </div>

          {step === 1 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="fullName" className="block mb-1 font-semibold">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="rollNumber" className="block mb-1 font-semibold">
                    Student ID / Roll Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="rollNumber"
                    name="rollNumber"
                    value={formData.rollNumber}
                    onChange={handleChange}
                    required
                    placeholder="e.g. CS2026-042"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SelectDropdown
                  label="Academic Year"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  options={yearOptions}
                  placeholder="Select Year"
                  required
                />

                <SelectDropdown
                  label="Department / Branch"
                  name="branch"
                  value={formData.branch}
                  onChange={handleChange}
                  options={branchOptions}
                  placeholder="Select Branch"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                <DatePicker
                  label="Date of Birth"
                  name="dob"
                  value={formData.dob}
                  onChange={handleChange}
                  placeholder="Select Birth Date"
                  maxDate={new Date().toISOString().split("T")[0]}
                  minYear={1995}
                  maxYear={new Date().getFullYear()}
                  required
                />

                <div>
                  <label htmlFor="age" className="block mb-1 font-semibold">
                    Age <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    id="age"
                    name="age"
                    value={formData.age}
                    readOnly
                    required
                    placeholder="Auto from DOB"
                    className="w-full px-4 py-2 rounded-md border border-gray-300 dark:border-none bg-gray-100 dark:bg-[#101010] text-gray-600 dark:text-gray-300 cursor-not-allowed"
                  />
                </div>

                <SelectDropdown
                  label="Gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  options={genderOptions}
                  placeholder="Select Gender"
                  required
                />

                <SelectDropdown
                  label="Blood Group"
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleChange}
                  options={bloodGroupOptions}
                  placeholder="Select"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact" className="block mb-1 font-semibold">
                    Student Contact Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    id="contact"
                    name="contact"
                    value={formData.contact}
                    onChange={handleChange}
                    required
                    placeholder="Enter 10-digit mobile number"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block mb-1 font-semibold">
                    Email (logged in)
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    readOnly
                    className="w-full px-4 py-2 rounded-md border border-gray-300 dark:border-none bg-gray-100 dark:bg-[#101010] text-gray-600 dark:text-gray-300 cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="address" className="block mb-1 font-semibold">
                  Residential / Hostel Address <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  rows={2}
                  placeholder="Enter your residential or hostel address"
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="px-8 py-3 bg-lime-600 dark:bg-lime-400 hover:bg-lime-500 dark:hover:bg-lime-300 text-white dark:text-gray-900 font-semibold rounded-full shadow-lg transition cursor-pointer"
                >
                  Next →
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <SelectDropdown
                  label="Select Sport"
                  name="sport"
                  value={formData.sport}
                  onChange={handleChange}
                  options={sportsOptions}
                  placeholder="Choose a sport"
                  required
                />

                <SelectDropdown
                  label="Experience Level"
                  name="experienceLevel"
                  value={formData.experienceLevel}
                  onChange={handleChange}
                  options={experienceOptions}
                  placeholder=""
                  required
                />

                <SelectDropdown
                  label="Kit / Jersey Size"
                  name="jerseySize"
                  value={formData.jerseySize}
                  onChange={handleChange}
                  options={jerseySizeOptions}
                  placeholder="Select Size"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="medicalConditions" className="block mb-1 font-semibold">
                    Medical Conditions / Allergies
                  </label>
                  <input
                    type="text"
                    id="medicalConditions"
                    name="medicalConditions"
                    value={formData.medicalConditions}
                    onChange={handleChange}
                    placeholder="None (or specify allergies/injuries)"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="achievements" className="block mb-1 font-semibold">
                    Past Sports Achievements (Optional)
                  </label>
                  <input
                    type="text"
                    id="achievements"
                    name="achievements"
                    value={formData.achievements}
                    onChange={handleChange}
                    placeholder="e.g. Inter-school runner-up 2025"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-lg bg-gray-50 dark:bg-[#101010]">
                <input
                  type="checkbox"
                  id="declarationAccepted"
                  name="declarationAccepted"
                  checked={formData.declarationAccepted}
                  onChange={handleChange}
                  className="mt-1 h-4 w-4 accent-lime-600 cursor-pointer"
                />
                <label htmlFor="declarationAccepted" className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                  I declare that the information provided above is true, I am medically fit for sports activities, and I agree to follow the Sports Department rules and code of conduct. <span className="text-red-500">*</span>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-6 py-3 rounded-full border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 font-semibold hover:bg-gray-100 dark:hover:bg-[#1a1a1a] transition cursor-pointer"
                >
                  ← Back
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className={`px-8 py-3 bg-lime-600 dark:bg-lime-400 hover:bg-lime-500 dark:hover:bg-lime-300 text-white dark:text-gray-900 font-semibold rounded-full shadow-lg transition cursor-pointer ${loading ? "opacity-70 cursor-not-allowed" : ""}`}
                >
                  {loading ? "Submitting Admission..." : "Submit Admission Form"}
                </button>
              </div>
            </div>
          )}
        </motion.form>
      </div>
    </div>
  );
};

export default Register;
