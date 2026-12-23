import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Calendar, Camera, ChevronRight, Images, MapPin, Search, Trophy, Users } from "lucide-react";
import { motion } from "motion/react";
import SelectDropdown from "../components/SelectDropdown";

const eventsGallery = [
  {
    id: "football-finals",
    src: "https://easternmirror-assets.s3.ap-south-1.amazonaws.com/images/2024/09/GHSS-Medziphema-King-David-win-in-inter-school-football-tourney.jpg",
    date: "March 15, 2024",
    category: "Football",
    venue: "North Turf Arena",
    result: "Winners (3 - 1)",
    teams: "16 Teams",
    event: "Inter-University Football Finals",
    description:
      "An unforgettable showdown of skill and determination on the grand stage, capped off with a decisive second-half comeback.",
    article: [
      "The Alpha School & College football squad delivered a commanding 3–1 victory in the Inter-University Football Finals at North Turf Arena in front of a packed home crowd.",
      "After trailing 0–1 in the first half, our midfielders tightened possession and created back-to-back breakthroughs in the 58th and 72nd minutes, before sealing the trophy with a clinical counter-attack in stoppage time.",
      "Coach Verma praised the squad's discipline, stamina, and defensive organization throughout the 16-team knockout tournament.",
    ],
    photos: [
      "https://easternmirror-assets.s3.ap-south-1.amazonaws.com/images/2024/09/GHSS-Medziphema-King-David-win-in-inter-school-football-tourney.jpg",
      "https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    id: "cricket-tourney",
    src: "https://media.istockphoto.com/id/508353741/photo/cricket-batsman-shot-from-behind-heading-out-to-bat.jpg?s=612x612&w=0&k=20&c=nwv2x-nin3fJAbn3wFTIn5cCsMBL1wBGp9O0--aAHW4=",
    date: "April 10, 2024",
    category: "Cricket",
    venue: "Alpha Main Ground",
    result: "Champions (+28 runs)",
    teams: "12 Departments",
    event: "State-Level Cricket Tournament",
    description:
      "Disciplined death-over bowling and fearless top-order batting helped our squad secure a dominating championship win.",
    article: [
      "Alpha Main Ground hosted the thrilling finale of the State-Level Cricket Tournament, where our team defended 178/5 to win by 28 runs.",
      "An opening partnership of 86 runs in the powerplay set the tone early, followed by sharp yorkers and athletic boundary fielding in the final four overs.",
      "Three players from the squad were shortlisted for the upcoming state university camp following their consistent performances.",
    ],
    photos: [
      "https://media.istockphoto.com/id/508353741/photo/cricket-batsman-shot-from-behind-heading-out-to-bat.jpg?s=612x612&w=0&k=20&c=nwv2x-nin3fJAbn3wFTIn5cCsMBL1wBGp9O0--aAHW4=",
      "https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    id: "basketball-finals",
    src: "https://thesportsschool.com/wp-content/uploads/2021/12/BB-Top-image-866x487-1.jpg",
    date: "May 22, 2024",
    category: "Basketball",
    venue: "Indoor Sports Complex",
    result: "Gold Medal (74 - 68)",
    teams: "10 Squads",
    event: "Annual Sports Meet – Basketball Finals",
    description:
      "Fast-paced, high-energy matches with clutch three-pointers and intense full-court defense that kept the crowd on their feet.",
    article: [
      "The Indoor Sports Complex was electric as Alpha's varsity basketball team edged out rivals 74–68 in an overtime thriller.",
      "Down by 4 points with 90 seconds left in regulation, back-to-back steals and a buzzer-beating three-pointer forced overtime where our bench depth took over.",
      "The victory marked Alpha's third consecutive Annual Sports Meet basketball title.",
    ],
    photos: [
      "https://thesportsschool.com/wp-content/uploads/2021/12/BB-Top-image-866x487-1.jpg",
      "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    id: "track-field",
    src: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=900&q=80",
    date: "August 18, 2024",
    category: "Athletics",
    venue: "Olympic Track",
    result: "4 Meet Records",
    teams: "120+ Athletes",
    event: "Annual Track & Field Championship",
    description:
      "Record-breaking 100m sprints, 4x400m relay finishes, and long-jump milestones celebrating pure athletic spirit across campus.",
    article: [
      "Over 120 student-athletes competed across sprint, middle-distance, relay, and field events during the Annual Track & Field Championship.",
      "Four longstanding meet records were broken, highlighted by a photo-finish 4x400m relay and an impressive 7.12m long jump.",
      "Medalists were felicitated by the Sports Department during the closing ceremony.",
    ],
    photos: [
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    id: "badminton-open",
    src: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=900&q=80",
    date: "October 04, 2024",
    category: "Indoor",
    venue: "Badminton Hall B",
    result: "Doubles Gold",
    teams: "32 Players",
    event: "Inter-College Badminton Open",
    description:
      "Lightning-fast rallies and sharp net play as our badminton pair clinched the inter-college doubles title.",
    article: [
      "Badminton Hall B witnessed high-tempo rallies throughout the two-day Inter-College Badminton Open.",
      "Our men's and mixed doubles pairs dominated the net with crisp drops and relentless smashes, dropping only one set across five rounds.",
      "The department will host winter coaching clinics next month to prepare freshers for the upcoming zonal qualifiers.",
    ],
    photos: [
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1521412644187-c49fa049e84d?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    id: "volleyball-invitational",
    src: "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=900&q=80",
    date: "November 09, 2024",
    category: "Indoor",
    venue: "Main Volleyball Court",
    result: "Winners (3 - 0)",
    teams: "8 Teams",
    event: "Alpha Volleyball Invitational",
    description:
      "Powerful spikes, synchronized blocks, and seamless team coordination led to a clean straight-sets victory.",
    article: [
      "Alpha's volleyball squad swept the Alpha Volleyball Invitational 3–0 in the final without dropping a single set.",
      "Strong service runs and disciplined net defense kept opponents under constant pressure throughout the evening.",
    ],
    photos: [
      "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=900&q=80",
    ],
  },
  {
    id: "winter-aquatics",
    src: "https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=900&q=80",
    date: "December 02, 2024",
    category: "Athletics",
    venue: "Aquatic Center",
    result: "6 Gold Medals",
    teams: "45 Swimmers",
    event: "Winter Aquatic Gala",
    description:
      "Thrilling freestyle and butterfly heats in our heated Olympic pool, wrapping up the semester on a high note.",
    article: [
      "Forty-five swimmers competed across freestyle, backstroke, and medley relays at the Winter Aquatic Gala.",
      "Our campus team secured six gold medals and set two personal-best timings in the 100m butterfly.",
    ],
    photos: [
      "https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=900&q=80",
    ],
  },
];

const ITEMS_PER_PAGE = 3;
const categories = ["All", "Football", "Cricket", "Basketball", "Athletics", "Indoor"];

const Gallery = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const filteredEvents = eventsGallery.filter((item) => {
    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.event.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.venue.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedEvents = filteredEvents.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  const openArticle = (item) => {
    setSelectedEvent(item);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section className="min-h-screen px-4 sm:px-6 pt-28 pb-14 font-poppins bg-gray-100 dark:bg-[#101010] text-gray-900 dark:text-gray-100 transition-colors duration-500">
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 mb-6 border-b border-gray-200 dark:border-gray-800">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400"
          >
            <Link
              to="/"
              className="hover:text-lime-600 dark:hover:text-lime-400 transition font-medium"
            >
              Home
            </Link>
            <ChevronRight className="w-4 h-4 shrink-0" />
            <button
              type="button"
              onClick={() => setSelectedEvent(null)}
              className="inline-flex items-center gap-1.5 font-semibold text-gray-800 dark:text-gray-200 hover:text-lime-600 dark:hover:text-lime-400 cursor-pointer"
            >
              <Camera className="w-4 h-4 text-lime-600 dark:text-lime-400" />
              Gallery
            </button>
            {selectedEvent ? (
              <>
                <ChevronRight className="w-4 h-4 shrink-0" />
                <span className="font-semibold text-lime-600 dark:text-lime-400 truncate max-w-[220px] sm:max-w-xs">
                  {selectedEvent.event}
                </span>
              </>
            ) : (
              selectedCategory !== "All" && (
                <>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                  <span className="font-semibold text-lime-600 dark:text-lime-400">
                    {selectedCategory}
                  </span>
                </>
              )
            )}
          </nav>

          {selectedEvent ? (
            <button
              type="button"
              onClick={() => setSelectedEvent(null)}
              className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-1.5 rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-black text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#1a1a1a] transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Gallery</span>
            </button>
          ) : (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
              <div className="relative w-full sm:w-60">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search events or venue..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#101010] text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-lime-500"
                />
              </div>

              <div className="w-full sm:w-44">
                <SelectDropdown
                  name="galleryCategory"
                  value={selectedCategory}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  options={categories.map((cat) => ({
                    value: cat,
                    label: cat === "All" ? "All Categories" : cat,
                  }))}
                  placeholder=""
                  className="py-1.5 text-sm"
                />
              </div>
            </div>
          )}
        </div>

        {selectedEvent ? (
          <motion.article
            key={selectedEvent.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="rounded-2xl overflow-hidden bg-white dark:bg-black shadow-xl border border-gray-200 dark:border-gray-800"
          >
            <div className="relative h-64 sm:h-80 w-full">
              <img
                src={selectedEvent.src}
                alt={selectedEvent.event}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-lime-600 text-white dark:bg-lime-400 dark:text-gray-900">
                    {selectedEvent.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs bg-black/50 px-2.5 py-0.5 rounded-full">
                    <Calendar className="w-3.5 h-3.5 text-lime-400" />
                    {selectedEvent.date}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                  {selectedEvent.event}
                </h1>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-gray-50 dark:bg-[#141414] text-sm">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-lime-600 dark:text-lime-400 shrink-0" />
                  <span>
                    <strong>Venue:</strong> {selectedEvent.venue}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-lime-600 dark:text-lime-400 shrink-0" />
                  <span>
                    <strong>Result:</strong> {selectedEvent.result}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-lime-600 dark:text-lime-400 shrink-0" />
                  <span>
                    <strong>Participation:</strong> {selectedEvent.teams}
                  </span>
                </div>
              </div>

              <div className="space-y-4 text-gray-700 dark:text-gray-300 text-sm sm:text-base leading-relaxed">
                {selectedEvent.article.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-lime-400 mb-4">
                  <Images className="w-5 h-5" />
                  <span>Event Photos ({selectedEvent.photos.length})</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {selectedEvent.photos.map((photoUrl, idx) => (
                    <div
                      key={idx}
                      className="h-44 rounded-xl overflow-hidden shadow-md bg-gray-100 dark:bg-[#141414]"
                    >
                      <img
                        src={photoUrl}
                        alt={`${selectedEvent.event} ${idx + 1}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.article>
        ) : (
          <motion.div
            className="flex flex-col gap-5 sm:gap-6"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.1 } },
            }}
          >
            {paginatedEvents.map((img, i) => (
              <motion.div
                key={img.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                onClick={() => openArticle(img)}
                className={`group cursor-pointer flex flex-col md:flex-row ${
                  i % 2 === 1 ? "md:flex-row-reverse" : ""
                } items-stretch rounded-xl overflow-hidden shadow-md bg-white dark:bg-black transition hover:shadow-xl hover:ring-2 hover:ring-lime-500/60`}
              >
                <div className="md:w-[42%] relative h-48 sm:h-52 md:h-56 shrink-0 overflow-hidden">
                  <img
                    src={img.src}
                    alt={img.event}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div
                    className="absolute top-2.5 left-2.5 bg-lime-600 text-white dark:bg-lime-400 dark:text-gray-900 
                                  text-xs px-2.5 py-1 rounded-tr-lg rounded-bl-lg shadow font-bold"
                  >
                    {img.date}
                  </div>
                </div>

                <div className="md:w-[58%] p-4 sm:p-5 flex flex-col justify-center border-t-4 md:border-t-0 md:border-l-4 border-lime-500 dark:border-lime-400">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="inline-block px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider rounded-full bg-lime-100 text-lime-800 dark:bg-lime-900/50 dark:text-lime-300">
                      {img.category}
                    </span>
                    <span className="text-xs font-semibold text-lime-600 dark:text-yellow-300 group-hover:underline">
                      Read Article & Photos ({img.photos.length}) →
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-lime-400 mb-1.5">
                    {img.event}
                  </h3>

                  <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-relaxed mb-3">
                    {img.description}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-3 border-t border-gray-200 dark:border-gray-800 text-xs text-gray-600 dark:text-gray-300">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400 shrink-0" />
                      <span className="truncate">{img.venue}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Trophy className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400 shrink-0" />
                      <span className="truncate">{img.result}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400 shrink-0" />
                      <span className="truncate">{img.teams}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}

            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
                <span className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                  Showing {startIndex + 1}–{Math.min(startIndex + ITEMS_PER_PAGE, filteredEvents.length)} of{" "}
                  {filteredEvents.length} events
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safePage === 1}
                    onClick={() => {
                      setCurrentPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold border border-gray-300 dark:border-gray-700 bg-white dark:bg-black text-gray-700 dark:text-gray-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    ← Prev
                  </button>

                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const pageNum = idx + 1;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => {
                          setCurrentPage(pageNum);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className={`w-8 h-8 rounded-full text-xs font-bold transition cursor-pointer ${
                          safePage === pageNum
                            ? "bg-lime-600 dark:bg-lime-400 text-white dark:text-gray-900 shadow"
                            : "bg-white dark:bg-black text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-800 hover:border-lime-500"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={safePage === totalPages}
                    onClick={() => {
                      setCurrentPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold border border-gray-300 dark:border-gray-700 bg-white dark:bg-black text-gray-700 dark:text-gray-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default Gallery;
