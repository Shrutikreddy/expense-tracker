import React from 'react';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const PieChart = ({ categoryData }) => {
  if (!categoryData || categoryData.length === 0) {
    return (
      <div className="card shadow p-5 text-center bg-light">
        <h5 className="text-muted">No expenses added yet</h5>
        <p className="text-muted">Add expenses in different categories to see the distribution!</p>
      </div>
    );
  }

  const data = {
    labels: categoryData.map(item => item._id),
    datasets: [
      {
        data: categoryData.map(item => item.total),
        backgroundColor: [
          '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
          '#9966FF', '#FF9F40', '#C9CBCF', '#FF6347',
          '#66BB6A', '#AB47BC'
        ],
        hoverOffset: 30,
        borderWidth: 3,
        borderColor: '#fff',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false, // Important: allows custom height
    plugins: {
      legend: {
        position: 'bottom',
        labels: { font: { size: 14 }, padding: 20 }
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const label = context.label || '';
            const value = context.parsed;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ₹${value} (${percentage}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="card shadow p-4 bg-white" style={{ height: '500px' }}> {/* Fixed height for container */}
      <h4 className="text-center mb-4 fw-bold text-primary">
        Expense Distribution by Category
      </h4>
      <div style={{ height: '400px' }}> {/* Inner div with height */}
        <Pie data={data} options={options} />
      </div>
    </div>
  );
};

export default PieChart;