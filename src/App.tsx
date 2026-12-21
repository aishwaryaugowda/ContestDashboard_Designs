import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { PlantDashboard } from './features/plant/PlantDashboard';
import { ZoneDashboard } from './features/zone/ZoneDashboard';
import { MachineDashboard } from './features/machine/MachineDashboard';
import { AlertsDashboard } from './features/alerts/AlertsDashboard';
import { EnergyDashboard } from './features/energy/EnergyDashboard';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<Navigate to="/plant" replace />} />
          <Route path="/plant" element={<PlantDashboard />} />
          <Route path="/zone/:zoneId" element={<ZoneDashboard />} />
          <Route path="/machine/:machineId" element={<MachineDashboard />} />
          <Route path="/alerts" element={<AlertsDashboard />} />
          <Route path="/energy" element={<EnergyDashboard />} />
          <Route path="*" element={<Navigate to="/plant" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
};

export default App;
