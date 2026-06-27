import React, { useState, useMemo } from "react";
import { 
  Calendar, CheckCircle2, AlertTriangle, Clock, Search, Filter, 
  Trash2, Plus, Download, FileSpreadsheet, FileText, Sparkles, 
  ChevronRight, ArrowRight, BookOpen, AlertCircle, Send, Check, X
} from "lucide-react";
import { UserProfile, AttendanceRecord, Course } from "../types";

interface AttendanceTrackerProps {
  userProfile: UserProfile;
  saveProfile: (profile: UserProfile) => void;
  courses: Course[];
  showToast: (msg: string) => void;
  t?: (key: string) => string;
}

// Helper to format date
const getTodayDateString = () => {
  const d = new Date();
  return d.toISOString().split("T")[0];
};

export default function AttendanceTracker({
  userProfile,
  saveProfile,
  courses,
  showToast,
  t = (k) => k
}: AttendanceTrackerProps) {
  // Ensure attendanceRecords exists in userProfile
  const records: AttendanceRecord[] = useMemo(() => {
    if (userProfile.attendanceRecords && userProfile.attendanceRecords.length > 0) {
      return userProfile.attendanceRecords;
    }

    // Prepopulate realistic high-fidelity seed records based on their enrolled courses
    const seedRecords: AttendanceRecord[] = [];
    const enrolledIds = Object.keys(userProfile.enrolledCourses);
    const activeCourses = enrolledIds.length > 0 ? enrolledIds : ["fs-web"];
    
    // Select real courses or fallback
    activeCourses.forEach((courseId) => {
      const matchCourse = courses.find(c => c.id === courseId) || courses[0];
      if (!matchCourse) return;

      // Seed 6 realistic attendance records spanning the last 10 days
      const statuses: ('Present' | 'Late' | 'Absent')[] = ["Present", "Present", "Late", "Present", "Absent", "Present"];
      const studyTimes = [45, 60, 50, 40, 0, 75];
      const dates = [
        "2026-06-15",
        "2026-06-16",
        "2026-06-18",
        "2026-06-20",
        "2026-06-21",
        "2026-06-23"
      ];

      matchCourse.lessons.slice(0, 6).forEach((lesson, index) => {
        if (index < dates.length) {
          seedRecords.push({
            id: `att-seed-${courseId}-${index}`,
            courseId: matchCourse.id,
            courseTitle: matchCourse.title,
            lessonIndex: index,
            lessonTitle: lesson.title,
            status: statuses[index],
            date: dates[index],
            timeSpentMinutes: studyTimes[index],
            remarks: statuses[index] === "Present" 
              ? "Completed core lesson content successfully." 
              : statuses[index] === "Late"
              ? "Joined 15 minutes late due to system update."
              : "Missed scheduled session due to personal emergency."
          });
        }
      });
    });

    return seedRecords;
  }, [userProfile.attendanceRecords, courses, userProfile.enrolledCourses]);

  // Tab state: "overview" | "logs" | "notifications"
  const [activeTab, setActiveTab] = useState<"overview" | "logs" | "notifications">("overview");

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");

  // Manual check-in form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [formCourseId, setFormCourseId] = useState(courses[0]?.id || "");
  const [formLessonIndex, setFormLessonIndex] = useState(0);
  const [formStatus, setFormStatus] = useState<'Present' | 'Late' | 'Absent'>("Present");
  const [formDate, setFormDate] = useState(getTodayDateString());
  const [formTimeSpent, setFormTimeSpent] = useState(45);
  const [formRemarks, setFormRemarks] = useState("");

  // Notification configuration states
  const [attendanceAlertThreshold, setAttendanceAlertThreshold] = useState(75);
  const [enableDailyReminders, setEnableDailyReminders] = useState(true);
  const [enableEmailAlerts, setEnableEmailAlerts] = useState(false);

  // Get active course lessons for the manual form
  const currentFormCourseLessons = useMemo(() => {
    const course = courses.find(c => c.id === formCourseId);
    return course ? course.lessons : [];
  }, [formCourseId, courses]);

  // Handle auto-update of form lessons index when course changes
  const handleFormCourseChange = (id: string) => {
    setFormCourseId(id);
    setFormLessonIndex(0);
  };

  // Submit new attendance record
  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const courseMatch = courses.find(c => c.id === formCourseId);
    if (!courseMatch) {
      showToast(t("Error matching selected course."));
      return;
    }

    const lessonMatch = courseMatch.lessons[formLessonIndex];
    if (!lessonMatch) {
      showToast(t("Error matching selected lesson index."));
      return;
    }

    const newRecord: AttendanceRecord = {
      id: `att-${Date.now()}`,
      courseId: formCourseId,
      courseTitle: courseMatch.title,
      lessonIndex: formLessonIndex,
      lessonTitle: lessonMatch.title,
      status: formStatus,
      date: formDate,
      timeSpentMinutes: formStatus === "Absent" ? 0 : formTimeSpent,
      remarks: formRemarks.trim() || undefined
    };

    const updatedRecords = [newRecord, ...records];
    saveProfile({
      ...userProfile,
      attendanceRecords: updatedRecords
    });

    showToast(t("New attendance check-in logged and auto-saved successfully!"));
    setShowAddForm(false);
    setFormRemarks("");
    setFormTimeSpent(45);
  };

  // Delete attendance record
  const handleDeleteRecord = (id: string) => {
    const updated = records.filter(r => r.id !== id);
    saveProfile({
      ...userProfile,
      attendanceRecords: updated
    });
    showToast(t("Attendance record deleted successfully."));
  };

  // Metrics calculations
  const stats = useMemo(() => {
    if (records.length === 0) {
      return {
        presentCount: 0,
        lateCount: 0,
        absentCount: 0,
        totalCount: 0,
        percentage: 0,
        totalHours: 0,
        avgMinutes: 0
      };
    }

    const present = records.filter(r => r.status === "Present").length;
    const late = records.filter(r => r.status === "Late").length;
    const absent = records.filter(r => r.status === "Absent").length;
    const total = records.length;

    // Present counts fully, Late counts as 75% present towards score
    const scoreSum = present * 100 + late * 75;
    const percentage = Math.round(scoreSum / total);

    const totalMinutes = records.reduce((sum, r) => sum + r.timeSpentMinutes, 0);
    const totalHours = parseFloat((totalMinutes / 60).toFixed(1));
    const avgMinutes = total - absent > 0 ? Math.round(totalMinutes / (total - absent)) : 0;

    return {
      presentCount: present,
      lateCount: late,
      absentCount: absent,
      totalCount: total,
      percentage,
      totalHours,
      avgMinutes
    };
  }, [records]);

  // Filter and search records
  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const matchSearch = 
        r.courseTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.lessonTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.remarks && r.remarks.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchCourse = selectedCourseId === "All" || r.courseId === selectedCourseId;
      const matchStatus = selectedStatus === "All" || r.status === selectedStatus;

      return matchSearch && matchCourse && matchStatus;
    });
  }, [records, searchQuery, selectedCourseId, selectedStatus]);

  // Calendar Heatmap style (past 7 days check-ins)
  const lastSevenDays = useMemo(() => {
    const list = [];
    const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      
      // Match logs on this date
      const dayLogs = records.filter(r => r.date === dateStr);
      
      let status: 'Present' | 'Late' | 'Absent' | 'None' = 'None';
      if (dayLogs.length > 0) {
        if (dayLogs.some(l => l.status === "Present")) status = "Present";
        else if (dayLogs.some(l => l.status === "Late")) status = "Late";
        else if (dayLogs.some(l => l.status === "Absent")) status = "Absent";
      }

      list.push({
        date: dateStr,
        label: weekdayLabels[d.getDay()],
        dayNum: d.getDate(),
        status
      });
    }
    return list;
  }, [records]);

  // Weekly data grouped for a customized Bar chart (mocking last 4 weeks)
  const weeklyAnalytics = useMemo(() => {
    return [
      { week: t("Week 1"), studyTime: 180, attendance: 100 },
      { week: t("Week 2"), studyTime: 240, attendance: 85 },
      { week: t("Week 3"), studyTime: 150, attendance: 90 },
      { week: t("Week 4"), studyTime: stats.avgMinutes * stats.presentCount, attendance: stats.percentage }
    ];
  }, [stats, t]);

  // CSV Export
  const handleExportCSV = () => {
    if (records.length === 0) {
      showToast(t("No records to export."));
      return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID,Course,Lesson Title,Date,Status,Minutes Spent,Remarks\n";

    records.forEach((r) => {
      const row = [
        r.id,
        `"${r.courseTitle}"`,
        `"${r.lessonTitle}"`,
        r.date,
        r.status,
        r.timeSpentMinutes,
        `"${r.remarks || ""}"`
      ].join(",");
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Eduworld_Attendance_Report_${getTodayDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(t("Attendance report downloaded successfully in CSV/Excel format."));
  };

  // PDF / Printable Report Export
  const handleExportPDF = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      showToast(t("Pop-up blocked. Please allow pop-ups to print/export PDF reports."));
      return;
    }

    const recordsHtml = records.map((r, i) => `
      <tr style="border-bottom: 1px solid #e2e8f0;">
        <td style="padding: 10px; font-size: 12px; font-weight: bold; color: #1e293b;">${i+1}</td>
        <td style="padding: 10px; font-size: 12px; color: #1e293b;">${r.courseTitle}</td>
        <td style="padding: 10px; font-size: 12px; color: #475569;">${r.lessonTitle}</td>
        <td style="padding: 10px; font-size: 12px; font-family: monospace; color: #0f172a;">${r.date}</td>
        <td style="padding: 10px; font-size: 12px;">
          <span style="
            display: inline-block;
            padding: 3px 8px;
            font-size: 10px;
            font-weight: bold;
            border-radius: 9999px;
            text-transform: uppercase;
            ${r.status === 'Present' ? 'background-color: #dcfce7; color: #15803d;' : r.status === 'Late' ? 'background-color: #fef9c3; color: #a16207;' : 'background-color: #fee2e2; color: #b91c1c;'}
          ">
            ${r.status}
          </span>
        </td>
        <td style="padding: 10px; font-size: 12px; font-family: monospace; color: #1e293b; text-align: right;">${r.timeSpentMinutes} mins</td>
        <td style="padding: 10px; font-size: 11px; color: #64748b; max-width: 200px;">${r.remarks || "-"}</td>
      </tr>
    `).join("");

    const printHtml = `
      <html>
        <head>
          <title>Eduworld Student Attendance Report - ${userProfile.name}</title>
          <style>
            body { font-family: 'Inter', system-ui, sans-serif; padding: 40px; color: #1e293b; line-height: 1.5; }
            .header-grid { display: flex; justify-content: space-between; border-bottom: 2px solid #cbd5e1; padding-bottom: 20px; margin-bottom: 30px; }
            .platform-title { font-size: 24px; font-weight: 900; color: #4f46e5; margin: 0; }
            .platform-subtitle { font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #64748b; margin-top: 4px; }
            .report-title { font-size: 18px; font-weight: 700; color: #0f172a; margin: 0; }
            .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-bottom: 30px; }
            .stat-card { border: 1px solid #e2e8f0; background: #f8fafc; border-radius: 12px; padding: 15px; text-align: center; }
            .stat-val { font-size: 22px; font-weight: 800; color: #4f46e5; margin-top: 5px; }
            .stat-lbl { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #64748b; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background-color: #f1f5f9; text-align: left; padding: 12px; font-size: 11px; text-transform: uppercase; color: #475569; border-bottom: 2px solid #cbd5e1; }
            .footer { border-top: 1px solid #e2e8f0; padding-top: 20px; margin-top: 50px; text-align: center; font-size: 11px; color: #94a3b8; }
          </style>
        </head>
        <body>
          <div class="header-grid">
            <div>
              <h1 class="platform-title">Eduworld</h1>
              <div class="platform-subtitle">Next-Gen Smart Learning Platform</div>
            </div>
            <div style="text-align: right;">
              <h2 class="report-title">Attendance & Study Analytics</h2>
              <div style="font-size: 12px; color: #64748b; margin-top: 4px;">
                Student: <b>${userProfile.name}</b> (${userProfile.email})<br/>
                Date Generated: <b>${new Date().toLocaleDateString()}</b>
              </div>
            </div>
          </div>

          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-lbl">Attendance Rate</div>
              <div class="stat-val" style="color: ${stats.percentage >= 75 ? '#16a34a' : '#dc2626'}">${stats.percentage}%</div>
            </div>
            <div class="stat-card">
              <div class="stat-lbl">Present Days</div>
              <div class="stat-val">${stats.presentCount} / ${stats.totalCount}</div>
            </div>
            <div class="stat-card">
              <div class="stat-lbl">Study Hours</div>
              <div class="stat-val">${stats.totalHours} hrs</div>
            </div>
            <div class="stat-card">
              <div class="stat-lbl">Avg. Lesson Time</div>
              <div class="stat-val">${stats.avgMinutes} mins</div>
            </div>
          </div>

          <h3 style="font-size: 14px; text-transform: uppercase; letter-spacing: 1px; color: #0f172a; margin-top: 40px; margin-bottom: 10px;">
            Detailed Attendance Logs
          </h3>

          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Course Name</th>
                <th>Lecture / Lesson Title</th>
                <th>Check-in Date</th>
                <th>Status</th>
                <th style="text-align: right;">Study Time</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              ${recordsHtml}
            </tbody>
          </table>

          <div class="footer">
            <p>This is a certified academic attendance summary generated automatically by the Eduworld platform.</p>
            <p>© 2026 Eduworld Inc. Bangalore, KA, India. All rights reserved.</p>
          </div>

          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(printHtml);
    printWindow.document.close();
    showToast(t("Beautiful PDF report generated! Opening system print dialog."));
  };

  return (
    <div className="w-full space-y-8 animate-in fade-in duration-300">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-mono text-[10px] font-bold uppercase tracking-wider mb-1">
            <Calendar size={12} className="animate-pulse" />
            <span>{t("Attendance & Analytics")}</span>
          </div>
          <h2 className="font-display font-extrabold text-white text-2xl tracking-tight">
            {t("Smart Attendance Tracker")}
          </h2>
          <p className="text-slate-400 text-xs mt-1">
            {t("Track your lecture check-ins, study session durations, calculate real-time completion rates, and manage alerts.")}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-lg cursor-pointer active:scale-95"
          >
            <Plus size={14} />
            <span>{t("New Check-In")}</span>
          </button>

          {/* Export Dropdown options */}
          <div className="flex bg-slate-900 border border-slate-800 rounded-xl p-0.5">
            <button
              onClick={handleExportCSV}
              title={t("Export Excel / CSV Report")}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-850 rounded-lg transition-all cursor-pointer"
            >
              <FileSpreadsheet size={15} />
            </button>
            <button
              onClick={handleExportPDF}
              title={t("Print/Export PDF Report")}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-850 rounded-lg transition-all cursor-pointer"
            >
              <FileText size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* DETAILED MANUAL INPUT FORM CARD (HIDDEN BY DEFAULT) */}
      {showAddForm && (
        <form 
          onSubmit={handleAddRecord} 
          className="bg-[#0b0e17] border border-indigo-950/85 rounded-3xl p-5 md:p-6 space-y-5 animate-in slide-in-from-top-4 duration-300 relative shadow-2xl"
        >
          {/* Ambient Glows */}
          <div className="absolute top-0 right-0 w-60 h-60 bg-indigo-600/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex items-center justify-between border-b border-slate-900 pb-3">
            <h4 className="font-display font-black text-white text-sm uppercase tracking-wide flex items-center gap-2">
              <Sparkles size={14} className="text-indigo-400 animate-spin duration-3000" />
              <span>{t("Manual Attendance Check-In Log")}</span>
            </h4>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-slate-500 hover:text-slate-300 p-1.5 hover:bg-slate-900 rounded-xl transition-all cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Select Course */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 block">{t("Target Course")}</label>
              <select
                value={formCourseId}
                onChange={(e) => handleFormCourseChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Select Lesson */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 block">{t("Lecture / Lesson Name")}</label>
              <select
                value={formLessonIndex}
                onChange={(e) => setFormLessonIndex(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                {currentFormCourseLessons.map((lesson, index) => (
                  <option key={index} value={index}>
                    {index + 1}. {lesson.title}
                  </option>
                ))}
                {currentFormCourseLessons.length === 0 && (
                  <option value={0}>{t("Default Lecture Segment")}</option>
                )}
              </select>
            </div>

            {/* Select Date */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 block">{t("Session Date")}</label>
              <input
                type="date"
                value={formDate}
                max={getTodayDateString()}
                onChange={(e) => setFormDate(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Select Status */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 block">{t("Attendance Status")}</label>
              <div className="grid grid-cols-3 gap-2 bg-slate-950 p-1 border border-slate-850 rounded-xl">
                {([
                  { id: "Present", label: t("Present"), color: "hover:text-emerald-400" },
                  { id: "Late", label: t("Late"), color: "hover:text-amber-400" },
                  { id: "Absent", label: t("Absent"), color: "hover:text-rose-450" }
                ] as const).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setFormStatus(st.id)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                      formStatus === st.id
                        ? "bg-indigo-600 text-white"
                        : `text-slate-400 ${st.color}`
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Minutes spent */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 block">
                {t("Session Duration")}
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={formStatus === "Absent" ? 0 : 5}
                  max={240}
                  disabled={formStatus === "Absent"}
                  value={formStatus === "Absent" ? 0 : formTimeSpent}
                  onChange={(e) => setFormTimeSpent(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                />
                <span className="absolute right-3 top-2.5 text-[10px] text-slate-500 font-mono">
                  {t("minutes")}
                </span>
              </div>
            </div>

            {/* Submit */}
            <div className="space-y-1.5 flex items-end">
              <button
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg active:translate-y-px"
              >
                <Check size={14} />
                <span>{t("Record Check-In")}</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 block">{t("Study Remarks & Notes")}</label>
            <input
              type="text"
              value={formRemarks}
              onChange={(e) => setFormRemarks(e.target.value)}
              placeholder={t("e.g. Cleared all functional requirements. Successfully passed closure quiz with 100%.")}
              className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </form>
      )}

      {/* DYNAMIC LOW ATTENDANCE ALERT PANEL */}
      {stats.percentage < attendanceAlertThreshold && stats.totalCount > 0 && (
        <div className="bg-rose-950/30 border border-rose-500/20 rounded-2xl p-4 flex items-start gap-3.5 shadow-xl relative overflow-hidden">
          {/* Neon accent */}
          <div className="absolute top-0 bottom-0 left-0 w-1 bg-rose-500" />
          
          <AlertTriangle size={18} className="text-rose-450 mt-0.5 flex-shrink-0 animate-bounce" />
          <div className="space-y-1">
            <h4 className="font-bold text-xs text-rose-350 uppercase tracking-wider">
              {t("CRITICAL WARNING: LOW ATTENDANCE THRESHOLD")}
            </h4>
            <p className="text-[11px] text-slate-350 leading-relaxed max-w-4xl">
              {t("Your current attendance rating is")} <b className="text-rose-450 text-xs font-mono">{stats.percentage}%</b>, {t("which is lower than your target benchmark of")} <b className="font-mono">{attendanceAlertThreshold}%</b>. {t("Completing interactive labs requires consistent check-ins. If your attendance persists below this threshold, you may be disqualified from taking final Certification Exams.")}
            </p>
            <div className="pt-1.5 flex items-center gap-3">
              <button
                onClick={() => setActiveTab("notifications")}
                className="text-[10px] font-bold text-rose-400 hover:text-rose-200 underline flex items-center gap-1 transition-all cursor-pointer"
              >
                <span>{t("Setup auto email reminder alerts")}</span>
                <ChevronRight size={12} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TABS SELECTOR */}
      <div className="flex bg-slate-950/90 border border-slate-855 p-1 rounded-2xl w-max shadow-inner">
        <button
          onClick={() => setActiveTab("overview")}
          className={`px-5 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === "overview"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Calendar size={13} />
          <span>{t("Interactive Report")}</span>
        </button>
        
        <button
          onClick={() => setActiveTab("logs")}
          className={`px-5 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === "logs"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Search size={13} />
          <span>
            {t("Detailed Logs")}
            <span className="ml-1.5 bg-indigo-900/40 border border-indigo-500/20 text-indigo-300 px-1.5 py-0.5 text-[9px] rounded-full font-mono">
              {filteredRecords.length}
            </span>
          </span>
        </button>

        <button
          onClick={() => setActiveTab("notifications")}
          className={`px-5 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === "notifications"
              ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/15"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <AlertCircle size={13} />
          <span>{t("Reminders & Config")}</span>
        </button>
      </div>

      {/* TAB CONTENTS: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-8 animate-in fade-in duration-300">
          
          {/* Key Metric cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {/* Percentage card */}
            <div className="bg-[#0c101a] border border-slate-900 rounded-2xl p-5 relative overflow-hidden flex items-center justify-between shadow-xl">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono font-bold block">{t("ATTENDANCE RATE")}</span>
                <h3 className={`text-2xl font-black font-mono leading-none ${stats.percentage >= 75 ? "text-emerald-400" : "text-rose-450"}`}>
                  {stats.percentage}%
                </h3>
                <span className="text-[9px] text-slate-400 block">
                  {stats.percentage >= 75 ? t("Excellent standing") : t("Needs immediate action")}
                </span>
              </div>
              
              {/* Radial Percentage Gauge using elegant inline SVG */}
              <div className="w-14 h-14 relative flex-shrink-0">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-slate-900"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={stats.percentage >= 75 ? "text-emerald-500" : "text-rose-500"}
                    strokeDasharray={`${stats.percentage}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-[10px] font-mono font-bold text-white">
                  {stats.percentage}%
                </div>
              </div>
            </div>

            {/* Total check-ins card */}
            <div className="bg-[#0c101a] border border-slate-900 rounded-2xl p-5 relative overflow-hidden flex items-center justify-between shadow-xl">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono font-bold block">{t("TOTAL CHECK-INS")}</span>
                <h3 className="text-2xl font-black font-mono leading-none text-white">
                  {stats.totalCount} {t("Days")}
                </h3>
                <div className="flex gap-2.5 text-[9px] text-slate-400 mt-1">
                  <span className="text-emerald-400 font-bold">{stats.presentCount} {t("Present")}</span>
                  <span className="text-amber-400 font-bold">{stats.lateCount} {t("Late")}</span>
                  <span className="text-rose-450 font-bold">{stats.absentCount} {t("Absent")}</span>
                </div>
              </div>
              <div className="text-2xl">📆</div>
            </div>

            {/* Study hours card */}
            <div className="bg-[#0c101a] border border-slate-900 rounded-2xl p-5 relative overflow-hidden flex items-center justify-between shadow-xl">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono font-bold block">{t("TOTAL STUDY TIME")}</span>
                <h3 className="text-2xl font-black font-mono leading-none text-white">
                  {stats.totalHours} {t("Hours")}
                </h3>
                <span className="text-[9px] text-slate-400 block">
                  {t("Sum of active compiler + lesson minutes")}
                </span>
              </div>
              <div className="text-2xl">⏳</div>
            </div>

            {/* Average Minutes Card */}
            <div className="bg-[#0c101a] border border-slate-900 rounded-2xl p-5 relative overflow-hidden flex items-center justify-between shadow-xl">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono font-bold block">{t("AVG. LESSON TIME")}</span>
                <h3 className="text-2xl font-black font-mono leading-none text-white">
                  {stats.avgMinutes} {t("Mins")}
                </h3>
                <span className="text-[9px] text-slate-400 block">
                  {t("Per active check-in lecture")}
                </span>
              </div>
              <div className="text-2xl">🧠</div>
            </div>
          </div>

          {/* GRID LAYOUT FOR CHARTS AND WEEKLY REPORT */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* 1. 3D-effect Interactive SVG Weekly Study Minutes Bar Chart */}
            <div className="lg:col-span-8 bg-[#0c101a] border border-slate-900/60 rounded-3xl p-5 md:p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                <div>
                  <h4 className="font-display font-black text-white text-xs uppercase tracking-wide">
                    {t("Weekly Lecture Study Time Progress")}
                  </h4>
                  <p className="text-[10px] text-slate-500">{t("Active learning session time in minutes over the past 4 weeks.")}</p>
                </div>
                <div className="text-[10px] text-slate-400 font-mono bg-indigo-950/40 border border-indigo-500/20 px-2 py-0.5 rounded-md">
                  {t("Interactive Live Chart")}
                </div>
              </div>

              {/* HIGH FIDELITY SVG BAR CHART */}
              <div className="relative w-full pt-4">
                <svg className="w-full h-44" viewBox="0 0 400 180" fill="none">
                  {/* Grid lines */}
                  <line x1="30" y1="20" x2="380" y2="20" stroke="#121824" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="30" y1="60" x2="380" y2="60" stroke="#121824" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="30" y1="100" x2="380" y2="100" stroke="#121824" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="30" y1="140" x2="380" y2="140" stroke="#121824" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="30" y1="150" x2="380" y2="150" stroke="#1c2438" strokeWidth="1.5" />

                  {/* Y-Axis scale label notes */}
                  <text x="5" y="24" fill="#475569" className="text-[8px] font-mono">240m</text>
                  <text x="5" y="64" fill="#475569" className="text-[8px] font-mono">180m</text>
                  <text x="5" y="104" fill="#475569" className="text-[8px] font-mono">120m</text>
                  <text x="5" y="144" fill="#475569" className="text-[8px] font-mono">60m</text>
                  <text x="5" y="154" fill="#475569" className="text-[8px] font-mono">0m</text>

                  {/* Mapping the 4 weeks */}
                  {weeklyAnalytics.map((item, index) => {
                    // Maximum 240 minutes height
                    const maxVal = 240;
                    const heightPercent = Math.min((item.studyTime / maxVal) * 130, 130);
                    const xOffset = 60 + index * 90;
                    const yOffset = 150 - heightPercent;

                    return (
                      <g key={index} className="group cursor-pointer">
                        {/* Tooltip background on hover */}
                        <rect 
                          x={xOffset - 15} 
                          y="10" 
                          width="60" 
                          height="135" 
                          className="fill-indigo-600/0 hover:fill-indigo-600/5 rounded-lg transition-all" 
                          rx="4"
                        />
                        
                        {/* Background bar guide */}
                        <rect
                          x={xOffset + 5}
                          y="20"
                          width="20"
                          height="130"
                          className="fill-slate-900"
                          rx="3"
                        />

                        {/* Foreground active bar with 3D gradient look */}
                        <defs>
                          <linearGradient id={`barGrad-${index}`} x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#8b5cf6" />
                            <stop offset="100%" stopColor="#4f46e5" />
                          </linearGradient>
                        </defs>
                        <rect
                          x={xOffset + 5}
                          y={yOffset}
                          width="20"
                          height={heightPercent}
                          fill={`url(#barGrad-${index})`}
                          className="transition-all duration-500 group-hover:brightness-125"
                          rx="3"
                        />

                        {/* Line chart overlay indicator representing overall attendance rate */}
                        <circle
                          cx={xOffset + 15}
                          cy={150 - (item.attendance / 100) * 110}
                          r="3"
                          fill="#10b981"
                          stroke="#0c101a"
                          strokeWidth="1.5"
                        />

                        {/* X-axis labels */}
                        <text
                          x={xOffset + 15}
                          y="166"
                          fill="#94a3b8"
                          textAnchor="middle"
                          className="text-[9px] font-sans font-semibold"
                        >
                          {item.week}
                        </text>

                        {/* Hover Tooltip Value text */}
                        <text
                          x={xOffset + 15}
                          y={yOffset - 6}
                          fill="#a5b4fc"
                          textAnchor="middle"
                          className="text-[8px] font-mono font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          {Math.round(item.studyTime)}m ({item.attendance}%)
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Chart Legend */}
                <div className="flex items-center justify-center gap-5 pt-3 border-t border-slate-900/60 text-[9px] font-mono">
                  <div className="flex items-center gap-1.5 text-indigo-400">
                    <span className="w-3 h-2 bg-gradient-to-r from-violet-600 to-indigo-600 rounded" />
                    <span>{t("Study Duration (Minutes)")}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-emerald-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-slate-900" />
                    <span>{t("Attendance rate % Trend")}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Calendar Heatmap & Checklist (Recent Week Activities) */}
            <div className="lg:col-span-4 bg-[#0c101a] border border-slate-900/60 rounded-3xl p-5 md:p-6 space-y-4 shadow-xl">
              <div>
                <h4 className="font-display font-black text-white text-xs uppercase tracking-wide">
                  {t("Recent Week Matrix")}
                </h4>
                <p className="text-[10px] text-slate-500">{t("Overview of lecture sessions spanning the past 7 days.")}</p>
              </div>

              {/* Calendar list */}
              <div className="space-y-3.5">
                <div className="grid grid-cols-7 gap-1.5">
                  {lastSevenDays.map((day, i) => {
                    const colorMap = {
                      Present: "bg-emerald-950 text-emerald-400 border-emerald-500/20 shadow-emerald-500/5",
                      Late: "bg-amber-950 text-amber-400 border-amber-500/20 shadow-amber-500/5",
                      Absent: "bg-rose-950 text-rose-450 border-rose-500/20 shadow-rose-500/5",
                      None: "bg-slate-900 text-slate-600 border-slate-850"
                    };

                    return (
                      <div
                        key={i}
                        className={`border rounded-xl p-1 text-center font-mono flex flex-col justify-between h-14 shadow-inner relative transition-transform hover:scale-105 cursor-pointer ${colorMap[day.status]}`}
                        title={`${day.date}: ${day.status}`}
                      >
                        <span className="text-[8px] font-sans text-slate-500 block uppercase font-bold">{day.label}</span>
                        <span className="text-xs font-black block mt-1">{day.dayNum}</span>
                        {day.status !== "None" && (
                          <span className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full bg-current" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Status Guides */}
                <div className="space-y-2 border-t border-slate-900/60 pt-3">
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">{t("Status Legends")}</span>
                  <div className="grid grid-cols-3 gap-2 text-[9px] font-semibold text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-md bg-emerald-500" />
                      <span>{t("Present (100%)")}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-md bg-amber-500" />
                      <span>{t("Late (75%)")}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-md bg-rose-500" />
                      <span>{t("Absent (0%)")}</span>
                    </div>
                  </div>
                </div>

                {/* Notification Trigger Alert reminder */}
                <div className="bg-indigo-950/20 border border-indigo-500/10 rounded-2xl p-3.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-indigo-400 font-bold text-[10px] uppercase font-mono">
                    <CheckCircle2 size={12} />
                    <span>{t("Consistency Reward")}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    {stats.percentage >= 90 
                      ? t("Awesome work! You qualify for the 100% Elite Gold Certification badge next week!") 
                      : t("Keep checking-in daily to raise your rating above 90% and qualify for bonus exam vouchers.")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENTS: LOGS LIST WITH ADVANCED FILTERS */}
      {activeTab === "logs" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          
          {/* SEARCH & FILTERS BAR */}
          <div className="bg-[#0c101a] border border-slate-900 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-md">
            
            {/* Left: Search input */}
            <div className="relative w-full md:max-w-sm">
              <Search className="absolute left-3 top-2.5 text-slate-500" size={15} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("Search by lesson, remarks or course name...")}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Right: Select fields */}
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
                <Filter size={13} className="text-indigo-400" />
                <span>{t("Course:")}</span>
              </div>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="bg-slate-950 border border-slate-850 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="All">{t("All Enrolled Courses")}</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold ml-2">
                <span>{t("Status:")}</span>
              </div>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="bg-slate-950 border border-slate-850 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="All">{t("All Statuses")}</option>
                <option value="Present">{t("Present Only")}</option>
                <option value="Late">{t("Late Only")}</option>
                <option value="Absent">{t("Absent Only")}</option>
              </select>
            </div>
          </div>

          {/* DETAILED LOG LIST TABLE */}
          <div className="bg-[#0c101a] border border-slate-900 rounded-3xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-900 bg-[#070a11]/80 text-[10px] uppercase font-mono font-black text-slate-400">
                    <th className="py-4 px-5">{t("Course / Subject")}</th>
                    <th className="py-4 px-5">{t("Lecture Segment Title")}</th>
                    <th className="py-4 px-5">{t("Date")}</th>
                    <th className="py-4 px-5">{t("Status")}</th>
                    <th className="py-4 px-5 text-right">{t("Study Duration")}</th>
                    <th className="py-4 px-5">{t("Remarks & Notes")}</th>
                    <th className="py-4 px-5 text-center">{t("Actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/60">
                  {filteredRecords.map((record) => {
                    const statusStyles = {
                      Present: "bg-emerald-950/80 text-emerald-400 border border-emerald-500/20",
                      Late: "bg-amber-950/80 text-amber-400 border border-amber-500/20",
                      Absent: "bg-rose-950/80 text-rose-450 border border-rose-500/20"
                    };

                    return (
                      <tr key={record.id} className="hover:bg-indigo-950/5 group transition-colors text-xs text-slate-300">
                        <td className="py-3.5 px-5 font-bold text-white">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">📚</span>
                            <span>{record.courseTitle}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-5 font-medium text-slate-300">
                          <div className="space-y-0.5">
                            <div>{record.lessonTitle}</div>
                            <div className="text-[10px] text-slate-500">Lecture Index #{record.lessonIndex + 1}</div>
                          </div>
                        </td>
                        <td className="py-3.5 px-5 font-mono text-slate-400 whitespace-nowrap">
                          {record.date}
                        </td>
                        <td className="py-3.5 px-5">
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider font-mono ${statusStyles[record.status]}`}>
                            {record.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right font-mono text-indigo-300 whitespace-nowrap font-bold">
                          {record.timeSpentMinutes} {t("mins")}
                        </td>
                        <td className="py-3.5 px-5 text-slate-400 max-w-xs truncate" title={record.remarks}>
                          {record.remarks || "-"}
                        </td>
                        <td className="py-3.5 px-5 text-center">
                          <button
                            onClick={() => handleDeleteRecord(record.id)}
                            className="p-1.5 hover:bg-rose-950/60 rounded-lg text-slate-500 hover:text-rose-400 transition-all cursor-pointer opacity-40 group-hover:opacity-100 active:scale-90"
                            title={t("Delete log")}
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredRecords.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-10 text-slate-500 text-xs">
                        {t("No attendance logs found matching search filters.")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination count footer */}
            <div className="px-5 py-3 border-t border-slate-900 bg-[#070a11]/40 flex items-center justify-between text-[10px] text-slate-500 font-mono">
              <span>{t("Showing")} {filteredRecords.length} {t("of")} {records.length} {t("total lecture entries")}</span>
              <span>{t("Automatic Background Auto-Save Enabled")}</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENTS: REMINDERS & NOTIFICATION CONFIG */}
      {activeTab === "notifications" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-300">
          
          {/* Notification Threshold Configuration Card */}
          <div className="bg-[#0c101a] border border-slate-900 rounded-3xl p-5 md:p-6 space-y-6 shadow-xl">
            <div>
              <h4 className="font-display font-black text-white text-xs uppercase tracking-wide flex items-center gap-2">
                <AlertCircle size={15} className="text-indigo-400" />
                <span>{t("Low Attendance Alert Benchmarks")}</span>
              </h4>
              <p className="text-[10px] text-slate-500 mt-1">{t("Setup triggers to notify you when your attendance rate falls below target bounds.")}</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-400">
                  <span>{t("Disqualification Warning Threshold:")}</span>
                  <span className="text-indigo-400 font-mono font-bold">{attendanceAlertThreshold}%</span>
                </div>
                <input
                  type="range"
                  min="60"
                  max="95"
                  step="5"
                  value={attendanceAlertThreshold}
                  onChange={(e) => setAttendanceAlertThreshold(Number(e.target.value))}
                  className="w-full accent-indigo-500 h-1.5 bg-slate-900 rounded-lg cursor-pointer"
                />
                <p className="text-[9px] text-slate-500 leading-normal">
                  {t("Recommended threshold is 75%. Falling below this percentage highlights active warning banners and blocks final qualification scorecard printout.")}
                </p>
              </div>

              <div className="space-y-4 border-t border-slate-900/60 pt-4">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">{t("Real-time Push Notifications")}</span>
                
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h5 className="font-bold text-xs text-white">{t("Enable Daily Lecture Reminders")}</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">{t("Get dashboard notification banners if you missed check-in by 5:00 PM.")}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={enableDailyReminders}
                    onChange={(e) => setEnableDailyReminders(e.target.checked)}
                    className="w-4 h-4 accent-indigo-500 rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h5 className="font-bold text-xs text-white">{t("Syllabus Target Alert Emails")}</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">{t("Receive automatic emails if overall percentage drops below 75%.")}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={enableEmailAlerts}
                    onChange={(e) => setEnableEmailAlerts(e.target.checked)}
                    className="w-4 h-4 accent-indigo-500 rounded cursor-pointer"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    showToast(t("Notification & target reminder preferences updated successfully!"));
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-indigo-600/10"
                >
                  {t("Save Settings")}
                </button>
              </div>
            </div>
          </div>

          {/* Simulated Live Alert Feed Card */}
          <div className="bg-[#0c101a] border border-slate-900 rounded-3xl p-5 md:p-6 space-y-5 shadow-xl">
            <div>
              <h4 className="font-display font-black text-white text-xs uppercase tracking-wide flex items-center gap-2">
                <Send size={14} className="text-indigo-400" />
                <span>{t("Live Alert Notification Inbox")}</span>
              </h4>
              <p className="text-[10px] text-slate-500 mt-1">{t("Platform system broadcast announcements and attendance triggers.")}</p>
            </div>

            <div className="space-y-3.5 max-h-[240px] overflow-y-auto">
              {/* Alert item 1 */}
              <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-mono font-bold text-indigo-400 uppercase tracking-wide">{t("System Alert")}</span>
                  <span className="text-[8px] font-mono text-slate-500">10 mins ago</span>
                </div>
                <h5 className="font-bold text-xs text-white leading-tight">{t("Check-In logged and saved successfully")}</h5>
                <p className="text-[10px] text-slate-400 leading-normal">{t("Your study check-in has been synchronized to offline state database securely.")}</p>
              </div>

              {/* Alert item 2 */}
              <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-mono font-bold text-amber-400 uppercase tracking-wide">{t("Benchmark Alert")}</span>
                  <span className="text-[8px] font-mono text-slate-500">2 days ago</span>
                </div>
                <h5 className="font-bold text-xs text-white leading-tight">{t("Weekly target benchmark calculated")}</h5>
                <p className="text-[10px] text-slate-400 leading-normal">
                  {stats.percentage >= 75 
                    ? t("Great job! Your current score exceeds the target. Keep up the high consistency.") 
                    : t("Attention: Your current score drops below critical benchmark. Kindly log extra study hours this week.")}
                </p>
              </div>

              {/* Alert item 3 */}
              <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl space-y-1">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-wide">{t("Platform Notice")}</span>
                  <span className="text-[8px] font-mono text-slate-500">1 week ago</span>
                </div>
                <h5 className="font-bold text-xs text-white leading-tight">{t("Eduworld Virtual 3D Lab check-ins now active")}</h5>
                <p className="text-[10px] text-slate-400 leading-normal">{t("Logging session study times inside virtual room workspace triggers automated double-weighted checks.")}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
