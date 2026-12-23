import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Calendar,
  Trophy,
  Phone,
  IdCard,
  Droplet,
  UserCheck,
  Clock,
  FileText,
  ChevronRight,
  User,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import jwtDecode from "jwt-decode";
import { motion } from "motion/react";
import { API_BASE_URL } from "../config/api";

const staggerParent = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

const statusBadgeClasses = {
  accepted: "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300",
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300",
};

const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isDemoUser = user?.email === "demo@alpha.com";
  const [form, setForm] = useState({});
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [myRegistrations, setMyRegistrations] = useState([]);

  const token = localStorage.getItem("authToken");
  let userId = user?.id;
  if (!userId && token) {
    try {
      const decoded = jwtDecode(token);
      userId = decoded.id;
    } catch (err) {
      console.error("Failed to decode token", err);
    }
  }

  useEffect(() => {
    if (!userId || !token) {
      setLoading(false);
      setError("Authentication token not found or invalid. Please log in.");
      return;
    }

    const fetchUserData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [profileRes, regRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/users/profile/${userId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }),
          fetch(`${API_BASE_URL}/api/register`, {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }),
        ]);

        if (!profileRes.ok) {
          const errorText = await profileRes.text();
          throw new Error(`API response error: ${profileRes.status} - ${errorText}`);
        }

        const data = await profileRes.json();
        setProfileData(data);
        setForm(data);

        if (regRes.ok) {
          const regs = await regRes.json();
          const list = Array.isArray(regs) ? regs : [];
          setMyRegistrations(
            list.filter(
              (r) => r.email?.toLowerCase() === data.email?.toLowerCase()
            )
          );
        }
      } catch (err) {
        console.error("Fetching user data failed:", err);
        setError(`Failed to load profile: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [userId, token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    if (!userId || !token) {
      setError("User not authenticated.");
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/users/profile/${userId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API save error: ${response.status} - ${errorText}`);
      }

      const updatedUser = await response.json();
      setProfileData(updatedUser);
      setForm(updatedUser);
      setEditMode(false);
    } catch (err) {
      console.error("Failed to save profile:", err);
      setError(`Failed to save profile: ${err.message}`);
    }
  };

  const ProfileDetail = ({ icon, label, value }) => (
    <motion.div
      variants={fadeUp}
      className="flex items-center gap-3 bg-gray-50 dark:bg-gray-900 p-4 rounded-xl shadow-sm"
    >
      <div className="text-lime-600 dark:text-yellow-400 shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-base font-semibold text-gray-800 dark:text-gray-100 truncate">
          {value}
        </p>
      </div>
    </motion.div>
  );

  const initials = (profileData?.fullname || user?.fullname || "S")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const editableFields = [
    { key: "fullname", label: "Full Name" },
    { key: "rollNumber", label: "Roll Number" },
    { key: "department", label: "Department" },
    { key: "year", label: "Academic Year" },
    { key: "age", label: "Age", type: "number" },
    { key: "sport", label: "Primary Sport" },
    { key: "bloodGroup", label: "Blood Group" },
    { key: "contactNumber", label: "Contact Number" },
  ];

  return (
    <div className="max-w-4xl pt-28 pb-12 mx-auto px-4 sm:px-6 font-poppins">
      <div className="flex items-center justify-between gap-3 pb-4 mb-6 border-b border-gray-200 dark:border-gray-800">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400"
        >
          <Link
            to="/"
            className="hover:text-lime-600 dark:hover:text-lime-400 transition font-medium"
          >
            Home
          </Link>
          <ChevronRight className="w-4 h-4 shrink-0" />
          <span className="inline-flex items-center gap-1.5 font-semibold text-lime-600 dark:text-lime-400">
            <User className="w-4 h-4" />
            My Profile
          </span>
        </nav>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-600 dark:text-gray-300 font-medium">
          Loading profile...
        </div>
      ) : error ? (
        <div className="text-center py-12 px-6 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300">
          {error}
        </div>
      ) : (
        <motion.div
          className="bg-white dark:bg-[#080808] rounded-3xl shadow-2xl p-6 sm:p-8 border border-gray-200 dark:border-gray-800"
          initial="hidden"
          animate="visible"
          variants={staggerParent}
        >
          <motion.div
            variants={fadeUp}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 mb-6 border-b border-gray-200 dark:border-gray-800"
          >
            <div className="flex items-center gap-4">
              {profileData?.profilePic ? (
                <img
                  src={profileData.profilePic}
                  alt="Profile"
                  className="w-16 h-16 rounded-full border-3 border-lime-500 object-cover shadow shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full border-3 border-lime-500 bg-lime-100 dark:bg-lime-900/50 text-lime-800 dark:text-lime-300 flex items-center justify-center text-xl font-extrabold shadow shrink-0">
                  {initials}
                </div>
              )}

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xl font-bold text-gray-900 dark:text-lime-400">
                    {profileData?.fullname}
                  </p>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-lime-100 text-lime-800 dark:bg-lime-900/50 dark:text-lime-300">
                    {profileData?.role || "student"}
                  </span>
                  {profileData?.status && (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider ${
                        statusBadgeClasses[profileData.status] || statusBadgeClasses.pending
                      }`}
                    >
                      {profileData.status}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                  {profileData?.email}
                </p>
              </div>
            </div>

            {!editMode && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditMode(true)}
                  className="px-4 py-2 rounded-full bg-lime-600 hover:bg-lime-700 text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
                >
                  Edit Details
                </button>
                {isDemoUser && (
                  <button
                    type="button"
                    onClick={() => navigate("/dashboard")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gray-900 dark:bg-yellow-400 text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-yellow-300 text-xs sm:text-sm font-semibold transition cursor-pointer"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Dashboard</span>
                  </button>
                )}
              </div>
            )}
          </motion.div>

          {editMode ? (
            <>
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6"
                variants={staggerParent}
              >
                {editableFields.map(({ key, label, type = "text" }) => (
                  <motion.div key={key} variants={fadeUp} className="relative z-0 w-full">
                    <input
                      id={key}
                      name={key}
                      type={type}
                      value={form[key] || ""}
                      onChange={handleChange}
                      placeholder=" "
                      className="peer w-full p-4 pt-6 text-base border border-gray-300 rounded-xl bg-white text-gray-900 dark:bg-[#1a1a1a] dark:text-gray-100 focus:border-lime-500 focus:ring-1 dark:border-none focus:ring-lime-500 transition-colors duration-200 outline-none"
                    />
                    <label
                      htmlFor={key}
                      className="absolute left-4 top-1 text-gray-500 text-sm pointer-events-none transition-all duration-200 ease-out peer-placeholder-shown:top-4 peer-placeholder-shown:text-gray-400 peer-placeholder-shown:text-base peer-focus:top-1 peer-focus:text-gray-500 peer-focus:text-sm"
                    >
                      {label}
                    </label>
                  </motion.div>
                ))}

                <motion.div variants={fadeUp} className="md:col-span-2 relative z-0 w-full">
                  <textarea
                    id="bio"
                    name="bio"
                    rows={2}
                    value={form.bio || ""}
                    onChange={handleChange}
                    placeholder=" "
                    className="peer w-full p-4 pt-6 text-base border border-gray-300 rounded-xl bg-white text-gray-900 dark:bg-[#1a1a1a] dark:text-gray-100 focus:border-lime-500 focus:ring-1 dark:border-none focus:ring-lime-500 transition-colors duration-200 outline-none resize-none"
                  />
                  <label
                    htmlFor="bio"
                    className="absolute left-4 top-1 text-gray-500 text-sm pointer-events-none transition-all duration-200 ease-out peer-placeholder-shown:top-4 peer-placeholder-shown:text-gray-400 peer-placeholder-shown:text-base peer-focus:top-1 peer-focus:text-gray-500 peer-focus:text-sm"
                  >
                    Sports Bio / Achievements
                  </label>
                </motion.div>
              </motion.div>

              <motion.div className="flex gap-4 mt-4" variants={staggerParent} animate="visible">
                <button
                  onClick={handleSave}
                  className="flex-1 flex items-center justify-center gap-2 bg-lime-600 text-white p-3 rounded-xl font-semibold hover:bg-lime-700 transition-colors duration-200 cursor-pointer"
                >
                  Save Changes
                </button>

                <button
                  onClick={() => setEditMode(false)}
                  className="flex-1 flex items-center justify-center gap-2 bg-gray-200 text-gray-900 p-3 rounded-xl font-semibold dark:bg-gray-800 dark:text-gray-100 hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors duration-200 cursor-pointer"
                >
                  Cancel
                </button>
              </motion.div>
            </>
          ) : (
            <>
              <motion.div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                variants={staggerParent}
                initial="hidden"
                animate="visible"
              >
                <ProfileDetail
                  icon={<IdCard className="w-5 h-5" />}
                  label="Roll Number"
                  value={profileData?.rollNumber || "Not set"}
                />
                <ProfileDetail
                  icon={<Building2 className="w-5 h-5" />}
                  label="Department"
                  value={profileData?.department || "Not set"}
                />
                <ProfileDetail
                  icon={<Calendar className="w-5 h-5" />}
                  label="Academic Year"
                  value={profileData?.year || "Not set"}
                />
                <ProfileDetail
                  icon={<UserCheck className="w-5 h-5" />}
                  label="Age"
                  value={profileData?.age ? `${profileData.age} yrs` : "Not set"}
                />
                <ProfileDetail
                  icon={<Trophy className="w-5 h-5" />}
                  label="Primary Sport"
                  value={profileData?.sport || "Not set"}
                />
                <ProfileDetail
                  icon={<Droplet className="w-5 h-5" />}
                  label="Blood Group"
                  value={profileData?.bloodGroup || "Not set"}
                />
                <ProfileDetail
                  icon={<Phone className="w-5 h-5" />}
                  label="Contact Number"
                  value={profileData?.contactNumber || "Not set"}
                />
                <ProfileDetail
                  icon={<Clock className="w-5 h-5" />}
                  label="Member Since"
                  value={
                    profileData?.createdAt
                      ? new Date(profileData.createdAt).toLocaleDateString("en-GB", {
                          month: "short",
                          year: "numeric",
                        })
                      : "2026"
                  }
                />
              </motion.div>

              {profileData?.bio && (
                <motion.div
                  variants={fadeUp}
                  className="mt-4 flex items-start gap-3 bg-gray-50 dark:bg-gray-900 p-4 rounded-xl shadow-sm"
                >
                  <FileText className="w-5 h-5 text-lime-600 dark:text-yellow-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      Sports Bio
                    </p>
                    <p className="text-sm text-gray-800 dark:text-gray-100 mt-0.5">
                      {profileData.bio}
                    </p>
                  </div>
                </motion.div>
              )}

              {myRegistrations.length > 0 && (
                <motion.div variants={fadeUp} className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-lime-300 mb-3">
                    My Sports Admissions ({myRegistrations.length})
                  </h3>
                  <div className="space-y-3">
                    {myRegistrations.map((reg) => (
                      <div
                        key={reg._id}
                        className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-xl bg-gray-50 dark:bg-gray-900"
                      >
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {reg.sport}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {reg.branch} • {reg.year}
                            {reg.experienceLevel ? ` • ${reg.experienceLevel}` : ""}
                            {reg.jerseySize ? ` • Jersey ${reg.jerseySize}` : ""}
                          </p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                            statusBadgeClasses[reg.status] || statusBadgeClasses.pending
                          }`}
                        >
                          {reg.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

            </>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default Profile;
