import React, { useState } from 'react';
import { Database, Key, HelpCircle, HardDrive, List, FileCode } from 'lucide-react';

export default function DatabaseExplorer({ mockUsers = [] }) {
  const [selectedTable, setSelectedTable] = useState('users');
  const [explorerMode, setExplorerMode] = useState('schema'); // 'schema' | 'rows'

  const tables = {
    users: {
      name: 'users',
      desc: 'Global authentication and role registry.',
      columns: [
        { name: 'id', type: 'UUID', key: 'PK', desc: 'Primary key generator' },
        { name: 'email', type: 'VARCHAR(255)', key: 'UNIQUE', desc: 'Auth credential' },
        { name: 'phone_number', type: 'VARCHAR(20)', key: 'UNIQUE', desc: 'SMS OTP dispatch vector' },
        { name: 'role', type: 'VARCHAR(50)', key: 'CHECK', desc: "customer, driver, or admin" },
        { name: 'is_active', type: 'BOOLEAN', key: 'DEFAULT', desc: 'Toggle status' },
        { name: 'created_at', type: 'TIMESTAMP', key: '', desc: 'Record creation timestamp' }
      ]
    },
    organizations: {
      name: 'organizations',
      desc: 'Registry for driver Groups and corporate Enterprises.',
      columns: [
        { name: 'id', type: 'UUID', key: 'PK', desc: 'Primary key' },
        { name: 'name', type: 'VARCHAR(255)', key: '', desc: 'Legal business name' },
        { name: 'org_type', type: 'VARCHAR(50)', key: 'CHECK', desc: "group or enterprise" },
        { name: 'admin_id', type: 'UUID', key: 'FK', desc: 'Links to users.id' },
        { name: 'verification_status', type: 'VARCHAR(50)', key: 'DEFAULT', desc: "pending, approved, rejected" },
        { name: 'cac_number', type: 'VARCHAR(100)', key: '', desc: 'Corporate registry number' },
        { name: 'tax_id', type: 'VARCHAR(100)', key: '', desc: 'Enterprise taxation code' }
      ]
    },
    driver_profiles: {
      name: 'driver_profiles',
      desc: 'Extends user registry with spatial telemetry and vehicles.',
      columns: [
        { name: 'id', type: 'UUID', key: 'PK', desc: 'Primary key' },
        { name: 'user_id', type: 'UUID', key: 'FK', desc: 'Links to users.id (ON DELETE CASCADE)' },
        { name: 'vehicle_type', type: 'VARCHAR(50)', key: 'CHECK', desc: "bike, car, van, truck" },
        { name: 'license_number', type: 'VARCHAR(100)', key: '', desc: 'Driver permit registration' },
        { name: 'current_status', type: 'VARCHAR(50)', key: 'DEFAULT', desc: "offline, online, engaged" },
        { name: 'last_known_location', type: 'GEOMETRY(Point, 4326)', key: 'GIST', desc: 'PostGIS spatial vector index point' },
        { name: 'updated_at', type: 'TIMESTAMP', key: '', desc: 'Auto telemetry tick timestamp' }
      ]
    },
    deliveries: {
      name: 'deliveries',
      desc: 'The transactional double-entry ledger & status index.',
      columns: [
        { name: 'id', type: 'UUID', key: 'PK', desc: 'Primary key' },
        { name: 'customer_id', type: 'UUID', key: 'FK', desc: 'Links to users.id' },
        { name: 'assigned_driver_id', type: 'UUID', key: 'FK', desc: 'Links to driver_profiles.id' },
        { name: 'pickup_location', type: 'GEOMETRY(Point, 4326)', key: 'SPATIAL', desc: 'Origin vector' },
        { name: 'dropoff_location', type: 'GEOMETRY(Point, 4326)', key: 'SPATIAL', desc: 'Destination vector' },
        { name: 'package_type', type: 'VARCHAR(100)', key: '', desc: 'Cargo description' },
        { name: 'initial_customer_price', type: 'NUMERIC(12,2)', key: '', desc: 'Starting bid' },
        { name: 'final_negotiated_price', type: 'NUMERIC(12,2)', key: '', desc: 'Settled contract amount' },
        { name: 'delivery_status', type: 'VARCHAR(50)', key: 'CHECK', desc: "pending_matching, negotiating, accepted, in_transit, completed, cancelled" },
        { name: 'pickup_otp', type: 'VARCHAR(6)', key: '', desc: 'Secure 4-digit code for origin custody transfer' },
        { name: 'dropoff_otp', type: 'VARCHAR(6)', key: '', desc: 'Secure 4-digit code for final release' },
        { name: 'proof_of_delivery_url', type: 'VARCHAR(512)', key: '', desc: 'PoD image object store URL' }
      ]
    }
  };

  // Get table rows dynamic content
  const getTableRows = () => {
    switch (selectedTable) {
      case 'users':
        return mockUsers.map(u => ({
          id: u.id,
          email: u.email,
          phone_number: u.phone,
          role: u.role,
          is_active: u.is_active ? 'TRUE' : 'FALSE',
          created_at: u.created_at ? u.created_at.slice(0, 16).replace('T', ' ') : '2026-06-14 22:00'
        }));
      case 'driver_profiles':
        return mockUsers
          .filter(u => u.role === 'driver')
          .map(u => ({
            id: u.id.replace('usr', 'drv'),
            user_id: u.id,
            vehicle_type: u.profile?.vehicle_type || 'van',
            license_number: u.profile?.license_number || 'DL-92019',
            current_status: u.profile?.current_status || 'online',
            last_known_location: 'POINT(6.524 3.379)',
            updated_at: '2026-06-14 22:08'
          }));
      case 'organizations':
        return mockUsers
          .filter(u => u.role === 'group_admin' || u.role === 'dispatcher')
          .map(u => ({
            id: u.id.replace('usr', 'org'),
            name: u.profile?.org_name || u.profile?.enterprise_name || 'Express Fleet LLC',
            org_type: u.profile?.org_type || (u.role === 'dispatcher' ? 'enterprise' : 'group'),
            admin_id: u.id,
            verification_status: u.profile?.verification_status || 'approved',
            cac_number: u.profile?.cac_number || 'CAC-30192',
            tax_id: u.profile?.tax_id || 'TAX-00129'
          }));
      case 'deliveries':
        return [
          { id: 'del_0918', customer_id: 'usr_001', assigned_driver_id: 'usr_002', package_type: 'Medical Supplies', initial_customer_price: '40.00', final_negotiated_price: '55.00', delivery_status: 'completed', pickup_otp: '4912', dropoff_otp: '7832' },
          { id: 'del_1092', customer_id: 'usr_001', assigned_driver_id: 'NULL', package_type: 'Glass Ware (Fragile)', initial_customer_price: '30.00', final_negotiated_price: 'NULL', delivery_status: 'pending_matching', pickup_otp: '1092', dropoff_otp: '8839' }
        ];
      default:
        return [];
    }
  };

  const currentRows = getTableRows();

  return (
    <section id="schemas" style={{ marginBottom: '80px' }}>
      <div className="section-title-wrap">
        <span className="section-tag">High-Level Storage Architecture</span>
        <h2 className="section-title">Postgres + PostGIS Database Blueprint</h2>
        <p className="section-subtitle">
          The operational data structures leverage Spatial GIST indexing for high-frequency proximity queries, protecting transactional pipelines.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2.8fr', gap: '32px' }}>
        {/* Table Selector */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {Object.keys(tables).map((tableName) => {
            const table = tables[tableName];
            const isActive = selectedTable === tableName;
            return (
              <button 
                key={tableName}
                onClick={() => {
                  setSelectedTable(tableName);
                  // Retain explorerMode
                }}
                className="sim-step-tab"
                style={{ 
                  borderColor: isActive ? 'var(--color-secondary)' : 'rgba(255,255,255,0.04)',
                  background: isActive ? 'rgba(139, 92, 246, 0.08)' : 'rgba(255,255,255,0.02)'
                }}
              >
                <div className="sim-step-num" style={{ background: isActive ? 'var(--color-secondary)' : 'rgba(255,255,255,0.08)' }}>
                  <Database size={12} />
                </div>
                <div>
                  <div className="sim-step-title" style={{ fontFamily: 'monospace' }}>{table.name}</div>
                  <div className="sim-step-desc" style={{ fontSize: '12px' }}>{table.desc.slice(0, 45)}...</div>
                </div>
              </button>
            );
          })}

          {/* Spatial Index Callout */}
          <div className="glass-card" style={{ marginTop: '16px', border: '1px solid rgba(16,185,129,0.2)', background: 'rgba(16,185,129,0.02)', padding: '16px' }}>
            <h4 style={{ fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-success)', marginBottom: '8px' }}>
              <HardDrive size={14} /> Geospatial GIST Optimization
            </h4>
            <p style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
              `CREATE INDEX idx_drivers_loc ON driver_profiles USING gist (last_known_location);`
              <br/><br/>
              Prevents heavy table scans during radial queries. Calculates distance vectors instantly in SQL.
            </p>
          </div>
        </div>

        {/* Schema Column / Live Rows Explorer */}
        <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: '420px' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '16px', marginBottom: '20px' }}>
              <div>
                <h3 style={{ fontSize: '20px', fontFamily: 'monospace', color: 'var(--color-secondary)' }}>
                  TABLE {tables[selectedTable].name}
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  {tables[selectedTable].desc}
                </p>
              </div>

              {/* View Switcher: Schema Definition vs Live Mock Data */}
              <div style={{ display: 'flex', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '2px' }}>
                <button 
                  style={{ 
                    border: 'none', 
                    background: explorerMode === 'schema' ? 'rgba(255,255,255,0.06)' : 'none',
                    color: explorerMode === 'schema' ? '#fff' : 'var(--text-muted)',
                    padding: '6px 12px',
                    fontSize: '12px',
                    fontFamily: 'var(--font-title)',
                    fontWeight: '600',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    transition: 'var(--transition-smooth)'
                  }}
                  onClick={() => setExplorerMode('schema')}
                >
                  <FileCode size={12} /> Schema Columns
                </button>
                <button 
                  style={{ 
                    border: 'none', 
                    background: explorerMode === 'rows' ? 'rgba(255,255,255,0.06)' : 'none',
                    color: explorerMode === 'rows' ? '#fff' : 'var(--text-muted)',
                    padding: '6px 12px',
                    fontSize: '12px',
                    fontFamily: 'var(--font-title)',
                    fontWeight: '600',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    transition: 'var(--transition-smooth)'
                  }}
                  onClick={() => setExplorerMode('rows')}
                >
                  <List size={12} /> Live Rows ({currentRows.length})
                </button>
              </div>
            </div>

            {/* SCHEMA BLUEPRINT COLUMNS VIEW */}
            {explorerMode === 'schema' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1.5fr 0.8fr 2.2fr', fontSize: '12px', fontWeight: 'bold', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-light)', paddingBottom: '8px', paddingLeft: '8px' }}>
                  <span>COLUMN</span>
                  <span>DATA TYPE</span>
                  <span>KEY / INDEX</span>
                  <span>DESCRIPTION</span>
                </div>

                {tables[selectedTable].columns.map((col, idx) => (
                  <div 
                    key={idx}
                    style={{ 
                      display: 'grid', 
                      gridTemplateColumns: '1.5fr 1.5fr 0.8fr 2.2fr', 
                      fontSize: '12px', 
                      padding: '8px', 
                      background: idx % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'none',
                      borderRadius: '4px',
                      fontFamily: 'monospace'
                    }}
                  >
                    <span style={{ 
                      fontWeight: col.key === 'PK' ? 'bold' : 'normal',
                      color: col.key === 'PK' ? 'var(--color-warning)' : col.key === 'FK' ? 'var(--color-primary)' : 'var(--text-main)' 
                    }}>
                      {col.name}
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>{col.type}</span>
                    <span style={{ 
                      color: col.key === 'PK' ? 'var(--color-warning)' : col.key === 'FK' ? 'var(--color-primary)' : col.key === 'GIST' || col.key === 'SPATIAL' ? 'var(--color-success)' : 'var(--text-dim)',
                      fontWeight: col.key ? 'bold' : 'normal'
                    }}>
                      {col.key || '-'}
                    </span>
                    <span style={{ fontFamily: 'var(--font-body)', color: 'var(--text-muted)' }}>
                      {col.desc}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* LIVE DATA ROWS VIEW */}
            {explorerMode === 'rows' && (
              <div style={{ overflowX: 'auto' }}>
                {currentRows.length === 0 ? (
                  <div style={{ border: '1px dashed var(--border-light)', padding: '32px', textAlign: 'center', color: 'var(--text-dim)', borderRadius: '8px', fontSize: '14px' }}>
                    No rows currently registered. Sign up to populate records!
                  </div>
                ) : (
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', textAlign: 'left', fontFamily: 'monospace' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-muted)' }}>
                        {Object.keys(currentRows[0]).map((header) => (
                          <th key={header} style={{ padding: '10px 8px', fontWeight: 'bold' }}>{header.toUpperCase()}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {currentRows.map((row, idx) => (
                        <tr 
                          key={idx} 
                          style={{ 
                            borderBottom: '1px solid rgba(255,255,255,0.03)', 
                            background: idx % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'none',
                            transition: 'var(--transition-smooth)'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                          onMouseLeave={(e) => e.currentTarget.style.background = idx % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'none'}
                        >
                          {Object.keys(row).map((key) => {
                            const val = row[key];
                            const isStatus = key.includes('status') || key === 'is_active' || key === 'verification_status';
                            let valColor = 'var(--text-main)';
                            if (isStatus) {
                              if (val === 'online' || val === 'TRUE' || val === 'completed' || val === 'approved') valColor = 'var(--color-success)';
                              else if (val === 'offline' || val === 'FALSE' || val === 'pending') valColor = 'var(--color-warning)';
                              else if (val === 'engaged') valColor = 'var(--color-secondary)';
                            } else if (key === 'role') {
                              if (val === 'customer') valColor = 'var(--color-primary)';
                              else if (val === 'driver') valColor = 'var(--color-success)';
                              else if (val === 'group_admin') valColor = 'var(--color-secondary)';
                              else if (val === 'dispatcher') valColor = 'var(--color-warning)';
                              else if (val === 'admin') valColor = 'var(--color-danger)';
                            }
                            return (
                              <td 
                                key={key} 
                                style={{ 
                                  padding: '10px 8px', 
                                  color: valColor,
                                  whiteSpace: 'nowrap',
                                  textOverflow: 'ellipsis',
                                  maxWidth: '120px',
                                  overflow: 'hidden'
                                }}
                                title={String(val)}
                              >
                                {String(val)}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>

          {explorerMode === 'schema' ? (
            <div style={{ marginTop: '24px', borderTop: '1px solid var(--border-light)', paddingTop: '16px', display: 'flex', gap: '8px', alignItems: 'center', fontSize: '11px', color: 'var(--text-dim)' }}>
              <Key size={12} style={{ color: 'var(--color-warning)' }} /> PK: Primary Key | 
              <Key size={12} style={{ color: 'var(--color-primary)' }} /> FK: Foreign Key Reference | 
              <HelpCircle size={12} style={{ color: 'var(--color-success)' }} /> GIST / SPATIAL: PostGIS Geospatial Index
            </div>
          ) : (
            <div style={{ marginTop: '24px', borderTop: '1px solid var(--border-light)', paddingTop: '16px', display: 'flex', gap: '8px', alignItems: 'center', fontSize: '11px', color: 'var(--text-dim)' }}>
              <span className="pulse-dot anim" style={{ width: '6px', height: '6px' }} /> Live rows reflect local React memory store simulating a PostgreSQL client.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
