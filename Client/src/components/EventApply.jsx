import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, ChevronRight, Clock, MapPin } from "lucide-react";
import { toast, Toaster } from "sonner";
import { useAuth } from "../context/AuthContext";
import SelectDropdown from "./SelectDropdown";

const yearOptions = ["1st Year", "2nd Year", "3rd Year", "4th Year"];
const branchOptions = ["Computer Science", "Mechanical", "Electrical", "Civil", "Chemical"];

const inputClass =
  "w-full px-4 py-2 rounded-md border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#101010] text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-lime-500 dark:focus:ring-lime-400";

const EventApply = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const event = location.state?.event;

  const [form, setForm] = useState({
    fullName: user?.fullname || "",
    rollNumber: "",
    branch: "",
    year: "",
    contact: "",
    notes: "",
  });

  if (!event) {
    return (
      <div className="min-h-screen px-4 pt-28 pb-12 max-w-3xl mx-auto font-poppins text-center">
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          No event selected. Please choose an event from the schedule first.
        </p>
        <Link
          to="/events"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-lime-600 dark:bg-lime-400 text-white dark:text-gray-900 font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Events</span>
        </Link>
      </div>
    );
  }

  const sportName = event.sport?.name || event.sport || "Sports";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const existing = JSON.parse(localStorage.getItem("alpha_event_applications") || "[]");
    const newApplication = {
      id: `ev-app-${Date.now()}`,
      eventId: event._id || event.title,
      eventTitle: event.title || `${sportName} Match`,
      sport: sportName,
      eventDate: event.date,
      eventTime: event.time,
      eventVenue: event.venue,
      email: user?.email || "",
      appliedAt: new Date().toISOString(),
      ...form,
    };
    localStorage.setItem(
      "alpha_event_applications",
      JSON.stringify([newApplication, ...existing])
    );

    toast.success(`Successfully applied for ${newApplication.eventTitle}!`);
    setTimeout(() => navigate("/events"), 900);
  };

  return (
    <div className="min-h-screen px-4 sm:px-6 pt-28 pb-14 max-w-3xl mx-auto font-poppins">
      <Toaster position="bottom-right" richColors />

      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400"
        >
          <Link to="/" className="hover:text-lime-600 dark:hover:text-lime-400 font-medium">
            Home
          </Link>
          <ChevronRight className="w-4 h-4 shrink-0" />
          <Link to="/events" className="hover:text-lime-600 dark:hover:text-lime-400 font-medium">
            Events
          </Link>
          <ChevronRight className="w-4 h-4 shrink-0" />
          <span className="font-semibold text-lime-600 dark:text-lime-400">Apply</span>
        </nav>

        <button
          type="button"
          onClick={() => navigate("/events")}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gray-300 dark:border-gray-700 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#1a1a1a] transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#141414] border border-gray-200 dark:border-gray-800 shadow-xl overflow-hidden">
        <div className="p-6 bg-lime-600 dark:bg-black text-white border-b border-lime-500/30 dark:border-gray-800">
          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/20 dark:bg-lime-400 dark:text-gray-900">
            {sportName} Event Application
          </span>
          <h1 className="text-2xl font-bold mt-2 dark:text-yellow-300">
            {event.title || `${sportName} Match`}
          </h1>
          <div className="flex flex-wrap gap-4 text-xs sm:text-sm text-lime-50 dark:text-gray-300 mt-2">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              {new Date(event.date).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {event.time}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              {event.venue}
            </span>
            <span className="flex items-center gap-1.5 font-semibold text-yellow-200 dark:text-yellow-300">
              Last Date:{" "}
              {new Date(
                event.registrationDeadline ||
                  new Date(event.date).getTime() - 2 * 24 * 60 * 60 * 1000
              ).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">
                Student Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                required
                placeholder="Your full name"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">
                Roll Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="rollNumber"
                value={form.rollNumber}
                onChange={handleChange}
                required
                placeholder="e.g. CS2026-042"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SelectDropdown
              label="Branch"
              name="branch"
              value={form.branch}
              onChange={handleChange}
              options={branchOptions}
              placeholder="Select Branch"
              required
            />

            <SelectDropdown
              label="Academic Year"
              name="year"
              value={form.year}
              onChange={handleChange}
              options={yearOptions}
              placeholder="Select Year"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">
              Contact Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              name="contact"
              value={form.contact}
              onChange={handleChange}
              required
              placeholder="10-digit mobile number"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">
              Preferred Position / Notes (Optional)
            </label>
            <input
              type="text"
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="e.g. Opening batsman, Captain, Solo runner"
              className={inputClass}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-200 dark:border-gray-800">
            <button
              type="button"
              onClick={() => navigate("/events")}
              className="px-5 py-2.5 rounded-full border border-gray-300 dark:border-gray-700 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#1f1f1f] cursor-pointer"
            >
              ← Back
            </button>
            <button
              type="submit"
              className="px-7 py-2.5 rounded-full bg-lime-600 dark:bg-lime-400 text-white dark:text-gray-900 text-sm font-semibold hover:bg-lime-500 dark:hover:bg-lime-300 shadow cursor-pointer"
            >
              Submit Application
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventApply;
