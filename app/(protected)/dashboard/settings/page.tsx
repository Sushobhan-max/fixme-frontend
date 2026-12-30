"use client";

import DashboardLayout from "@/components/ui/dashboard/layouts/DashboardLayout";
import { useSelector } from "react-redux";
import { RootState } from "@/app/store/store";
import { useAuth } from "@/hooks/useAuth";
import UserProfileUpdate from "@/components/ui/settings/UserProfileUpdate";
import { useState } from "react";
import { useResetProgress } from "@/hooks/useResetProgress";
import ConfirmModal from "@/components/widgets/ConfirmModal";

export default function SettingsPage() {
  const user = useSelector((state: RootState) => state.userProfile.user);
  const [userData, setUserData] = useState({ firstName: user?.firstName ?? "", lastName: user?.lastName ?? "" });
  const { updateUser, loading, avatarLoading, updateAvatar, updateWeeklyReminder, reminderLoading } = useAuth();
  const { resetProgress, resetLoading, deleteAccount } = useResetProgress();
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto w-full pb-10 flex flex-col items-center justify-center">
        <h2 className="text-xl md:text-2xl font-bold mb-4 xl:mb-8 w-full text-left">Profile Settings</h2>

        <UserProfileUpdate reminderLoading={reminderLoading} updateWeeklyReminder={updateWeeklyReminder} avatarLoading={avatarLoading} updateAvatar={updateAvatar} userData={userData} setUserData={setUserData} user={user} updateUser={updateUser} loading={loading} />

        <h3 className="text-lg font-bold text-primary mt-6 sm:mt-8 xl:mt-12 mb-4 text-left w-full">Danger Zone</h3>
        <div className="divide-y divide-dashed divide-[#DDB1AD] border border-[#E3E3DF] bg-[#FFF9F8] rounded-xl w-full">
          <div className="flex items-center justify-between p-5 sm:flex-row flex-col space-y-4 sm:space-y-0">
            <div>
              <p className="font-medium">Reset all progress</p>
              <p className="text-xs text-textSecondary mt-1">
                This will permanently delete all task history and journal entries.
              </p>
            </div>
            <button onClick={() => setConfirmReset(true)} className="sm:w-fit w-full cursor-pointer border border-primary text-[#A63B32] hover:bg-primary hover:text-[#FFFFFF] transition-colors px-4 py-2 rounded-lg text-sm font-medium">
              Reset Progress
            </button>
          </div>
          <div className="flex items-center justify-between p-5 sm:flex-row flex-col space-y-4 sm:space-y-0">
            <div>
              <p className="font-medium">Delete account</p>
              <p className="text-xs text-textSecondary mt-1">
                This will permanently delete all the user data permanently.
              </p>
            </div>
            <button onClick={() => setConfirmDelete(true)} className="sm:w-fit w-full cursor-pointer border border-primary text-[#A63B32] hover:bg-primary hover:text-[#FFFFFF] transition-colors px-4 py-2 rounded-lg text-sm font-medium">
              Delete
            </button>
          </div>
        </div>
      </div>
      {confirmReset &&
        <ConfirmModal message="are you sure want to reset all the progress your all data will wipeout completely" confirmText="reset" loading={resetLoading} onClose={() => setConfirmReset(false)} onConfirm={resetProgress} />
      }
      {confirmDelete &&
        <ConfirmModal
          message="This will permanently delete your account and associated data. This action cannot be undone."
          confirmText="Delete account"
          loading={resetLoading}
          confirmationPhrase="delete"
          onClose={() => setConfirmDelete(false)}
          onConfirm={deleteAccount}
        />
      }
    </DashboardLayout>
  );
}
