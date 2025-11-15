'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Shield, 
  MapPin, 
  Users, 
  Zap, 
  ArrowRight, 
  Star, 
  CheckCircle, 
  Clock, 
  BarChart3,
  Globe,
  Smartphone,
  Brain,
  Eye,
  Award,
  Building,
  Heart,
  Sparkles,
  Cpu,
  Database,
  Network
} from 'lucide-react';
import { motion } from 'framer-motion';

function HomePage() {
  const router = useRouter();
  const [language, setLanguage] = useState('en');
  const [mounted, setMounted] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  
  const languages = {
    en: {
      hero: {
        tagline: "NagarBandhu - Your Community Partner",
        title: "Spot. Report. Resolve.",
        highlight: "Transform Your Community",
        subtitle: "Empowering citizens and authorities to build better neighborhoods together. Report issues, track progress, and create positive change in your community.",
        reportButton: "Report an Issue",
        loginButton: "Authority Login",
        trustedBy: "Trusted by communities nationwide"
      },
      features: {
        title: "Next-Generation Civic Technology",
        subtitle: "Experience the future of civic engagement"
      },
      stats: {
        reports: "Active Reports",
        resolved: "Issues Resolved", 
        response: "Avg Response Time",
        satisfaction: "Satisfaction Rate"
      }
    },
    hi: {
      hero: {
        tagline: "नगरबंधु - आपका समुदायिक साथी",
        title: "देखें. रिपोर्ट करें. हल करें.",
        highlight: "अपने समुदाय को बदलें",
        subtitle: "नागरिकों और अधिकारियों को बेहतर पड़ोस बनाने के लिए सशक्त बनाना। समस्याएं रिपोर्ट करें, प्रगति ट्रैक करें, और अपने समुदाय में सकारात्मक बदलाव लाएं।",
        reportButton: "समस्या रिपोर्ट करें",
        loginButton: "प्राधिकरण लॉगिन",
        trustedBy: "देशभर के समुदायों का भरोसा"
      },
      features: {
        title: "अगली पीढ़ी की नागरिक तकनीक",
        subtitle: "नागरिक सहभागिता के भविष्य का अनुभव करें"
      },
      stats: {
        reports: "सक्रिय रिपोर्ट",
        resolved: "हल की गई समस्याएं", 
        response: "औसत प्रतिक्रिया समय",
        satisfaction: "संतुष्टि दर"
      }
    },
    ta: {
      hero: {
        tagline: "புத்திசாலித்தனமான நகரங்களுக்கான AI-இயங்கும் குடிமக்கள் பொறுப்பு",
        title: "உங்கள் நகரத்தை மாற்றவும்",
        highlight: "அறிவார்ந்த குடிமக்கள் அறிக்கையிடல்",
        subtitle: "பதிலளிக்கும், வெளிப்படையான மற்றும் திறமையான நகர்ப்புற ஆட்சியை உருவாக்க அற்புதமான AI தொழில்நுட்பத்துடன் குடிமக்கள் மற்றும் அதிகாரிகளை அதிகாரமளிக்கவும்।",
        reportButton: "சிக்கலை அறிக்கை செய்யுங்கள்",
        loginButton: "அதிகார உள்நுழைவு",
        trustedBy: "50,000+ குடிமக்களின் நம்பிக்கை"
      },
      features: {
        title: "அடுத்த தலைமுறை குடிமக்கள் தொழில்நுட்பம்",
        subtitle: "குடிமக்கள் ஈடுபாட்டின் எதிர்காலத்தை அனுபவிக்கவும்"
      },
      stats: {
        reports: "செயலில் உள்ள அறிக்கைகள்",
        resolved: "தீர்க்கப்பட்ட பிரச்சினைகள்", 
        response: "சராசரி பதில் நேரம்",
        satisfaction: "திருப்தி விகிதம்"
      }
    }
  };

  const [stats] = useState({
    totalReports: 15247,
    resolvedIssues: 13892,
    avgResponseTime: '1.2',
    satisfactionRate: '94'
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentLang = languages[language as keyof typeof languages] || languages.en;

  const features = [
    {
      icon: <Brain className="w-8 h-8" />,
      title: "AI-Powered Analysis",
      description: "Smart categorization and priority assessment using advanced machine learning",
      gradient: "from-purple-400 to-pink-400"
    },
    {
      icon: <MapPin className="w-8 h-8" />,
      title: "Precision Mapping",
      description: "Hyper-accurate location tracking with AR visualization capabilities",
      gradient: "from-blue-400 to-cyan-400"
    },
    {
      icon: <Smartphone className="w-8 h-8" />,
      title: "Mobile-First Design",
      description: "Seamless cross-platform experience optimized for modern devices",
      gradient: "from-green-400 to-teal-400"
    },
    {
      icon: <Eye className="w-8 h-8" />,
      title: "Real-Time Transparency",
      description: "Live progress tracking with immersive status updates and notifications",
      gradient: "from-orange-400 to-red-400"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-500 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl animate-blob animation-delay-4000"></div>
      </div>

      {/* Header */}
      <header className="relative z-50 backdrop-blur-xl bg-white/5 border-b border-white/10 sticky top-0">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <motion.div 
              className="flex items-center space-x-4"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="relative">
                <div className="w-14 h-14 bg-gradient-to-r from-cyan-400 to-blue-600 rounded-2xl flex items-center justify-center shadow-2xl">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full animate-pulse"></div>
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-200 to-blue-200 bg-clip-text text-transparent">
                  NagarBandhu
                </h1>
                <p className="text-xs text-blue-200/70 font-medium">Spot. Report. Resolve</p>
              </div>
            </motion.div>

            <div className="flex items-center space-x-4">
              {/* Language Selector */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="relative"
              >
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-white/10 backdrop-blur-lg border border-white/20 text-white rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400 appearance-none cursor-pointer"
                >
                  <option value="en" className="bg-slate-800 text-white">🇺🇸 EN</option>
                  <option value="hi" className="bg-slate-800 text-white">🇮🇳 हिं</option>
                  <option value="ta" className="bg-slate-800 text-white">🇮🇳 த</option>
                </select>
                <Globe className="w-4 h-4 text-white/60 absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none" />
              </motion.div>

              <motion.button
                whileHover={{ scale: 1.05, rotateY: 5 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push('/auth')}
                className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-2xl transition-all duration-300 flex items-center space-x-2 backdrop-blur-lg border border-cyan-400/20"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section ref={heroRef} className="relative py-20 px-6 text-center overflow-hidden">
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            {/* Trust Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="inline-flex items-center bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 backdrop-blur-xl border border-emerald-400/30 text-emerald-200 px-6 py-3 rounded-full text-sm font-medium mb-8 shadow-2xl"
            >
              <Sparkles className="w-4 h-4 mr-2 animate-pulse" />
              {currentLang.hero.trustedBy}
            </motion.div>
            
            {/* Main Tagline */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-lg md:text-xl text-cyan-200 mb-6 font-medium"
            >
              {currentLang.hero.tagline}
            </motion.p>
            
            {/* Hero Title */}
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.8 }}
              className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight"
            >
              {currentLang.hero.title}{' '}
              <motion.span 
                className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent"
                animate={{ 
                  backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                }}
                transition={{ 
                  duration: 3,
                  repeat: Infinity,
                  repeatType: "reverse" 
                }}
              >
                {currentLang.hero.highlight}
              </motion.span>
            </motion.h2>
            
            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="text-xl text-blue-100/80 mb-12 max-w-4xl mx-auto leading-relaxed"
            >
              {currentLang.hero.subtitle}
            </motion.p>
            
            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 }}
              className="flex flex-col sm:flex-row gap-6 justify-center items-center"
            >
              <motion.button
                whileHover={{ 
                  scale: 1.05,
                  boxShadow: "0 20px 40px rgba(6, 182, 212, 0.4)" 
                }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push('/auth')}
                className="group bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-10 py-4 rounded-2xl text-lg font-bold hover:shadow-2xl transition-all duration-500 flex items-center space-x-3 backdrop-blur-lg border border-cyan-400/30 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-600 to-blue-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <Smartphone className="w-6 h-6 relative z-10" />
                <span className="relative z-10">{currentLang.hero.reportButton}</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300 relative z-10" />
              </motion.button>

              <motion.button
                whileHover={{ 
                  scale: 1.05,
                  backgroundColor: "rgba(255, 255, 255, 0.1)" 
                }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push('/auth')}
                className="group bg-white/10 backdrop-blur-lg border border-white/20 text-white px-10 py-4 rounded-2xl text-lg font-semibold hover:shadow-2xl transition-all duration-300 flex items-center space-x-3"
              >
                <Building className="w-6 h-6" />
                <span>{currentLang.hero.loginButton}</span>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  <Shield className="w-5 h-5" />
                </motion.div>
              </motion.button>
            </motion.div>
          </motion.div>

          {/* 3D Floating Elements */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.5, duration: 1 }}
            className="absolute top-20 left-10 w-20 h-20 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full filter blur-sm opacity-60 animate-float"
          ></motion.div>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 2, duration: 1 }}
            className="absolute top-40 right-20 w-16 h-16 bg-gradient-to-r from-green-400 to-teal-400 rounded-full filter blur-sm opacity-60 animate-float animation-delay-2000"
          ></motion.div>
        </div>

        {/* 3D Phone Illustration Placeholder */}
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3, duration: 1 }}
          className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-64 h-64 opacity-20"
        >
          <div className="relative w-full h-full">
            {/* Simulated 3D phone with glassmorphism */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl transform rotate-12 hover:rotate-6 transition-transform duration-700"></div>
            <div className="absolute inset-4 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 rounded-2xl flex items-center justify-center">
              <MapPin className="w-12 h-12 text-white/60" />
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-6 relative">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {[
              { value: stats.totalReports.toLocaleString(), label: currentLang.stats.reports, icon: BarChart3, color: "from-cyan-400 to-blue-500" },
              { value: stats.resolvedIssues.toLocaleString(), label: currentLang.stats.resolved, icon: CheckCircle, color: "from-green-400 to-emerald-500" },
              { value: `${stats.avgResponseTime} hrs`, label: currentLang.stats.response, icon: Clock, color: "from-orange-400 to-red-500" },
              { value: `${stats.satisfactionRate}%`, label: currentLang.stats.satisfaction, icon: Heart, color: "from-pink-400 to-purple-500" }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.05, rotateY: 5 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 text-center shadow-2xl hover:shadow-cyan-500/20"
              >
                <div className={`inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r ${stat.color} rounded-full mb-4 shadow-lg`}>
                  <stat.icon className="w-8 h-8 text-white" />
                </div>
                <motion.div
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  transition={{ delay: index * 0.1 + 0.3, type: "spring" }}
                  className="text-3xl font-bold text-white mb-2"
                >
                  {stat.value}
                </motion.div>
                <p className="text-blue-200/70 text-sm font-medium">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 relative">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h3 className="text-4xl md:text-5xl font-bold text-white mb-6">
              {currentLang.features.title}
            </h3>
            <p className="text-xl text-blue-200/70 max-w-3xl mx-auto">
              {currentLang.features.subtitle}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.05, rotateY: 10 }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                viewport={{ once: true }}
                className="group bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 text-center shadow-2xl hover:shadow-cyan-500/20 hover:border-cyan-400/30 transition-all duration-500"
              >
                <div className={`inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r ${feature.gradient} rounded-2xl mb-6 shadow-2xl group-hover:scale-110 transition-transform duration-300`}>
                  {feature.icon}
                </div>
                <h4 className="text-xl font-bold text-white mb-4 group-hover:text-cyan-200 transition-colors">
                  {feature.title}
                </h4>
                <p className="text-blue-200/70 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Badges Section */}
      <section className="py-16 px-6 bg-white/5 backdrop-blur-xl border-t border-white/10">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h4 className="text-2xl font-bold text-white mb-8">Powered by Advanced Technology</h4>
            <div className="flex flex-wrap justify-center items-center gap-8 opacity-60">
              {[
                { icon: Cpu, name: "AI Processing" },
                { icon: Database, name: "Big Data" },
                { icon: Network, name: "Cloud Infrastructure" },
                { icon: Award, name: "Security Certified" }
              ].map((tech, index) => (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.1 }}
                  className="flex items-center space-x-2 text-white/70"
                >
                  <tech.icon className="w-6 h-6" />
                  <span className="font-medium">{tech.name}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black/20 backdrop-blur-xl border-t border-white/10 text-white py-12">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <div className="mb-8">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-cyan-400 to-blue-600 rounded-xl flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-cyan-200 to-blue-200 bg-clip-text text-transparent">
                Civic Sense AI
              </h3>
            </div>
            <p className="text-blue-200/60 max-w-md mx-auto">
              Building smarter, more responsive cities through innovative civic technology.
            </p>
          </div>
          
          <div className="border-t border-white/10 pt-8 text-blue-200/50 text-sm">
            <p>&copy; 2025 Civic Sense AI. All rights reserved.</p>
            <p className="mt-2">Proudly serving communities worldwide 🌍</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function Page() {
  return <HomePage />;
}
