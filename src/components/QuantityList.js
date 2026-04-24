import React, { useState } from 'react';
import { Table, Button, Input, InputNumber } from 'antd';

const QuantityList = () => {
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState({
    name: '',
    unit: '',
    quantity: 0,
    unitPrice: 0
  });

  const columns = [
    {
      title: '项目名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '单位',
      dataIndex: 'unit',
      key: 'unit',
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
    },
    {
      title: '单价(元)',
      dataIndex: 'unitPrice',
      key: 'unitPrice',
    },
    {
      title: '合价(元)',
      key: 'totalPrice',
      render: (_, record) => record.quantity * record.unitPrice,
    }
  ];

  const handleAddItem = () => {
    setItems([...items, { ...newItem, key: Date.now() }]);
    setNewItem({ name: '', unit: '', quantity: 0, unitPrice: 0 });
  };

  return (
    <div className="quantity-list">
      <div className="add-item-form">
        <Input
          placeholder="项目名称"
          value={newItem.name}
          onChange={(e) => setNewItem({...newItem, name: e.target.value})}
        />
        <Input
          placeholder="单位"
          value={newItem.unit}
          onChange={(e) => setNewItem({...newItem, unit: e.target.value})}
        />
        <InputNumber
          placeholder="数量"
          value={newItem.quantity}
          onChange={(value) => setNewItem({...newItem, quantity: value})}
        />
        <InputNumber
          placeholder="单价"
          value={newItem.unitPrice}
          onChange={(value) => setNewItem({...newItem, unitPrice: value})}
        />
        <Button type="primary" onClick={handleAddItem}>添加项目</Button>
      </div>
      <Table 
        columns={columns} 
        dataSource={items} 
        pagination={false}
      />
    </div>
  );
};

export default QuantityList;