import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList
} from 'recharts';
import Navbar from '../components/Navbar';
import './BarChartPage.css';

const COLORS = [
  '#d4af37', '#9b59b6', '#1a6ba0', '#e67e22', '#27ae60',
  '#e94560', '#1abc9c', '#f39c12', '#8e44ad', '#3498db'
];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    const d = payload[0].payload;
    return (
      <div className="chart-tooltip">
        <p className="tooltip-name">{d.name}</p>
        <p className="tooltip-salary">Salary: <strong>{d.rawSalary || `$${Number(d.salary).toLocaleString()}`}</strong></p>
      </div>
    );
  }
  return null;
};

export default function BarChartPage() {
  const { tableData } = useApp();
  const navigate = useNavigate();

  const nameKey = tableData[0]
    ? Object.keys(tableData[0]).find(k => /name/i.test(k)) || Object.keys(tableData[0])[0]
    : 'name';
  const salaryKey = tableData[0]
    ? Object.keys(tableData[0]).find(k => /salary|sal|pay/i.test(k))
    : null;

  // Salary may come as "$320,800" — strip $ and commas before parsing
  const parseSalary = (val) => {
    if (!val) return 0;
    return Number(String(val).replace(/[$,]/g, '')) || 0;
  };

  const chartData = tableData
    .slice(0, 10)
    .map(row => ({
      name: String(row[nameKey] || '').split(' ')[0],
      fullName: row[nameKey] || '',
      salary: salaryKey ? parseSalary(row[salaryKey]) : 0,
      rawSalary: salaryKey ? row[salaryKey] : '',
    }));

  const maxSal = Math.max(...chartData.map(d => d.salary));
  const avgSal = chartData.length > 0
    ? Math.round(chartData.reduce((s, d) => s + d.salary, 0) / chartData.length)
    : 0;

  return (
    <div className="page-bg">
      <Navbar />
      <div className="chart-container">
        <button className="back-btn" onClick={() => navigate('/list')}>← Back to List</button>

        <div className="chart-header">
          <h2>◈ <span>Salary</span> Distribution</h2>
          <p>Top 10 employees — compensation overview</p>
        </div>

        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-label">Employees Shown</span>
            <span className="stat-value">{chartData.length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Highest Salary</span>
            <span className="stat-value">${maxSal.toLocaleString()}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Average Salary</span>
            <span className="stat-value">${avgSal.toLocaleString()}</span>
          </div>
        </div>

        {!salaryKey ? (
          <div className="no-salary">
            <p>No salary field found in the data.</p>
            <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', color: 'rgba(255,255,255,0.3)' }}>
              Available fields: {tableData[0] ? Object.keys(tableData[0]).join(', ') : 'none'}
            </p>
          </div>
        ) : (
          <div className="chart-card">
            <ResponsiveContainer width="100%" height={420}>
              <BarChart data={chartData} margin={{ top: 30, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(212,175,55,0.07)" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: 'rgba(212,175,55,0.55)', fontSize: 11, fontWeight: 600 }}
                  axisLine={{ stroke: 'rgba(212,175,55,0.15)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'rgba(212,175,55,0.45)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={v => `$${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(212,175,55,0.04)' }} />
                <Bar dataKey="salary" radius={[6, 6, 0, 0]} maxBarSize={55}>
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                  <LabelList
                    dataKey="salary"
                    position="top"
                    formatter={v => `$${(v / 1000).toFixed(1)}k`}
                    style={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10 }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Legend */}
        {salaryKey && (
          <div className="legend-grid">
            {chartData.map((d, i) => (
              <div key={i} className="legend-item">
                <span className="legend-dot" style={{ background: COLORS[i % COLORS.length] }} />
                <span className="legend-name">{d.fullName}</span>
                <span className="legend-val">{d.rawSalary || `$${Number(d.salary).toLocaleString()}`}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
