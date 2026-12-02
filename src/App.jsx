import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import ErrorBoundary from './components/ErrorBoundary';
import { ToastProvider } from './components/ui/ToastProvider';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const DiseaseDetection = lazy(() => import('./pages/DiseaseDetection'));
const HealthyLeafDetection = lazy(() => import('./pages/HealthyLeafDetection'));
const CropCenter = lazy(() => import('./pages/CropCenter'));
const CropDetail = lazy(() => import('./pages/CropDetail'));
const SoilAnalysis = lazy(() => import('./pages/SoilAnalysis'));
const CropSuitability = lazy(() => import('./pages/CropSuitability'));
const SmartIrrigation = lazy(() => import('./pages/SmartIrrigation'));
const FertilizerAssistant = lazy(() => import('./pages/FertilizerAssistant'));
const FarmActivityPlanner = lazy(() => import('./pages/FarmActivityPlanner'));
const FarmAnalytics = lazy(() => import('./pages/FarmAnalytics'));
const ReportGenerator = lazy(() => import('./pages/ReportGenerator'));
const Settings = lazy(() => import('./pages/Settings'));

function PageLoader() {
  return (
    <div className="space-y-4 animate-pulse" aria-label="Loading page">
      <div className="h-8 w-56 bg-[#E2EAE4] rounded-xl" />
      <div className="h-4 w-80 bg-[#E2EAE4] rounded-lg" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        <div className="h-36 bg-white border border-[#E2EAE4] rounded-2xl" />
        <div className="h-36 bg-white border border-[#E2EAE4] rounded-2xl" />
        <div className="h-36 bg-white border border-[#E2EAE4] rounded-2xl" />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <ErrorBoundary>
          <Routes>
          <Route element={<AppLayout />}>
            <Route
              path="/"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Dashboard />
                </Suspense>
              }
            />
            <Route
              path="/disease-detection"
              element={
                <Suspense fallback={<PageLoader />}>
                  <DiseaseDetection />
                </Suspense>
              }
            />
            <Route
              path="/healthy-leaf"
              element={
                <Suspense fallback={<PageLoader />}>
                  <HealthyLeafDetection />
                </Suspense>
              }
            />
            <Route
              path="/crops"
              element={
                <Suspense fallback={<PageLoader />}>
                  <CropCenter />
                </Suspense>
              }
            />
            <Route
              path="/crops/:cropId"
              element={
                <Suspense fallback={<PageLoader />}>
                  <CropDetail />
                </Suspense>
              }
            />
            <Route
              path="/soil-analysis"
              element={
                <Suspense fallback={<PageLoader />}>
                  <SoilAnalysis />
                </Suspense>
              }
            />
            <Route
              path="/crop-suitability"
              element={
                <Suspense fallback={<PageLoader />}>
                  <CropSuitability />
                </Suspense>
              }
            />
            <Route
              path="/irrigation"
              element={
                <Suspense fallback={<PageLoader />}>
                  <SmartIrrigation />
                </Suspense>
              }
            />
            <Route
              path="/fertilizer"
              element={
                <Suspense fallback={<PageLoader />}>
                  <FertilizerAssistant />
                </Suspense>
              }
            />
            <Route
              path="/activities"
              element={
                <Suspense fallback={<PageLoader />}>
                  <FarmActivityPlanner />
                </Suspense>
              }
            />
            <Route
              path="/analytics"
              element={
                <Suspense fallback={<PageLoader />}>
                  <FarmAnalytics />
                </Suspense>
              }
            />
            <Route
              path="/reports"
              element={
                <Suspense fallback={<PageLoader />}>
                  <ReportGenerator />
                </Suspense>
              }
            />
            <Route
              path="/settings"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Settings />
                </Suspense>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </ErrorBoundary>
    </BrowserRouter>
    </ToastProvider>
  );
}
