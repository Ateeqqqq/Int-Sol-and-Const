"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Download,
  LogOut,
  Phone,
  Mail,
  MapPin,
  Calendar,
  FileText,
  X,
  Trash2,
  CheckCircle2,
  Loader2,
  ExternalLink,
  RefreshCw,
} from "lucide-react";

const STATUS_OPTIONS = ["New", "Contacted", "Converted", "Lost"] as const;
type EnquiryStatus = (typeof STATUS_OPTIONS)[number];

interface EnquiryRecord {
  _id: string;
  clientName: string;
  phone: string;
  email?: string;
  locationOrSociety?: string;
  projectType?: string;
  budget?: string;
  requirements?: string;
  source: string;
  status: EnquiryStatus;
  internalNotes: string;
  followUpDate?: string | null;
  followUpAction: string;
  referenceId?: string;
  createdAt: string;
  updatedAt: string;
}

interface SummaryCounts {
  total: number;
  new: number;
  contacted: number;
  converted: number;
  lost: number;
}

interface EnquiryFormState {
  clientName: string;
  phone: string;
  email: string;
  locationOrSociety: string;
  projectType: string;
  budget: string;
  requirements: string;
  source: string;
  status: EnquiryStatus;
  internalNotes: string;
  followUpDate: string;
  followUpAction: string;
}

const EMPTY_FORM: EnquiryFormState = {
  clientName: "",
  phone: "",
  email: "",
  locationOrSociety: "",
  projectType: "",
  budget: "",
  requirements: "",
  source: "Phone Call",
  status: "New",
  internalNotes: "",
  followUpDate: "",
  followUpAction: "",
};

const STATUS_BADGE_CLASSES: Record<EnquiryStatus, string> = {
  New: "bg-[#C19B6C]/15 text-[#8A673B] border-[#C19B6C]/40",
  Contacted: "bg-sky-50 text-sky-800 border-sky-200",
  Converted: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Lost: "bg-neutral-100 text-neutral-600 border-neutral-200",
};

function toDateInputValue(dateStr?: string | null): string {
  if (!dateStr) return "";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().split("T")[0];
}

