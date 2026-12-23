import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Calendar, ChevronRight } from "lucide-react";
import { FaFootballBall, FaBasketballBall, FaTableTennis, FaVolleyballBall, FaSwimmer } from "react-icons/fa";
import { GiCricketBat, GiHockey, GiTennisRacket } from "react-icons/gi";
import { MdSportsGymnastics, MdSportsKabaddi } from "react-icons/md";
import { motion } from "motion/react";
import { API_BASE_URL } from "../config/api";

const sportIcons = {
  Football: <FaFootballBall />,
  Cricket: <GiCricketBat />,
  Basketball: <FaBasketballBall />,
  Kabaddi: <MdSportsKabaddi />,
  Hockey: <GiHockey />,
  Volleyball: <FaVolleyballBall />,
  "Table Tennis": <FaTableTennis />,
  Swimming: <FaSwimmer />,
  Badminton: <GiTennisRacket />,
  Athletics: <MdSportsGymnastics />,
};

const Events = () => {
  const navigate = useNavigate();
  const [eventsData, setEventsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [appliedIds, setAppliedIds] = useState(() => {
    try {
      const apps = JSON.parse(localStorage.getItem("alpha_event_applications") || "[]");
      return apps.map((a) => a.eventId);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") === "dark";
    document.documentElement.classList.toggle("dark", savedTheme);
  }, []);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/events`, {
          headers: { "Content-Type": "application/json" },
        });
        const data = await res.json();
        setEventsData(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching events:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const groupedEvents = eventsData.reduce((acc, event) => {
    const sportName = event.sport?.name || event.sport || "General";
    if (!acc[sportName]) acc[sportName] = [];
    acc[sportName].push({ ...event, icon: sportIcons[sportName] || null });
    return acc;
  }, {});

  return (
    <div className="px-4 md:px-6 pt-28 pb-14 max-w-[85%] mx-auto font-poppins">
      <div className="flex items-center justify-between gap-3 pb-4 mb-8 border-b border-gray-200 dark:border-gray-800">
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
            <Calendar className="w-4 h-4" />
            Events Schedule
          </span>
        </nav>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-32">
          <svg
            className="animate-spin h-8 w-8 text-lime-600 dark:text-lime-400"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span className="ml-3 text-lg font-semibold text-gray-700 dark:text-gray-300">
            Loading events...
          </span>
        </div>
      ) : eventsData.length === 0 ? (
        <div className="text-center py-20 text-gray-700 dark:text-gray-300">
          No events available. Please check back later!
        </div>
      ) : (
        <motion.div
          className="flex flex-col gap-14"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.25 } },
          }}
        >
          {Object.keys(groupedEvents).map((sport, index, arr) => (
            <motion.div
              key={sport}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="pb-10"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="text-3xl text-lime-600 dark:text-yellow-400">
                    {groupedEvents[sport][0].icon}
                  </div>
                  <h2 className="text-2xl font-bold text-[#2E4600] dark:text-lime-300">
                    {sport}
                  </h2>
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-lime-100 text-lime-800 dark:bg-lime-900/50 dark:text-lime-300">
                  {groupedEvents[sport].length}{" "}
                  {groupedEvents[sport].length === 1 ? "Event" : "Events"}
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl shadow-md">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-100 dark:bg-[#222] text-gray-600 dark:text-gray-300 text-sm uppercase tracking-wider">
                      <th className="py-3 px-4 font-semibold w-16 text-center">Icon</th>
                      <th className="py-3 px-4 font-semibold min-w-[160px]">Event</th>
                      <th className="py-3 px-4 font-semibold min-w-[120px]">Event Date</th>
                      <th className="py-3 px-4 font-semibold min-w-[120px]">Last Date</th>
                      <th className="py-3 px-4 font-semibold min-w-[120px]">Time</th>
                      <th className="py-3 px-4 font-semibold min-w-[150px]">Venue</th>
                      <th className="py-3 px-4 font-semibold">Description</th>
                      <th className="py-3 px-4 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupedEvents[sport].map((event, idx) => {
                      const deadlineDate = event.registrationDeadline
                        ? new Date(event.registrationDeadline)
                        : new Date(new Date(event.date).getTime() - 2 * 24 * 60 * 60 * 1000);
                      const isClosed = deadlineDate < new Date();
                      return (
                      <motion.tr
                        key={event._id || idx}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: idx * 0.1 }}
                        className="bg-white dark:bg-[#111] border-t border-gray-100 dark:border-gray-800 hover:bg-lime-50/40 dark:hover:bg-[#1a1a1a] transition-all duration-300"
                      >
                        <td className="py-4 px-4 text-center text-lime-600 dark:text-yellow-400 text-xl">
                          {event.icon}
                        </td>
                        <td className="py-4 px-4 font-semibold text-gray-900 dark:text-white">
                          {event.title || `${sport} Match`}
                        </td>
                        <td className="py-4 px-4 text-gray-900 dark:text-gray-100 font-medium">
                          {new Date(event.date).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td className="py-4 px-4 text-xs sm:text-sm font-medium">
                          <span className={isClosed ? "text-red-500" : "text-lime-700 dark:text-lime-300"}>
                            {deadlineDate.toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-gray-900 dark:text-gray-100">{event.time}</td>
                        <td className="py-4 px-4 text-gray-900 dark:text-gray-100">{event.venue}</td>
                        <td className="py-4 px-4 text-gray-700 dark:text-gray-300">
                          {event.description}
                        </td>
                        <td className="py-4 px-4 text-right">
                          {appliedIds.includes(event._id || event.title) ? (
                            <span className="inline-block px-3.5 py-1.5 rounded-full text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300">
                              Applied ✓
                            </span>
                          ) : isClosed ? (
                            <span className="inline-block px-3.5 py-1.5 rounded-full text-xs font-semibold bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300">
                              Closed
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => navigate("/events/apply", { state: { event } })}
                              className="inline-block px-3.5 py-1.5 rounded-full text-xs font-semibold bg-lime-600 dark:bg-lime-400 text-white dark:text-gray-900 hover:bg-lime-500 dark:hover:bg-lime-300 transition cursor-pointer"
                            >
                              Apply
                            </button>
                          )}
                        </td>
                      </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {index !== arr.length - 1 && (
                <div className="mt-12 h-px bg-gradient-to-r from-gray-200 to-transparent dark:from-gray-700 dark:to-transparent"></div>
              )}
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
};

export default Events;
