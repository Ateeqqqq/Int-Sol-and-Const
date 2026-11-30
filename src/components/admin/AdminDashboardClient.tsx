"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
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
  LayoutList,
  Columns3,
  Copy,
  Check,
  MessageCircle,
  MoreHorizontal,
  Menu,
  ChevronDown,
  ArrowUpDown,
} from "lucide-react";
import AdminBrandLogo from "@/components/admin/AdminBrandLogo";

const STATUS_OPTIONS = ["New", "Contacted", "Converted", "Lost"] as const;
type EnquiryStatus = (typeof STATUS_OPTIONS)[number];
type ViewMode = "table" | "kanban";
type SortOption = "newest" | "oldest" | "priority" | "name";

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

const STATUS_BADGE_STYLES: Record<EnquiryStatus, string> = {
  New: "bg-[#C19B6C]/15 text-[#E5C697] border-[#C19B6C]/35",
  Contacted: "bg-sky-500/15 text-sky-300 border-sky-400/30",
  Converted: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
  Lost: "bg-zinc-500/15 text-[#A1A1AA] border-white/10",
};

const STATUS_DOT_STYLES: Record<EnquiryStatus, string> = {
  New: "bg-[#C19B6C]",
  Contacted: "bg-sky-400",
  Converted: "bg-emerald-400",
  Lost: "bg-zinc-500",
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

function formatTimestamp(dateStr?: string | null): string {
  if (!dateStr) return "—";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatWhatsAppNumber(rawPhone?: string): string | null {
  if (!rawPhone) return null;
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.length < 8) return null;
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) {
    return `91${digits.slice(1)}`;
  }
  return digits;
}

/**
 * Computes a deterministic 1-10 Lead Priority Score from budget & profile completeness.
 */
function calculateLeadPriorityScore(item: EnquiryRecord): number {
  let score = 2; // Base enquiry signal

  const digits = (item.phone || "").replace(/\D/g, "");
  if (digits.length >= 10) score += 2;
  else if (digits.length >= 7) score += 1;

  if (item.email && item.email.includes("@")) score += 1;
  if (item.locationOrSociety && item.locationOrSociety.trim().length > 1) {
    score += 1;
  }
  if (item.projectType && item.projectType.trim().length > 1) {
    score += 1;
  }
  if (item.requirements && item.requirements.trim().length >= 20) {
    score += 1;
  }

  const budgetText = (item.budget || "").trim();
  if (budgetText && budgetText.toLowerCase() !== "n/a") {
    score += 1;
    // Higher-ticket turnkey/villa budgets boost priority
    if (/(cr|crore|2\d|3\d|4\d|5\d|6\d|7\d|8\d|9\d|lakh|lakhs)/i.test(budgetText)) {
      score += 1;
    }
  }

  return Math.max(1, Math.min(10, score));
}

function computeWeeklyBuckets(
  records: EnquiryRecord[],
  filterFn?: (item: EnquiryRecord) => boolean
): number[] {
  const buckets = [0, 0, 0, 0, 0, 0, 0];
  const now = new Date();
  const todayMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime();
  const dayMs = 24 * 60 * 60 * 1000;

  for (const item of records) {
    if (filterFn && !filterFn(item)) continue;
    const created = new Date(item.createdAt);
    if (Number.isNaN(created.getTime())) continue;
    const createdMidnight = new Date(
      created.getFullYear(),
      created.getMonth(),
      created.getDate()
    ).getTime();
    const diffDays = Math.round((todayMidnight - createdMidnight) / dayMs);
    if (diffDays >= 0 && diffDays < 7) {
      buckets[6 - diffDays] += 1;
    }
  }

  return buckets;
}

function SparklineSvg({
  values,
  strokeColor,
  gradientId,
  fallbackCurve,
}: {
  values: number[];
  strokeColor: string;
  gradientId: string;
  fallbackCurve: number[];
}) {
  const hasActivity = values.some((v) => v > 0);
  const series = hasActivity ? values : fallbackCurve;
  const max = Math.max(...series, 1);
  const width = 92;
  const height = 32;
  const padY = 4;

  const points = series.map((val, idx) => {
    const x = (idx / Math.max(series.length - 1, 1)) * width;
    const y = height - padY - (val / max) * (height - padY * 2);
    return { x, y };
  });

  const linePath = points
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-[92px] h-8 shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.32" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LeadPriorityMeter({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className="flex items-center gap-[2px]"
        aria-label={`Lead priority ${score} out of 10`}
      >
        {Array.from({ length: 10 }).map((_, idx) => {
          const filled = idx < score;
          return (
            <span
              key={idx}
              className={`w-[4px] h-3 rounded-[1px] transition-colors ${
                filled ? "bg-[#C19B6C]" : "bg-white/[0.1]"
              }`}
            />
          );
        })}
      </div>
      <span className="text-[11px] font-mono text-[#A1A1AA] tabular-nums">
        {score}/10
      </span>
    </div>
  );
}

