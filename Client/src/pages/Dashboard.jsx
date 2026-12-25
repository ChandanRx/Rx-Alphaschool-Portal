import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { toast, Toaster } from "sonner";
import { API_BASE_URL } from "../config/api";
import { useAuth } from "../context/AuthContext";
import SelectDropdown from "../components/SelectDropdown";
import DatePicker from "../components/DatePicker";
import TrialMailComposer from "../components/TrialMailComposer";
import Pagination from "../components/Pagination";

const ADMIN_PAGE_SIZE = 5;

const Dashboard = () => {
  const { user } = useAuth();
  const isDemoAdmin = user?.email === "demo@alpha.com" && user?.role !== "admin";
  const [activePage, setActivePage] = useState("dashboard");
  const [players, setPlayers] = useState([]);
  const [sports, setSports] = useState([]);
  const [events, setEvents] = useState([]);
  const [playerSearch, setPlayerSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [playerSportFilter, setPlayerSportFilter] = useState("all");
  const [playersPage, setPlayersPage] = useState(1);

  const [trialPlayer, setTrialPlayer] = useState(null);
  const [trialMailType, setTrialMailType] = useState("trial");
  const [invitedIds, setInvitedIds] = useState([]);
  const [trialSearch, setTrialSearch] = useState("");
  const [trialsPage, setTrialsPage] = useState(1);
  const [teamSearch, setTeamSearch] = useState("");
  const [teamsPage, setTeamsPage] = useState(1);
  const [sportSearch, setSportSearch] = useState("");
  const [sportsPage, setSportsPage] = useState(1);
  const [eventSearch, setEventSearch] = useState("");
  const [eventsPage, setEventsPage] = useState(1);

  const openMailComposer = (player, mailType = "trial") => {
    setTrialMailType(mailType);
    setTrialPlayer(player);
  };

  const renderPlayerActions = (player) => {
    const isInvited = invitedIds.includes(player._id);
    if (player.status === "accepted" || player.status === "rejected") {
      return (
        <button
          type="button"
          onClick={() =>
            openMailComposer(
              player,
              player.status === "rejected" ? "rejected" : "selected"
            )
          }
          className="px-3.5 py-1 rounded-full text-xs font-semibold border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#1a1a1a] text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-[#262626] transition cursor-pointer"
        >
          Edit
        </button>
      );
    }

    if (isInvited) {
      return (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => openMailComposer(player, "trial")}
            className="px-3 py-1 rounded-full text-xs font-semibold bg-lime-600 hover:bg-lime-500 dark:bg-yellow-400 dark:text-gray-900 dark:hover:bg-yellow-300 text-white transition cursor-pointer"
          >
            Resend Email
          </button>
          <button
            type="button"
            onClick={() => openMailComposer(player, "selected")}
            className="px-3 py-1 rounded-full text-xs font-semibold bg-green-600 hover:bg-green-500 text-white transition cursor-pointer"
          >
            Selected
          </button>
          <button
            type="button"
            onClick={() => openMailComposer(player, "rejected")}
            className="px-3 py-1 rounded-full text-xs font-semibold bg-red-600 hover:bg-red-500 text-white transition cursor-pointer"
          >
            Rejected
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => openMailComposer(player, "trial")}
        className="px-3.5 py-1 rounded-full text-xs font-semibold bg-lime-600 hover:bg-lime-500 dark:bg-yellow-400 dark:text-gray-900 dark:hover:bg-yellow-300 text-white transition cursor-pointer"
      >
        Send Trial Mail
      </button>
    );
  };
  const [trialInvites, setTrialInvites] = useState([]);
  const [teamYearFilter, setTeamYearFilter] = useState("all");
  const [teamSportFilter, setTeamSportFilter] = useState("all");
  const [eventApplications, setEventApplications] = useState([]);

  const [newSportName, setNewSportName] = useState("");
  const [newSportMaxPlayers, setNewSportMaxPlayers] = useState(16);

  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDesc, setNewEventDesc] = useState("");
  const [newEventDate, setNewEventDate] = useState("");
  const [newEventDeadline, setNewEventDeadline] = useState("");
  const [newEventSport, setNewEventSport] = useState("");
  const [newEventTime, setNewEventTime] = useState("");
  const [newEventVenue, setNewEventVenue] = useState("");

  const token = localStorage.getItem("authToken");
  const authHeaders = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

  useEffect(() => {
    fetchPlayers();
    fetchSports();
    fetchEvents();
    try {
      const savedApps = JSON.parse(localStorage.getItem("alpha_event_applications") || "[]");
      setEventApplications(Array.isArray(savedApps) ? savedApps : []);
    } catch {
      setEventApplications([]);
    }
  }, []);


  const fetchPlayers = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/register`, { headers: authHeaders });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Failed to load players");
        return;
      }
      setPlayers(Array.isArray(data) ? data : data.players || []);
    } catch (err) {
      toast.error("Failed to fetch players");
    }
  };

  const fetchSports = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/sports`, { headers: authHeaders });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Failed to load sports");
        return;
      }
      setSports(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error("Failed to fetch sports");
    }
  };

  const fetchEvents = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/events`, { headers: authHeaders });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Failed to load events");
        return;
      }
      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error("Failed to fetch events");
    }
  };

  const updatePlayerStatus = async (id, status) => {
    if (isDemoAdmin) {
      setPlayers((prev) =>
        prev.map((p) => (p._id === id ? { ...p, status } : p))
      );
      toast.success(`Demo mode: Player marked as ${status}`);
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/register/${id}/status`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ status }),
      });
      const result = await res.json();
      if (!res.ok) {
        toast.error(result.message || `Failed to update status (${res.status})`);
        return;
      }
      toast.success(`Player status updated to ${status}`);
      fetchPlayers();
    } catch (err) {
      toast.error("Error updating player status");
    }
  };

  const addSport = async () => {
    if (!newSportName.trim()) {
      toast.error("Enter a valid sport name");
      return;
    }
    if (isDemoAdmin) {
      const demoSport = {
        _id: `demo-sport-${Date.now()}`,
        name: newSportName.trim(),
        maxPlayers: Number(newSportMaxPlayers),
      };
      setSports((prev) => [...prev, demoSport]);
      setNewSportName("");
      setNewSportMaxPlayers(16);
      toast.success(`Demo mode: "${demoSport.name}" added`);
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/sports`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ name: newSportName.trim(), maxPlayers: Number(newSportMaxPlayers) }),
      });
      const result = await res.json();
      if (!res.ok) {
        toast.error(result.message || "Failed to add sport");
        return;
      }
      setSports((prev) => [...prev, result]);
      setNewSportName("");
      setNewSportMaxPlayers(16);
      toast.success(`"${result.name}" added successfully`);
    } catch (err) {
      toast.error("Error adding sport");
    }
  };

  const removeSport = async (id) => {
    if (!window.confirm("Are you sure you want to delete this sport?")) return;
    if (isDemoAdmin) {
      setSports((prev) => prev.filter((s) => s._id !== id));
      toast.success("Demo mode: Sport removed");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/sports/${id}`, { method: "DELETE", headers: authHeaders });
      const result = await res.json();
      if (res.ok) {
        setSports((prev) => prev.filter((s) => s._id !== id));
        toast.success("Sport removed successfully");
      } else {
        toast.error(result.message || "Failed to remove sport");
      }
    } catch (err) {
      toast.error("Error deleting sport");
    }
  };

  const addEvent = async () => {
    if (!newEventTitle || !newEventDate || !newEventSport || !newEventTime || !newEventVenue) {
      toast.error("Please fill all event fields");
      return;
    }

    if (isDemoAdmin) {
      const matchedSport = sports.find((s) => s._id === newEventSport);
      const demoEvent = {
        _id: `demo-event-${Date.now()}`,
        title: newEventTitle.trim(),
        description: newEventDesc.trim(),
        date: newEventDate,
        registrationDeadline: newEventDeadline || newEventDate,
        time: newEventTime.trim(),
        venue: newEventVenue.trim(),
        sport: matchedSport || { _id: newEventSport, name: "Sport" },
      };
      setEvents((prev) => [...prev, demoEvent]);
      setNewEventTitle("");
      setNewEventDesc("");
      setNewEventDate("");
      setNewEventDeadline("");
      setNewEventTime("");
      setNewEventVenue("");
      setNewEventSport("");
      toast.success(`Demo mode: "${demoEvent.title}" added`);
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/events`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          title: newEventTitle.trim(),
          description: newEventDesc.trim(),
          date: newEventDate,
          registrationDeadline: newEventDeadline || newEventDate,
          time: newEventTime.trim(),
          venue: newEventVenue.trim(),
          sport: newEventSport,
        }),
      });
      const result = await res.json();
      if (res.ok) {
        fetchEvents();
        setNewEventTitle("");
        setNewEventDesc("");
        setNewEventDate("");
        setNewEventDeadline("");
        setNewEventTime("");
        setNewEventVenue("");
        setNewEventSport("");
        toast.success("Event added successfully");
      } else {
        toast.error(result.message || "Failed to add event");
      }
    } catch (err) {
      toast.error("Error adding event");
    }
  };

  const removeEvent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;
    if (isDemoAdmin) {
      setEvents((prev) => prev.filter((e) => e._id !== id));
      toast.success("Demo mode: Event removed");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/events/${id}`, { method: "DELETE", headers: authHeaders });
      const result = await res.json();
      if (res.ok) {
        setEvents((prev) => prev.filter((e) => e._id !== id));
        toast.success("Event removed successfully");
      } else {
        toast.error(result.message || "Failed to remove event");
      }
    } catch (err) {
      toast.error("Error deleting event");
    }
  };


  const totalPlayers = players.length;
  const acceptedPlayers = players.filter((p) => p.status === "accepted").length;
  const pendingPlayers = players.filter((p) => p.status === "pending").length;
  const rejectedPlayers = players.filter((p) => p.status === "rejected").length;
  const totalSports = sports.length;
  const totalEvents = events.length;

  const filteredPlayers = players.filter((p) => {
    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    const matchesSport = playerSportFilter === "all" || p.sport === playerSportFilter;
    const q = playerSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.fullName?.toLowerCase().includes(q) ||
      p.rollNumber?.toLowerCase().includes(q) ||
      p.sport?.toLowerCase().includes(q) ||
      p.branch?.toLowerCase().includes(q);
    return matchesStatus && matchesSport && matchesQuery;
  });

  const paginatedPlayers = filteredPlayers.slice(
    (playersPage - 1) * ADMIN_PAGE_SIZE,
    playersPage * ADMIN_PAGE_SIZE
  );

  const filteredTrials = players.filter((p) => {
    const q = trialSearch.trim().toLowerCase();
    return (
      !q ||
      p.fullName?.toLowerCase().includes(q) ||
      p.email?.toLowerCase().includes(q) ||
      p.sport?.toLowerCase().includes(q)
    );
  });

  const paginatedTrials = filteredTrials.slice(
    (trialsPage - 1) * ADMIN_PAGE_SIZE,
    trialsPage * ADMIN_PAGE_SIZE
  );

  const filteredTeamPlayers = players.filter((p) => {
    const yrMatch = teamYearFilter === "all" || p.year === teamYearFilter;
    const spMatch = teamSportFilter === "all" || p.sport === teamSportFilter;
    const q = teamSearch.trim().toLowerCase();
    const qMatch =
      !q ||
      p.fullName?.toLowerCase().includes(q) ||
      p.rollNumber?.toLowerCase().includes(q) ||
      p.branch?.toLowerCase().includes(q);
    return yrMatch && spMatch && qMatch;
  });

  const paginatedTeamPlayers = filteredTeamPlayers.slice(
    (teamsPage - 1) * ADMIN_PAGE_SIZE,
    teamsPage * ADMIN_PAGE_SIZE
  );

  const filteredSports = sports.filter((s) =>
    s.name?.toLowerCase().includes(sportSearch.trim().toLowerCase())
  );

  const paginatedSports = filteredSports.slice(
    (sportsPage - 1) * ADMIN_PAGE_SIZE,
    sportsPage * ADMIN_PAGE_SIZE
  );

  const filteredEventsList = events.filter((ev) => {
    const q = eventSearch.trim().toLowerCase();
    return (
      !q ||
      ev.title?.toLowerCase().includes(q) ||
      ev.venue?.toLowerCase().includes(q) ||
      (ev.sport?.name || ev.sport || "").toLowerCase().includes(q)
    );
  });

  const paginatedEvents = filteredEventsList.slice(
    (eventsPage - 1) * ADMIN_PAGE_SIZE,
    eventsPage * ADMIN_PAGE_SIZE
  );

  const staggerParent = { hidden: {}, visible: { transition: { staggerChildren: 0.15 } } };
  const fadeUp = { hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } };

  return (
    <div className="flex flex-col md:mt-20 md:flex-row min-h-screen bg-gray-50 dark:bg-[rgba(25,123,60,1)] font-poppins">
      <Toaster position="bottom-right" richColors />

      <motion.aside
        initial={{ x: -50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="w-full md:w-[20%] mt-20 md:mt-0 pt-[8vh] pb-2 bg-[rgba(252,242,145)] dark:bg-black flex flex-col"
      >
        <div className="py-6 px-6">
          <div className="text-2xl font-extrabold dark:text-yellow-500">Alpha Admin</div>
          {isDemoAdmin && (
            <span
              title="Actions update locally in demo preview mode"
              className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-lime-700 text-white dark:bg-yellow-400 dark:text-gray-900"
            >
              Demo Preview
            </span>
          )}
        </div>
        <motion.nav
          className="flex flex-col flex-grow px-4 space-y-2 dark:text-lime-50"
          initial="hidden"
          animate="visible"
          variants={staggerParent}
        >
          {["dashboard", "players", "trials", "teams", "sports", "events"].map((page) => (
            <motion.button
              key={page}
              variants={fadeUp}
              whileHover={{ scale: 1.05 }}
              onClick={() => {
                setTrialPlayer(null);
                setActivePage(page);
              }}
              className={`text-left px-3 py-2 rounded-md font-semibold transition
                ${activePage === page ? "bg-black dark:text-lime-200 text-lime-50 dark:bg-lime-600" : "dark:hover:bg-[#101010] hover:bg-lime-700"}
              `}
            >
              {page.charAt(0).toUpperCase() + page.slice(1)}
            </motion.button>
          ))}
        </motion.nav>
      </motion.aside>


      <main className="w-full md:flex-grow p-4 mt-20 md:mt-10 sm:p-6 md:p-10 pt-[8vh] max-w-full md:max-w-[80%] bg-white dark:bg-[rgba(25,123,60,1)] mx-auto">

        {trialPlayer ? (
          <TrialMailComposer
            player={trialPlayer}
            initialMailType={trialMailType}
            isDemoAdmin={isDemoAdmin}
            onBack={() => setTrialPlayer(null)}
            onSent={(id, details) => {
              setInvitedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
              if (details.mailType === "trial") {
                setTrialInvites((prev) => [
                  ...prev.filter((t) => t.playerId !== id),
                  { playerId: id, ...details },
                ]);
              }
              const nextStatus =
                details.mailType === "rejected"
                  ? "rejected"
                  : details.mailType === "selected"
                  ? "accepted"
                  : "pending";
              setPlayers((prev) =>
                prev.map((p) => (p._id === id ? { ...p, status: nextStatus } : p))
              );
            }}
          />
        ) : (
          <>
        {activePage === "dashboard" && (
          <>
            <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
              className="text-4xl md:text-5xl font-extrabold mb-8 text-[#2E4600] dark:text-[#FFFC30]">
              Dash<span className="bg-gradient-to-r from-lime-500 to-emerald-400 bg-clip-text text-transparent dark:from-yellow-400 dark:to-lime-400">board</span>
            </motion.h1>
            <motion.div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6"
              initial="hidden" animate="visible" variants={staggerParent}>
              {[
                { label: "Total Players", value: totalPlayers },
                { label: "Accepted", value: acceptedPlayers, color: "text-green-500" },
                { label: "Pending", value: pendingPlayers, color: "text-yellow-500" },
                { label: "Rejected", value: rejectedPlayers, color: "text-red-500" },
                { label: "Total Sports", value: totalSports },
                { label: "Scheduled Events", value: totalEvents, color: "text-lime-600 dark:text-lime-400" },
              ].map((item, i) => (
                <motion.div key={i} variants={fadeUp}
                  className="bg-white dark:bg-black dark:text-white p-4 sm:p-6 rounded-lg shadow-lg">
                  <h2 className="text-sm sm:text-base">{item.label}</h2>
                  <p className={`text-2xl sm:text-3xl font-bold ${item.color || ""}`}>{item.value}</p>
                </motion.div>
              ))}
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
              <div className="bg-white dark:bg-black dark:text-white p-5 rounded-lg shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold">Recent Admissions</h2>
                  <button
                    type="button"
                    onClick={() => setActivePage("players")}
                    className="text-xs font-semibold text-lime-600 dark:text-yellow-400 hover:underline cursor-pointer"
                  >
                    View All →
                  </button>
                </div>
                <div className="space-y-2.5">
                  {players.slice(0, 4).map((p) => (
                    <div
                      key={p._id}
                      className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-[#141414] text-sm"
                    >
                      <div>
                        <p className="font-semibold">{p.fullName}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {p.sport} • {p.branch}
                        </p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize bg-lime-100 text-lime-800 dark:bg-lime-900/50 dark:text-lime-300">
                        {p.status}
                      </span>
                    </div>
                  ))}
                  {players.length === 0 && (
                    <p className="text-sm text-gray-500">No admissions yet.</p>
                  )}
                </div>
              </div>

              <div className="bg-white dark:bg-black dark:text-white p-5 rounded-lg shadow-lg">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold">Upcoming Events</h2>
                  <button
                    type="button"
                    onClick={() => setActivePage("events")}
                    className="text-xs font-semibold text-lime-600 dark:text-yellow-400 hover:underline cursor-pointer"
                  >
                    Manage →
                  </button>
                </div>
                <div className="space-y-2.5">
                  {events.slice(0, 4).map((ev) => (
                    <div
                      key={ev._id}
                      className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-[#141414] text-sm"
                    >
                      <div>
                        <p className="font-semibold">{ev.title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {ev.venue} • {ev.time}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-lime-700 dark:text-yellow-300">
                        {new Date(ev.date).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </span>
                    </div>
                  ))}
                  {events.length === 0 && (
                    <p className="text-sm text-gray-500">No events scheduled.</p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {activePage === "players" && (
          <motion.div initial="hidden" animate="visible" variants={staggerParent} className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <input
                type="text"
                placeholder="Search by name, roll no, branch, or sport..."
                value={playerSearch}
                onChange={(e) => {
                  setPlayerSearch(e.target.value);
                  setPlayersPage(1);
                }}
                className="px-4 py-2 border dark:border-gray-700 bg-white dark:bg-[#101010] dark:text-gray-100 rounded-lg w-full sm:flex-1 focus:outline-none focus:ring-2 focus:ring-lime-500"
              />
              <div className="w-full sm:w-44">
                <SelectDropdown
                  name="playerSportFilter"
                  value={playerSportFilter}
                  onChange={(e) => {
                    setPlayerSportFilter(e.target.value);
                    setPlayersPage(1);
                  }}
                  options={[
                    { value: "all", label: "All Sports" },
                    ...Array.from(new Set(players.map((p) => p.sport).filter(Boolean))).map(
                      (s) => ({ value: s, label: s })
                    ),
                  ]}
                  placeholder=""
                />
              </div>
              <div className="w-full sm:w-44">
                <SelectDropdown
                  name="statusFilter"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPlayersPage(1);
                  }}
                  options={[
                    { value: "all", label: "All Statuses" },
                    { value: "pending", label: "Pending" },
                    { value: "accepted", label: "Accepted" },
                    { value: "rejected", label: "Rejected" },
                  ]}
                  placeholder=""
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left rounded-lg overflow-hidden shadow-lg">
                <thead className="bg-lime-600 dark:bg-black dark:text-yellow-300 text-white text-sm sm:text-base">
                  <tr>
                    <th className="p-3 sm:p-4">Student</th>
                    <th className="p-3 sm:p-4">Roll No.</th>
                    <th className="p-3 sm:p-4">Branch / Year</th>
                    <th className="p-3 sm:p-4">Sport</th>
                    <th className="p-3 sm:p-4">Age</th>
                    <th className="p-3 sm:p-4">Status</th>
                    <th className="p-3 sm:p-4">Actions</th>
                  </tr>
                </thead>
                <motion.tbody variants={staggerParent}>
                  {paginatedPlayers.map((player) => {
                    const { _id, fullName, email, rollNumber, branch, year, sport, age, status } = player;
                    const isInvited = invitedIds.includes(_id);
                    return (
                    <motion.tr
                      key={_id}
                      variants={fadeUp}
                      className={`border-b dark:border-b-0 text-sm sm:text-base transition ${status === "accepted" ? "bg-green-50 dark:bg-green-300 dark:text-gray-900" : ""
                        } ${status === "rejected" ? "bg-red-50 dark:bg-red-600" : ""
                        }`}
                    >
                      <td className="p-3 sm:p-4">
                        <p className="font-semibold">{fullName}</p>
                        {email && <p className="text-xs opacity-75">{email}</p>}
                      </td>
                      <td className="p-3 sm:p-4">{rollNumber || "—"}</td>
                      <td className="p-3 sm:p-4">
                        <span>{branch}</span>
                        {year && <p className="text-xs opacity-75">{year}</p>}
                      </td>
                      <td className="p-3 sm:p-4">{sport}</td>
                      <td className="p-3 sm:p-4">{age}</td>
                      <td className="p-3 sm:p-4 capitalize font-semibold">
                        {status === "accepted"
                          ? "Selected"
                          : status === "rejected"
                          ? "Rejected"
                          : isInvited
                          ? "Trial Sent"
                          : "Pending"}
                      </td>
                      <td className="p-3 sm:p-4">
                        {renderPlayerActions(player)}
                      </td>
                    </motion.tr>
                  );
                  })}
                </motion.tbody>
              </table>
            </div>
            <Pagination
              currentPage={playersPage}
              totalItems={filteredPlayers.length}
              itemsPerPage={ADMIN_PAGE_SIZE}
              onPageChange={setPlayersPage}
            />
          </motion.div>
        )}

        {activePage === "trials" && (
          <motion.div initial="hidden" animate="visible" variants={staggerParent} className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-[#2E4600] dark:text-[#FFFC30]">
                  Trial Invitations
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Select any registered student to generate an AI trial email with Place, Date & Time.
                </p>
              </div>
              <input
                type="text"
                placeholder="Search student or sport..."
                value={trialSearch}
                onChange={(e) => {
                  setTrialSearch(e.target.value);
                  setTrialsPage(1);
                }}
                className="px-4 py-2 border dark:border-gray-700 bg-white dark:bg-[#101010] dark:text-gray-100 rounded-lg w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-lime-500"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left rounded-lg overflow-hidden shadow-lg">
                <thead className="bg-lime-600 dark:bg-black dark:text-yellow-300 text-white text-sm sm:text-base">
                  <tr>
                    <th className="p-3 sm:p-4">Student</th>
                    <th className="p-3 sm:p-4">Sport</th>
                    <th className="p-3 sm:p-4">Place / Venue</th>
                    <th className="p-3 sm:p-4">Date & Time</th>
                    <th className="p-3 sm:p-4">Trial Status</th>
                    <th className="p-3 sm:p-4">Action</th>
                  </tr>
                </thead>
                <motion.tbody variants={staggerParent}>
                  {paginatedTrials.map((player) => {
                    const invite = trialInvites.find((t) => t.playerId === player._id);
                    return (
                      <motion.tr
                        key={player._id}
                        variants={fadeUp}
                        className="border-b dark:border-b-slate-800 bg-gray-50 dark:text-lime-50 dark:bg-[#101010] text-sm sm:text-base"
                      >
                        <td className="p-3 sm:p-4">
                          <p className="font-semibold">{player.fullName}</p>
                          <p className="text-xs opacity-75">{player.email}</p>
                        </td>
                        <td className="p-3 sm:p-4">{player.sport}</td>
                        <td className="p-3 sm:p-4">{invite?.place || "Not scheduled"}</td>
                        <td className="p-3 sm:p-4">
                          {invite ? `${invite.date} • ${invite.time}` : "—"}
                        </td>
                        <td className="p-3 sm:p-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              player.status === "accepted"
                                ? "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300"
                                : player.status === "rejected"
                                ? "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300"
                                : invite
                                ? "bg-lime-100 text-lime-800 dark:bg-lime-900/50 dark:text-lime-300"
                                : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300"
                            }`}
                          >
                            {player.status === "accepted"
                              ? "Selected"
                              : player.status === "rejected"
                              ? "Rejected"
                              : invite
                              ? "Trial Sent ✓"
                              : "Pending Invite"}
                          </span>
                        </td>
                        <td className="p-3 sm:p-4">
                          {renderPlayerActions(player)}
                        </td>
                      </motion.tr>
                    );
                  })}
                </motion.tbody>
              </table>
            </div>
            <Pagination
              currentPage={trialsPage}
              totalItems={filteredTrials.length}
              itemsPerPage={ADMIN_PAGE_SIZE}
              onPageChange={setTrialsPage}
            />
          </motion.div>
        )}

        {activePage === "teams" && (
          <motion.div initial="hidden" animate="visible" variants={staggerParent} className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-[#2E4600] dark:text-[#FFFC30]">
                  Teams & Year-Wise Players
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  View team rosters and filter players by Academic Year and Sport.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  placeholder="Search player or roll no..."
                  value={teamSearch}
                  onChange={(e) => {
                    setTeamSearch(e.target.value);
                    setTeamsPage(1);
                  }}
                  className="px-3.5 py-2 border dark:border-gray-700 bg-white dark:bg-[#101010] dark:text-gray-100 rounded-lg w-full sm:w-48 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500"
                />
                <div className="w-full sm:w-40">
                  <SelectDropdown
                    name="teamYearFilter"
                    value={teamYearFilter}
                    onChange={(e) => {
                      setTeamYearFilter(e.target.value);
                      setTeamsPage(1);
                    }}
                    options={[
                      { value: "all", label: "All Years" },
                      { value: "1st Year", label: "1st Year" },
                      { value: "2nd Year", label: "2nd Year" },
                      { value: "3rd Year", label: "3rd Year" },
                      { value: "4th Year", label: "4th Year" },
                    ]}
                    placeholder=""
                  />
                </div>
                <div className="w-full sm:w-44">
                  <SelectDropdown
                    name="teamSportFilter"
                    value={teamSportFilter}
                    onChange={(e) => {
                      setTeamSportFilter(e.target.value);
                      setTeamsPage(1);
                    }}
                    options={[
                      { value: "all", label: "All Sports" },
                      ...Array.from(new Set(players.map((p) => p.sport).filter(Boolean))).map(
                        (s) => ({ value: s, label: s })
                      ),
                    ]}
                    placeholder=""
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {["1st Year", "2nd Year", "3rd Year", "4th Year"].map((yr) => {
                const count = players.filter((p) => p.year === yr).length;
                return (
                  <div
                    key={yr}
                    onClick={() => setTeamYearFilter(teamYearFilter === yr ? "all" : yr)}
                    className={`p-4 rounded-lg shadow cursor-pointer transition border ${
                      teamYearFilter === yr
                        ? "bg-lime-600 text-white border-lime-600 dark:bg-yellow-400 dark:text-gray-900"
                        : "bg-white dark:bg-black dark:text-white border-transparent hover:border-lime-500"
                    }`}
                  >
                    <p className="text-xs opacity-80">{yr}</p>
                    <p className="text-2xl font-bold">{count} Players</p>
                  </div>
                );
              })}
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left rounded-lg overflow-hidden shadow-lg">
                <thead className="bg-lime-600 dark:bg-black dark:text-yellow-300 text-white text-sm sm:text-base">
                  <tr>
                    <th className="p-3 sm:p-4">Player</th>
                    <th className="p-3 sm:p-4">Year</th>
                    <th className="p-3 sm:p-4">Branch</th>
                    <th className="p-3 sm:p-4">Sport / Team</th>
                    <th className="p-3 sm:p-4">Experience</th>
                    <th className="p-3 sm:p-4">Jersey</th>
                    <th className="p-3 sm:p-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedTeamPlayers.map((p) => (
                      <tr
                        key={p._id}
                        className="border-b dark:border-b-slate-800 bg-gray-50 dark:text-lime-50 dark:bg-[#101010] text-sm sm:text-base"
                      >
                        <td className="p-3 sm:p-4">
                          <p className="font-semibold">{p.fullName}</p>
                          <p className="text-xs opacity-75">{p.rollNumber || p.email}</p>
                        </td>
                        <td className="p-3 sm:p-4 font-medium">{p.year || "—"}</td>
                        <td className="p-3 sm:p-4">{p.branch || "—"}</td>
                        <td className="p-3 sm:p-4 font-semibold">{p.sport}</td>
                        <td className="p-3 sm:p-4">{p.experienceLevel || "Beginner"}</td>
                        <td className="p-3 sm:p-4">{p.jerseySize || "—"}</td>
                        <td className="p-3 sm:p-4 capitalize font-semibold">{p.status}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <Pagination
              currentPage={teamsPage}
              totalItems={filteredTeamPlayers.length}
              itemsPerPage={ADMIN_PAGE_SIZE}
              onPageChange={setTeamsPage}
            />
          </motion.div>
        )}

        {activePage === "sports" && (
          <>

            <motion.div
              className="flex flex-col sm:flex-row gap-3 mb-6"
              initial="hidden"
              animate="visible"
              variants={staggerParent}
            >
              <motion.input
                variants={fadeUp}
                type="text"
                placeholder="New Sport Name"
                value={newSportName}
                onChange={(e) => setNewSportName(e.target.value)}
                className="px-4 py-2 dark:bg-gray-200 border rounded-lg w-full sm:w-auto"
              />
              <motion.input
                variants={fadeUp}
                type="number"
                min="1"
                placeholder="Max Players"
                value={newSportMaxPlayers}
                onChange={(e) => setNewSportMaxPlayers(e.target.value)}
                className="px-4 py-2 border dark:bg-gray-200 rounded-lg w-full sm:w-28"
              />
              <motion.button
                variants={fadeUp}
                onClick={addSport}
                className="px-6 py-2 rounded-full dark:text-black font-semibold dark:bg-yellow-300 bg-lime-600 text-white w-full sm:w-auto"
              >
                Add Sport
              </motion.button>
            </motion.div>

            <div className="mb-4">
              <input
                type="text"
                placeholder="Search sports..."
                value={sportSearch}
                onChange={(e) => {
                  setSportSearch(e.target.value);
                  setSportsPage(1);
                }}
                className="px-4 py-2 border dark:border-gray-700 bg-white dark:bg-[#101010] dark:text-gray-100 rounded-lg w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-lime-500"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full rounded-lg text-center overflow-hidden shadow-lg">
                <thead className="bg-lime-600 dark:bg-black dark:text-yellow-300 text-white text-sm sm:text-base">
                  <tr>
                    <th className="p-3 sm:p-4">Sport Name</th>
                    <th className="p-3 sm:p-4">Enrolled / Max</th>
                    <th className="p-3 sm:p-4">Status</th>
                    <th className="p-3 sm:p-4">Actions</th>
                  </tr>
                </thead>
                <motion.tbody initial="hidden" animate="visible" variants={staggerParent}>
                  {paginatedSports.map(({ _id, name, maxPlayers }) => {
                    const enrolled = players.filter(
                      (p) => p.sport === name && p.status === "accepted"
                    ).length;
                    const isFull = enrolled >= maxPlayers;
                    return (
                      <motion.tr
                        key={_id}
                        variants={fadeUp}
                        className="border-b dark:border-b-slate-800 bg-gray-50 dark:text-lime-50 dark:bg-[#101010] text-sm sm:text-base"
                      >
                        <td className="p-3 sm:p-4 font-semibold">{name}</td>
                        <td className="p-3 sm:p-4">
                          {enrolled} / {maxPlayers}
                        </td>
                        <td className="p-3 sm:p-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              isFull
                                ? "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300"
                                : "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300"
                            }`}
                          >
                            {isFull ? "Full" : "Open"}
                          </span>
                        </td>
                        <td className="p-3 sm:p-4">
                          <button
                            onClick={() => removeSport(_id)}
                            className="px-3 py-1 sm:px-4 sm:py-1 rounded-full bg-red-600 text-white cursor-pointer"
                          >
                            Remove
                          </button>
                        </td>
                      </motion.tr>
                    );
                  })}
                </motion.tbody>
              </table>
            </div>
            <Pagination
              currentPage={sportsPage}
              totalItems={filteredSports.length}
              itemsPerPage={ADMIN_PAGE_SIZE}
              onPageChange={setSportsPage}
            />

            <div className="mt-10 space-y-3">
              <h3 className="text-xl font-bold text-[#2E4600] dark:text-[#FFFC30]">
                Event Applications ({eventApplications.length})
              </h3>
              <div className="overflow-x-auto">
                <table className="min-w-full text-left rounded-lg overflow-hidden shadow-lg">
                  <thead className="bg-lime-600 dark:bg-black dark:text-yellow-300 text-white text-sm sm:text-base">
                    <tr>
                      <th className="p-3 sm:p-4">Student</th>
                      <th className="p-3 sm:p-4">Roll No.</th>
                      <th className="p-3 sm:p-4">Branch / Year</th>
                      <th className="p-3 sm:p-4">Event & Sport</th>
                      <th className="p-3 sm:p-4">Contact</th>
                      <th className="p-3 sm:p-4">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {eventApplications.length === 0 ? (
                      <tr className="bg-gray-50 dark:bg-[#101010] dark:text-gray-300 text-sm">
                        <td colSpan={6} className="p-4 text-center">
                          No event applications submitted yet. Students can apply from the Events Schedule page.
                        </td>
                      </tr>
                    ) : (
                      eventApplications.map((app) => (
                        <tr
                          key={app.id}
                          className="border-b dark:border-b-slate-800 bg-gray-50 dark:text-lime-50 dark:bg-[#101010] text-sm"
                        >
                          <td className="p-3 sm:p-4 font-semibold">{app.fullName}</td>
                          <td className="p-3 sm:p-4">{app.rollNumber}</td>
                          <td className="p-3 sm:p-4">
                            {app.branch} • {app.year}
                          </td>
                          <td className="p-3 sm:p-4">
                            <p className="font-semibold">{app.eventTitle}</p>
                            <p className="text-xs opacity-75">{app.sport}</p>
                          </td>
                          <td className="p-3 sm:p-4">{app.contact}</td>
                          <td className="p-3 sm:p-4">{app.notes || "—"}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {activePage === "events" && (
          <>

            <motion.div
              className="flex flex-col sm:flex-wrap sm:flex-row gap-3 mb-6"
              initial="hidden"
              animate="visible"
              variants={staggerParent}
            >
              <motion.input variants={fadeUp}
                type="text" placeholder="Event Title"
                value={newEventTitle} onChange={(e) => setNewEventTitle(e.target.value)}
                className="px-4 py-2 border dark:bg-gray-200 dark:border-none rounded-lg w-full sm:w-auto"
              />
              <motion.input variants={fadeUp}
                type="text" placeholder="Description"
                value={newEventDesc} onChange={(e) => setNewEventDesc(e.target.value)}
                className="px-4 py-2 border dark:bg-gray-200 dark:border-none rounded-lg w-full sm:w-auto"
              />
              <motion.div variants={fadeUp} className="w-full sm:w-48">
                <DatePicker
                  name="newEventDate"
                  value={newEventDate}
                  onChange={(e) => setNewEventDate(e.target.value)}
                  placeholder="Event Date"
                  minYear={2024}
                  maxYear={2030}
                  className="dark:bg-gray-200 dark:text-gray-900 rounded-lg"
                />
              </motion.div>
              <motion.div variants={fadeUp} className="w-full sm:w-48">
                <DatePicker
                  name="newEventDeadline"
                  value={newEventDeadline}
                  onChange={(e) => setNewEventDeadline(e.target.value)}
                  placeholder="Last Date to Apply"
                  minYear={2024}
                  maxYear={2030}
                  className="dark:bg-gray-200 dark:text-gray-900 rounded-lg"
                />
              </motion.div>
              <motion.input variants={fadeUp}
                type="text" placeholder="Time (e.g. 10:00 AM - 12:00 PM)"
                value={newEventTime} onChange={(e) => setNewEventTime(e.target.value)}
                className="px-4 py-2 border dark:bg-gray-200 dark:border-none rounded-lg w-full sm:w-auto"
              />
              <motion.input variants={fadeUp}
                type="text" placeholder="Venue"
                value={newEventVenue} onChange={(e) => setNewEventVenue(e.target.value)}
                className="px-4 py-2 border dark:bg-gray-200 dark:border-none rounded-lg w-full sm:w-auto"
              />
              <motion.div variants={fadeUp} className="w-full sm:w-52">
                <SelectDropdown
                  name="newEventSport"
                  value={newEventSport}
                  onChange={(e) => setNewEventSport(e.target.value)}
                  options={sports.map((s) => ({ value: s._id, label: s.name }))}
                  placeholder="Select Sport"
                  className="dark:bg-gray-200 dark:text-gray-900 rounded-lg"
                />
              </motion.div>
              <motion.button variants={fadeUp}
                onClick={addEvent}
                className="px-6 py-2 rounded-full bg-lime-600 dark:bg-yellow-400 font-semibold dark:text-black text-white w-full sm:w-auto"
              >
                Add Event
              </motion.button>
            </motion.div>

            <div className="mb-4">
              <input
                type="text"
                placeholder="Search events by title, sport, or venue..."
                value={eventSearch}
                onChange={(e) => {
                  setEventSearch(e.target.value);
                  setEventsPage(1);
                }}
                className="px-4 py-2 border dark:border-gray-700 bg-white dark:bg-[#101010] dark:text-gray-100 rounded-lg w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-lime-500"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left rounded-lg overflow-hidden shadow-lg">
                <thead className="bg-lime-600 dark:bg-black dark:text-yellow-300 text-white text-sm sm:text-base">
                  <tr>
                    <th className="p-3 sm:p-4">Title</th>
                    <th className="p-3 sm:p-4">Sport</th>
                    <th className="p-3 sm:p-4">Date</th>
                    <th className="p-3 sm:p-4">Time</th>
                    <th className="p-3 sm:p-4">Venue</th>
                    <th className="p-3 sm:p-4">Actions</th>
                  </tr>
                </thead>
                <motion.tbody initial="hidden" animate="visible" variants={staggerParent}>
                  {paginatedEvents.map(({ _id, title, date, time, venue, sport }) => (
                    <motion.tr
                      key={_id}
                      variants={fadeUp}
                      className="border-b dark:border-slate-700 bg-gray-50 dark:text-lime-50 dark:bg-[#101010] text-sm sm:text-base"
                    >
                      <td className="p-3 sm:p-4">{title}</td>
                      <td className="p-3 sm:p-4">{sport?.name || "N/A"}</td>
                      <td className="p-3 sm:p-4">{new Date(date).toLocaleDateString()}</td>
                      <td className="p-3 sm:p-4">{time || "—"}</td>
                      <td className="p-3 sm:p-4">{venue || "—"}</td>
                      <td className="p-3 sm:p-4">
                        <button
                          onClick={() => removeEvent(_id)}
                          className="px-3 py-1 sm:px-4 sm:py-1 rounded-full bg-red-600 text-white"
                        >
                          Remove
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </motion.tbody>
              </table>
            </div>
            <Pagination
              currentPage={eventsPage}
              totalItems={filteredEventsList.length}
              itemsPerPage={ADMIN_PAGE_SIZE}
              onPageChange={setEventsPage}
            />

            <div className="mt-10 space-y-3">
              <h3 className="text-xl font-bold text-[#2E4600] dark:text-[#FFFC30]">
                Event Applications ({eventApplications.length})
              </h3>
              <div className="overflow-x-auto">
                <table className="min-w-full text-left rounded-lg overflow-hidden shadow-lg">
                  <thead className="bg-lime-600 dark:bg-black dark:text-yellow-300 text-white text-sm sm:text-base">
                    <tr>
                      <th className="p-3 sm:p-4">Student</th>
                      <th className="p-3 sm:p-4">Roll No.</th>
                      <th className="p-3 sm:p-4">Branch / Year</th>
                      <th className="p-3 sm:p-4">Event & Sport</th>
                      <th className="p-3 sm:p-4">Contact</th>
                      <th className="p-3 sm:p-4">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {eventApplications.length === 0 ? (
                      <tr className="bg-gray-50 dark:bg-[#101010] dark:text-gray-300 text-sm">
                        <td colSpan={6} className="p-4 text-center">
                          No event applications submitted yet. Students can apply from the Events Schedule page.
                        </td>
                      </tr>
                    ) : (
                      eventApplications.map((app) => (
                        <tr
                          key={app.id}
                          className="border-b dark:border-b-slate-800 bg-gray-50 dark:text-lime-50 dark:bg-[#101010] text-sm"
                        >
                          <td className="p-3 sm:p-4 font-semibold">{app.fullName}</td>
                          <td className="p-3 sm:p-4">{app.rollNumber}</td>
                          <td className="p-3 sm:p-4">
                            {app.branch} • {app.year}
                          </td>
                          <td className="p-3 sm:p-4">
                            <p className="font-semibold">{app.eventTitle}</p>
                            <p className="text-xs opacity-75">{app.sport}</p>
                          </td>
                          <td className="p-3 sm:p-4">{app.contact}</td>
                          <td className="p-3 sm:p-4">{app.notes || "—"}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
          </>
        )}

      </main>
    </div>
  );
};

export default Dashboard;
