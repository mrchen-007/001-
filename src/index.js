import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import QuantityList from './components/QuantityList';
import CostCalculator from './components/CostCalculator';
import ReportGenerator from './components/ReportGenerator';
import './index.css';

const App = () => {
  const [items, setItems] = useState([]);
  const [rates, setRates] = useState({
    labor: 0,
    material: 0,
    management: 0.1
  });

  const calculateTotal = () => {
    const subtotal = items.reduce((sum, item) => 
      sum + (item.quantity * item.unitPrice), 0);
    return {
      subtotal,
      laborCost: subtotal * rates.labor,
      materialCost: subtotal * rates.material,
      managementFee: subtotal * rates.management,
      total: subtotal * (1 + rates.labor + rates.material + rates.management)
    };
  };

  const totals = calculateTotal();

  return (
    <div className="app-container">
      <h1>工程造价系统</h1>
      <QuantityList 
        items={items}
        setItems={setItems}
      />
      <CostCalculator 
        items={items}
        rates={rates}
        setRates={setRates}
      />
      <ReportGenerator 
        items={items}
        totals={totals}
      />
    </div>
  );
};

ReactDOM.render(<App />, document.getElementById('root'));