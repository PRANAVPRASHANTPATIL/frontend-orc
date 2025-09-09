import useAuth from "@/utils/useAuth";
import { Pill, LogOut } from "lucide-react";

function MainComponent() {
  const { signOut } = useAuth();
  
  const handleSignOut = async () => {
    await signOut({
      callbackUrl: "/",
      redirect: true,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="flex justify-center items-center space-x-2 mb-4">
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
              <Pill className="text-white" size={24} />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 font-jetbrains-mono">
              MedCare
            </h1>
          </div>
          <p className="text-gray-600 dark:text-gray-300 font-jetbrains-mono">
            Thank you for using MedCare
          </p>
        </div>

        {/* Sign Out Form */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 sm:p-8 text-center">
          <div className="mb-6">
            <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <LogOut className="text-orange-600 dark:text-orange-400" size={24} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2 font-jetbrains-mono">
              Sign Out
            </h2>
            <p className="text-gray-600 dark:text-gray-400 font-jetbrains-mono">
              Are you sure you want to sign out of your account?
            </p>
          </div>

          <div className="space-y-4">
            <button
              onClick={handleSignOut}
              className="w-full rounded-lg bg-orange-600 px-4 py-3 text-base font-medium text-white transition-colors hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 font-jetbrains-mono"
            >
              Yes, Sign Out
            </button>
            
            <a
              href="/"
              className="block w-full rounded-lg bg-gray-100 dark:bg-gray-700 px-4 py-3 text-base font-medium text-gray-700 dark:text-gray-300 transition-colors hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 font-jetbrains-mono text-center"
            >
              Cancel
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 font-jetbrains-mono">
            Need help with your medication schedule?
          </p>
          <div className="space-x-4">
            <a
              href="/support"
              className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-jetbrains-mono"
            >
              Support
            </a>
            <a
              href="/contact"
              className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-jetbrains-mono"
            >
              Contact Us
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MainComponent;