"use client";

import { useState, useEffect } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import {
  CheckCircle,
  XCircle,
  ExternalLink,
  RefreshCw,
  Shield,
} from "lucide-react";

interface ConnectionStatus {
  microsoft: { connected: boolean; configured: boolean };
  clickup: { connected: boolean; configured: boolean };
}

function SettingsContent() {
  const { data: session } = useSession();
  const [status, setStatus] = useState<ConnectionStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStatus() {
      try {
        const res = await fetch("/api/settings");
        const data = await res.json();
        setStatus(data);
      } catch {
        // Failed to fetch
      } finally {
        setLoading(false);
      }
    }
    fetchStatus();
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">
          Configure your integrations and account settings.
        </p>
      </div>

      <div className="space-y-6 max-w-2xl">
        {/* Microsoft 365 Connection */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
                <svg className="h-6 w-6 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M11.5 3v8.5H3V3h8.5zm0 18H3v-8.5h8.5V21zM21 3v8.5h-8.5V3H21zm0 18h-8.5v-8.5H21V21z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Microsoft 365</h3>
                <p className="text-sm text-gray-500">
                  Contacts, Email, and Calendar
                </p>
              </div>
            </div>
            {loading ? (
              <RefreshCw className="h-5 w-5 animate-spin text-gray-400" />
            ) : status?.microsoft.connected || session ? (
              <span className="flex items-center gap-1 text-green-600 text-sm">
                <CheckCircle className="h-4 w-4" />
                Connected
              </span>
            ) : (
              <span className="flex items-center gap-1 text-gray-400 text-sm">
                <XCircle className="h-4 w-4" />
                Not connected
              </span>
            )}
          </div>

          {!status?.microsoft.configured && !loading && (
            <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-4 mb-4">
              <p className="text-sm text-yellow-800">
                <strong>Setup required:</strong> Add your Microsoft Azure AD
                credentials to the <code className="bg-yellow-100 px-1 rounded">.env</code> file.
                You need to register an app in the{" "}
                <a
                  href="https://portal.azure.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  Azure Portal
                </a>.
              </p>
            </div>
          )}

          <div className="space-y-3">
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                Required API Permissions
              </h4>
              <div className="flex flex-wrap gap-2">
                {[
                  "User.Read",
                  "Contacts.ReadWrite",
                  "Mail.ReadWrite",
                  "Mail.Send",
                  "Calendars.ReadWrite",
                ].map((perm) => (
                  <span key={perm} className="badge-blue">
                    <Shield className="h-3 w-3 mr-1" />
                    {perm}
                  </span>
                ))}
              </div>
            </div>

            {session ? (
              <div className="flex items-center gap-3 pt-2">
                <p className="text-sm text-gray-600">
                  Signed in as <strong>{session.user?.email}</strong>
                </p>
                <button onClick={() => signOut()} className="btn-secondary text-sm">
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                onClick={() => signIn("microsoft")}
                disabled={!status?.microsoft.configured}
                className="btn-primary"
              >
                Connect Microsoft 365
              </button>
            )}
          </div>
        </div>

        {/* ClickUp Connection */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100">
                <svg className="h-6 w-6 text-purple-600" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M4.105 18.12l3.06-2.34a4.766 4.766 0 004.86 2.58 4.766 4.766 0 004.86-2.58l3.06 2.34C17.985 21 14.985 22.5 12.025 22.5s-5.96-1.5-7.92-4.38zM12 1.5l-8.25 9.75 3.165 2.685L12 8.25l5.085 5.685L20.25 11.25 12 1.5z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">ClickUp</h3>
                <p className="text-sm text-gray-500">
                  Tasks, Lists, and Spaces
                </p>
              </div>
            </div>
            {loading ? (
              <RefreshCw className="h-5 w-5 animate-spin text-gray-400" />
            ) : status?.clickup.connected ? (
              <span className="flex items-center gap-1 text-green-600 text-sm">
                <CheckCircle className="h-4 w-4" />
                Connected
              </span>
            ) : (
              <span className="flex items-center gap-1 text-gray-400 text-sm">
                <XCircle className="h-4 w-4" />
                Not connected
              </span>
            )}
          </div>

          {!status?.clickup.configured && !loading && (
            <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-4 mb-4">
              <p className="text-sm text-yellow-800">
                <strong>Setup required:</strong> Add your ClickUp API token to
                the <code className="bg-yellow-100 px-1 rounded">.env</code> file.
                Get your token from{" "}
                <a
                  href="https://app.clickup.com/settings/apps"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  ClickUp Settings
                </a>.
              </p>
            </div>
          )}

          {status?.clickup.connected && (
            <p className="text-sm text-gray-600">
              Your ClickUp API token is configured. Go to the{" "}
              <a href="/tasks" className="text-primary-600 hover:underline">
                Tasks page
              </a>{" "}
              to view your spaces and tasks.
            </p>
          )}
        </div>

        {/* Setup Guide */}
        <div className="card bg-gray-50">
          <h3 className="font-semibold text-gray-900 mb-3">Quick Setup Guide</h3>
          <ol className="space-y-3 text-sm text-gray-600">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-100 text-primary-700 text-xs font-bold flex-shrink-0">
                1
              </span>
              <span>
                Copy <code className="bg-gray-200 px-1 rounded">.env.example</code> to{" "}
                <code className="bg-gray-200 px-1 rounded">.env</code> and fill in your
                credentials.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-100 text-primary-700 text-xs font-bold flex-shrink-0">
                2
              </span>
              <span>
                Register an app in the{" "}
                <a
                  href="https://portal.azure.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-600 hover:underline inline-flex items-center gap-1"
                >
                  Azure Portal <ExternalLink className="h-3 w-3" />
                </a>{" "}
                with redirect URI{" "}
                <code className="bg-gray-200 px-1 rounded">
                  http://localhost:3000/api/auth/callback/microsoft
                </code>
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-100 text-primary-700 text-xs font-bold flex-shrink-0">
                3
              </span>
              <span>
                Get your ClickUp API token from{" "}
                <a
                  href="https://app.clickup.com/settings/apps"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-600 hover:underline inline-flex items-center gap-1"
                >
                  ClickUp Settings <ExternalLink className="h-3 w-3" />
                </a>
              </span>
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-100 text-primary-700 text-xs font-bold flex-shrink-0">
                4
              </span>
              <span>
                Click &quot;Connect Microsoft 365&quot; above to sign in and authorize
                the app.
              </span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}

// Wrap with SessionProvider
import { SessionProvider } from "next-auth/react";

export default function SettingsPage() {
  return (
    <SessionProvider>
      <SettingsContent />
    </SessionProvider>
  );
}
