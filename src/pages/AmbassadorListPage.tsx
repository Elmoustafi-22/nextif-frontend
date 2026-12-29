import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  UserPlus,
  X,
  UserPlus2,
  Users,
  Upload,
  Eye,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
} from "../components/NextIFIcons";
import axiosInstance from "../api/axiosInstance";
import Button from "../components/Button";
import Input from "../components/Input";
import { cn } from "../utils/cn";
import { toast } from "../store/useToastStore";

import AmbassadorDetailsModal from "../components/AmbassadorDetailsModal";
import BulkOnboardPage from "./BulkOnboardPage";
import { AmbassadorClassManager, AmbassadorClassSelect, type AmbassadorClass } from "../components/AmbassadorClassManager";
import AssignAmbassadorClassDialog from "../components/AssignAmbassadorClassDialog";
import BulkAssignAmbassadorClassDialog from "../components/BulkAssignAmbassadorClassDialog";
import { useClassStore } from "../store/useClassStore";

const AmbassadorListPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [ambassadors, setAmbassadors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const { selectedClassId, fetchClasses: refreshGlobalClasses } = useClassStore();
  const [classes, setClasses] = useState<AmbassadorClass[]>([]);
  const [classFilter, setClassFilter] = useState(() => selectedClassId);
  const [newClassId, setNewClassId] = useState(() => (selectedClassId && selectedClassId !== "unassigned" ? selectedClassId : ""));
  const [panel, setPanel] = useState<"bulk" | "classes" | null>(() => searchParams.get("bulk") === "1" ? "bulk" : null);
  const [assignTo, setAssignTo] = useState<any>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [allMatching, setAllMatching] = useState(false);
  const [bulkAssignOpen, setBulkAssignOpen] = useState(false);
  const [classError, setClassError] = useState("");
  const fetchClasses = async () => {
    try {
      const response = await axiosInstance.get("/admin/ambassador-classes");
      setClasses(response.data); setClassError("");
      void refreshGlobalClasses();
    } catch { setClassError("Could not load classes. Please retry."); }
  };
  useEffect(() => { void fetchClasses(); }, []);
  useEffect(() => {
    setClassFilter(selectedClassId);
    setPage(1);
  }, [selectedClassId]);
  const togglePanel = (next: "bulk" | "classes") => {
    setPanel(current => current === next ? null : next);
    if (searchParams.has("bulk")) {
      const params = new URLSearchParams(searchParams);
      params.delete("bulk"); setSearchParams(params, { replace: true });
    }
  };
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(() => searchParams.get("add") === "1");
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedAmbassador, setSelectedAmbassador] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [resendingId, setResendingId] = useState("");
  const [newAmbassador, setNewAmbassador] = useState({
    firstName: "",
    lastName: "",
    email: "",
    institution: "",
    courseOfStudy: "",
    instagram: "",
    twitter: "",
    linkedin: "",
    facebook: "",
  });

  useEffect(() => {
    if (!isModalOpen) return;
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, [isModalOpen]);

  const closeAddDialog = () => {
    if (isSubmitting) return;
    setIsModalOpen(false);
    setFormError("");
    if (searchParams.has("add")) {
      const next = new URLSearchParams(searchParams);
      next.delete("add");
      setSearchParams(next, { replace: true });
    }
  };

  const resendWelcome = async (id: string) => {
    setResendingId(id);
    try {
      await axiosInstance.post(`/admin/ambassadors/${id}/resend-welcome`);
      toast.success("Welcome email sent.");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Could not send the welcome email.");
    } finally { setResendingId(""); }
  };

  const fetchAmbassadors = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get("/admin/ambassadors", {
        params: { search, status: statusFilter, class: classFilter, page },
      });
      setAmbassadors(response.data.data);
      setMeta(response.data.meta);
    } catch (error) {
      console.error("Error fetching ambassadors:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAmbassadors();
  }, [search, statusFilter, classFilter, page]);

  useEffect(() => {
    setPage(1);
    setSelectedIds(new Set());
    setAllMatching(false);
  }, [search, statusFilter, classFilter]);

  const isSelected = (id: string) => allMatching ? !selectedIds.has(id) : selectedIds.has(id);
  const selectedCount = allMatching ? Math.max(0, (meta?.total ?? 0) - selectedIds.size) : selectedIds.size;
  const pageIds = ambassadors.map((a: any) => a._id as string);
  const pageSelected = pageIds.length > 0 && pageIds.every(isSelected);
  const toggleSelection = (ids: string[], select: boolean) => {
    setSelectedIds(previous => {
      const next = new Set(previous);
      for (const id of ids) {
        if (select !== allMatching) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  };
  const clearSelection = () => { setSelectedIds(new Set()); setAllMatching(false); };

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      await axiosInstance.patch(`/admin/ambassadors/${id}/status`, {
        status: newStatus,
      });
      fetchAmbassadors();
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handleForceReset = async (id: string) => {
    if (
      confirm(
        "Are you sure you want to force a password reset for this ambassador?"
      )
    ) {
      try {
        await axiosInstance.post(`/admin/ambassadors/${id}/force-reset`);
        toast.success("Password reset triggered successfully.");
        fetchAmbassadors();
      } catch (error) {
        console.error("Error resetting password:", error);
      }
    }
  };

  const handleAddNew = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError("");

    try {
      const response = await axiosInstance.post("/admin/ambassadors", { ...newAmbassador, classId: newClassId });
      setNewClassId(""); void fetchClasses();
      setIsModalOpen(false);
      if (searchParams.has("add")) {
        const next = new URLSearchParams(searchParams);
        next.delete("add");
        setSearchParams(next, { replace: true });
      }
      setNewAmbassador({
        firstName: "",
        lastName: "",
        email: "",
        institution: "",
        courseOfStudy: "",
        instagram: "",
        twitter: "",
        linkedin: "",
        facebook: "",
      });
      if (response.data.emailSent === false) toast.warning("Account created, but the welcome email failed. Use Resend email to retry.", 8000);
      else toast.success("Ambassador created and welcome email sent.");
      if (search || statusFilter || page !== 1) {
        setSearch(""); setStatusFilter(""); setPage(1);
      } else fetchAmbassadors();
    } catch (error: any) {
      setFormError(error.response?.data?.message || "Failed to add ambassador");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await axiosInstance.delete(`/admin/ambassadors/${id}`);
      setIsDetailsModalOpen(false);
      fetchAmbassadors();
    } catch (error) {
      console.error("Error deleting ambassador:", error);
    }
  };

  const handleRowClick = (ambassador: any) => {
    setSelectedAmbassador(ambassador);
    setIsDetailsModalOpen(true);
  };

  const rowAction = "inline-flex min-h-11 flex-1 @min-[1150px]:flex-none items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors";
  const renderActions = (ambassador: any) => (
                      <div className="flex flex-wrap items-center gap-2">
                        <button type="button" className={cn(rowAction, "border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100")}
                          onClick={event => { event.stopPropagation(); setAssignTo(ambassador); }}>Assign class</button>
                        {["PRELOADED", "PASSWORD_PENDING"].includes(ambassador.accountStatus) && (
                          <button type="button" disabled={Boolean(resendingId)}
                            onClick={event => { event.stopPropagation(); void resendWelcome(ambassador._id); }}
                            className={cn(rowAction, "border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 disabled:opacity-50")}>
                            {resendingId === ambassador._id ? "Sending…" : "Resend email"}
                          </button>
                        )}
                        <button type="button" onClick={event => { event.stopPropagation(); handleRowClick(ambassador); }}
                          className={cn(rowAction, "border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50")}><Eye size={16} aria-hidden="true" /> View</button>
                      </div>
  );

  return (
    <div className="@container space-y-6">
      <div className="flex flex-col @min-[900px]:flex-row @min-[900px]:items-center justify-between gap-4">
        {/* ... header content ... */}
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">
            Ambassador Management
          </h1>
          <p className="text-neutral-500 text-sm">
            View, onboard, and manage all ambassadors.
          </p>
        </div>
        <div className="grid grid-cols-1 @min-[400px]:grid-cols-2 @min-[620px]:flex @min-[620px]:flex-wrap items-stretch gap-2">
          <Button
            className="min-h-11 h-auto px-4 gap-2 @min-[400px]:col-span-2 @min-[620px]:col-span-1"
            onClick={() => setIsModalOpen(true)}
          >
            <UserPlus size={18} aria-hidden="true" /> New Ambassador
          </Button>
          <Button variant="outline" className={cn("min-h-11 h-auto px-3 gap-2 text-neutral-700",
            panel === "classes" && "border-blue-300 bg-blue-50 text-blue-700")}
            aria-expanded={panel === "classes"} onClick={() => togglePanel("classes")}>
            <Users size={18} aria-hidden="true" className="shrink-0" /> Manage Classes
          </Button>
          <Button variant="outline" className={cn("min-h-11 h-auto px-3 gap-2 text-neutral-700",
            panel === "bulk" && "border-blue-300 bg-blue-50 text-blue-700")}
            aria-expanded={panel === "bulk"} onClick={() => togglePanel("bulk")}>
            <Upload size={18} aria-hidden="true" className="shrink-0" /> Bulk Onboarding
          </Button>
        </div>
      </div>

      {classError && <p role="alert" className="text-sm text-red-600">{classError} <button className="underline" onClick={() => void fetchClasses()}>Retry</button></p>}
      {panel === "classes" && <AmbassadorClassManager classes={classes} onRefresh={() => { void fetchClasses(); void fetchAmbassadors(); }} />}
      {panel === "bulk" && <BulkOnboardPage classes={classes} onComplete={() => {
        void fetchClasses(); void fetchAmbassadors();
      }} />}

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-100 flex flex-col lg:flex-row gap-4">
        {/* ... filters content ... */}
        <div className="flex-1 min-w-0">
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            icon={<Search size={18} className="text-neutral-400" />}
            className="h-11"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 lg:flex">
          <select aria-label="Filter by class" value={classFilter} onChange={e => setClassFilter(e.target.value)}
            className="min-w-0 w-full lg:w-auto min-h-11 bg-neutral-50 border border-neutral-100 rounded-xl px-3 py-2 text-sm font-medium">
            <option value="">All classes</option>
            <option value="unassigned">Unassigned</option>
            {classes.map(c => <option key={c._id} value={c._id}>{c.name} ({c.status.toLowerCase()})</option>)}
          </select>
          <select
            aria-label="Filter by status"
            className="min-w-0 w-full lg:w-auto min-h-11 bg-neutral-50 border border-neutral-100 rounded-xl px-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="PRELOADED">Preloaded</option>
            <option value="PASSWORD_PENDING">Password Pending</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-neutral-100 overflow-hidden shadow-sm">
        <div className="flex flex-wrap items-center gap-3 border-b border-neutral-100 p-4">
          <label className="flex min-h-11 items-center gap-2 rounded-xl border border-neutral-200 px-3 text-sm font-medium text-neutral-700">
            <input type="checkbox" checked={pageSelected} disabled={loading || !pageIds.length}
              ref={node => { if (node) node.indeterminate = !pageSelected && pageIds.some(isSelected); }}
              onChange={e => toggleSelection(pageIds, e.target.checked)} />
            Select page
          </label>
          <button type="button" disabled={loading || !meta?.total}
            className="min-h-11 rounded-xl border border-blue-200 bg-blue-50 px-3 text-sm font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
            onClick={() => { setAllMatching(true); setSelectedIds(new Set()); }}>
            Select all {meta?.total ?? 0} matching
          </button>
          <span className="text-sm text-neutral-500" aria-live="polite">{selectedCount} selected</span>
          {selectedCount > 0 && <>
            <Button className="min-h-11 h-auto px-4" onClick={() => setBulkAssignOpen(true)}>Assign to class</Button>
            <button type="button" className="min-h-11 rounded-xl px-3 text-sm font-semibold text-neutral-600 hover:bg-neutral-100" onClick={clearSelection}>Clear selection</button>
          </>}
        </div>
        <div className="hidden @min-[1150px]:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50/50 border-b border-neutral-100">
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-heading font-bold text-neutral-400 uppercase tracking-wider">
                  Ambassador
                </th>
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-heading font-bold text-neutral-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-heading font-bold text-neutral-400 uppercase tracking-wider">
                  Classes
                </th>
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-heading font-bold text-neutral-400 uppercase tracking-wider">
                  Joined
                </th>
                <th className="px-4 py-3 sm:px-6 sm:py-4 text-xs font-heading font-bold text-neutral-400 uppercase tracking-wider text-right">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-50">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4">
                      <div className="h-4 bg-neutral-100 rounded w-32"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-neutral-100 rounded w-20"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-neutral-100 rounded w-24"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-neutral-100 rounded w-10 ml-auto"></div>
                    </td>
                  </tr>
                ))
              ) : ambassadors.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-neutral-500"
                  >
                    No ambassadors found matching your criteria.
                  </td>
                </tr>
              ) : (
                ambassadors.map((ambassador: any) => (
                  <tr
                    key={ambassador._id}
                    className="hover:bg-neutral-50/50 transition-colors cursor-pointer"
                    onClick={() => handleRowClick(ambassador)}
                  >
                    <td className="px-4 py-3 sm:px-6 sm:py-4">
                      <div className="flex items-center gap-3">
                        <input type="checkbox" aria-label={`Select ${ambassador.firstName} ${ambassador.lastName}`}
                          checked={isSelected(ambassador._id)} onClick={e => e.stopPropagation()}
                          onChange={e => toggleSelection([ambassador._id], e.target.checked)} />
                        <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-bold text-xs uppercase">
                          {ambassador.firstName?.[0]}
                          {ambassador.lastName?.[0]}
                        </div>
                        <div>
                          <p className="font-heading font-semibold text-neutral-900">
                            {ambassador.firstName} {ambassador.lastName}
                          </p>
                          <p className="text-xs text-neutral-500">
                            {ambassador.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 sm:px-6 sm:py-4">
                      <span
                        className={cn(
                          "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                          ambassador.accountStatus === "ACTIVE"
                            ? "bg-green-100 text-green-700"
                            : ambassador.accountStatus === "SUSPENDED"
                            ? "bg-red-100 text-red-700"
                            : ambassador.accountStatus === "PASSWORD_PENDING"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-blue-100 text-blue-700"
                        )}
                      >
                        {ambassador.accountStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 sm:px-6 sm:py-4 text-sm text-neutral-500">
                      {ambassador.ambassadorClasses?.length ? ambassador.ambassadorClasses.map((c: any) =>
                        <div key={c._id}>{c.name}{c.concludedAt || new Date(c.endDate) < new Date() ? " (alumni)" : ""}</div>
                      ) : "Unassigned"}
                    </td>
                    <td className="px-4 py-3 sm:px-6 sm:py-4 text-sm text-neutral-500">
                      {new Date(ambassador.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 sm:px-6 sm:py-4 text-right">
                      {renderActions(ambassador)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="@min-[1150px]:hidden p-3 sm:p-4">
          {loading ? (
            <p className="p-6 text-center text-neutral-500">Loading ambassadors…</p>
          ) : ambassadors.length === 0 ? (
            <p className="p-6 text-center text-neutral-500">No ambassadors found matching your criteria.</p>
          ) : (
            <div className="grid grid-cols-1 @min-[640px]:grid-cols-2 gap-3">
              {ambassadors.map((ambassador: any) => (
                <article key={ambassador._id} className="min-w-0 rounded-2xl border border-neutral-100 p-4 flex flex-col gap-4">
                  <div className="flex items-start gap-3">
                    <input type="checkbox" aria-label={`Select ${ambassador.firstName} ${ambassador.lastName}`}
                      checked={isSelected(ambassador._id)} onChange={e => toggleSelection([ambassador._id], e.target.checked)} />
                    <div className="shrink-0 w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-bold text-xs uppercase">
                      {ambassador.firstName?.[0]}{ambassador.lastName?.[0]}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-heading font-semibold text-neutral-900 break-words">{ambassador.firstName} {ambassador.lastName}</h3>
                      <p className="text-xs text-neutral-500 break-all">{ambassador.email}</p>
                    </div>
                  </div>
                  <dl className="grid grid-cols-2 gap-3 text-sm">
                    <div><dt className="text-xs text-neutral-500 mb-1">Status</dt>
                      <dd className="font-semibold text-neutral-800 break-words">{ambassador.accountStatus}</dd></div>
                    <div><dt className="text-xs text-neutral-500 mb-1">Joined</dt>
                      <dd className="text-neutral-700">{new Date(ambassador.createdAt).toLocaleDateString()}</dd></div>
                    <div className="col-span-2"><dt className="text-xs text-neutral-500 mb-1">Classes</dt>
                      <dd className="text-neutral-700 break-words">{ambassador.ambassadorClasses?.length ? ambassador.ambassadorClasses.map((c: any) => c.name).join(", ") : "Unassigned"}</dd></div>
                  </dl>
                  <div className="mt-auto border-t border-neutral-100 pt-3">{renderActions(ambassador)}</div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Pagination */}
        {meta && meta.pages > 1 && (
          <div className="px-4 py-4 bg-neutral-50/50 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-neutral-500 font-medium">
              Showing <span className="text-neutral-900">{meta.total}</span>{" "}
              ambassadors
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                aria-label="Previous page"
                className="min-h-11 w-11 p-0"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft size={16} />
              </Button>
              <span className="text-sm font-medium text-neutral-600 @min-[640px]:hidden">Page {page} of {meta.pages}</span>
              <div className="hidden @min-[640px]:flex items-center gap-1">
                {Array.from({ length: Math.min(5, meta.pages) }, (_, i) => Math.max(1, Math.min(page - 2, meta.pages - 4)) + i).map(
                  (p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={cn(
                        "w-10 h-10 rounded-lg text-sm font-bold transition-colors",
                        page === p
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
                          : "text-neutral-500 hover:bg-neutral-100"
                      )}
                    >
                      {p}
                    </button>
                  )
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                aria-label="Next page"
                className="min-h-11 w-11 p-0"
                onClick={() => setPage((p) => Math.min(meta.pages, p + 1))}
                disabled={page === meta.pages}
              >
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        )}
      </div>

      {assignTo && <AssignAmbassadorClassDialog ambassador={assignTo} classes={classes} onClose={() => setAssignTo(null)}
        onAssigned={() => { void fetchClasses(); void fetchAmbassadors(); }} />}
      {bulkAssignOpen && <BulkAssignAmbassadorClassDialog classes={classes} count={selectedCount}
        selection={{ allMatching, ids: allMatching ? [] : [...selectedIds],
          excludedIds: allMatching ? [...selectedIds] : [],
          filters: { search, status: statusFilter, class: classFilter } }}
        onClose={() => setBulkAssignOpen(false)}
        onAssigned={(assigned, matched) => {
          toast.success(`${assigned} assigned to class. ${matched - assigned} already assigned.`);
          clearSelection(); void fetchClasses(); void fetchAmbassadors();
        }} />}
      <AmbassadorDetailsModal
        ambassador={selectedAmbassador}
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        onStatusUpdate={handleStatusUpdate}
        onForceReset={handleForceReset}
        onDelete={handleDelete}
      />

      {/* Add Ambassador Modal */}
      {isModalOpen && (
          <dialog ref={dialogRef} aria-labelledby="add-ambassador-title" onCancel={event => {
            event.preventDefault(); closeAddDialog();
          }} className="m-auto w-[min(94vw,560px)] max-h-[90dvh] overflow-y-auto bg-white rounded-2xl shadow-xl backdrop:bg-neutral-900/50">
            <div className="p-6 border-b border-neutral-100 flex justify-between items-center bg-neutral-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
                  <UserPlus2 size={20} />
                </div>
                <div>
                  <h2 id="add-ambassador-title" className="text-lg font-bold text-neutral-900">
                    Add Ambassador
                  </h2>
                  <p className="text-xs text-neutral-500 font-medium">
                    Create a new ambassador account
                  </p>
                </div>
              </div>
              <button
                type="button" aria-label="Close add ambassador dialog" disabled={isSubmitting}
                onClick={closeAddDialog}
                className="p-2 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 rounded-xl transition-all"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddNew} className="p-6 space-y-4">
              <AmbassadorClassSelect classes={classes} value={newClassId} onChange={setNewClassId} />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  placeholder="John"
                  required
                  value={newAmbassador.firstName}
                  onChange={(e) =>
                    setNewAmbassador({
                      ...newAmbassador,
                      firstName: e.target.value,
                    })
                  }
                />
                <Input
                  label="Last Name"
                  placeholder="Doe"
                  required
                  value={newAmbassador.lastName}
                  onChange={(e) =>
                    setNewAmbassador({
                      ...newAmbassador,
                      lastName: e.target.value,
                    })
                  }
                />
              </div>
              <Input
                label="Email Address"
                type="email"
                placeholder="john.doe@example.com"
                required
                value={newAmbassador.email}
                onChange={(e) =>
                  setNewAmbassador({ ...newAmbassador, email: e.target.value })
                }
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Institution"
                  required
                  placeholder="NextIF Institution"
                  value={newAmbassador.institution}
                  onChange={(e) =>
                    setNewAmbassador({
                      ...newAmbassador,
                      institution: e.target.value,
                    })
                  }
                />
                <Input
                  label="Course of Study"
                  required
                  placeholder="Computer Science"
                  value={newAmbassador.courseOfStudy}
                  onChange={(e) =>
                    setNewAmbassador({
                      ...newAmbassador,
                      courseOfStudy: e.target.value,
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Instagram"
                  placeholder="@username"
                  value={newAmbassador.instagram}
                  onChange={(e) =>
                    setNewAmbassador({
                      ...newAmbassador,
                      instagram: e.target.value,
                    })
                  }
                />
                <Input
                  label="Twitter (X)"
                  placeholder="@username"
                  value={newAmbassador.twitter}
                  onChange={(e) =>
                    setNewAmbassador({
                      ...newAmbassador,
                      twitter: e.target.value,
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="LinkedIn"
                  placeholder="Profile URL"
                  value={newAmbassador.linkedin}
                  onChange={(e) =>
                    setNewAmbassador({
                      ...newAmbassador,
                      linkedin: e.target.value,
                    })
                  }
                />
                <Input
                  label="Facebook"
                  placeholder="facebook.com/username"
                  value={newAmbassador.facebook}
                  onChange={(e) =>
                    setNewAmbassador({
                      ...newAmbassador,
                      facebook: e.target.value,
                    })
                  }
                />
              </div>

              {formError && (
                <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-xs font-bold rounded-xl flex items-center gap-2">
                  <ShieldAlert size={14} />
                  {formError}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={closeAddDialog}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  isLoading={isSubmitting}
                >
                  Create account and send email
                </Button>
              </div>
            </form>
          </dialog>
      )}
    </div>
  );
};

export default AmbassadorListPage;
