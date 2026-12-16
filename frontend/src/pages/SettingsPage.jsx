
import React from "react";
import {
  Settings,
  User,
  Wallet,
  Database,
  ShieldCheck,
  Info,
} from "lucide-react";

function SettingsPage() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage your ExpenseFlow application settings.
        </p>
      </div>

      {/* General Settings */}
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="mb-6 flex items-center gap-3">
          <Settings className="text-indigo-400" size={22} />
          <div>
            <h2 className="font-semibold text-white">
              General Settings
            </h2>
            <p className="text-sm text-slate-400">
              General application information.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-800">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <Wallet className="text-slate-400" size={20} />
              <div>
                <p className="text-sm font-medium text-white">
                  Default Currency
                </p>
                <p className="text-xs text-slate-400">
                  Currency used in the application.
                </p>
              </div>
            </div>
            <span className="text-sm text-slate-300">
              LKR (Rs.)
            </span>
          </div>

          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <User className="text-slate-400" size={20} />
              <div>
                <p className="text-sm font-medium text-white">
                  Account
                </p>
                <p className="text-xs text-slate-400">
                  Personal expense tracking.
                </p>
              </div>
            </div>
            <span className="text-sm text-slate-300">
              Personal
            </span>
          </div>
        </div>
      </section>

      {/* Data & Security */}
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="mb-6 flex items-center gap-3">
          <ShieldCheck className="text-indigo-400" size={22} />
          <div>
            <h2 className="font-semibold text-white">
              Data & Security
            </h2>
            <p className="text-sm text-slate-400">
              Information about your transaction data.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 py-4">
          <Database className="text-slate-400" size={20} />
          <div>
            <p className="text-sm font-medium text-white">
              Database Storage
            </p>
            <p className="text-xs text-slate-400">
              Your transactions are stored in MongoDB.
            </p>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="mb-4 flex items-center gap-3">
          <Info className="text-indigo-400" size={22} />
          <h2 className="font-semibold text-white">
            About ExpenseFlow
          </h2>
        </div>

        <p className="text-sm leading-6 text-slate-400">
          ExpenseFlow is a personal expense tracking
          application that helps users manage income,
          expenses, and financial activities.
        </p>

        <div className="mt-5 flex justify-between border-t border-slate-800 pt-4">
          <span className="text-sm text-slate-400">
            Application Version
          </span>
          <span className="text-sm text-white">
            1.0.0
          </span>
        </div>
      </section>
    </div>
  );
}

export default SettingsPage;