export default function AdminDashboardClient({
  adminId,
  adminEmail,
}: {
  adminId: string;
  adminEmail: string;
}) {
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [unfilteredEnquiries, setUnfilteredEnquiries] = useState<EnquiryRecord[]>(
    []
  );
  const [counts, setCounts] = useState<SummaryCounts>({
    total: 0,
    new: 0,
    contacted: 0,
    converted: 0,
    lost: 0,
  });

  const [activeStatus, setActiveStatus] = useState<"All" | EnquiryStatus>("All");
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Mobile sidebar state
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Bulk selection state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  // Add Enquiry Drawer State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addForm, setAddForm] = useState<EnquiryFormState>(EMPTY_FORM);
  const [isCreating, setIsCreating] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  // Slide-Over Manage Drawer State
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryRecord | null>(
    null
  );
  const [editForm, setEditForm] = useState<EnquiryFormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  // Cmd/Ctrl + K quick focus on search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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

      const loaded: EnquiryRecord[] = data.enquiries || [];
      setEnquiries(loaded);
      if (data.counts) setCounts(data.counts);

      if (activeStatus === "All" && !debouncedSearch) {
        setUnfilteredEnquiries(loaded);
      }

      // Prune selections that no longer exist in current list
      const loadedIdSet = new Set(loaded.map((item) => item._id));
      setSelectedIds((prev) => prev.filter((id) => loadedIdSet.has(id)));
      setConfirmBulkDelete(false);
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

  const sortedEnquiries = useMemo(() => {
    const copy = [...enquiries];
    if (sortBy === "oldest") {
      copy.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    } else if (sortBy === "priority") {
      copy.sort(
        (a, b) => calculateLeadPriorityScore(b) - calculateLeadPriorityScore(a)
      );
    } else if (sortBy === "name") {
      copy.sort((a, b) => a.clientName.localeCompare(b.clientName));
    } else {
      copy.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
    return copy;
  }, [enquiries, sortBy]);

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  };

  const openInspector = (item: EnquiryRecord) => {
    setSelectedEnquiry(item);
    setEditError(null);
    setConfirmDelete(false);
    setCopiedPhone(false);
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

  const toggleSelectAll = () => {
    if (
      sortedEnquiries.length > 0 &&
      selectedIds.length === sortedEnquiries.length
    ) {
      setSelectedIds([]);
      setConfirmBulkDelete(false);
    } else {
      setSelectedIds(sortedEnquiries.map((item) => item._id));
      setConfirmBulkDelete(false);
    }
  };

  const toggleRowSelection = (id: string) => {
    setConfirmBulkDelete(false);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkStatusUpdate = async (newStatus: EnquiryStatus) => {
    if (selectedIds.length === 0) return;
    setIsBulkProcessing(true);
    setErrorBanner(null);

    try {
      const results = await Promise.all(
        selectedIds.map((id) =>
          fetch(`/api/admin/enquiries/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: newStatus }),
          })
        )
      );

      if (results.some((r) => r.status === 401)) {
        router.push("/admin/login");
        return;
      }

      const failed = results.filter((r) => !r.ok).length;
      if (failed > 0) {
        throw new Error(`Failed to update ${failed} selected lead(s).`);
      }

      const count = selectedIds.length;
      setSelectedIds([]);
      setToastMessage(`Marked ${count} lead(s) as ${newStatus}.`);
      await fetchEnquiries();
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : "Bulk update failed."
      );
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    setIsBulkProcessing(true);
    setErrorBanner(null);

    try {
      const results = await Promise.all(
        selectedIds.map((id) =>
          fetch(`/api/admin/enquiries/${id}`, {
            method: "DELETE",
          })
        )
      );

      if (results.some((r) => r.status === 401)) {
        router.push("/admin/login");
        return;
      }

      const failed = results.filter((r) => !r.ok).length;
      if (failed > 0) {
        throw new Error(`Failed to delete ${failed} selected lead(s).`);
      }

      const count = selectedIds.length;
      setSelectedIds([]);
      setConfirmBulkDelete(false);
      setToastMessage(`Deleted ${count} enquiry record(s).`);
      await fetchEnquiries();
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : "Bulk delete failed."
      );
    } finally {
      setIsBulkProcessing(false);
    }
  };

  const handleCopyPhone = async (phoneValue: string) => {
    try {
      await navigator.clipboard.writeText(phoneValue);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      setToastMessage("Unable to access clipboard.");
    }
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
      setToastMessage("New enquiry added to workspace.");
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
      const response = await fetch(
        `/api/admin/enquiries/${selectedEnquiry._id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...editForm,
            followUpDate: editForm.followUpDate || null,
          }),
        }
      );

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
      setToastMessage("Enquiry changes saved.");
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
      const response = await fetch(
        `/api/admin/enquiries/${selectedEnquiry._id}`,
        {
          method: "DELETE",
        }
      );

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

  const sparklineSource =
    unfilteredEnquiries.length > 0 ? unfilteredEnquiries : enquiries;

  const totalSpark = useMemo(
    () => computeWeeklyBuckets(sparklineSource),
    [sparklineSource]
  );
  const newSpark = useMemo(
    () => computeWeeklyBuckets(sparklineSource, (i) => i.status === "New"),
    [sparklineSource]
  );
  const contactedSpark = useMemo(
    () =>
      computeWeeklyBuckets(sparklineSource, (i) => i.status === "Contacted"),
    [sparklineSource]
  );
  const convertedSpark = useMemo(
    () =>
      computeWeeklyBuckets(sparklineSource, (i) => i.status === "Converted"),
    [sparklineSource]
  );

  const conversionRate =
    counts.total > 0 ? Math.round((counts.converted / counts.total) * 100) : 0;

  const recent7dCount = totalSpark.reduce((sum, n) => sum + n, 0);
  const weeklySharePct =
    counts.total > 0
      ? Math.round((recent7dCount / counts.total) * 100)
      : 0;

  const filterTabs: Array<{ label: "All" | EnquiryStatus; count: number }> = [
    { label: "All", count: counts.total },
    { label: "New", count: counts.new },
    { label: "Contacted", count: counts.contacted },
    { label: "Converted", count: counts.converted },
    { label: "Lost", count: counts.lost },
  ];

  const groupedByStatus = useMemo(() => {
    const groups: Record<EnquiryStatus, EnquiryRecord[]> = {
      New: [],
      Contacted: [],
      Converted: [],
      Lost: [],
    };
    for (const item of sortedEnquiries) {
      const status = STATUS_OPTIONS.includes(item.status) ? item.status : "New";
      groups[status].push(item);
    }
    return groups;
  }, [sortedEnquiries]);

  const inspectorWhatsappUrl = useMemo(() => {
    if (!selectedEnquiry) return null;
    const digits = formatWhatsAppNumber(editForm.phone || selectedEnquiry.phone);
    if (!digits) return null;
    const refLabel = selectedEnquiry.referenceId || selectedEnquiry._id;
    const client = editForm.clientName || selectedEnquiry.clientName;
    const greeting = `Hello ${client}, warm regards from Interior Solutions & Constructions regarding your enquiry (${refLabel}). Our design lead is ready to assist you.`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(greeting)}`;
  }, [selectedEnquiry, editForm.phone, editForm.clientName]);

  const inspectorCallHref = useMemo(() => {
    const raw = (editForm.phone || selectedEnquiry?.phone || "").trim();
    const digits = raw.replace(/\D/g, "");
    if (digits.length < 5) return null;
    return `tel:${raw.replace(/\s+/g, "")}`;
  }, [editForm.phone, selectedEnquiry?.phone]);

  const allRowsChecked =
    sortedEnquiries.length > 0 && selectedIds.length === sortedEnquiries.length;

  const displayAdminName =
    adminId.toLowerCase() === "admin" ? "REHAN" : adminId.toUpperCase();

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-5">
        {/* Top Brand Logo */}
        <div className="flex items-center justify-between px-1">
          <AdminBrandLogo />
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close navigation sidebar"
            className="lg:hidden p-1.5 rounded-lg text-[#71717A] hover:text-[#FAFAFA] hover:bg-white/[0.05] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Workspace Switcher Pill */}
        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#141417] border border-white/[0.07] text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-[#C19B6C] shadow-[0_0_8px_#C19B6C] shrink-0" />
            <span className="font-medium text-[#FAFAFA] truncate">
              Hyderabad Studio
            </span>
          </div>
          <ChevronDown className="w-3.5 h-3.5 text-[#71717A] shrink-0" />
        </div>

        {/* Sidebar Quick Search (⌘K style) */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Quick find..."
            className="w-full pl-8 pr-11 py-2 rounded-xl bg-[#141417] border border-white/[0.07] focus:border-[#C19B6C]/60 focus:outline-none text-xs text-[#FAFAFA] placeholder:text-[#71717A] transition-colors"
          />
          <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/[0.08] text-[10px] font-mono text-[#71717A]">
            ⌘K
          </kbd>
        </div>

        {/* Focused Navigation */}
        <nav aria-label="CRM Workspace Navigation" className="space-y-1 pt-1">
          <button
            type="button"
            onClick={() => {
              setViewMode("table");
              setMobileSidebarOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer border ${
              viewMode === "table"
                ? "bg-[#18181C] text-[#FAFAFA] border-[#C19B6C]/35 shadow-[0_0_18px_-8px_rgba(193,155,108,0.45)]"
                : "text-[#A1A1AA] border-transparent hover:bg-white/[0.04] hover:text-[#FAFAFA]"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <LayoutList
                className={`w-4 h-4 ${
                  viewMode === "table" ? "text-[#C19B6C]" : "text-[#71717A]"
                }`}
              />
              <span>Enquiries</span>
            </span>
            <span className="px-1.5 py-0.5 rounded-md bg-white/[0.06] text-[10px] font-mono text-[#A1A1AA] tabular-nums">
              {counts.total}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setViewMode("kanban");
              setMobileSidebarOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer border ${
              viewMode === "kanban"
                ? "bg-[#18181C] text-[#FAFAFA] border-[#C19B6C]/35 shadow-[0_0_18px_-8px_rgba(193,155,108,0.45)]"
                : "text-[#A1A1AA] border-transparent hover:bg-white/[0.04] hover:text-[#FAFAFA]"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Columns3
                className={`w-4 h-4 ${
                  viewMode === "kanban" ? "text-[#C19B6C]" : "text-[#71717A]"
                }`}
              />
              <span>Pipeline View</span>
            </span>
            <span className="px-1.5 py-0.5 rounded-md bg-[#C19B6C]/15 text-[10px] font-mono text-[#C19B6C] tabular-nums">
              {counts.new}
            </span>
          </button>

          <a
            href={exportCsvUrl}
            onClick={() => setMobileSidebarOpen(false)}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium text-[#A1A1AA] hover:bg-white/[0.04] hover:text-[#FAFAFA] transition-colors"
          >
            <Download className="w-4 h-4 text-[#71717A]" />
            <span>Export CSV</span>
          </a>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileSidebarOpen(false)}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium text-[#A1A1AA] hover:bg-white/[0.04] hover:text-[#FAFAFA] transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <ExternalLink className="w-4 h-4 text-[#71717A]" />
              <span>View Live Site</span>
            </span>
          </a>
        </nav>
      </div>

      {/* Bottom Profile Footer */}
      <div className="pt-4 border-t border-white/[0.07] space-y-2.5">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <div className="w-8 h-8 rounded-lg bg-[#C19B6C]/20 border border-[#C19B6C]/40 text-[#E5C697] font-mono font-bold text-xs flex items-center justify-center shrink-0">
            {displayAdminName.slice(0, 2)}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-wide text-[#FAFAFA] truncate">
              {displayAdminName}
            </p>
            <p className="text-[11px] text-[#71717A] truncate">{adminEmail}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-white/[0.08] bg-[#141417] hover:bg-red-950/40 hover:border-red-500/35 hover:text-red-200 text-xs font-medium text-[#A1A1AA] transition-all cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] flex">
      {/* ====================================================================
          LEFT WORKSPACE SIDEBAR (240px Desktop, Drawer on Mobile)
          ==================================================================== */}
      <aside className="hidden lg:block w-[240px] shrink-0 bg-[#0D0D10] border-r border-white/[0.07] sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm lg:hidden flex"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-[240px] h-full bg-[#0D0D10] border-r border-white/[0.07]"
          >
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* ====================================================================
          RIGHT MAIN CONTENT AREA (#09090B)
          ==================================================================== */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="fixed top-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#111114]/95 backdrop-blur-md text-[#FAFAFA] text-xs font-medium shadow-2xl border border-[#C19B6C]/45">
            <CheckCircle2 className="w-4 h-4 text-[#C19B6C]" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-[#09090B]/90 backdrop-blur-xl border-b border-white/[0.07] px-4 sm:px-8 py-4">
          <div className="max-w-[1400px] mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Open navigation sidebar"
                className="lg:hidden p-2 rounded-xl bg-[#111114] border border-white/[0.08] text-[#FAFAFA] cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3">
                <h1 className="font-heading text-lg sm:text-xl font-bold tracking-tight text-[#FAFAFA]">
                  {viewMode === "kanban" ? "Pipeline View" : "Enquiries"}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#18181C] border border-white/[0.08] text-xs font-mono text-[#A1A1AA] tabular-nums">
                  {counts.total}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setViewMode((prev) => (prev === "table" ? "kanban" : "table"))
                }
                title={
                  viewMode === "table"
                    ? "Switch to Pipeline View"
                    : "Switch to Table View"
                }
                className="p-2.5 rounded-xl bg-[#111114] border border-white/[0.08] hover:border-[#C19B6C]/45 text-[#A1A1AA] hover:text-[#C19B6C] transition-colors cursor-pointer"
              >
                {viewMode === "table" ? (
                  <Columns3 className="w-4 h-4" />
                ) : (
                  <LayoutList className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={fetchEnquiries}
                title="Refresh enquiries"
                className="p-2.5 rounded-xl bg-[#111114] border border-white/[0.08] hover:border-[#C19B6C]/45 text-[#A1A1AA] hover:text-[#C19B6C] transition-colors cursor-pointer"
              >
                <RefreshCw
                  className={`w-4 h-4 ${isLoading ? "animate-spin text-[#C19B6C]" : ""}`}
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  setAddError(null);
                  setAddForm(EMPTY_FORM);
                  setIsAddOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C19B6C] hover:bg-[#D4AF7A] hover:shadow-[0_0_24px_-6px_rgba(193,155,108,0.55)] text-[#09090B] text-xs font-bold transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Enquiry</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace Container */}
        <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-8 py-6 space-y-6 !bg-transparent pb-28">
          {/* 4 KPI Cards with Mini Sparkline SVG Graphs */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 !bg-transparent">
            {/* 1. Total Enquiries */}
            <div className="bg-[#111114] border border-white/[0.08] hover:border-[#C19B6C]/40 rounded-2xl p-5 flex items-end justify-between gap-3 transition-colors">
              <div>
                <span className="text-xs font-medium text-[#A1A1AA]">
                  Total Enquiries
                </span>
                <div className="mt-2 flex items-center gap-2.5">
                  <span className="text-3xl font-bold tracking-tight text-[#FAFAFA] tabular-nums">
                    {counts.total}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-[11px] font-mono text-emerald-300 tabular-nums">
                    +{weeklySharePct}% 7d
                  </span>
                </div>
                <p className="text-[11px] text-[#71717A] mt-1.5 tabular-nums">
                  {recent7dCount} new in last 7 days
                </p>
              </div>
              <SparklineSvg
                values={totalSpark}
                strokeColor="#C19B6C"
                gradientId="spark-total"
                fallbackCurve={[2, 4, 3, 5, 4, 7, 8]}
              />
            </div>

            {/* 2. New Leads */}
            <div className="bg-[#111114] border border-[#C19B6C]/35 shadow-[0_0_30px_-15px_rgba(193,155,108,0.4)] hover:border-[#C19B6C]/60 rounded-2xl p-5 flex items-end justify-between gap-3 transition-colors">
              <div>
                <span className="text-xs font-medium text-[#E5C697]">
                  New Leads
                </span>
                <div className="mt-2 flex items-center gap-2.5">
                  <span className="text-3xl font-bold tracking-tight text-[#FAFAFA] tabular-nums">
                    {counts.new}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#C19B6C]/15 border border-[#C19B6C]/30 text-[10px] font-mono uppercase text-[#E5C697]">
                    Pending
                  </span>
                </div>
                <p className="text-[11px] text-[#71717A] mt-1.5">
                  Awaiting response
                </p>
              </div>
              <SparklineSvg
                values={newSpark}
                strokeColor="#F59E0B"
                gradientId="spark-new"
                fallbackCurve={[1, 2, 1, 3, 2, 4, 5]}
              />
            </div>

            {/* 3. In Consultation */}
            <div className="bg-[#111114] border border-white/[0.08] hover:border-[#C19B6C]/40 rounded-2xl p-5 flex items-end justify-between gap-3 transition-colors">
              <div>
                <span className="text-xs font-medium text-[#A1A1AA]">
                  In Consultation
                </span>
                <div className="mt-2 flex items-center gap-2.5">
                  <span className="text-3xl font-bold tracking-tight text-[#FAFAFA] tabular-nums">
                    {counts.contacted}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/25 text-[10px] font-mono uppercase text-sky-300">
                    Contacted
                  </span>
                </div>
                <p className="text-[11px] text-[#71717A] mt-1.5">
                  Active discussions
                </p>
              </div>
              <SparklineSvg
                values={contactedSpark}
                strokeColor="#38BDF8"
                gradientId="spark-contacted"
                fallbackCurve={[2, 3, 4, 3, 5, 5, 6]}
              />
            </div>

            {/* 4. Converted Projects */}
            <div className="bg-[#111114] border border-white/[0.08] hover:border-[#C19B6C]/40 rounded-2xl p-5 flex items-end justify-between gap-3 transition-colors">
              <div>
                <span className="text-xs font-medium text-[#A1A1AA]">
                  Converted Projects
                </span>
                <div className="mt-2 flex items-center gap-2.5">
                  <span className="text-3xl font-bold tracking-tight text-[#FAFAFA] tabular-nums">
                    {counts.converted}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/25 text-[11px] font-mono text-emerald-300 tabular-nums">
                    {conversionRate}%
                  </span>
                </div>
                <p className="text-[11px] text-[#71717A] mt-1.5">
                  Won deals
                </p>
              </div>
              <SparklineSvg
                values={convertedSpark}
                strokeColor="#10B981"
                gradientId="spark-converted"
                fallbackCurve={[1, 1, 2, 2, 3, 4, 5]}
              />
            </div>
          </section>

          {/* Filter Tabs, Toolbar & Main Data Container */}
          <section className="bg-[#111114] border border-white/[0.08] rounded-2xl overflow-hidden">
            {/* Horizontal Underline Tabs */}
            <div className="px-4 sm:px-6 pt-3 border-b border-white/[0.07] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto">
                {filterTabs.map((tab) => {
                  const isActive = activeStatus === tab.label;
                  return (
                    <button
                      key={tab.label}
                      type="button"
                      onClick={() => setActiveStatus(tab.label)}
                      className={`relative px-3 py-3 text-xs font-medium transition-colors whitespace-nowrap flex items-center gap-2 cursor-pointer border-b-2 ${
                        isActive
                          ? "border-[#C19B6C] text-[#FAFAFA]"
                          : "border-transparent text-[#A1A1AA] hover:text-[#FAFAFA]"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono tabular-nums ${
                          isActive
                            ? "bg-[#C19B6C]/20 text-[#E5C697]"
                            : "bg-white/[0.05] text-[#71717A]"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Search + Sort + Export CSV */}
              <div className="flex flex-wrap items-center gap-2 pb-3">
                <div className="relative flex-1 sm:w-64 sm:flex-none">
                  <Search className="w-3.5 h-3.5 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search name, phone, location..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#09090B] border border-white/[0.08] focus:border-[#C19B6C]/60 focus:outline-none text-xs text-[#FAFAFA] placeholder:text-[#71717A]"
                  />
                </div>

                <div className="relative">
                  <ArrowUpDown className="w-3.5 h-3.5 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    aria-label="Sort enquiries"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="pl-8 pr-7 py-2 rounded-xl bg-[#09090B] border border-white/[0.08] focus:border-[#C19B6C]/60 focus:outline-none text-xs text-[#FAFAFA] appearance-none cursor-pointer"
                  >
                    <option value="newest" className="bg-[#111114]">
                      Newest First
                    </option>
                    <option value="oldest" className="bg-[#111114]">
                      Oldest First
                    </option>
                    <option value="priority" className="bg-[#111114]">
                      Priority Score
                    </option>
                    <option value="name" className="bg-[#111114]">
                      Name A–Z
                    </option>
                  </select>
                </div>

                <a
                  href={exportCsvUrl}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#09090B] border border-white/[0.08] hover:border-[#C19B6C]/50 text-xs font-medium text-[#FAFAFA] transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-[#C19B6C]" />
                  <span>Export CSV</span>
                </a>
              </div>
            </div>

            {errorBanner && (
              <div className="m-4 sm:m-6 px-4 py-3 rounded-xl bg-red-950/50 border border-red-500/30 text-xs sm:text-sm text-red-200 font-medium">
                {errorBanner}
              </div>
            )}

            {/* Content Area */}
            {isLoading ? (
              <div className="py-20 flex flex-col items-center justify-center text-[#A1A1AA] gap-3">
                <Loader2 className="w-6 h-6 animate-spin text-[#C19B6C]" />
                <span className="text-xs font-mono uppercase tracking-[0.2em]">
                  Loading Enquiries...
                </span>
              </div>
            ) : viewMode === "kanban" ? (
              /* ==============================================================
                 PIPELINE VIEW (KANBAN)
                 ============================================================== */
              <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {STATUS_OPTIONS.map((statusCol) => {
                  const columnItems = groupedByStatus[statusCol];
                  return (
                    <div
                      key={statusCol}
                      className="flex flex-col rounded-2xl bg-[#09090B]/80 border border-white/[0.06] p-3.5 min-h-[320px]"
                    >
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/[0.06]">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full ${STATUS_DOT_STYLES[statusCol]}`}
                          />
                          <h2 className="text-xs font-mono uppercase tracking-[0.16em] font-semibold text-[#FAFAFA]">
                            {statusCol}
                          </h2>
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-white/[0.06] text-[11px] font-mono text-[#A1A1AA] tabular-nums">
                          {columnItems.length}
                        </span>
                      </div>

                      <div className="space-y-2.5 flex-1">
                        {columnItems.length === 0 ? (
                          <div className="h-24 rounded-xl border border-dashed border-white/[0.06] flex items-center justify-center text-[11px] font-mono text-[#71717A]">
                            Empty stage
                          </div>
                        ) : (
                          columnItems.map((item) => {
                            const priority = calculateLeadPriorityScore(item);
                            return (
                              <div
                                key={item._id}
                                onClick={() => openInspector(item)}
                                className="group p-3.5 rounded-xl bg-[#111114] border border-white/[0.08] hover:border-[#C19B6C]/50 transition-all cursor-pointer space-y-2.5"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="font-semibold text-sm text-[#FAFAFA] group-hover:text-[#E5C697] truncate transition-colors">
                                      {item.clientName}
                                    </p>
                                    <p className="text-[11px] font-mono text-[#71717A] truncate mt-0.5">
                                      {item.referenceId || item._id.slice(-8)}
                                    </p>
                                  </div>
                                  {item.budget && (
                                    <span className="shrink-0 px-2 py-0.5 rounded-md bg-[#C19B6C]/15 text-[10px] font-mono text-[#E5C697] tabular-nums">
                                      {item.budget}
                                    </span>
                                  )}
                                </div>

                                <div className="space-y-1 text-xs text-[#A1A1AA]">
                                  <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#FAFAFA]">
                                    <Phone className="w-3 h-3 text-[#C19B6C] shrink-0" />
                                    <span className="truncate">{item.phone}</span>
                                  </div>
                                  {(item.locationOrSociety || item.projectType) && (
                                    <div className="flex items-center gap-1.5 text-[11px] truncate">
                                      <MapPin className="w-3 h-3 text-[#71717A] shrink-0" />
                                      <span className="truncate">
                                        {[item.locationOrSociety, item.projectType]
                                          .filter(Boolean)
                                          .join(" · ")}
                                      </span>
                                    </div>
                                  )}
                                </div>

                                <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
                                  <LeadPriorityMeter score={priority} />
                                  <span className="text-[10px] font-mono text-[#71717A] tabular-nums">
                                    {formatDisplayDate(item.createdAt)}
                                  </span>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : sortedEnquiries.length === 0 ? (
              <div className="py-16 text-center space-y-2">
                <p className="font-heading font-bold text-base text-[#FAFAFA]">
                  No enquiries found
                </p>
                <p className="text-xs text-[#71717A]">
                  Adjust your filters or add a new enquiry using the button above.
                </p>
              </div>
            ) : (
              <>
                {/* ============================================================
                    MODERN DATA TABLE (DESKTOP)
                    ============================================================ */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/[0.07] text-[10px] font-mono uppercase tracking-[0.16em] text-[#71717A] bg-[#0D0D10]">
                        <th className="py-3 pl-5 pr-2 w-10">
                          <input
                            type="checkbox"
                            aria-label="Select all visible enquiries"
                            checked={allRowsChecked}
                            onChange={toggleSelectAll}
                            className="w-4 h-4 rounded border-white/20 bg-[#09090B] accent-[#C19B6C] cursor-pointer"
                          />
                        </th>
                        <th className="py-3 px-3">Client &amp; Enquiry ID</th>
                        <th className="py-3 px-3">Contact</th>
                        <th className="py-3 px-3">Location &amp; Scope</th>
                        <th className="py-3 px-3">Budget</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3">Lead Priority Score</th>
                        <th className="py-3 px-3">Received Date</th>
                        <th className="py-3 pl-2 pr-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05] text-sm">
                      {sortedEnquiries.map((item) => {
                        const isChecked = selectedIds.includes(item._id);
                        const priorityScore = calculateLeadPriorityScore(item);

                        return (
                          <tr
                            key={item._id}
                            onClick={() => openInspector(item)}
                            className={`group transition-colors cursor-pointer ${
                              isChecked
                                ? "bg-[#C19B6C]/[0.07]"
                                : "hover:bg-white/[0.025]"
                            }`}
                          >
                            <td
                              className="py-3.5 pl-5 pr-2 align-middle"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input
                                type="checkbox"
                                aria-label={`Select ${item.clientName}`}
                                checked={isChecked}
                                onChange={() => toggleRowSelection(item._id)}
                                className="w-4 h-4 rounded border-white/20 bg-[#09090B] accent-[#C19B6C] cursor-pointer"
                              />
                            </td>

                            <td className="py-3.5 px-3 align-middle">
                              <div className="font-semibold text-[#FAFAFA] group-hover:text-[#E5C697] transition-colors">
                                {item.clientName}
                              </div>
                              <div className="text-[11px] font-mono text-[#71717A] mt-0.5">
                                {item.referenceId || item._id.slice(-8)} ·{" "}
                                <span className="text-[#A1A1AA]">{item.source}</span>
                              </div>
                            </td>

                            <td className="py-3.5 px-3 align-middle">
                              <div className="text-xs font-mono text-[#FAFAFA]">
                                {item.phone}
                              </div>
                              {item.email && (
                                <div className="text-xs text-[#A1A1AA] mt-0.5 truncate max-w-[180px]">
                                  {item.email}
                                </div>
                              )}
                            </td>

                            <td className="py-3.5 px-3 align-middle max-w-[220px]">
                              <div className="text-xs font-medium text-[#FAFAFA] truncate">
                                {item.locationOrSociety || "—"}
                              </div>
                              <div className="text-xs text-[#A1A1AA] truncate mt-0.5">
                                {item.projectType || "—"}
                              </div>
                            </td>

                            <td className="py-3.5 px-3 align-middle text-xs font-medium text-[#E5C697] tabular-nums whitespace-nowrap">
                              {item.budget || "—"}
                            </td>

                            <td className="py-3.5 px-3 align-middle">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border whitespace-nowrap ${
                                  STATUS_BADGE_STYLES[item.status] ||
                                  STATUS_BADGE_STYLES.New
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    STATUS_DOT_STYLES[item.status] ||
                                    STATUS_DOT_STYLES.New
                                  }`}
                                />
                                {item.status}
                              </span>
                            </td>

                            <td className="py-3.5 px-3 align-middle">
                              <LeadPriorityMeter score={priorityScore} />
                            </td>

                            <td className="py-3.5 px-3 align-middle text-xs font-mono text-[#A1A1AA] whitespace-nowrap tabular-nums">
                              {formatDisplayDate(item.createdAt)}
                            </td>

                            <td
                              className="py-3.5 pl-2 pr-5 align-middle text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => openInspector(item)}
                                aria-label={`Manage ${item.clientName}`}
                                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-white/[0.08] bg-[#09090B] hover:border-[#C19B6C]/60 text-[#A1A1AA] hover:text-[#C19B6C] transition-colors cursor-pointer"
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* ============================================================
                    MOBILE CARD LIST (WITH CHECKBOXES & PRIORITY SCORE)
                    ============================================================ */}
                <div className="md:hidden p-4 space-y-3">
                  {sortedEnquiries.map((item) => {
                    const isChecked = selectedIds.includes(item._id);
                    const priorityScore = calculateLeadPriorityScore(item);
                    return (
                      <div
                        key={item._id}
                        onClick={() => openInspector(item)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2.5 ${
                          isChecked
                            ? "bg-[#C19B6C]/[0.08] border-[#C19B6C]/50"
                            : "bg-[#09090B]/80 border-white/[0.08] hover:border-[#C19B6C]/45"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <input
                              type="checkbox"
                              aria-label={`Select ${item.clientName}`}
                              checked={isChecked}
                              onClick={(e) => e.stopPropagation()}
                              onChange={() => toggleRowSelection(item._id)}
                              className="mt-1 w-4 h-4 rounded border-white/20 bg-[#09090B] accent-[#C19B6C] cursor-pointer shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-sm text-[#FAFAFA] truncate">
                                {item.clientName}
                              </p>
                              <p className="text-[11px] font-mono text-[#71717A] tabular-nums mt-0.5 truncate">
                                {item.referenceId || item._id.slice(-8)} ·{" "}
                                {formatDisplayDate(item.createdAt)}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium border shrink-0 ${
                              STATUS_BADGE_STYLES[item.status] ||
                              STATUS_BADGE_STYLES.New
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 gap-1 text-xs text-[#A1A1AA] pl-6">
                          <div className="flex items-center gap-1.5 font-mono text-[#FAFAFA]">
                            <Phone className="w-3.5 h-3.5 text-[#C19B6C]" />
                            <span>{item.phone}</span>
                          </div>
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
                          <div className="pt-1 flex items-center justify-between">
                            <LeadPriorityMeter score={priorityScore} />
                            {item.budget && (
                              <span className="text-[11px] font-mono text-[#E5C697] tabular-nums">
                                {item.budget}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        </main>
      </div>

      {/* ====================================================================
          FLOATING BOTTOM BULK ACTION BAR
          ==================================================================== */}
      <div
        aria-hidden={selectedIds.length === 0}
        className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-4 w-full max-w-2xl transition-all duration-300 ${
          selectedIds.length > 0
            ? "translate-y-0 opacity-100 pointer-events-auto"
            : "translate-y-8 opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 rounded-2xl bg-[#141417]/95 backdrop-blur-xl border border-[#C19B6C]/45 shadow-[0_20px_60px_-10px_rgba(0,0,0,0.9)]">
          <div className="flex items-center gap-2 text-xs font-mono text-[#FAFAFA] tabular-nums">
            <span className="w-2 h-2 rounded-full bg-[#C19B6C]" />
            <span>Selected: {selectedIds.length}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isBulkProcessing}
              onClick={() => handleBulkStatusUpdate("Contacted")}
              className="px-3 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-300 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              Mark Contacted
            </button>

            <button
              type="button"
              disabled={isBulkProcessing}
              onClick={() => handleBulkStatusUpdate("Converted")}
              className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-300 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              Mark Converted
            </button>

            {!confirmBulkDelete ? (
              <button
                type="button"
                disabled={isBulkProcessing}
                onClick={() => setConfirmBulkDelete(true)}
                className="px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-400/30 text-red-300 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
              >
                Delete
              </button>
            ) : (
              <button
                type="button"
                disabled={isBulkProcessing}
                onClick={handleBulkDelete}
                className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                {isBulkProcessing ? "Deleting..." : "Confirm Delete"}
              </button>
            )}

            <button
              type="button"
              disabled={isBulkProcessing}
              onClick={() => {
                setSelectedIds([]);
                setConfirmBulkDelete(false);
              }}
              className="px-2.5 py-1.5 rounded-lg border border-white/[0.1] hover:bg-white/[0.06] text-xs text-[#A1A1AA] hover:text-[#FAFAFA] transition-colors cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* ====================================================================
          ADD ENQUIRY SLIDE-OVER DRAWER
          ==================================================================== */}
      {isAddOpen && (
        <div
          onClick={() => setIsAddOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#111114]/95 backdrop-blur-xl h-full overflow-y-auto shadow-2xl border-l border-white/[0.1] p-6 sm:p-8 flex flex-col"
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#C19B6C] font-semibold">
                  Manual Lead Entry
                </span>
                <h2 className="font-heading text-xl font-bold text-[#FAFAFA] mt-0.5">
                  Add New Enquiry
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                aria-label="Close modal"
                className="p-2 rounded-lg hover:bg-white/[0.06] text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {addError && (
              <div className="mt-4 px-4 py-3 rounded-xl bg-red-950/50 border border-red-500/30 text-xs text-red-200 font-medium">
                {addError}
              </div>
            )}

            <form
              onSubmit={handleCreateEnquiry}
              className="mt-5 space-y-4 flex-1"
            >
              <EnquiryFormFields form={addForm} onChange={setAddForm} />

              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-white/[0.1] text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/[0.04] cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-5 py-2.5 rounded-xl bg-[#C19B6C] hover:bg-[#D4AF7A] disabled:opacity-60 text-[#09090B] text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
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
          SLIDE-OVER MANAGE DRAWER
          ==================================================================== */}
      {selectedEnquiry && (
        <div
          onClick={() => setSelectedEnquiry(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#111114]/95 backdrop-blur-xl h-full overflow-y-auto shadow-[0_0_80px_rgba(0,0,0,0.9)] border-l border-white/[0.1] p-6 sm:p-7 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-white/[0.08]">
              <div className="min-w-0 pr-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#C19B6C] font-semibold">
                    {selectedEnquiry.referenceId || "ENQUIRY DOSSIER"}
                  </span>
                  <span className="text-[11px] font-mono text-[#71717A]">
                    · {selectedEnquiry.source}
                  </span>
                </div>
                <h2 className="font-heading text-xl font-bold text-[#FAFAFA] mt-1 truncate">
                  {selectedEnquiry.clientName}
                </h2>
                <div className="flex flex-wrap items-center gap-3 mt-1.5">
                  <span className="text-[11px] font-mono text-[#71717A] tabular-nums">
                    {formatTimestamp(selectedEnquiry.createdAt)}
                  </span>
                  <LeadPriorityMeter
                    score={calculateLeadPriorityScore(selectedEnquiry)}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                aria-label="Close drawer"
                className="p-2 rounded-lg hover:bg-white/[0.06] text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Action Buttons */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              {inspectorWhatsappUrl ? (
                <a
                  href={inspectorWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-300 text-xs font-semibold transition-all"
                >
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>WhatsApp Client</span>
                </a>
              ) : (
                <span className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-[#71717A] text-xs font-medium cursor-not-allowed">
                  <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>WhatsApp</span>
                </span>
              )}

              {inspectorCallHref ? (
                <a
                  href={inspectorCallHref}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#C19B6C]/15 hover:bg-[#C19B6C]/25 border border-[#C19B6C]/35 text-[#E5C697] text-xs font-semibold transition-all"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span>Call Client</span>
                </a>
              ) : (
                <span className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-[#71717A] text-xs font-medium cursor-not-allowed">
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span>Call Client</span>
                </span>
              )}

              <button
                type="button"
                onClick={() =>
                  handleCopyPhone(editForm.phone || selectedEnquiry.phone)
                }
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#09090B] hover:border-[#C19B6C]/50 border border-white/[0.1] text-[#FAFAFA] text-xs font-semibold transition-all cursor-pointer"
              >
                {copiedPhone ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#A1A1AA] shrink-0" />
                    <span>Copy Phone</span>
                  </>
                )}
              </button>
            </div>

            {editError && (
              <div className="mt-4 px-4 py-3 rounded-xl bg-red-950/50 border border-red-500/30 text-xs text-red-200 font-medium">
                {editError}
              </div>
            )}

            <form
              onSubmit={handleUpdateEnquiry}
              className="mt-5 space-y-4 flex-1"
            >
              {/* Status Pill Selector */}
              <div>
                <span className="block text-[11px] font-mono uppercase tracking-[0.16em] text-[#A1A1AA] font-semibold mb-2">
                  Status
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {STATUS_OPTIONS.map((statusOption) => {
                    const active = editForm.status === statusOption;
                    return (
                      <button
                        key={statusOption}
                        type="button"
                        onClick={() =>
                          setEditForm((prev) => ({
                            ...prev,
                            status: statusOption,
                          }))
                        }
                        className={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          active
                            ? "bg-[#C19B6C]/20 border-[#C19B6C] text-[#FAFAFA]"
                            : "bg-[#09090B] border-white/[0.08] text-[#A1A1AA] hover:border-white/25 hover:text-[#FAFAFA]"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT_STYLES[statusOption]}`}
                        />
                        <span>{statusOption}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <EnquiryFormFields
                form={editForm}
                onChange={setEditForm}
                hideStatusSelect
              />

              {/* Footer Actions */}
              <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-red-500/30 text-red-300 hover:bg-red-950/40 text-xs font-semibold cursor-pointer transition-colors"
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
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      {isDeleting && (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      )}
                      <span>Confirm Delete</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="px-3 py-2 rounded-xl border border-white/[0.1] text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedEnquiry(null)}
                    className="px-4 py-2.5 rounded-xl border border-white/[0.1] text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-white/[0.04] cursor-pointer transition-colors"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-2.5 rounded-xl bg-[#C19B6C] hover:bg-[#D4AF7A] disabled:opacity-60 text-[#09090B] text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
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
  hideStatusSelect = false,
}: {
  form: EnquiryFormState;
  onChange: React.Dispatch<React.SetStateAction<EnquiryFormState>>;
  hideStatusSelect?: boolean;
}) {
  const update = <K extends keyof EnquiryFormState>(
    key: K,
    value: EnquiryFormState[K]
  ) => {
    onChange((prev) => ({ ...prev, [key]: value }));
  };

  const inputBase =
    "w-full px-3.5 py-2.5 rounded-xl border border-white/[0.08] bg-[#09090B] text-[#FAFAFA] placeholder:text-[#71717A] focus:border-[#C19B6C]/60 focus:ring-1 focus:ring-[#C19B6C]/25 focus:outline-none text-sm transition-all";
  const labelBase =
    "block text-[11px] font-mono uppercase tracking-[0.14em] text-[#A1A1AA] font-semibold mb-1.5";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className={labelBase}>Client Name *</label>
          <input
            type="text"
            required
            value={form.clientName}
            onChange={(e) => update("clientName", e.target.value)}
            className={inputBase}
          />
        </div>

        <div>
          <label className={labelBase}>Phone Number *</label>
          <input
            type="text"
            required
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            className={`${inputBase} font-mono`}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className={labelBase}>Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="client@example.com"
            className={inputBase}
          />
        </div>

        <div>
          <label className={labelBase}>Location / Society</label>
          <input
            type="text"
            value={form.locationOrSociety}
            onChange={(e) => update("locationOrSociety", e.target.value)}
            placeholder="e.g. Narsingi, Lansum Eldorado"
            className={inputBase}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className={labelBase}>Project Type / Scope</label>
          <input
            type="text"
            value={form.projectType}
            onChange={(e) => update("projectType", e.target.value)}
            placeholder="e.g. Full Home Turnkey"
            className={inputBase}
          />
        </div>

        <div>
          <label className={labelBase}>Budget / Estimate</label>
          <input
            type="text"
            value={form.budget}
            onChange={(e) => update("budget", e.target.value)}
            placeholder="e.g. ₹18L – ₹24L"
            className={`${inputBase} tabular-nums`}
          />
        </div>
      </div>

      <div
        className={`grid grid-cols-1 ${hideStatusSelect ? "" : "sm:grid-cols-2"} gap-3.5`}
      >
        {!hideStatusSelect && (
          <div>
            <label className={labelBase}>Status</label>
            <select
              value={form.status}
              onChange={(e) => update("status", e.target.value as EnquiryStatus)}
              className={inputBase}
            >
              {STATUS_OPTIONS.map((status) => (
                <option
                  key={status}
                  value={status}
                  className="bg-[#111114] text-[#FAFAFA]"
                >
                  {status}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className={labelBase}>Lead Source</label>
          <input
            type="text"
            value={form.source}
            onChange={(e) => update("source", e.target.value)}
            className={inputBase}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#A1A1AA] font-semibold mb-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#C19B6C]" />
            <span>Follow-Up Date</span>
          </label>
          <input
            type="date"
            value={form.followUpDate}
            onChange={(e) => update("followUpDate", e.target.value)}
            className={`${inputBase} [color-scheme:dark] font-mono`}
          />
        </div>

        <div>
          <label className={labelBase}>Follow-Up Action</label>
          <input
            type="text"
            value={form.followUpAction}
            onChange={(e) => update("followUpAction", e.target.value)}
            placeholder="e.g. Site visit at 4 PM"
            className={inputBase}
          />
        </div>
      </div>

      <div>
        <label className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-[#A1A1AA] font-semibold mb-1.5">
          <FileText className="w-3.5 h-3.5 text-[#C19B6C]" />
          <span>Client Requirements</span>
        </label>
        <textarea
          rows={3}
          value={form.requirements}
          onChange={(e) => update("requirements", e.target.value)}
          placeholder="Scope, floor plan details, timeline..."
          className={`${inputBase} resize-y`}
        />
      </div>

      <div>
        <label className={labelBase}>Internal Consultation Notes</label>
        <textarea
          rows={3}
          value={form.internalNotes}
          onChange={(e) => update("internalNotes", e.target.value)}
          placeholder="Private call notes, quote sent, designer assigned..."
          className={`${inputBase} resize-y`}
        />
      </div>
    </div>
  );
}
