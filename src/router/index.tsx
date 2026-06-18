import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Login } from '@/pages/Login';
import { Dashboard } from '@/pages/Dashboard';
import { ElderList } from '@/pages/elders/ElderList';
import { ElderDetail } from '@/pages/elders/ElderDetail';
import { ElderForm } from '@/pages/elders/ElderForm';
import { Checkin } from '@/pages/Checkin';
import { CareRecordList } from '@/pages/care-records/CareRecordList';
import { CareRecordForm } from '@/pages/care-records/CareRecordForm';
import { HealthAlerts } from '@/pages/HealthAlerts';
import { Activities } from '@/pages/Activities';
import { BillList, BillDetail } from '@/pages/bills';
import { FamilyHome } from '@/pages/family/FamilyHome';
import { FamilyRecords } from '@/pages/family/FamilyRecords';
import { FamilyActivities } from '@/pages/family/FamilyActivities';
import { FamilyBills } from '@/pages/family/FamilyBills';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/"
          element={
            <Layout>
              <Dashboard />
            </Layout>
          }
        />

        <Route
          path="/elders"
          element={
            <Layout>
              <ElderList />
            </Layout>
          }
        />
        <Route
          path="/elders/new"
          element={
            <Layout>
              <ElderForm />
            </Layout>
          }
        />
        <Route
          path="/elders/:id"
          element={
            <Layout>
              <ElderDetail />
            </Layout>
          }
        />

        <Route
          path="/checkin"
          element={
            <Layout>
              <Checkin />
            </Layout>
          }
        />

        <Route
          path="/care-records"
          element={
            <Layout>
              <CareRecordList />
            </Layout>
          }
        />
        <Route
          path="/care-records/new"
          element={
            <Layout>
              <CareRecordForm />
            </Layout>
          }
        />

        <Route
          path="/health-alerts"
          element={
            <Layout>
              <HealthAlerts />
            </Layout>
          }
        />

        <Route
          path="/activities"
          element={
            <Layout>
              <Activities />
            </Layout>
          }
        />

        <Route
          path="/bills"
          element={
            <Layout>
              <BillList />
            </Layout>
          }
        />
        <Route
          path="/bills/:id"
          element={
            <Layout>
              <BillDetail />
            </Layout>
          }
        />

        <Route
          path="/family"
          element={
            <Layout>
              <FamilyHome />
            </Layout>
          }
        />
        <Route
          path="/family/records"
          element={
            <Layout>
              <FamilyRecords />
            </Layout>
          }
        />
        <Route
          path="/family/activities"
          element={
            <Layout>
              <FamilyActivities />
            </Layout>
          }
        />
        <Route
          path="/family/bills"
          element={
            <Layout>
              <FamilyBills />
            </Layout>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
