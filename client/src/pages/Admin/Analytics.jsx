import { useEffect, useState } from "react";
import axios from "axios";
import { serverUrl } from "../../App";

const BarChart = ({ data, valueKey, labelKey, color, height = 160 }) => {
  if (!data?.length)
    return <div className="text-gray-700 text-sm py-8 text-center">No data yet.</div>;

  const max = Math.max(...data.map((d) => d[valueKey] || 0)) || 1;

  return (
    <div className={`flex items-end gap-1.5 sm:gap-2 pb-7 relative`} style={{ height }}>
      {data.map((d, i) => {
        const pct = Math.round(((d[valueKey] || 0) / max) * 100);
        return (
          <div key={i} className="flex-1 flex flex-col items-center h-full group">
            <div className="flex-1 flex items-end w-full">
              <div
                className="w-full rounded-t-md min-h-[3px] relative transition-all duration-700"
                style={{ height: `${pct}%`, background: color }}
              >
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {d[valueKey]}
                </div>
              </div>
            </div>
            <div className="absolute bottom-0 text-[9px] sm:text-[10px] text-gray-600 truncate max-w-full px-px mt-1.5">
              {d[labelKey]}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const StackedBar = ({ data }) => {
  if (!data?.length)
    return <div className="text-gray-700 text-sm py-8 text-center">No data yet.</div>;

  const max = Math.max(...data.map((d) => (d.students || 0) + (d.educators || 0))) || 1;

  return (
    <div>
      <div className="flex items-end gap-1.5 sm:gap-2 h-[160px] pb-7 relative">
        {data.map((d, i) => {
          const total = (d.students || 0) + (d.educators || 0);
          const totalPct = Math.round((total / max) * 100);
          const stuPct = total > 0 ? Math.round(((d.students || 0) / total) * 100) : 0;

          return (
            <div key={i} className="flex-1 flex flex-col items-center h-full group">
              <div className="flex-1 flex items-end w-full">
                <div className="w-full rounded-t-lg overflow-hidden" style={{ height: `${totalPct}%` }}>
                  <div className="w-full" style={{ height: `${100 - stuPct}%`, background: "rgba(139,92,246,0.8)" }} />
                  <div className="w-full" style={{ height: `${stuPct}%`, background: "rgba(99,102,241,0.8)" }} />
                </div>
              </div>
              <div className="absolute bottom-0 text-[9px] sm:text-[10px] text-gray-600 truncate max-w-full">
                {d.month}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex gap-4 mt-3 text-xs text-gray-600">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500/80" />Students
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-violet-500/80" />Educators
        </div>
      </div>
    </div>
  );
};

const Section = ({ title, children }) => (
  <div className="bg-white/[0.02] border border-white/[0.07] rounded-2xl p-5 sm:p-6">
    <h2 className="text-white font-semibold text-sm sm:text-base mb-5">{title}</h2>
    {children}
  </div>
);

export default function Analytics() {
  const [enrollments, setEnrollments] = useState([]);
  const [userGrowth, setUserGrowth] = useState([]);
  const [popular, setPopular] = useState([]);
  const [topEdu, setTopEdu] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [e, u, p, t] = await Promise.all([
          axios.get(`${serverUrl}/admin/analytics/enrollments`, { withCredentials: true }),
          axios.get(`${serverUrl}/admin/analytics/user-growth`, { withCredentials: true }),
          axios.get(`${serverUrl}/admin/analytics/popular-courses`, { withCredentials: true }),
          axios.get(`${serverUrl}/admin/analytics/top-educators`, { withCredentials: true }),
        ]);
        setEnrollments(e.data);
        setUserGrowth(u.data);
        setPopular(p.data);
        setTopEdu(t.data);
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin w-8 h-8 text-indigo-500" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
          <span className="text-gray-600 text-sm">Loading analytics...</span>
        </div>
      </div>
    );

  const maxStudents = popular[0]?.students || 1;

  return (
    <div className="text-gray-200 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight">Analytics</h1>
        <p className="text-gray-600 text-sm mt-1">Platform-wide insights and trends</p>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Section title="📈 Enrollment Trend">
          <BarChart data={enrollments} valueKey="enrollments" labelKey="month" color="rgba(99,102,241,0.85)" />
        </Section>
        <Section title="👥 User Growth">
          <StackedBar data={userGrowth} />
        </Section>
      </div>

      {/* Bottom */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Section title="🔥 Top Courses">
          <div className="space-y-3">
            {popular.length === 0 ? (
              <p className="text-gray-700 text-sm text-center py-4">No data yet.</p>
            ) : popular.map((c, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="truncate text-gray-300 font-medium pr-4">{c.title}</span>
                  <span className="text-indigo-400 font-bold flex-shrink-0">{c.students}</span>
                </div>
                <div className="h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-700"
                    style={{ width: `${(c.students / maxStudents) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="🧑‍🏫 Top Educators">
          <div className="space-y-3">
            {topEdu.length === 0 ? (
              <p className="text-gray-700 text-sm text-center py-4">No data yet.</p>
            ) : topEdu.map((e, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0 shadow-lg shadow-indigo-500/20">
                  {e.name?.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-gray-200 font-medium truncate">{e.name}</div>
                  <div className="text-xs text-gray-600">{e.courses} courses</div>
                </div>
                <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full flex-shrink-0">
                  #{i + 1}
                </span>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}