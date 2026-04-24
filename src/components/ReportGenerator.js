import React from 'react';
import { Button, Table } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';

const ReportGenerator = ({ items, totals }) => {
  const exportToPDF = () => {
    // TODO: 实现PDF导出功能
    alert('PDF导出功能将在后续实现');
  };

  const reportColumns = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      render: (_, __, index) => index + 1,
    },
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
      render: (_, record) => (record.quantity * record.unitPrice).toFixed(2),
    }
  ];

  const summaryColumns = [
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

  const summaryData = [
    { name: '直接费小计', value: totals.subtotal.toFixed(2) },
    { name: '总造价', value: totals.total.toFixed(2) }
  ];

  return (
    <div className="report-generator">
      <Button 
        type="primary" 
        icon={<DownloadOutlined />}
        onClick={exportToPDF}
      >
        导出PDF报表
      </Button>
      
      <h3>工程量清单</h3>
      <Table 
        columns={reportColumns} 
        dataSource={items}
        pagination={false}
        rowKey="key"
      />
      
      <h3>造价汇总</h3>
      <Table 
        columns={summaryColumns} 
        dataSource={summaryData}
        pagination={false}
        rowKey="name"
      />
    </div>
  );
};

export default ReportGenerator;