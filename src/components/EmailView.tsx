"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Send,
  Inbox,
  Star,
  Paperclip,
  X,
  RefreshCw,
  ChevronLeft,
} from "lucide-react";
import { format, parseISO } from "date-fns";

interface Email {
  id: string;
  subject: string;
  from: { emailAddress: { address: string; name: string } };
  toRecipients: { emailAddress: { address: string; name: string } }[];
  receivedDateTime: string;
  bodyPreview: string;
  body?: { contentType: string; content: string };
  isRead: boolean;
  hasAttachments: boolean;
  importance: string;
}

export default function EmailView() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [folder, setFolder] = useState("inbox");
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [showCompose, setShowCompose] = useState(false);
  const [composeData, setComposeData] = useState({
    to: "",
    cc: "",
    subject: "",
    content: "",
  });
  const [sending, setSending] = useState(false);

  const fetchEmails = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ folder });
      if (search) params.set("search", search);
      const res = await fetch(`/api/email?${params}`);
      const data = await res.json();
      setEmails(data.emails || []);
    } catch {
      // Failed to fetch
    } finally {
      setLoading(false);
    }
  }, [folder, search]);

  useEffect(() => {
    fetchEmails();
  }, [fetchEmails]);

  async function openEmail(email: Email) {
    try {
      const res = await fetch(`/api/email?id=${email.id}`);
      const fullEmail = await res.json();
      setSelectedEmail(fullEmail);
    } catch {
      setSelectedEmail(email);
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: composeData.to
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          cc: composeData.cc
            ? composeData.cc
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean)
            : undefined,
          subject: composeData.subject,
          content: composeData.content,
        }),
      });
      if (res.ok) {
        setShowCompose(false);
        setComposeData({ to: "", cc: "", subject: "", content: "" });
        alert("Email sent!");
      } else {
        const data = await res.json();
        alert(data.error || "Failed to send email");
      }
    } catch {
      alert("Failed to send email");
    } finally {
      setSending(false);
    }
  }

  const folders = [
    { id: "inbox", name: "Inbox", icon: Inbox },
    { id: "sentitems", name: "Sent", icon: Send },
    { id: "drafts", name: "Drafts", icon: Star },
  ];

  return (
    <div className="flex h-[calc(100vh-12rem)] gap-4">
      {/* Folder sidebar */}
      <div className="w-48 space-y-1">
        <button onClick={() => setShowCompose(true)} className="btn-primary w-full mb-4">
          <Send className="h-4 w-4" />
          Compose
        </button>
        {folders.map((f) => (
          <button
            key={f.id}
            onClick={() => {
              setFolder(f.id);
              setSelectedEmail(null);
            }}
            className={`flex items-center gap-2 w-full rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              folder === f.id
                ? "bg-primary-50 text-primary-700"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <f.icon className="h-4 w-4" />
            {f.name}
          </button>
        ))}
      </div>

      {/* Email list */}
      <div className={`flex-1 flex flex-col ${selectedEmail ? "hidden lg:flex" : "flex"}`}>
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search emails..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-10"
            />
          </div>
          <button onClick={fetchEmails} className="btn-secondary">
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="space-y-2 flex-1">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse rounded-lg border border-gray-100 p-4">
                <div className="h-12 bg-gray-100 rounded" />
              </div>
            ))}
          </div>
        ) : emails.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-center">
            <div>
              <Inbox className="h-12 w-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">No emails found</p>
              <p className="text-sm text-gray-400">
                Connect Microsoft 365 in Settings to see your emails
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-1 flex-1 overflow-y-auto">
            {emails.map((email) => (
              <button
                key={email.id}
                onClick={() => openEmail(email)}
                className={`w-full text-left rounded-lg border p-3 transition-colors ${
                  selectedEmail?.id === email.id
                    ? "border-primary-300 bg-primary-50"
                    : email.isRead
                    ? "border-gray-100 bg-white hover:bg-gray-50"
                    : "border-gray-200 bg-blue-50 hover:bg-blue-100"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm truncate ${
                          email.isRead ? "text-gray-600" : "font-semibold text-gray-900"
                        }`}
                      >
                        {email.from.emailAddress.name || email.from.emailAddress.address}
                      </span>
                      {email.importance === "high" && (
                        <span className="badge-red">!</span>
                      )}
                      {email.hasAttachments && (
                        <Paperclip className="h-3 w-3 text-gray-400" />
                      )}
                    </div>
                    <p
                      className={`text-sm truncate ${
                        email.isRead ? "text-gray-500" : "font-medium text-gray-800"
                      }`}
                    >
                      {email.subject || "(No subject)"}
                    </p>
                    <p className="text-xs text-gray-400 truncate mt-0.5">
                      {email.bodyPreview}
                    </p>
                  </div>
                  <span className="text-xs text-gray-400 whitespace-nowrap">
                    {format(parseISO(email.receivedDateTime), "MMM d")}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Email detail */}
      {selectedEmail && (
        <div className="flex-1 card overflow-y-auto">
          <button
            onClick={() => setSelectedEmail(null)}
            className="lg:hidden flex items-center gap-1 text-sm text-primary-600 mb-4"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </button>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            {selectedEmail.subject || "(No subject)"}
          </h2>
          <div className="flex items-center gap-3 mb-4 pb-4 border-b">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 font-semibold text-sm">
              {(selectedEmail.from.emailAddress.name || selectedEmail.from.emailAddress.address)[0].toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium">
                {selectedEmail.from.emailAddress.name || selectedEmail.from.emailAddress.address}
              </p>
              <p className="text-xs text-gray-500">
                To: {selectedEmail.toRecipients?.map((r) => r.emailAddress.name || r.emailAddress.address).join(", ")}
              </p>
              <p className="text-xs text-gray-400">
                {format(parseISO(selectedEmail.receivedDateTime), "MMMM d, yyyy 'at' h:mm a")}
              </p>
            </div>
          </div>
          {selectedEmail.body ? (
            <div
              className="prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: selectedEmail.body.content }}
            />
          ) : (
            <p className="text-sm text-gray-600 whitespace-pre-wrap">
              {selectedEmail.bodyPreview}
            </p>
          )}
        </div>
      )}

      {/* Compose Modal */}
      {showCompose && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="card w-full max-w-2xl mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">New Email</h3>
              <button onClick={() => setShowCompose(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSend} className="space-y-4">
              <div>
                <label className="label">To (comma-separated)</label>
                <input
                  type="text"
                  required
                  value={composeData.to}
                  onChange={(e) => setComposeData({ ...composeData, to: e.target.value })}
                  className="input"
                  placeholder="john@example.com, jane@example.com"
                />
              </div>
              <div>
                <label className="label">CC</label>
                <input
                  type="text"
                  value={composeData.cc}
                  onChange={(e) => setComposeData({ ...composeData, cc: e.target.value })}
                  className="input"
                  placeholder="Optional"
                />
              </div>
              <div>
                <label className="label">Subject</label>
                <input
                  type="text"
                  required
                  value={composeData.subject}
                  onChange={(e) => setComposeData({ ...composeData, subject: e.target.value })}
                  className="input"
                  placeholder="Email subject"
                />
              </div>
              <div>
                <label className="label">Message</label>
                <textarea
                  required
                  value={composeData.content}
                  onChange={(e) => setComposeData({ ...composeData, content: e.target.value })}
                  className="input"
                  rows={10}
                  placeholder="Write your message..."
                />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowCompose(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={sending} className="btn-primary">
                  <Send className="h-4 w-4" />
                  {sending ? "Sending..." : "Send"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
