import { useState } from 'react';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';
import Header from './Header';
import Overview from './Overview';
import Projects from './Projects';
import FilesPage from './FilesPage';
import CodePage from './CodePage';
import Contracts from './Contracts';
import CostAnalysis from './CostAnalysis';
import Suppliers from './Suppliers';
import AIAssistant from './AIAssistant';
import CostEstimates from './CostEstimates';
import ContractCost from './ContractCost';
import ProcessCost from './ProcessCost';
import FinalSettlement from './FinalSettlement';

type TabType = 'overview' | 'projects' | 'files' | 'code' | 'contracts' | 'cost-analysis' | 'suppliers' | 'ai-assistant' | 'cost-estimates' | 'contract-cost' | 'process-cost' | 'settlement';

interface DashboardProps {
  onBack: () => void;
}

export default function Dashboard({ onBack }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <Overview />;
      case 'projects':
        return <Projects />;
      case 'files':
        return <FilesPage />;
      case 'code':
        return <CodePage />;
      case 'contracts':
        return <Contracts />;
      case 'cost-analysis':
        return <CostAnalysis />;
      case 'suppliers':
        return <Suppliers />;
      case 'ai-assistant':
        return <AIAssistant />;
      case 'cost-estimates':
        return <CostEstimates />;
      case 'contract-cost':
        return <ContractCost />;
      case 'process-cost':
        return <ProcessCost />;
      case 'settlement':
        return <FinalSettlement />;
      default:
        return <Overview />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <Sidebar 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        onBack={onBack}
      />
      <div className={`transition-all duration-300 ${isSidebarCollapsed ? 'ml-16' : 'ml-64'}`}>
        <Header />
        <main className="p-6">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {renderContent()}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
