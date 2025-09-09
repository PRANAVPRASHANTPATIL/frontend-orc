"use client";

import { useState } from "react";
import useUser from "@/utils/useUser";
import { useSchedule } from "@/hooks/useSchedule";
import ScheduleHeader from "@/components/schedule/ScheduleHeader";
import DateNavigator from "@/components/schedule/DateNavigator";
import ScheduleList from "@/components/schedule/ScheduleList";
import QuickActions from "@/components/schedule/QuickActions";
import AddMedicationModal from "@/components/schedule/AddMedicationModal";
import ScheduleLoading from "@/components/schedule/ScheduleLoading";
import AuthPrompt from "@/components/schedule/AuthPrompt";
import { AlertCircle } from "lucide-react";

function SchedulePage() {
  const { data: user, loading: userLoading } = useUser();
  const {
    selectedDate,
    setSelectedDate,
    medications,
    editingSchedule,
    setEditingSchedule,
    loading: scheduleLoading,
    error,
    view,
    setView,
    fetchScheduleData,
    markMedicationTaken,
    updateScheduleTime,
    navigateDate,
  } = useSchedule(user);

  const [showAddMedication, setShowAddMedication] = useState(false);

  const handleMedicationAdded = () => {
    setShowAddMedication(false);
    fetchScheduleData();
  };

  if (userLoading) {
    return <ScheduleLoading />;
  }

  if (!user) {
    return <AuthPrompt />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <ScheduleHeader user={user} />

      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2 font-jetbrains-mono">
            Medication Schedule
          </h2>
          <p className="text-gray-600 dark:text-gray-400 font-jetbrains-mono">
            Manage your daily medication routine
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center space-x-3">
            <AlertCircle className="text-red-600 dark:text-red-400" size={20} />
            <p className="text-red-700 dark:text-red-300 font-jetbrains-mono">
              {error}
            </p>
          </div>
        )}

        <DateNavigator
          selectedDate={selectedDate}
          view={view}
          onNavigate={navigateDate}
          onDateSelect={setSelectedDate}
          onViewChange={setView}
        />

        <ScheduleList
          loading={scheduleLoading}
          medications={medications}
          selectedDate={selectedDate}
          editingSchedule={editingSchedule}
          setEditingSchedule={setEditingSchedule}
          updateScheduleTime={updateScheduleTime}
          markMedicationTaken={markMedicationTaken}
        />

        <QuickActions onShowAddMedication={() => setShowAddMedication(true)} />
      </main>

      <AddMedicationModal
        show={showAddMedication}
        onClose={() => setShowAddMedication(false)}
        onMedicationAdded={handleMedicationAdded}
      />
    </div>
  );
}

export default SchedulePage;
