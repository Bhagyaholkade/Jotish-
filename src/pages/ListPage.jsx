import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Navbar from '../components/Navbar';
import './ListPage.css';

export default function ListPage() {
  const { tableData } = useApp();
  const navigate = useNavigate();
  const [search, setSearch]       = useState('');
  const [sortField, setSortField] = useState('');
  const [sortDir, setSortDir]     = useState('asc');

  const handleSort = (field) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  // Parse a value that may be "$320,800" or "5421" for numeric sort
  const parseNum = (v) => Number(String(v).replace(/[$,]/g, ''));

  const filtered = tableData
    .filter(row => Object.values(row).some(v =>
      String(v).toLowerCase().includes(search.toLowerCase())
    ))
    .sort((a, b) => {
      if (!sortField) return 0;
      const va = a[sortField] ?? '', vb = b[sortField] ?? '';
      const na = parseNum(va), nb = parseNum(vb);
      const cmp = !isNaN(na) && !isNaN(nb) && String(va).trim() !== ''
        ? na - nb
        : String(va).localeCompare(String(vb));
      return sortDir === 'asc' ? cmp : -cmp;
    });

  const columns = tableData.length > 0 ? Object.keys(tableData[0]) : [];

  // detect salary field for stats
  const salaryKey = tableData[0]
    ? Object.keys(tableData[0]).find(k => /salary|sal|pay/i.test(k))
    : null;
  const cityKey = tableData[0]
    ? Object.keys(tableData[0]).find(k => /city|location/i.test(k))
    : null;

  const uniqueCities = cityKey
    ? new Set(tableData.map(r => r[cityKey]).filter(Boolean)).size
    : 0;
  const avgSalary = salaryKey
    ? Math.round(tableData.reduce((s, r) => s + (parseNum(r[salaryKey]) || 0), 0) / (tableData.length || 1))
    : 0;

  const SortIcon = ({ field }) => (
    <span className="sort-icon">
      {sortField === field ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ' ⇅'}
    </span>
  );

  return (
    <div className="page-bg">
      <Navbar />
      <div className="list-container">

        {/* Header */}
        <div className="list-header">
          <div className="list-title-block">
            <h2>✦ <span>Employee</span> Directory</h2>
            <p className="list-count">{filtered.length} of {tableData.length} records</p>
          </div>
          <div className="list-actions">
            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input
                className="search-input"
                placeholder="Search records..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <button className="btn-chart" onClick={() => navigate('/barchart')}>
              ◈ Bar Chart
            </button>
            <button className="btn-map" onClick={() => navigate('/map')}>
              ⊕ Map View
            </button>
          </div>
        </div>

        {/* Stats strip */}
        {tableData.length > 0 && (
          <div className="stats-strip">
            <div className="stat-pill">
              <span className="stat-pill-icon">👥</span>
              <div>
                <div className="stat-pill-label">Total Records</div>
                <div className="stat-pill-value">{tableData.length}</div>
              </div>
            </div>
            {cityKey && (
              <div className="stat-pill">
                <span className="stat-pill-icon">🏙</span>
                <div>
                  <div className="stat-pill-label">Cities</div>
                  <div className="stat-pill-value">{uniqueCities}</div>
                </div>
              </div>
            )}
            {salaryKey && (
              <div className="stat-pill">
                <span className="stat-pill-icon">💰</span>
                <div>
                  <div className="stat-pill-label">Avg. Salary</div>
                  <div className="stat-pill-value">${avgSalary.toLocaleString()}</div>
                </div>
              </div>
            )}
            <div className="stat-pill">
              <span className="stat-pill-icon">🔎</span>
              <div>
                <div className="stat-pill-label">Filtered</div>
                <div className="stat-pill-value">{filtered.length}</div>
              </div>
            </div>
          </div>
        )}

        {/* Table */}
        {tableData.length === 0 ? (
          <div className="empty-state">✦ No data available ✦</div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: '44px' }}>#</th>
                  {columns.map(col => (
                    <th key={col} onClick={() => handleSort(col)}>
                      {col.replace(/_/g, ' ')}<SortIcon field={col} />
                    </th>
                  ))}
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row, i) => (
                  <tr
                    key={i}
                    className="table-row"
                    onClick={() => navigate('/details', { state: { row } })}
                  >
                    <td><span className="row-num">{i + 1}</span></td>
                    {columns.map(col => (
                      <td key={col}>{row[col] ?? '—'}</td>
                    ))}
                    <td>
                      <button
                        className="btn-view"
                        onClick={e => { e.stopPropagation(); navigate('/details', { state: { row } }); }}
                      >
                        View →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
