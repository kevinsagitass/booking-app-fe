import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  Plus,
  User,
  ChevronRight,
} from "lucide-react";
import Navbar from "../components/Navbar";
import {
  StatusBadge,
  EmptyState,
  Spinner,
  formatCurrency,
  formatDateShort,
} from "../components/ui";
import { bookingAPI } from "../lib/api";
import { useAuthStore } from "../store/authStore";
import { format } from "date-fns";

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "WAITING_PAYMENT", label: "Waiting Payment" },
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["my-bookings", activeTab, page],
    queryFn: () =>
      bookingAPI.getAll({ status: activeTab || undefined, page, limit: 8 }),
  });

  const bookings = data?.data?.data?.bookings || [];
  const pagination = data?.data?.data?.pagination;

  // Count stats
  const { data: allData } = useQuery({
    queryKey: ["my-bookings-all"],
    queryFn: () => bookingAPI.getAll({ limit: 100 }),
  });
  const allBookings = allData?.data?.data?.bookings || [];
  const confirmed = allBookings.filter((b) => b.status === "CONFIRMED").length;
  const pending = allBookings.filter((b) =>
    ["WAITING_PAYMENT", "PENDING"].includes(b.status),
  ).length;
  const completed = allBookings.filter((b) => b.status === "COMPLETED").length;

  return (
    <div className="min-h-screen bg-surface-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div>
                <h1 className="text-xl font-bold text-surface-900">
                  Welcome back, {user?.name?.split(" ")[0]}!
                </h1>
                <p className="text-sm text-surface-400">{user?.email}</p>
              </div>
            </div>
          </div>
          <Link
            to="/services"
            className="btn-primary flex items-center gap-2 text-sm py-2.5"
          >
            <Plus size={15} /> New Booking
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            {
              label: "Confirmed",
              value: confirmed,
              icon: CheckCircle,
              color: "text-green-500",
              bg: "bg-green-50",
            },
            {
              label: "Upcoming",
              value: pending,
              icon: Clock,
              color: "text-blue-500",
              bg: "bg-blue-50",
            },
            {
              label: "Completed",
              value: completed,
              icon: CalendarDays,
              color: "text-surface-500",
              bg: "bg-surface-100",
            },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="card p-4 sm:p-5">
              <div
                className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center mb-3`}
              >
                <Icon size={18} className={color} />
              </div>
              <p className="text-2xl font-bold text-surface-900">{value}</p>
              <p className="text-sm text-surface-400">{label}</p>
            </div>
          ))}
        </div>

        {/* Bookings */}
        <div className="card overflow-hidden">
          <div className="p-5 border-b border-surface-100">
            <h2 className="font-semibold text-surface-900 mb-4">My Bookings</h2>
            {/* Tabs */}
            <div className="flex gap-1 overflow-x-auto pb-1">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.value}
                  onClick={() => {
                    setActiveTab(tab.value);
                    setPage(1);
                  }}
                  className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${activeTab === tab.value ? "bg-brand-600 text-white" : "text-surface-600 hover:bg-surface-100"}`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Spinner />
            </div>
          ) : bookings.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="No bookings yet"
              description="Browse services and make your first booking!"
              action={
                <Link to="/services" className="btn-primary text-sm">
                  Browse services
                </Link>
              }
            />
          ) : (
            <div className="divide-y divide-surface-100">
              {bookings.map((booking) => (
                <Link
                  key={booking.id}
                  to={`/bookings/${booking.id}`}
                  className="flex items-center gap-4 p-4 sm:p-5 hover:bg-surface-50 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center shrink-0 text-lg">
                    {booking.service.category?.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-surface-900 truncate group-hover:text-brand-700 transition-colors">
                      {booking.service.name}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-surface-400 mt-0.5">
                      <span>
                        {format(new Date(booking.bookingDate), "EEE, MMM d")}
                      </span>
                      <span>·</span>
                      <span>{booking.slot.startTime}</span>
                      <span>·</span>
                      <span className="font-semibold text-surface-600">
                        {formatCurrency(booking.totalAmount)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={booking.status} />
                    <ChevronRight
                      size={15}
                      className="text-surface-300 group-hover:text-surface-500 transition-colors"
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}

          {pagination && pagination.totalPages > 1 && (
            <div className="p-4 border-t border-surface-100 flex justify-center gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40"
              >
                ← Prev
              </button>
              <span className="text-xs text-surface-400 px-2 py-1.5">
                Page {page} of {pagination.totalPages}
              </span>
              <button
                disabled={page === pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="btn-secondary px-3 py-1.5 text-xs disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
