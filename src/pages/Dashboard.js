import React, { useState } from "react";
import ProductList from "../components/Product/ProductList";
import ProductForm from "../components/Product/ProductForm";

const Dashboard = () => {
  const [showAddForm, setShowAddForm] = useState(false);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Product Management</h1>
        <button onClick={() => setShowAddForm(true)} className="btn-primary">
          Add New Product
        </button>
      </div>

      <ProductList />

      {showAddForm && (
        <ProductForm
          onSave={() => {
            setShowAddForm(false);
            window.location.reload();
          }}
          onCancel={() => setShowAddForm(false)}
        />
      )}
    </div>
  );
};

export default Dashboard;