function formatDisplayDate(dateStr?: string | null): string {
  if (!dateStr) return "—";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function AdminDashboardClient({ adminId }: { adminId: string }) {
  const router = useRouter();

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [counts, setCounts] = useState<SummaryCounts>({
    total: 0,
    new: 0,
    contacted: 0,
    converted: 0,
    lost: 0,
  });
  const [activeStatus, setActiveStatus] = useState<"All" | EnquiryStatus>("All");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Add Enquiry Modal/Drawer State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addForm, setAddForm] = useState<EnquiryFormState>(EMPTY_FORM);
  const [isCreating, setIsCreating] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  // Edit / Details Drawer State
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryRecord | null>(null);
  const [editForm, setEditForm] = useState<EnquiryFormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const fetchEnquiries = useCallback(async () => {
    setIsLoading(true);
    setErrorBanner(null);

    try {
      const params = new URLSearchParams();
      if (activeStatus !== "All") params.set("status", activeStatus);
      if (debouncedSearch) params.set("search", debouncedSearch);

      const response = await fetch(`/api/admin/enquiries?${params.toString()}`, {
        cache: "no-store",
      });

      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load enquiries.");
      }

      setEnquiries(data.enquiries || []);
      if (data.counts) setCounts(data.counts);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : "Unable to connect to the server."
      );
    } finally {
      setIsLoading(false);
    }
  }, [activeStatus, debouncedSearch, router]);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  };

  const openEditDrawer = (item: EnquiryRecord) => {
    setSelectedEnquiry(item);
    setEditError(null);
    setConfirmDelete(false);
    setEditForm({
      clientName: item.clientName || "",
      phone: item.phone || "",
      email: item.email || "",
      locationOrSociety: item.locationOrSociety || "",
      projectType: item.projectType || "",
      budget: item.budget || "",
      requirements: item.requirements || "",
      source: item.source || "Website",
      status: item.status || "New",
      internalNotes: item.internalNotes || "",
      followUpDate: toDateInputValue(item.followUpDate),
      followUpAction: item.followUpAction || "",
    });
  };

  const handleCreateEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    setIsCreating(true);

    try {
      const response = await fetch("/api/admin/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...addForm,
          followUpDate: addForm.followUpDate || null,
        }),
      });

      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }

      const data = await response.json();
      if (!response.ok || !data.success) {
        setAddError(data.message || "Could not create enquiry.");
        setIsCreating(false);
        return;
      }

      setIsAddOpen(false);
      setAddForm(EMPTY_FORM);
      setToastMessage("New enquiry added successfully.");
      await fetchEnquiries();
    } catch {
      setAddError("Network error while creating enquiry.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiry) return;

    setEditError(null);
    setIsSaving(true);

    try {
      const response = await fetch(`/api/admin/enquiries/${selectedEnquiry._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editForm,
          followUpDate: editForm.followUpDate || null,
        }),
      });

      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }

      const data = await response.json();
      if (!response.ok || !data.success) {
        setEditError(data.message || "Failed to update enquiry.");
        setIsSaving(false);
        return;
      }

      setSelectedEnquiry(null);
      setToastMessage("Enquiry details updated.");
      await fetchEnquiries();
    } catch {
      setEditError("Network error while saving changes.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteEnquiry = async () => {
    if (!selectedEnquiry) return;
    setIsDeleting(true);
    setEditError(null);

    try {
      const response = await fetch(`/api/admin/enquiries/${selectedEnquiry._id}`, {
        method: "DELETE",
      });

      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }

      const data = await response.json();
      if (!response.ok || !data.success) {
        setEditError(data.message || "Failed to delete enquiry.");
        setIsDeleting(false);
        return;
      }

      setSelectedEnquiry(null);
      setConfirmDelete(false);
      setToastMessage("Enquiry deleted.");
      await fetchEnquiries();
    } catch {
      setEditError("Network error while deleting enquiry.");
    } finally {
      setIsDeleting(false);
    }
  };

  const exportCsvUrl = (() => {
    const params = new URLSearchParams();
    if (activeStatus !== "All") params.set("status", activeStatus);
    if (debouncedSearch) params.set("search", debouncedSearch);
    const qs = params.toString();
    return `/api/admin/enquiries/export${qs ? `?${qs}` : ""}`;
  })();

  const filterTabs: Array<{ label: "All" | EnquiryStatus; count: number }> = [
    { label: "All", count: counts.total },
    { label: "New", count: counts.new },
    { label: "Contacted", count: counts.contacted },
    { label: "Converted", count: counts.converted },
    { label: "Lost", count: counts.lost },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#1A1A1A]">
      {/* ====================================================================
          TOP ADMIN NAVIGATION BAR
          ==================================================================== */}
      <header className="sticky top-0 z-30 bg-[#FFFFFF] border-b border-black/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-[#C19B6C]" />
            <div>
              <h1 className="font-heading text-base sm:text-lg font-extrabold uppercase tracking-tight text-[#1A1A1A]">
                Enquiries &amp; Lead CRM
              </h1>
              <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#C19B6C] font-semibold">
                Interior Solutions &amp; Constructions · Signed in as {adminId}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-black/10 bg-white hover:border-[#C19B6C] text-xs font-semibold text-[#1A1A1A] transition-colors"
            >
              <span>Public Site</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#C19B6C]" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1A1A1A] hover:bg-[#C19B6C] hover:text-[#1A1A1A] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* ====================================================================
          MAIN DASHBOARD CONTENT
          ==================================================================== */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6 bg-transparent">
        {/* Toast notification */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-[#1A1A1A] text-white text-xs font-semibold shadow-xl border border-[#C19B6C]/40">
            <CheckCircle2 className="w-4 h-4 text-[#C19B6C]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* 1. KPI Summary Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-transparent">
          <div className="bg-white border border-black/10 rounded-2xl p-5 shadow-sm">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-500 font-semibold">
              Total Enquiries
            </span>
            <p className="font-heading text-3xl font-extrabold text-[#1A1A1A] mt-2">
              {counts.total}
            </p>
            <span className="text-xs text-neutral-500 mt-1 block">
              All recorded leads
            </span>
          </div>

          <div className="bg-white border border-[#C19B6C]/50 rounded-2xl p-5 shadow-sm">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#C19B6C] font-semibold">
              New
            </span>
            <p className="font-heading text-3xl font-extrabold text-[#1A1A1A] mt-2">
              {counts.new}
            </p>
            <span className="text-xs text-neutral-500 mt-1 block">
              Awaiting first response
            </span>
          </div>

          <div className="bg-white border border-black/10 rounded-2xl p-5 shadow-sm">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-sky-700 font-semibold">
              Contacted
            </span>
            <p className="font-heading text-3xl font-extrabold text-[#1A1A1A] mt-2">
              {counts.contacted}
            </p>
            <span className="text-xs text-neutral-500 mt-1 block">
              In active consultation
            </span>
          </div>

          <div className="bg-white border border-black/10 rounded-2xl p-5 shadow-sm">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-emerald-700 font-semibold">
              Converted
            </span>
            <p className="font-heading text-3xl font-extrabold text-[#1A1A1A] mt-2">
              {counts.converted}
            </p>
            <span className="text-xs text-neutral-500 mt-1 block">
              Signed &amp; onboarded
            </span>
          </div>
        </section>

        {/* 2. Filter Tabs, Search & Actions Toolbar */}
        <section className="bg-white border border-black/10 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Status Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {filterTabs.map((tab) => {
                const isActive = activeStatus === tab.label;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    onClick={() => setActiveStatus(tab.label)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-2 border ${
                      isActive
                        ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                        : "bg-[#FAFAFA] text-[#1A1A1A] border-black/10 hover:border-[#C19B6C]"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                        isActive
                          ? "bg-[#C19B6C] text-[#1A1A1A]"
                          : "bg-black/5 text-neutral-600"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search & Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:w-64 sm:flex-none">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search name, phone, society..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-black/10 bg-[#FAFAFA] focus:bg-white focus:border-[#C19B6C] focus:outline-none text-xs sm:text-sm text-[#1A1A1A]"
                />
              </div>

              <button
                type="button"
                onClick={fetchEnquiries}
                title="Refresh enquiries"
                className="p-2.5 rounded-xl border border-black/10 bg-white hover:border-[#C19B6C] text-[#1A1A1A] transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
              </button>

              <a
                href={exportCsvUrl}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-black/10 bg-white hover:border-[#C19B6C] text-xs font-semibold text-[#1A1A1A] transition-colors"
              >
                <Download className="w-4 h-4 text-[#C19B6C]" />
                <span>Export CSV</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setAddError(null);
                  setAddForm(EMPTY_FORM);
                  setIsAddOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C19B6C] hover:bg-[#D4AF7A] text-[#1A1A1A] text-xs font-bold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Enquiry</span>
              </button>
            </div>
          </div>

          {errorBanner && (
            <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 font-medium">
              {errorBanner}
            </div>
          )}

          {/* 3. Enquiries Table (Desktop) & Cards (Mobile) */}
          {isLoading ? (
            <div className="py-16 flex flex-col items-center justify-center text-neutral-500 gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#C19B6C]" />
              <span className="text-xs font-mono uppercase tracking-wider">
                Loading enquiries...
              </span>
            </div>
          ) : enquiries.length === 0 ? (
            <div className="py-16 text-center space-y-2 border border-dashed border-black/10 rounded-xl bg-[#FAFAFA]">
              <p className="font-heading font-bold text-base text-[#1A1A1A]">
                No enquiries found
              </p>
              <p className="text-xs text-neutral-500">
                Try clearing your search or switching status tabs, or add a manual enquiry.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-black/10 text-[10px] font-mono uppercase tracking-[0.18em] text-neutral-500">
                      <th className="py-3 px-3">Client</th>
                      <th className="py-3 px-3">Contact</th>
                      <th className="py-3 px-3">Location &amp; Scope</th>
                      <th className="py-3 px-3">Budget</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3">Follow-Up</th>
                      <th className="py-3 px-3">Received</th>
                      <th className="py-3 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 text-sm">
                    {enquiries.map((item) => (
                      <tr
                        key={item._id}
                        onClick={() => openEditDrawer(item)}
                        className="hover:bg-[#FAFAFA] transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-3 align-top">
                          <div className="font-semibold text-[#1A1A1A]">
                            {item.clientName}
                          </div>
                          <div className="text-[11px] font-mono text-neutral-500 mt-0.5">
                            {item.referenceId ? `${item.referenceId} · ` : ""}
                            {item.source}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 align-top">
                          <div className="text-xs font-medium text-[#1A1A1A]">
                            {item.phone}
                          </div>
                          {item.email && (
                            <div className="text-xs text-neutral-500 mt-0.5">
                              {item.email}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-3 align-top max-w-[220px]">
                          <div className="text-xs font-medium text-[#1A1A1A] truncate">
                            {item.locationOrSociety || "—"}
                          </div>
                          <div className="text-xs text-neutral-500 truncate mt-0.5">
                            {item.projectType || "—"}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 align-top text-xs font-medium text-[#1A1A1A]">
                          {item.budget || "—"}
                        </td>
                        <td className="py-3.5 px-3 align-top">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                              STATUS_BADGE_CLASSES[item.status] ||
                              STATUS_BADGE_CLASSES.New
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 align-top max-w-[180px]">
                          <div className="text-xs text-[#1A1A1A]">
                            {formatDisplayDate(item.followUpDate)}
                          </div>
                          {item.followUpAction && (
                            <div className="text-[11px] text-neutral-500 truncate mt-0.5">
                              {item.followUpAction}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-3 align-top text-xs text-neutral-500 whitespace-nowrap">
                          {formatDisplayDate(item.createdAt)}
                        </td>
                        <td className="py-3.5 px-3 align-top text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditDrawer(item);
                            }}
                            className="px-3 py-1.5 rounded-lg border border-black/10 hover:border-[#C19B6C] text-xs font-semibold text-[#1A1A1A] bg-white transition-colors cursor-pointer"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List */}
              <div className="md:hidden space-y-3">
                {enquiries.map((item) => (
                  <div
                    key={item._id}
                    onClick={() => openEditDrawer(item)}
                    className="p-4 rounded-xl border border-black/10 bg-[#FAFAFA] space-y-2.5 cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-sm text-[#1A1A1A]">
                          {item.clientName}
                        </p>
                        <p className="text-[11px] font-mono text-neutral-500">
                          {item.source} · {formatDisplayDate(item.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                          STATUS_BADGE_CLASSES[item.status] ||
                          STATUS_BADGE_CLASSES.New
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-1 text-xs text-neutral-700">
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#C19B6C]" />
                        <span>{item.phone}</span>
                      </div>
                      {item.email && (
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#C19B6C]" />
                          <span>{item.email}</span>
                        </div>
                      )}
                      {(item.locationOrSociety || item.projectType) && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#C19B6C]" />
                          <span>
                            {[item.locationOrSociety, item.projectType]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      {/* ====================================================================
          ADD ENQUIRY MODAL / DRAWER
          ==================================================================== */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-lg bg-white h-full overflow-y-auto shadow-2xl border-l border-black/10 p-6 sm:p-8 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-black/10">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#C19B6C] font-semibold">
                  Manual Entry
                </span>
                <h2 className="font-heading text-xl font-extrabold text-[#1A1A1A]">
                  Add New Enquiry
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                aria-label="Close modal"
                className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {addError && (
              <div className="mt-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {addError}
              </div>
            )}

            <form onSubmit={handleCreateEnquiry} className="mt-5 space-y-4 flex-1">
              <EnquiryFormFields form={addForm} onChange={setAddForm} />

              <div className="pt-4 border-t border-black/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-black/10 text-xs font-semibold text-[#1A1A1A] hover:bg-neutral-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-5 py-2.5 rounded-xl bg-[#1A1A1A] hover:bg-[#C19B6C] hover:text-[#1A1A1A] disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {isCreating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Enquiry</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================
          EDIT / DETAILS DRAWER
          ==================================================================== */}
      {selectedEnquiry && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-xl bg-white h-full overflow-y-auto shadow-2xl border-l border-black/10 p-6 sm:p-8 flex flex-col">
            <div className="flex items-start justify-between pb-4 border-b border-black/10">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#C19B6C] font-semibold">
                  {selectedEnquiry.referenceId || "Enquiry Dossier"} ·{" "}
                  {selectedEnquiry.source}
                </span>
                <h2 className="font-heading text-xl font-extrabold text-[#1A1A1A] mt-0.5">
                  {selectedEnquiry.clientName}
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Created {formatDisplayDate(selectedEnquiry.createdAt)} · Updated{" "}
                  {formatDisplayDate(selectedEnquiry.updatedAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                aria-label="Close drawer"
                className="p-2 rounded-lg hover:bg-neutral-100 text-neutral-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editError && (
              <div className="mt-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {editError}
              </div>
            )}

            <form onSubmit={handleUpdateEnquiry} className="mt-5 space-y-4 flex-1">
              <EnquiryFormFields form={editForm} onChange={setEditForm} />

              <div className="pt-4 border-t border-black/10 flex flex-wrap items-center justify-between gap-3">
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={handleDeleteEnquiry}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      {isDeleting && (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      )}
                      <span>Confirm Delete</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="px-3 py-2 rounded-xl border border-black/10 text-xs font-semibold text-neutral-600 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedEnquiry(null)}
                    className="px-4 py-2.5 rounded-xl border border-black/10 text-xs font-semibold text-[#1A1A1A] hover:bg-neutral-50 cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-2.5 rounded-xl bg-[#1A1A1A] hover:bg-[#C19B6C] hover:text-[#1A1A1A] disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function EnquiryFormFields({
  form,
  onChange,
}: {
  form: EnquiryFormState;
  onChange: React.Dispatch<React.SetStateAction<EnquiryFormState>>;
}) {
  const update = <K extends keyof EnquiryFormState>(
    key: K,
    value: EnquiryFormState[K]
  ) => {
    onChange((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 font-semibold mb-1.5">
            Client Name *
          </label>
          <input
            type="text"
            required
            value={form.clientName}
            onChange={(e) => update("clientName", e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-black/10 bg-[#FAFAFA] focus:bg-white focus:border-[#C19B6C] focus:outline-none text-sm"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 font-semibold mb-1.5">
            Phone Number *
          </label>
          <input
            type="text"
            required
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-black/10 bg-[#FAFAFA] focus:bg-white focus:border-[#C19B6C] focus:outline-none text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 font-semibold mb-1.5">
            Email
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="client@example.com"
            className="w-full px-3.5 py-2.5 rounded-xl border border-black/10 bg-[#FAFAFA] focus:bg-white focus:border-[#C19B6C] focus:outline-none text-sm"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 font-semibold mb-1.5">
            Location / Society
          </label>
          <input
            type="text"
            value={form.locationOrSociety}
            onChange={(e) => update("locationOrSociety", e.target.value)}
            placeholder="e.g. Narsingi, Lansum Eldorado"
            className="w-full px-3.5 py-2.5 rounded-xl border border-black/10 bg-[#FAFAFA] focus:bg-white focus:border-[#C19B6C] focus:outline-none text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 font-semibold mb-1.5">
            Project Type / Service
          </label>
          <input
            type="text"
            value={form.projectType}
            onChange={(e) => update("projectType", e.target.value)}
            placeholder="e.g. Full Home Turnkey"
            className="w-full px-3.5 py-2.5 rounded-xl border border-black/10 bg-[#FAFAFA] focus:bg-white focus:border-[#C19B6C] focus:outline-none text-sm"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 font-semibold mb-1.5">
            Budget / Estimate
          </label>
          <input
            type="text"
            value={form.budget}
            onChange={(e) => update("budget", e.target.value)}
            placeholder="e.g. ₹18L – ₹24L"
            className="w-full px-3.5 py-2.5 rounded-xl border border-black/10 bg-[#FAFAFA] focus:bg-white focus:border-[#C19B6C] focus:outline-none text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 font-semibold mb-1.5">
            Status
          </label>
          <select
            value={form.status}
            onChange={(e) => update("status", e.target.value as EnquiryStatus)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-black/10 bg-[#FAFAFA] focus:bg-white focus:border-[#C19B6C] focus:outline-none text-sm"
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 font-semibold mb-1.5">
            Source
          </label>
          <input
            type="text"
            value={form.source}
            onChange={(e) => update("source", e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-black/10 bg-[#FAFAFA] focus:bg-white focus:border-[#C19B6C] focus:outline-none text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-neutral-600 font-semibold mb-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#C19B6C]" />
            <span>Follow-Up Date</span>
          </label>
          <input
            type="date"
            value={form.followUpDate}
            onChange={(e) => update("followUpDate", e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-black/10 bg-[#FAFAFA] focus:bg-white focus:border-[#C19B6C] focus:outline-none text-sm"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 font-semibold mb-1.5">
            Follow-Up Action
          </label>
          <input
            type="text"
            value={form.followUpAction}
            onChange={(e) => update("followUpAction", e.target.value)}
            placeholder="e.g. Site visit at 4 PM"
            className="w-full px-3.5 py-2.5 rounded-xl border border-black/10 bg-[#FAFAFA] focus:bg-white focus:border-[#C19B6C] focus:outline-none text-sm"
          />
        </div>
      </div>

      <div>
        <label className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-neutral-600 font-semibold mb-1.5">
          <FileText className="w-3.5 h-3.5 text-[#C19B6C]" />
          <span>Client Requirements</span>
        </label>
        <textarea
          rows={3}
          value={form.requirements}
          onChange={(e) => update("requirements", e.target.value)}
          placeholder="Scope, floor plan details, timeline..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-black/10 bg-[#FAFAFA] focus:bg-white focus:border-[#C19B6C] focus:outline-none text-sm resize-y"
        />
      </div>

      <div>
        <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 font-semibold mb-1.5">
          Internal Studio Notes
        </label>
        <textarea
          rows={3}
          value={form.internalNotes}
          onChange={(e) => update("internalNotes", e.target.value)}
          placeholder="Private call notes, quote sent, designer assigned..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-black/10 bg-[#FAFAFA] focus:bg-white focus:border-[#C19B6C] focus:outline-none text-sm resize-y"
        />
      </div>
    </div>
  );
}
