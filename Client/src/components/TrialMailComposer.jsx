import React, { useState, useEffect } from "react";
import { ArrowLeft, ChevronRight, Sparkles, Send, Mail } from "lucide-react";
import { toast } from "sonner";
import { API_BASE_URL } from "../config/api";
import DatePicker from "./DatePicker";
import TimePicker from "./TimePicker";

const inputClass =
  "w-full px-3.5 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-[#101010] text-gray-900 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500 dark:focus:ring-lime-400";

const buildLocalAiDraft = ({ mailType, fullName, sport, branch, year, place, date, time, feedback }) => {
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

  return {
    subject: `Sports Trial Invitation – ${sport || "Sports Department"} | Alpha Portal`,
    body: `Dear ${fullName || "Student"},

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
Alpha School & College Sports Portal`,
  };
};

const MAIL_TYPES = [
  { id: "trial", label: "Trial Invitation" },
  { id: "selected", label: "Selected Mail" },
  { id: "rejected", label: "Rejected Mail" },
];

const TrialMailComposer = ({
  player,
  initialMailType = "trial",
  isDemoAdmin,
  onBack,
  onSent,
}) => {
  const [mailType, setMailType] = useState(initialMailType);
  const [place, setPlace] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [feedback, setFeedback] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    setMailType(initialMailType || "trial");
    setPlace("");
    setDate("");
    setTime("");
    setFeedback("");
    setSubject("");
    setBody("");
  }, [player, initialMailType]);

  if (!player) return null;

  const handleGenerateAiEmail = async () => {
    if (mailType === "trial" && (!place.trim() || !date || !time.trim())) {
      toast.error("Please enter Place, Date, and Time first.");
      return;
    }

    setGenerating(true);
    try {
      if (isDemoAdmin) {
        const draft = buildLocalAiDraft({
          mailType,
          fullName: player.fullName,
          sport: player.sport,
          branch: player.branch,
          year: player.year,
          place: place.trim(),
          date,
          time: time.trim(),
          feedback: feedback.trim(),
        });
        setSubject(draft.subject);
        setBody(draft.body);
        toast.success("AI drafted the email!");
        return;
      }

      const token = localStorage.getItem("authToken");
      const res = await fetch(`${API_BASE_URL}/api/register/trial-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mode: "generate",
          mailType,
          studentName: player.fullName,
          studentEmail: player.email,
          sport: player.sport,
          branch: player.branch,
          year: player.year,
          place: place.trim(),
          date,
          time: time.trim(),
          feedback: feedback.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSubject(data.subject);
        setBody(data.body);
        toast.success("AI drafted the email!");
      } else {
        toast.error(data.message || "Failed to generate email");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error generating email");
    } finally {
      setGenerating(false);
    }
  };

  const handleSendMail = async (e) => {
    e.preventDefault();
    if (mailType === "trial" && (!place.trim() || !date || !time.trim())) {
      toast.error("Please enter Place, Date, and Time.");
      return;
    }

    const finalDraft =
      subject.trim() && body.trim()
        ? { subject: subject.trim(), body: body.trim() }
        : buildLocalAiDraft({
            mailType,
            fullName: player.fullName,
            sport: player.sport,
            branch: player.branch,
            year: player.year,
            place: place.trim(),
            date,
            time: time.trim(),
            feedback: feedback.trim(),
          });

    setSending(true);
    try {
      if (isDemoAdmin) {
        toast.success(`${MAIL_TYPES.find((m) => m.id === mailType)?.label} sent to ${player.email || player.fullName}!`);
        onSent?.(player._id, {
          ...finalDraft,
          mailType,
          place: place.trim(),
          date,
          time: time.trim(),
        });
        onBack();
        return;
      }

      const token = localStorage.getItem("authToken");
      const res = await fetch(`${API_BASE_URL}/api/register/trial-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mode: "send",
          mailType,
          registrationId: player._id,
          studentName: player.fullName,
          studentEmail: player.email,
          sport: player.sport,
          branch: player.branch,
          year: player.year,
          place: place.trim(),
          date,
          time: time.trim(),
          feedback: feedback.trim(),
          customSubject: finalDraft.subject,
          customBody: finalDraft.body,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || `Mail sent to ${player.email}!`);
        onSent?.(player._id, {
          ...finalDraft,
          mailType,
          place: place.trim(),
          date,
          time: time.trim(),
        });
        onBack();
      } else {
        toast.error(data.message || "Failed to send email");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error sending email");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4 font-poppins">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-sm text-gray-500 dark:text-gray-300"
        >
          <button
            type="button"
            onClick={onBack}
            className="hover:text-lime-600 dark:hover:text-yellow-300 font-medium transition cursor-pointer"
          >
            Dashboard
          </button>
          <ChevronRight className="w-4 h-4 shrink-0" />
          <span className="inline-flex items-center gap-1.5 font-medium text-gray-700 dark:text-gray-200">
            <Mail className="w-4 h-4 text-lime-600 dark:text-yellow-300" />
            {MAIL_TYPES.find((m) => m.id === mailType)?.label}
          </span>
          <ChevronRight className="w-4 h-4 shrink-0" />
          <span className="font-semibold text-lime-600 dark:text-yellow-300">
            {player.fullName}
          </span>
        </nav>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-black text-gray-800 dark:text-gray-100 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-[#1a1a1a] transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#141414] border border-gray-200 dark:border-gray-800 shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-yellow-300">
              {player.fullName}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Sport: <strong>{player.sport}</strong> • To: <strong>{player.email || "No email"}</strong>
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {MAIL_TYPES.map((type) => (
              <button
                key={type.id}
                type="button"
                onClick={() => {
                  setMailType(type.id);
                  setSubject("");
                  setBody("");
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                  mailType === type.id
                    ? type.id === "rejected"
                      ? "bg-red-600 text-white"
                      : "bg-lime-600 dark:bg-yellow-400 text-white dark:text-gray-900"
                    : "bg-gray-100 dark:bg-[#1f1f1f] text-gray-700 dark:text-gray-300"
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSendMail} className="p-6 space-y-4">
          {mailType === "trial" ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Trial Place / Venue <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={place}
                  onChange={(e) => setPlace(e.target.value)}
                  required
                  placeholder="e.g. Alpha Main Ground"
                  className={inputClass}
                />
              </div>

              <div>
                <DatePicker
                  label="Trial Date"
                  name="trialDate"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  placeholder="Pick Date"
                  minYear={2024}
                  maxYear={2030}
                  required
                />
              </div>

              <div>
                <TimePicker
                  label="Trial Time"
                  name="trialTime"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="Pick Time"
                  required
                />
              </div>
            </div>
          ) : mailType === "rejected" ? (
            <div>
              <label className="block text-xs font-semibold mb-1">
                Feedback / Reason (Optional)
              </label>
              <input
                type="text"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="e.g. Improve stamina and apply in next semester trials"
                className={inputClass}
              />
            </div>
          ) : null}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleGenerateAiEmail}
              disabled={generating}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-900 dark:bg-yellow-400 text-white dark:text-gray-900 text-xs font-semibold hover:bg-gray-800 dark:hover:bg-yellow-300 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{generating ? "Generating..." : "Write Email with AI"}</span>
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Email Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Click 'Write Email with AI' or type subject..."
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Email Body</label>
            <textarea
              rows={7}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="AI will draft the email automatically..."
              className={`${inputClass} resize-none`}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-200 dark:border-gray-800">
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-2 rounded-full border border-gray-300 dark:border-gray-700 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#1f1f1f] cursor-pointer"
            >
              ← Back
            </button>
            <button
              type="submit"
              disabled={sending}
              className={`inline-flex items-center gap-2 px-6 py-2 rounded-full text-sm font-semibold shadow cursor-pointer ${
                mailType === "rejected"
                  ? "bg-red-600 hover:bg-red-500 text-white"
                  : "bg-lime-600 dark:bg-lime-400 text-white dark:text-gray-900 hover:bg-lime-500 dark:hover:bg-lime-300"
              }`}
            >
              <Send className="w-4 h-4" />
              <span>
                {sending
                  ? "Sending..."
                  : `Send ${MAIL_TYPES.find((m) => m.id === mailType)?.label}`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TrialMailComposer;
