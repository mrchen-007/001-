import React, { useState } from 'react';
import { Card, Button, InputNumber, Table } from 'antd';

const CostCalculator = ({ items }) => {
  const [rates, setRates] = useState({
    labor: 0,
    material: 0,
    management: 0.1 // 默认管理费10%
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

  const columns = [
    {
      title: '费用项目',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '金额(元)',
      dataIndex: 'value',
      key: 'value',
    }
  ];

  const data = [
    { name: '直接费小计', value: totals.subtotal.toFixed(2) },
    { name: '人工费', value: totals.laborCost.toFixed(2) },
    { name: '材料费', value: totals.materialCost.toFixed(2) },
    { name: '管理费', value: totals.managementFee.toFixed(2) },
    { name: '合计', value: totals.total.toFixed(2) }
  ];

  return (
    <Card title="造价计算" className="cost-calculator">
      <div className="rate-controls">
        <label>人工费率: </label>
        <InputNumber 
          min={0} 
          max={1} 
          step={0.01} 
          value={rates.labor} 
          onChange={value => setRates({...rates, labor: value})}
        />
        
        <label>材料费率: </label>
        <InputNumber 
          min={0} 
          max={1} 
          step={0.01} 
          value={rates.material} 
          onChange={value => setRates({...rates, material: value})}
        />
      </div>
      
      <Table 
        columns={columns} 
        dataSource={data} 
        pagination={false}
        rowKey="name"
      />
    </Card>
  );
};

export default CostCalculator;