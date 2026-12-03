import { useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  AnimatePresence,
  Variants,
} from "framer-motion";
import appLogo from "../../assets/applogoblue.png";
import {
  Heart,
  Shield,
  Users,
  Video,
  FileText,
  Newspaper,
  BookOpen,
  MessageCircle,
  CreditCard,
  Activity,
  Stethoscope,
  MapPin,
  Phone,
  Mail,
  Star,
  CheckCircle,
  ArrowRight,
  Menu,
  X,
  ShoppingCart,
  Globe,
  Award,
  Zap,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const LandingPage = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { scrollY } = useScroll();
  const navigate = useNavigate();

  // Parallax effects
  const heroY = useTransform(scrollY, [0, 500], [0, -100]);
  const heroOpacity = useTransform(scrollY, [0, 1800], [1, 0]);

  // Animation variants
  const fadeInUp: Variants = {
    hidden: { opacity: 0, y: 60, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.8,
        ease: "easeOut",
        type: "spring",
        stiffness: 100,
      },
    },
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  };

  const slideInLeft: Variants = {
    hidden: { opacity: 0, x: -60 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.8, ease: "easeOut" },
    },
  };

  const slideInRight: Variants = {
    hidden: { opacity: 0, x: 60 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.8, ease: "easeOut" },
    },
  };

  const dropdownVariants: Variants = {
    hidden: { opacity: 0, y: -10, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.3,
        ease: "easeOut",
        staggerChildren: 0.1,
      },
    },
    exit: {
      opacity: 0,
      y: -10,
      scale: 0.95,
      transition: { duration: 0.2 },
    },
  };

  const dropdownItemVariants: Variants = {
    hidden: { opacity: 0, x: -10 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -10 },
  };

  const handleNavigation = (role: "doctor" | "user") => {
    setIsDropdownOpen(false);
    setIsMenuOpen(false);
    navigate(role === "doctor" ? "/doctor/login" : "/user/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Navigation */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="fixed top-0 w-full bg-white/95 backdrop-blur-md z-50 border-b border-blue-100 shadow-sm"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
          <motion.div
            className="flex items-center space-x-2 sm:space-x-3"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.2 }}
          >
            <div className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 bg-white rounded-lg shadow-md overflow-hidden">
              <img
                src={appLogo}
                alt="My Health Care Live logo"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-lg sm:text-xl font-bold text-gray-800">
              MY HEALTH CARE LIVE
            </span>
          </motion.div>

          <div className="hidden lg:flex items-center space-x-3 xl:space-x-5">
            {["Services", "Features", "About Us", "Our Commitment", "Contact"].map(
              (item, index) => (
                <motion.a
                  key={item}
                  href={`#${item.toLowerCase().replace(" ", "-")}`}
                  className="text-sm text-gray-700 hover:text-blue-600 transition-colors font-medium whitespace-nowrap"
                  whileHover={{ scale: 1.05 }}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 + 0.5 }}
                >
                  {item}
                </motion.a>
              )
            )}
            <div className="relative">
              <motion.button
                className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-4 py-2 sm:px-6 sm:py-3 rounded-full hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-md text-sm sm:text-base font-medium"
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0 10px 20px rgba(37, 99, 235, 0.2)",
                }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                aria-expanded={isDropdownOpen}
                aria-haspopup="true"
              >
                Sign in
              </motion.button>
              <AnimatePresence>
                {isDropdownOpen && (
                  <motion.div
                    className="absolute top-full right-0 mt-2 w-40 sm:w-48 bg-white rounded-lg shadow-lg border border-blue-100 z-50"
                    variants={dropdownVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                  >
                    <motion.button
                      className="w-full text-left px-4 py-2 sm:py-3 text-sm sm:text-base text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      variants={dropdownItemVariants}
                      onClick={() => handleNavigation("doctor")}
                    >
                      Healthcare Professional Portal
                    </motion.button>
                    <motion.button
                      className="w-full text-left px-4 py-2 sm:py-3 text-sm sm:text-base text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      variants={dropdownItemVariants}
                      onClick={() => handleNavigation("user")}
                    >
                      Member Care Portal
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <motion.button
            className="lg:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            whileTap={{ scale: 0.95 }}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
          >
            <AnimatePresence mode="wait">
              {isMenuOpen ? (
                <motion.div
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <X className="h-6 w-6 text-blue-600" />
                </motion.div>
              ) : (
                <motion.div
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Menu className="h-6 w-6 text-blue-600" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
            className="lg:hidden bg-white border-t border-blue-100 shadow-md"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                className="px-4 py-6 space-y-4"
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
              >
                {["Services", "Features", "About Us", "Our Commitment", "Contact"].map(
                  (item, index) => (
                    <motion.a
                      key={index}
                      href={`#${item.toLowerCase().replace(" ", "-")}`}
                      className="block py-2 text-sm text-gray-700 hover:text-blue-600 font-medium"
                      variants={fadeInUp}
                      whileHover={{ scale: 1.05, x: 5 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {item}
                    </motion.a>
                  )
                )}
                <div className="relative">
                  <motion.button
                    className="w-full mt-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-full text-sm font-medium"
                    variants={fadeInUp}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    aria-expanded={isDropdownOpen}
                    aria-haspopup="true"
                  >
                    Sign in
                  </motion.button>
                  <AnimatePresence>
                    {isDropdownOpen && (
                      <motion.div
                        className="w-full mt-2 bg-white rounded-lg shadow-lg border border-blue-100"
                        variants={dropdownVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                      >
                        <motion.button
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                          variants={dropdownItemVariants}
                          onClick={() => handleNavigation("doctor")}
                        >
                          Healthcare Professional Portal
                        </motion.button>
                        <motion.button
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                          variants={dropdownItemVariants}
                          onClick={() => handleNavigation("user")}
                        >
                          Member Care Portal
                        </motion.button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Hero Section */}
      <section className="pt-20 sm:pt-24 md:pt-32 pb-12 sm:pb-16 md:pb-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern
                id="heroGrid"
                width="40"
                height="40"
                patternUnits="userSpaceOnUse"
              >
                <motion.path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="0.5"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 2, ease: "easeInOut" }}
                />
              </pattern>
              <radialGradient id="heroGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#1E40AF" stopOpacity="0.05" />
              </radialGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#heroGrid)" />
            <rect width="100%" height="100%" fill="url(#heroGradient)" />
          </svg>
        </div>

        <motion.div
          className="absolute top-10 left-5 w-16 h-16 sm:w-20 sm:h-20 bg-blue-300 rounded-full blur-xl"
          animate={{
            y: [0, -20, 0],
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{ duration: 4, repeat: Infinity }}
        />
        <motion.div
          className="absolute top-20 right-10 w-24 h-24 sm:w-32 sm:h-32 bg-green-300 rounded-full blur-xl"
          animate={{
            y: [0, 30, 0],
            x: [0, -10, 0],
            scale: [1, 0.9, 1],
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{ duration: 6, repeat: Infinity, delay: 2 }}
        />
        <motion.div
          className="absolute bottom-10 left-1/4 w-20 h-20 sm:w-24 sm:h-24 bg-blue-300 rounded-full blur-xl"
          animate={{
            y: [0, -15, 0],
            x: [0, 20, 0],
            opacity: [0.25, 0.4, 0.25],
          }}
          transition={{ duration: 5, repeat: Infinity, delay: 4 }}
        />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div
            className="max-w-4xl mx-auto"
            style={{ y: heroY, opacity: heroOpacity }}
          >
            <motion.h1
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 sm:mb-8 leading-tight"
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: "easeOut" }}
            >
              <motion.div
                className="flex items-center justify-center mb-4 sm:mb-6"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
              >
                <div className="h-12 w-32 sm:h-18 sm:w-48 md:h-24 md:w-64 bg-white rounded-lg shadow-md overflow-hidden">
                  <img
                    src={appLogo}
                    alt="My Health Care Live logo"
                    className="w-full h-full object-contain"
                  />
                </div>
              </motion.div>
              <motion.span
                className="block text-blue-700 text-xl sm:text-2xl md:text-3xl lg:text-4xl tracking-wide mb-3"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.45, ease: "easeOut" }}
              >
                MY HEALTH CARE LIVE
              </motion.span>
              <motion.span
                className="block text-gray-800 text-2xl sm:text-3xl md:text-4xl lg:text-5xl"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
              >
                Your Personal Health Care Companion
              </motion.span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.8 }}
            >
              <p className="text-base sm:text-lg md:text-xl text-gray-600 mb-6 sm:mb-8 leading-relaxed max-w-3xl mx-auto">
                <span className="font-semibold text-blue-700">
                  "Connecting People, Healthcare Professionals and Technology for a Healthier Tomorrow."
                </span>
                <br />
                Digital Healthcare · Artificial Intelligence · Integrated Health Management
              </p>
            </motion.div>

            <motion.div
              className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center items-center mb-8 sm:mb-12"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 1.2 }}
            >
              <motion.button
                className="group bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-full text-sm sm:text-base font-semibold hover:from-blue-700 hover:to-blue-800 transition-all duration-300 shadow-md flex items-center min-h-[44px]"
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0 10px 20px rgba(37, 99, 235, 0.2)",
                  y: -2,
                }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/doctor/login")}
              >
                Healthcare Professional Portal
                <motion.div
                  className="ml-2 sm:ml-3"
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6" />
                </motion.div>
              </motion.button>
              <motion.button
                className="group border-2 border-blue-600 text-blue-600 px-6 sm:px-8 py-3 sm:py-4 rounded-full text-sm sm:text-base font-semibold hover:bg-blue-600 hover:text-white transition-all duration-300 shadow-md flex items-center min-h-[44px]"
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0 10px 20px rgba(37, 99, 235, 0.2)",
                  y: -2,
                }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/user/login")}
              >
                <Video className="mr-2 sm:mr-3 h-5 w-5 sm:h-6 sm:w-6" />
                Access Care & Book a Consultation
              </motion.button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* About Us Section */}
      <section
        id="about-us"
        className="py-14 sm:py-20 md:py-24 relative overflow-hidden bg-white"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_20%,rgba(20,184,166,0.12),transparent_26%),radial-gradient(circle_at_88%_78%,rgba(37,99,235,0.12),transparent_28%)]" />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-10 lg:gap-16 items-center max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65 }}
              className="relative max-w-md mx-auto lg:mx-0"
            >
              <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-blue-200/70 via-teal-100/60 to-indigo-100/70 blur-2xl" />
              <div className="relative overflow-hidden rounded-[1.75rem] border border-white bg-slate-100 p-2 shadow-[0_24px_65px_-24px_rgba(15,23,42,0.35)]">
                <img
                  src="/HERO2.jpg"
                  alt="Dr. Muhammed KS"
                  className="aspect-square w-full object-cover rounded-[1.3rem]"
                />
                <div className="absolute inset-x-6 bottom-6 rounded-2xl border border-white/50 bg-slate-950/75 px-4 py-3 backdrop-blur-md">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-200">
                    The idea behind
                  </p>
                  <p className="mt-1 text-base font-semibold text-white">
                    MY HEALTH CARE LIVE
                  </p>
                </div>
              </div>
              <p className="mt-4 text-center text-sm font-medium text-slate-600">
                Dr. Muhammed KS
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65, delay: 0.1 }}
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
                <Heart className="h-4 w-4" />
                About Us
              </div>
              <h2 className="mt-5 text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
                Built on a vision for accessible, connected healthcare.
              </h2>
              <p className="mt-6 text-base sm:text-lg leading-relaxed text-slate-600">
                MY HEALTH CARE LIVE grew from a belief that people should be able
                to understand, manage, and access healthcare more easily through
                thoughtful technology and trusted professional support.
              </p>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-600">
                The idea was initiated by <strong className="font-semibold text-slate-800">Dr. Muhammed KS</strong>,
                whose work across preventive healthcare, research, and health
                product development helped shape an early vision for more
                accessible digital care.
              </p>

              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                {[
                  { icon: Activity, label: "Preventive care", detail: "Health awareness and early guidance" },
                  { icon: Users, label: "Connected access", detail: "People and professionals, brought closer" },
                  { icon: BookOpen, label: "Shared knowledge", detail: "Research, learning, and collaboration" },
                ].map((value) => (
                  <div
                    key={value.label}
                    className="rounded-2xl border border-slate-100 bg-white/90 p-4 shadow-sm"
                  >
                    <value.icon className="h-5 w-5 text-blue-600" />
                    <p className="mt-3 text-sm font-bold text-slate-800">{value.label}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">{value.detail}</p>
                  </div>
                ))}
              </div>

              <div className="mt-7 rounded-2xl border-l-4 border-teal-500 bg-teal-50 px-5 py-4 text-sm sm:text-base leading-relaxed text-teal-950">
                From early healthcare and research initiatives to today’s
                integrated digital platform, the focus remains the same: make
                healthcare more inclusive, informed, and available to more people.
              </div>
            </motion.div>
          </div>

          <motion.div
            className="mt-14 sm:mt-20 max-w-6xl mx-auto"
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65 }}
          >
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-600">
                Milestones
              </p>
              <h3 className="mt-3 text-2xl sm:text-3xl font-bold text-slate-900">
                A journey toward more accessible healthcare
              </h3>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
                The earlier initiatives that informed the purpose of MY HEALTH CARE LIVE.
              </p>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-5 md:gap-0">
              {[
                {
                  year: "2016",
                  title: "Accessible care vision",
                  description: "Established Racil Health Care with a focus on making healthcare more accessible and effective.",
                  icon: Heart,
                },
                {
                  year: "2017",
                  title: "Healthcare research",
                  description: "Established Racil Research Centre for Health Care to support research into illness and human health.",
                  icon: BookOpen,
                },
                {
                  year: "2019",
                  title: "Digital health access",
                  description: "Initiated free digital healthcare services during the COVID-19 lockdown to make consultations more accessible.",
                  icon: Activity,
                },
                {
                  year: "2020",
                  title: "Knowledge sharing",
                  description: "Launched the My Health Guide initiative as a space for sharing healthcare knowledge, research, and professional ideas.",
                  icon: Users,
                },
                {
                  year: "2021",
                  title: "Research community",
                  description: "Founded the Modern Homeopathy Organization to encourage research, learning, and knowledge sharing.",
                  icon: Award,
                },
              ].map((milestone, index) => (
                <div key={milestone.year} className="relative md:px-3">
                  {index < 4 && (
                    <div className="hidden md:block absolute top-7 left-[58%] right-[-42%] h-px bg-gradient-to-r from-blue-200 to-teal-200" />
                  )}
                  <div className="relative h-full rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-transform duration-300 hover:-translate-y-1 hover:shadow-md">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-2xl font-bold tracking-tight text-blue-700">
                        {milestone.year}
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 text-white shadow-sm">
                        <milestone.icon className="h-5 w-5" />
                      </div>
                    </div>
                    <h4 className="mt-5 text-base font-bold text-slate-800">
                      {milestone.title}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {milestone.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Why Choose My Health Care Live */}
      <section
        id="features"
        className="py-12 sm:py-16 md:py-20 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white via-blue-50 to-gray-50 opacity-50">
          <svg
            className="absolute inset-0 w-full h-full"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id="whyChoosePattern"
                x="0"
                y="0"
                width="80"
                height="80"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="40" cy="40" r="1" fill="#3B82F6" opacity="0.1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#whyChoosePattern)" />
          </svg>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            className="text-center mb-10 sm:mb-12 md:mb-16"
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-4 sm:mb-6">
              Why MY HEALTH CARE LIVE?
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              An integrated platform for accessible healthcare, AI-assisted guidance,
              and connected health management.
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-7xl mx-auto"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {[
              {
                icon: Video,
                title: "Easy Doctor Consultations & Report Analysises",
                desc: "Online appointments and health reports analysis with trusted professionals",
                color: "from-blue-500 to-blue-600",
              },
              {
                icon: Activity,
                title: "AI-Powered Health Monitoring",
                desc: "Smart insights and personalized health reports",
                color: "from-green-500 to-green-600",
              },
              {
                icon: Shield,
                title: "Secure Medical Records",
                desc: "Your health data protected with enterprise-grade security",
                color: "from-purple-500 to-purple-600",
              },
              {
                icon: MessageCircle,
                title: "Real-time Communications",
                desc: "Chat & video consultations with instant support",
                color: "from-orange-500 to-orange-600",
              },
              {
                icon: Newspaper,
                title: "Latest Health News & Blogs",
                desc: "Stay updated with verified healthcare information",
                color: "from-pink-500 to-pink-600",
              },
              {
                icon: CreditCard,
                title: "Transparent Payments & Refunds",
                desc: "Safe transactions with clear receipts and transparency",
                color: "from-indigo-500 to-indigo-600",
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                whileHover={{
                  y: -5,
                  scale: 1.02,
                  transition: { duration: 0.3 },
                }}
                className="group bg-white/90 backdrop-blur-sm p-6 sm:p-8 rounded-xl border border-gray-100 hover:border-blue-200 hover:shadow-lg transition-all duration-300 h-full"
              >
                <motion.div
                  className={`bg-gradient-to-r ${feature.color} w-12 h-12 sm:w-14 sm:h-14 rounded-lg flex items-center justify-center mb-4 sm:mb-6 shadow-md`}
                  whileHover={{ rotate: 5, scale: 1.1 }}
                  transition={{ duration: 0.3 }}
                >
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-white mr-1" />
                  <feature.icon className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
                </motion.div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">
                  {" "}
                  {feature.title}
                </h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed line-clamp-3">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Main Services */}
      <section
        id="services"
        className="py-12 sm:py-16 md:py-20 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-25 to-purple-50 opacity-50">
          <svg
            className="absolute inset-0 w-full h-full opacity-20"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id="servicesPattern"
                x="0"
                y="0"
                width="100"
                height="100"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M0,0 L100,100 M100,0 L0,100"
                  stroke="#3B82F6"
                  strokeWidth="0.5"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#servicesPattern)" />
          </svg>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            className="text-center mb-10 sm:mb-12 md:mb-16"
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-4 sm:mb-6">
              Core Services &amp; Platform Features
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">
              Integrated digital healthcare services for connected, preventive,
              and personalised health management.
            </p>
          </motion.div>

          <div className="space-y-8 sm:space-y-12 max-w-7xl mx-auto">
            {[
              {
                icon: Activity,
                title: "AI-Powered Health Monitoring & Personalised Guidance",
                desc: "Track essential wellness information and receive AI-assisted guidance designed to support preventive and personalised health management.",
                features: [
                  "Personalised health insights",
                  "Wellness trend monitoring",
                  "Preventive guidance",
                  "Health status check-ins",
                ],
                color: "from-blue-500 to-blue-600",
              },
              {
                icon: Stethoscope,
                title: "Integrated Online Doctor Consultations",
                desc: "Connect with healthcare professionals through secure appointments, video consultations, and integrated follow-up care.",
                features: [
                  "Secure video consultations",
                  "Healthcare professional access",
                  "Flexible scheduling",
                  "Connected follow-up",
                ],
                color: "from-green-500 to-green-600",
              },
              {
                icon: FileText,
                title: "AI-Assisted Medical Report Analysis",
                desc: "Upload medical reports for structured analysis and prepare clearer questions for your healthcare professional.",
                features: [
                  "Structured report review",
                  "AI-assisted insights",
                  "Professional follow-up",
                  "Clearer next steps",
                ],
                color: "from-purple-500 to-purple-600",
              },
              {
                icon: Shield,
                title: "Digital Health Records & Personal Health Management",
                desc: "Keep your healthcare journey organised with accessible records, prescriptions, appointments, and personal health information.",
                features: [
                  "Personal health records",
                  "Prescription history",
                  "Appointment management",
                  "Integrated health view",
                ],
                color: "from-orange-500 to-orange-600",
              },
              {
                icon: ShoppingCart,
                title: "Premium Digital Health & Wellness Store",
                desc: "Discover a curated selection of quality health and wellness products that support everyday wellbeing.",
                features: [
                  "Curated wellness products",
                  "Quality-first selection",
                  "Convenient ordering",
                  "Integrated platform experience",
                ],
                color: "from-pink-500 to-pink-600",
              },
              {
                icon: BookOpen,
                title: "Healthcare Research & Scientific Publishing",
                desc: "A knowledge-sharing space for healthcare professionals and researchers to publish, learn, and collaborate.",
                features: [
                  "Scientific publishing",
                  "Research discovery",
                  "Professional knowledge sharing",
                  "Healthcare community",
                ],
                color: "from-indigo-500 to-indigo-600",
              },
              {
                icon: Globe,
                title: "Healthcare for All – Social Responsibility Initiative",
                desc: "We work toward more affordable, inclusive, and accessible digital healthcare for people and communities.",
                features: [
                  "Accessible healthcare",
                  "Inclusive health support",
                  "Community wellbeing",
                  "Affordable digital access",
                ],
                color: "from-teal-500 to-teal-600",
              },
            ].map((service, index) => (
              <motion.div
                key={index}
                className={`flex flex-col ${
                  index % 2 === 0 ? "lg:flex-row" : "lg:flex-row-reverse"
                } items-center gap-6 sm:gap-8 bg-white/90 backdrop-blur-sm rounded-xl p-6 sm:p-8 shadow-md hover:shadow-lg transition-all duration-300`}
                initial={{ opacity: 0, y: 100 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                whileHover={{ scale: 1.01 }}
              >
                <motion.div
                  className="flex-1 text-center lg:text-left"
                  variants={index % 2 === 0 ? slideInLeft : slideInRight}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                >
                  <motion.div
                    className={`bg-gradient-to-r ${service.color} w-12 h-12 sm:w-14 sm:h-14 rounded-lg flex items-center justify-center mb-4 sm:mb-6 mx-auto lg:mx-0 shadow-md`}
                    whileHover={{
                      rotate: 360,
                      scale: 1.1,
                      transition: { duration: 0.6 },
                    }}
                  >
                    <service.icon className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
                  </motion.div>
                  <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-800 mb-3 sm:mb-4">
                    {service.title}
                  </h3>
                  <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6 leading-relaxed line-clamp-4">
                    {service.desc}
                  </p>
                  <motion.div
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3"
                    variants={staggerContainer}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                  >
                    {service.features.map((feature, idx) => (
                      <motion.div
                        key={idx}
                        className="flex items-center text-gray-700"
                        variants={fadeInUp}
                        whileHover={{ x: 5 }}
                      >
                        <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-500 mr-2 flex-shrink-0" />
                        <span className="text-xs sm:text-sm font-medium line-clamp-2">
                          {feature}
                        </span>
                      </motion.div>
                    ))}
                  </motion.div>
                </motion.div>

                <motion.div
                  className="flex-1 max-w-sm"
                  variants={index % 2 === 0 ? slideInRight : slideInLeft}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                >
                  <motion.div
                    className={`bg-gradient-to-br ${service.color} rounded-xl p-6 sm:p-8 shadow-lg transform rotate-2 hover:rotate-0 transition-transform duration-300`}
                    whileHover={{
                      rotate: 0,
                      scale: 1.05,
                      y: -5,
                    }}
                    animate={{
                      rotate: [2, -2, 2],
                      transition: { duration: 4, repeat: Infinity },
                    }}
                  >
                    <div className="bg-white/10 rounded-lg p-4 sm:p-6 backdrop-blur-sm">
                      <motion.div
                        animate={{
                          rotate: [0, 360],
                          transition: {
                            duration: 20,
                            repeat: Infinity,
                            ease: "linear",
                          },
                        }}
                      >
                        <service.icon className="h-12 w-12 sm:h-14  text-white mx-auto mb-4" />
                      </motion.div>
                      <div className="text-white text-center">
                        <div className="text-xs sm:text-sm opacity-90 mb-2">
                          Available Now
                        </div>
                        <div className="text-lg sm:text-xl font-bold">
                          24/7 Service
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Commitment Section */}
      <section
        id="our-commitment"
        className="py-12 sm:py-16 md:py-20 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white via-blue-50 to-gray-50 opacity-50">
          <svg
            className="absolute inset-0 w-full h-full opacity-10"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id="missionPattern"
                x="0"
                y="0"
                width="100"
                height="100"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M50 0 L50 100 M0 50 L100 50"
                  stroke="#3B82F6"
                  strokeWidth="0.5"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#missionPattern)" />
          </svg>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            className="text-center mb-10 sm:mb-12 md:mb-16"
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-4 sm:mb-6">
              Our Commitment
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Accessible healthcare for everyone through technology-driven health
              management, AI-assisted innovation, integrated medical systems, and
              preventive, personalised care.
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 max-w-6xl mx-auto"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {[
              {
                icon: Heart,
                title: "Accessible Healthcare for Everyone",
                desc: "Inclusive digital health support built around people and communities.",
                color: "from-blue-500 to-blue-600",
              },
              {
                icon: Users,
                title: "Integrated Health Management",
                desc: "Connecting people, healthcare professionals, and health information in one system.",
                color: "from-green-500 to-green-600",
              },
              {
                icon: Zap,
                title: "AI-Assisted Healthcare Innovation",
                desc: "Using responsible technology to make health guidance and workflows clearer.",
                color: "from-purple-500 to-purple-600",
              },
              {
                icon: Award,
                title: "Scientific Research & Knowledge Sharing",
                desc: "Supporting research, publishing, and a more informed healthcare community.",
                color: "from-orange-500 to-orange-600",
              },
            ].map((item, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                className="bg-white/90 backdrop-blur-sm p-6 sm:p-8 rounded-xl border border-gray-100 hover:border-blue-200 hover:shadow-lg transition-all duration-300"
                whileHover={{ y: -5, scale: 1.02 }}
              >
                <motion.div
                  className={`bg-gradient-to-r ${item.color} w-12 h-12 sm:w-14 sm:h-14 rounded-lg flex items-center justify-center mb-4 sm:mb-6 shadow-md`}
                  whileHover={{ rotate: 5, scale: 1.1 }}
                >
                  <item.icon className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
                </motion.div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">
                  {item.title}
                </h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed line-clamp-3">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-12 sm:py-16 md:py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50 opacity-50">
          <svg
            className="absolute inset-0 w-full h-full opacity-10"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id="testimonialsPattern"
                x="0"
                y="0"
                width="80"
                height="80"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="40" cy="40" r="1" fill="#3B82F6" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#testimonialsPattern)" />
          </svg>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            className="text-center mb-10 sm:mb-12 md:mb-16"
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-4 sm:mb-6">
              What Our Users Say
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">
              Hear from our satisfied patients and healthcare professionals.
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-7xl mx-auto"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {[
              {
                name: "Dr. Sarah Johnson",
                role: "Cardiologist",
                quote:
                  "MY HEALTH CARE LIVE has transformed how I connect with my patients. The platform's secure video consultations and report analysis tools are game-changers.",
                rating: 5,
              },
              {
                name: "Michael Chen",
                role: "Patient",
                quote:
                  "The AI-powered health reports helped me understand my condition better and take proactive steps. The support team is always there when I need them!",
                rating: 4,
              },
              {
                name: "Dr. Priya Sharma",
                role: "General Practitioner",
                quote:
                  "Publishing my research on MY HEALTH CARE LIVE's journal platform has been seamless. It's a fantastic way to share knowledge with the global medical community.",
                rating: 5,
              },
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                className="bg-white/90 backdrop-blur-sm p-6 sm:p-8 rounded-xl border border-gray-100 hover:border-blue-200 hover:shadow-lg transition-all duration-300"
                whileHover={{ y: -5, scale: 1.02 }}
              >
                <div className="flex items-center mb-4 sm:mb-6">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-400 fill-current"
                    />
                  ))}
                </div>
                <p className="text-sm sm:text-base text-gray-600 italic mb-4 sm:mb-6 line-clamp-4">
                  {testimonial.quote}
                </p>
                <div className="flex items-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-200 rounded-full mr-3 sm:mr-4 flex-shrink-0"></div>
                  <div>
                    <div className="text-sm sm:text-base font-bold text-gray-800">
                      {testimonial.name}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-600">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Contact Section */}
      <section
        id="contact"
        className="py-12 sm:py-16 md:py-20 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50 opacity-50">
          <svg
            className="absolute inset-0 w-full h-full opacity-10"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id="contactPattern"
                x="0"
                y="0"
                width="80"
                height="80"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="40" cy="40" r="1" fill="#3B82F6" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#contactPattern)" />
          </svg>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <motion.div
            className="text-center mb-10 sm:mb-12 md:mb-16"
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-4 sm:mb-6">
              Contact Us
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-3xl mx-auto">
              Have questions? Reach out to our team for support or inquiries.
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 max-w-6xl mx-auto"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.div
              variants={slideInLeft}
              className="bg-white/90 backdrop-blur-sm p-6 sm:p-8 rounded-xl border border-gray-100 hover:border-blue-200 hover:shadow-lg transition-all duration-300"
            >
              <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">
                Get in Touch
              </h3>
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center">
                  <MapPin className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 mr-2 sm:mr-3" />
                  <span className="text-sm sm:text-base">
                    123 Health Street, Wellness City, USA
                  </span>
                </div>
                <div className="flex items-center">
                  <Phone className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 mr-2 sm:mr-3" />
                  <span className="text-sm sm:text-base">
                    +1 (800) 123-4567
                  </span>
                </div>
                <div className="flex items-center">
                  <Mail className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 mr-2 sm:mr-3" />
                  <span className="text-sm sm:text-base">
                    support@myhealthcarelive.com
                  </span>
                </div>
              </div>
            </motion.div>

            <motion.div
              variants={slideInRight}
              className="bg-white/90 backdrop-blur-sm p-6 sm:p-8 rounded-xl border border-gray-100 hover:border-blue-200 hover:shadow-lg transition-all duration-300"
            >
              <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-4 sm:mb-6">
                Send a Message
              </h3>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Your Name"
                  className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm sm:text-base"
                />
                <input
                  type="email"
                  placeholder="Your Email"
                  className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm sm:text-base"
                />
                <textarea
                  placeholder="Your Message"
                  rows={5}
                  className="w-full p-3 sm:p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 text-sm sm:text-base"
                ></textarea>
                <motion.button
                  type="button"
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 sm:py-4 rounded-full text-sm sm:text-base font-semibold hover:shadow-md transition-all duration-300 min-h-[44px]"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Send Message
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 sm:py-12 bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.div variants={fadeInUp}>
              <div className="flex items-center space-x-2 sm:space-x-3 mb-4 sm:mb-6">
                <div className="h-8 w-8 sm:h-10 sm:w-10 bg-white rounded-lg shadow-md overflow-hidden">
                  <img
                    src={appLogo}
                    alt="My Health Care Live logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="text-base sm:text-lg font-bold">MY HEALTH CARE LIVE</span>
              </div>
              <p className="text-xs sm:text-sm text-gray-200 line-clamp-3">
                Your personal health care companion—connecting people, healthcare
                professionals, and technology for a healthier tomorrow.
              </p>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <h4 className="text-sm sm:text-base font-semibold mb-3 sm:mb-4">
                Quick Links
              </h4>
              <ul className="space-y-2">
                {["Services", "Features", "About Us", "Our Commitment", "Contact"].map(
                  (item) => (
                    <li key={item}>
                      <a
                        href={`#${item.toLowerCase().replace(" ", "-")}`}
                        className="text-xs sm:text-sm hover:text-blue-200 transition-colors"
                      >
                        {item}
                      </a>
                    </li>
                  )
                )}
              </ul>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <h4 className="text-sm sm:text-base font-semibold mb-3 sm:mb-4">
                Resources
              </h4>
              <ul className="space-y-2">
                <li>
                  <a
                    href="#health-news"
                    className="text-xs sm:text-sm hover:text-blue-200 transition-colors"
                  >
                    Health News
                  </a>
                </li>
                <li>
                  <a
                    href="#blogs"
                    className="text-xs sm:text-sm hover:text-blue-200 transition-colors"
                  >
                    Blogs
                  </a>
                </li>
                <li>
                  <a
                    href="#journal"
                    className="text-xs sm:text-sm hover:text-blue-200 transition-colors"
                  >
                    Journal Publications
                  </a>
                </li>
              </ul>
            </motion.div>

            <motion.div variants={fadeInUp}>
              <h4 className="text-sm sm:text-base font-semibold mb-3 sm:mb-4">
                Contact Info
              </h4>
              <ul className="space-y-2">
                <li className="flex items-center">
                  <MapPin className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                  <span className="text-xs sm:text-sm">
                    123 Health Street, Wellness City, USA
                  </span>
                </li>
                <li className="flex items-center">
                  <Phone className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                  <span className="text-xs sm:text-sm">+1 (800) 123-4567</span>
                </li>
                <li className="flex items-center">
                  <Mail className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
                  <span className="text-xs sm:text-sm">
                    support@myhealthcarelive.com
                  </span>
                </li>
              </ul>
            </motion.div>
          </motion.div>

          <motion.div
            className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-blue-500/50 text-center"
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <p className="text-xs sm:text-sm">
              &copy; {new Date().getFullYear()} MY HEALTH CARE LIVE. All rights reserved.
            </p>
          </motion.div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
