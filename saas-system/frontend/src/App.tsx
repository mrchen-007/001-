import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardLayout } from './layouts/DashboardLayout';
import { OverviewPage } from './pages/dashboard/OverviewPage';
import { ProjectsPage } from './pages/dashboard/ProjectsPage';
import { ContractsPage } from './pages/dashboard/ContractsPage';
import { AIAssistantPage } from './pages/dashboard/AIAssistantPage';
import SubscriptionPage from './pages/dashboard/SubscriptionPage';
import { CostManagementPage } from './pages/dashboard/CostManagementPage';
import { CostEstimatePage } from './pages/dashboard/CostEstimatePage';
import { ContractPricePage } from './pages/dashboard/ContractPricePage';
import { ProcessControlPage } from './pages/dashboard/ProcessControlPage';
import { FinalSettlementPage } from './pages/dashboard/FinalSettlementPage';

// 受保护路由组件
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

// 公开路由组件（已登录用户重定向到dashboard）
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  return !isAuthenticated ? <>{children}</> : <Navigate to="/dashboard" replace />;
}

function App() {
  return (
    <Routes>
      {/* 公开页面 */}
      <Route path="/" element={<LandingPage />} />
      
      {/* 认证页面 */}
      <Route path="/login" element={
        <PublicRoute>
          <LoginPage />
        </PublicRoute>
      } />
      <Route path="/register" element={
        <PublicRoute>
          <RegisterPage />
        </PublicRoute>
      } />
      
      {/* Dashboard（需要登录） */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        <Route index element={<OverviewPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="contracts" element={<ContractsPage />} />
        <Route path="ai-assistant" element={<AIAssistantPage />} />
        <Route path="subscription" element={<SubscriptionPage />} />
        
        {/* 造价成本管理模块 */}
        <Route path="cost" element={<CostManagementPage />} />
        <Route path="cost/estimate" element={<CostEstimatePage />} />
        <Route path="cost/contract" element={<ContractPricePage />} />
        <Route path="cost/process" element={<ProcessControlPage />} />
        <Route path="cost/settlement" element={<FinalSettlementPage />} />
      </Route>
      
      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
