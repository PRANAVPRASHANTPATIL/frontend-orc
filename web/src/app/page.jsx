import { useState, useEffect } from "react";
import useUser from "@/utils/useUser";
import { 
  Pill, 
  Upload, 
  Calendar, 
  Clock, 
  Camera, 
  Bell, 
  History, 
  CheckCircle, 
  AlertCircle,
  TrendingUp,
  Heart,
  User
} from "lucide-react";

function MainComponent() {
  const { data: user, loading } = useUser();
  const [todaysMedications, setTodaysMedications] = useState([]);
  const [recentPrescriptions, setRecentPrescriptions] = useState([]);
  const [stats, setStats] = useState({
    totalMedications: 0,
    todaysPending: 0,
    complianceRate: 0
  });

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      // Fetch today's medications
      const medicationsResponse = await fetch('/api/medications/today');
      if (medicationsResponse.ok) {
        const medications = await medicationsResponse.json();
        setTodaysMedications(medications);
      }

      // Fetch recent prescriptions
      const prescriptionsResponse = await fetch('/api/prescriptions/recent');
      if (prescriptionsResponse.ok) {
        const prescriptions = await prescriptionsResponse.json();
        setRecentPrescriptions(prescriptions);
      }

      // Fetch stats
      const statsResponse = await fetch('/api/stats/dashboard');
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Pill className="text-white" size={24} />
          </div>
          <p className="text-gray-600 dark:text-gray-400 font-jetbrains-mono">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        {/* Hero Section for Non-authenticated Users */}
        <div className="pt-16 pb-12 sm:pb-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-8">
            <div className="text-center space-y-8">
              {/* Logo and Title */}
              <div className="flex justify-center items-center space-x-3 mb-8">
                <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
                  <Pill className="text-white" size={32} />
                </div>
                <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 dark:text-gray-100 font-jetbrains-mono">
                  MedCare
                </h1>
              </div>

              {/* Main headline */}
              <h2 className="text-3xl sm:text-5xl font-bold text-gray-900 dark:text-gray-100 leading-tight font-jetbrains-mono max-w-4xl mx-auto">
                Never miss your medication again
              </h2>

              {/* Subtext */}
              <p className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-2xl mx-auto font-jetbrains-mono">
                Transform handwritten prescriptions into smart medication schedules with AI-powered OCR technology. Perfect for elderly users who need reliable medication reminders.
              </p>

              {/* CTA buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
                <a
                  href="/account/signup"
                  className="px-8 py-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors font-jetbrains-mono"
                >
                  Get Started Free
                </a>
                <a
                  href="/account/signin"
                  className="px-8 py-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-lg font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors border border-gray-200 dark:border-gray-600 font-jetbrains-mono"
                >
                  Sign In
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="py-16 bg-white dark:bg-gray-800">
          <div className="max-w-6xl mx-auto px-4 sm:px-8">
            <h3 className="text-3xl font-bold text-center mb-12 text-gray-900 dark:text-gray-100 font-jetbrains-mono">
              How MedCare Helps You
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center p-6">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Camera className="text-blue-600 dark:text-blue-400" size={24} />
                </div>
                <h4 className="text-xl font-bold mb-3 text-gray-900 dark:text-gray-100 font-jetbrains-mono">
                  Smart OCR Recognition
                </h4>
                <p className="text-gray-600 dark:text-gray-400 font-jetbrains-mono">
                  Upload prescription images and let our AI extract medication details automatically with high accuracy.
                </p>
              </div>

              <div className="text-center p-6">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Bell className="text-green-600 dark:text-green-400" size={24} />
                </div>
                <h4 className="text-xl font-bold mb-3 text-gray-900 dark:text-gray-100 font-jetbrains-mono">
                  Smart Reminders
                </h4>
                <p className="text-gray-600 dark:text-gray-400 font-jetbrains-mono">
                  Get timely notifications for each medication, ensuring you never miss a dose again.
                </p>
              </div>

              <div className="text-center p-6">
                <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="text-purple-600 dark:text-purple-400" size={24} />
                </div>
                <h4 className="text-xl font-bold mb-3 text-gray-900 dark:text-gray-100 font-jetbrains-mono">
                  Medication Scheduling
                </h4>
                <p className="text-gray-600 dark:text-gray-400 font-jetbrains-mono">
                  Automatically create personalized schedules based on your prescription requirements.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                <Pill className="text-white" size={20} />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 font-jetbrains-mono">
                MedCare
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <nav className="hidden md:flex space-x-6">
                <a href="/" className="text-blue-600 dark:text-blue-400 font-medium font-jetbrains-mono">
                  Dashboard
                </a>
                <a href="/upload" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 font-jetbrains-mono">
                  Upload
                </a>
                <a href="/schedule" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 font-jetbrains-mono">
                  Schedule
                </a>
                <a href="/history" className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 font-jetbrains-mono">
                  History
                </a>
              </nav>
              
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center">
                  <User className="text-gray-600 dark:text-gray-400" size={16} />
                </div>
                <span className="text-sm text-gray-700 dark:text-gray-300 font-jetbrains-mono hidden sm:block">
                  {user.email}
                </span>
                <a
                  href="/account/logout"
                  className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 font-jetbrains-mono"
                >
                  Sign Out
                </a>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2 font-jetbrains-mono">
            Welcome back, {user.name || 'User'}!
          </h2>
          <p className="text-gray-600 dark:text-gray-400 font-jetbrains-mono">
            Here's your medication overview for today
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <Pill className="text-blue-600 dark:text-blue-400" size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 font-jetbrains-mono">
                  {stats.totalMedications}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-jetbrains-mono">
                  Active Medications
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                <Clock className="text-orange-600 dark:text-orange-400" size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 font-jetbrains-mono">
                  {stats.todaysPending}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-jetbrains-mono">
                  Due Today
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="text-green-600 dark:text-green-400" size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 font-jetbrains-mono">
                  {stats.complianceRate}%
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-jetbrains-mono">
                  Compliance Rate
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <a
            href="/upload"
            className="bg-blue-600 hover:bg-blue-700 rounded-xl p-6 text-white transition-colors group"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center group-hover:bg-blue-400 transition-colors">
                <Upload className="text-white" size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-1 font-jetbrains-mono">
                  Upload New Prescription
                </h3>
                <p className="text-blue-100 font-jetbrains-mono">
                  Add medications from a new prescription
                </p>
              </div>
            </div>
          </a>

          <a
            href="/schedule"
            className="bg-green-600 hover:bg-green-700 rounded-xl p-6 text-white transition-colors group"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center group-hover:bg-green-400 transition-colors">
                <Calendar className="text-white" size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-1 font-jetbrains-mono">
                  View Schedule
                </h3>
                <p className="text-green-100 font-jetbrains-mono">
                  Check today's medication timeline
                </p>
              </div>
            </div>
          </a>
        </div>

        {/* Today's Medications */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 font-jetbrains-mono">
              Today's Medications
            </h3>
            <a
              href="/schedule"
              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-jetbrains-mono"
            >
              View All
            </a>
          </div>

          {todaysMedications.length === 0 ? (
            <div className="text-center py-8">
              <Heart className="text-gray-400 dark:text-gray-600 mx-auto mb-4" size={48} />
              <p className="text-gray-600 dark:text-gray-400 font-jetbrains-mono">
                No medications scheduled for today
              </p>
              <a
                href="/upload"
                className="inline-block mt-4 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-jetbrains-mono"
              >
                Upload your first prescription
              </a>
            </div>
          ) : (
            <div className="space-y-4">
              {todaysMedications.slice(0, 3).map((medication, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                      <Pill className="text-blue-600 dark:text-blue-400" size={18} />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-gray-100 font-jetbrains-mono">
                        {medication.name || 'Medication'}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-jetbrains-mono">
                        {medication.dosage || '1 tablet'} • {medication.time || '9:00 AM'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {medication.status === 'taken' ? (
                      <CheckCircle className="text-green-600 dark:text-green-400" size={20} />
                    ) : (
                      <AlertCircle className="text-orange-600 dark:text-orange-400" size={20} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Prescriptions */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 font-jetbrains-mono">
              Recent Prescriptions
            </h3>
            <a
              href="/history"
              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-jetbrains-mono"
            >
              View All
            </a>
          </div>

          {recentPrescriptions.length === 0 ? (
            <div className="text-center py-8">
              <History className="text-gray-400 dark:text-gray-600 mx-auto mb-4" size={48} />
              <p className="text-gray-600 dark:text-gray-400 font-jetbrains-mono">
                No prescriptions uploaded yet
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {recentPrescriptions.slice(0, 3).map((prescription, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                      <Camera className="text-purple-600 dark:text-purple-400" size={18} />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-gray-100 font-jetbrains-mono">
                        {prescription.doctor_name || 'Dr. Unknown'}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-jetbrains-mono">
                        {prescription.uploaded_at || 'Recently uploaded'}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 font-jetbrains-mono">
                    {prescription.medication_count || 0} medications
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default MainComponent;