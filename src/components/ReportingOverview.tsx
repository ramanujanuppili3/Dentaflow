import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AuditSignoff,
  Clinic,
  CorrectiveAction,
  Incident,
} from '../types/dentaflow';
import { WEEKLY_COMPLIANCE_TREND } from '../data/seedData';

interface ReportingOverviewProps {
  signoffs: AuditSignoff[];
  clinics: Clinic[];
  incidents: Incident[];
  actions: CorrectiveAction[];
}

export const ReportingOverview: React.FC<ReportingOverviewProps> = ({
  signoffs,
  clinics,
  incidents,
  actions,
}) => {
  const incidentByCategoryMap = new Map<string, number>();
  incidents.forEach((inc) => {
    const shortCat = inc.category.replace(' & Hygiene', '').replace(' & CBCT', '');
    incidentByCategoryMap.set(
      shortCat,
      (incidentByCategoryMap.get(shortCat) ?? 0) + 1
    );
  });
  const incidentChartData = Array.from(incidentByCategoryMap.entries()).map(
    ([category, count]) => ({ category, count })
  );

  const exportCsv = () => {
    const header = [
      'Signoff ID',
      'Date',
      'Shift',
      'Clinic Code',
      'Protocol',
      'Signed By',
      'Role',
      'Time',
      'Verified',
      'Flagged',
      'Total',
      'Notes',
    ];
    const rows = signoffs.map((s) => {
      const clinic = clinics.find((c) => c.id === s.clinicId);
      return [
        s.id,
        s.dateLabel,
        s.shift,
        clinic?.code ?? s.clinicId,
        s.categoryLabel,
        s.signedBy,
        s.signedRole,
        s.signedAt,
        String(s.passedCount),
        String(s.flaggedCount),
        String(s.totalCount),
        `"${(s.notes ?? '').replace(/"/g, '""')}"`,
      ].join(',');
    });
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dentaflow-audit-log.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Compliance Reports
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Signed audit history, 7-day compliance trends, and exportable inspection logs.
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-label text-label-md hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              print
            </span>
            <span>Print Report</span>
          </button>
          <button
            type="button"
            data-demo="reports-export"
            onClick={exportCsv}
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              download
            </span>
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Charts Row */}
      <div
        data-demo="reports-charts"
        className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg"
      >
        <section className="p-gutter-lg rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                7-Day Checklist Compliance (%)
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Network daily verification score vs 95% benchmark
              </p>
            </div>
            <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary tabular-nums">
              Avg 94.7%
            </span>
          </div>

          <div className="w-full h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_COMPLIANCE_TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="#C4C5D7" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 12, fill: '#434655', fontFamily: 'Space Mono' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[80, 100]}
                  tick={{ fontSize: 12, fill: '#434655', fontFamily: 'Space Mono' }}
                  axisLine={false}
                  tickLine={false}
                  width={36}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 6,
                    border: '1px solid #C4C5D7',
                    fontFamily: 'Instrument Sans',
                    fontSize: 13,
                  }}
                />
                <Bar dataKey="compliance" name="Compliance %" fill="#0037B0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="p-gutter-lg rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Incidents by Protocol Category
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Live breakdown across {incidents.length} recorded events
              </p>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {actions.filter((a) => a.status === 'Completed').length}/{actions.length} CAPA closed
            </span>
          </div>

          <div className="w-full h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incidentChartData} layout="vertical" margin={{ left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#C4C5D7" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: '#434655', fontFamily: 'Space Mono' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={110}
                  tick={{ fontSize: 12, fill: '#434655', fontFamily: 'Instrument Sans' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 6,
                    border: '1px solid #C4C5D7',
                    fontFamily: 'Instrument Sans',
                    fontSize: 13,
                  }}
                />
                <Bar dataKey="count" name="Incidents" fill="#4D5B94" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Audit Sign-off Log Table */}
      <section
        data-demo="reports-table"
        className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant overflow-x-auto"
      >
        <div className="p-gutter-lg border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
          <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            Audit Sign-Off Register
          </h2>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {signoffs.length} signed record(s)
          </span>
        </div>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
              <th className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                Date & Shift
              </th>
              <th className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                Clinic
              </th>
              <th className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Protocol
              </th>
              <th className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                Signed By
              </th>
              <th className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                Result
              </th>
              <th className="py-3 px-4 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Notes
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
            {signoffs.map((s) => {
              const clinic = clinics.find((c) => c.id === s.clinicId);
              return (
                <tr key={s.id} className="hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container/40">
                  <td className="py-3 px-4 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums whitespace-nowrap">
                    <div>{s.dateLabel}</div>
                    <div className="text-light-on-surface-variant dark:text-dark-on-surface-variant text-[11px]">
                      {s.shift} • {s.signedAt}
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                    {clinic?.code ?? s.clinicId}
                  </td>
                  <td className="py-3 px-4 font-title text-body-md font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {s.categoryLabel}
                  </td>
                  <td className="py-3 px-4 font-body text-body-md text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    <div>{s.signedBy}</div>
                    <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {s.signedRole}
                    </div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm tabular-nums ${
                        s.flaggedCount > 0
                          ? 'bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container'
                          : s.passedCount === s.totalCount
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {s.passedCount}/{s.totalCount} Passed
                    </span>
                  </td>
                  <td className="py-3 px-4 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {s.notes ?? '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
};
