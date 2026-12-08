import React from "react";
import {
  Bot,
  Calendar,
  Check,
  CheckSquare,
  Inbox,
  ShieldCheck,
  X,
} from "lucide-react";
import StatusStatCard from "../ui/StatusStatCard";
import { useI18n } from "../../../i18n/I18nContext";

export default function ActionCenterView({
  tasks = [],
  events = [],
  approvals = [],
  inboxItems = [],
  apiActionCenter = null,
  canReviewApprovals = false,
  onToggleTask,
  onApprove,
  onReject,
  onNavigateTo,
  onAskCoach,
}) {
  const { t } = useI18n();
  const pendingTasks =
    apiActionCenter?.pendingTasks || tasks.filter((item) => item.status !== "completed");
  const upcomingEvents = apiActionCenter?.upcomingEvents || events;
  const pendingApprovals = approvals.filter((item) => item.status === "pending");
  const openInbox =
    apiActionCenter?.openInbox || inboxItems.filter((item) => item.status === "open");
  const totalAttention =
    pendingTasks.length + pendingApprovals.length + openInbox.length + upcomingEvents.length;

  return (
    <main className="flex-1 w-full px-4 sm:px-6 py-4 space-y-4 text-[#231B18]">
      <section className="bg-white border border-[#E5DFD7] rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="headline-font text-xl sm:text-2xl font-bold text-[#231B18]">
            {t("action_center.title")}
          </h1>
          <p className="text-xs text-[#6E655E] mt-0.5">{t("action_center.subtitle")}</p>
        </div>

        <button
          type="button"
          onClick={() => onAskCoach?.("¿Qué debo hacer hoy?")}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md bg-[#A35232] hover:bg-[#8B4522] text-white text-xs font-semibold transition-colors"
        >
          <Bot className="w-3.5 h-3.5" />
          {t("common.ask_coach")}
        </button>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatusStatCard
          label={t("action_center.pending_tasks")}
          count={pendingTasks.length}
          badge="Tareas"
          icon={CheckSquare}
          iconBoxClass="bg-amber-500 text-white"
          onClick={() => onNavigateTo?.("management")}
        />
        <StatusStatCard
          label={t("action_center.open_inbox")}
          count={openInbox.length}
          badge="Inbox"
          icon={Inbox}
          iconBoxClass="bg-[#A35232] text-white"
          onClick={() => onNavigateTo?.("inbox")}
        />
        <StatusStatCard
          label={t("action_center.upcoming_events")}
          count={upcomingEvents.length}
          badge="Agenda"
          icon={Calendar}
          iconBoxClass="bg-blue-500 text-white"
          onClick={() => onNavigateTo?.("calendar")}
        />
        <StatusStatCard
          label={t("action_center.approvals")}
          count={pendingApprovals.length}
          badge="Revisión"
          icon={ShieldCheck}
          iconBoxClass="bg-emerald-500 text-white"
          onClick={() => onNavigateTo?.("finance")}
        />
      </section>

      {totalAttention === 0 ? (
        <section className="bg-white border border-dashed border-[#D8CFC5] rounded-xl px-5 py-10 text-center">
          <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-[#2F6F4E] text-white">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <p className="mt-3 text-sm font-semibold text-[#231B18]">
            {t("action_center.all_clear")}
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="bg-white border border-[#E5DFD7] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#231B18]">
                {t("action_center.pending_tasks")} ({pendingTasks.length})
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTo?.("management")}
                className="text-xs font-semibold text-[#A35232] hover:underline"
              >
                Ver todo
              </button>
            </div>
            {pendingTasks.length === 0 ? (
              <p className="text-xs text-[#6E655E] py-4">{t("common.empty")}</p>
            ) : (
              <div className="divide-y divide-[#EDE7DF]">
                {pendingTasks.slice(0, 5).map((task) => (
                  <div key={task.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#231B18] truncate">{task.title}</p>
                      <p className="text-[11px] text-[#6E655E]">
                        {task.assignedTo || task.ownerName || "Sin asignar"} ·{" "}
                        {task.dueDate || "Sin fecha"}
                      </p>
                    </div>
                    {onToggleTask && (
                      <button
                        type="button"
                        onClick={() => onToggleTask(task.id)}
                        className="rounded-md bg-[#2F6F4E] hover:bg-[#24573D] px-2.5 py-1 text-[11px] font-semibold text-white flex-shrink-0"
                      >
                        Completar
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="bg-white border border-[#E5DFD7] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#231B18]">
                {t("action_center.approvals")} ({pendingApprovals.length})
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTo?.("finance")}
                className="text-xs font-semibold text-[#A35232] hover:underline"
              >
                Finanzas
              </button>
            </div>
            {pendingApprovals.length === 0 ? (
              <p className="text-xs text-[#6E655E] py-4">{t("common.empty")}</p>
            ) : (
              <div className="divide-y divide-[#EDE7DF]">
                {pendingApprovals.slice(0, 5).map((appr) => (
                  <div key={appr.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#231B18] truncate">{appr.title}</p>
                      <p className="text-[11px] text-[#6E655E]">
                        {appr.requester} · {appr.amount || "—"}
                      </p>
                    </div>
                    {canReviewApprovals && (
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => onApprove?.(appr.id)}
                          className="inline-flex items-center gap-1 rounded-md bg-[#2F6F4E] px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onReject?.(appr.id)}
                          className="inline-flex items-center gap-1 rounded-md bg-[#B91C1C] px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
