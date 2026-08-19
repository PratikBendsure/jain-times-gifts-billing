// src/hooks/useProducts.js
import { useState, useEffect, useCallback } from 'react';
import {
  getAllProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  updateStock,
  searchProducts,
  getLowStockProducts,
} from '../services/database/productService';
import toast from 'react-hot-toast';

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllProducts();
      setProducts(data);
      setError(null);
    } catch (err) {
      setError(err.message);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleAddProduct = async (productData) => {
    try {
      const newProduct = await addProduct(productData);
      setProducts((prev) => [newProduct, ...prev]);
      toast.success(`Product "${newProduct.name}" added successfully`);
      return newProduct;
    } catch (err) {
      toast.error(err.message || 'Failed to add product');
      throw err;
    }
  };

  const handleUpdateProduct = async (id, updates) => {
    try {
      const updated = await updateProduct(id, updates);
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      toast.success('Product updated successfully');
      return updated;
    } catch (err) {
      toast.error(err.message || 'Failed to update product');
      throw err;
    }
  };

  const handleDeleteProduct = async (id, name) => {
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast.success(`Product "${name || 'item'}" deleted`);
    } catch (err) {
      toast.error(err.message || 'Failed to delete product');
      throw err;
    }
  };

  const handleAdjustStock = async (id, quantityChange) => {
    try {
      const updated = await updateStock(id, quantityChange);
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      toast.success(`Stock updated. Current: ${updated.stock}`);
      return updated;
    } catch (err) {
      toast.error(err.message || 'Failed to adjust stock');
      throw err;
    }
  };

  return {
    products,
    loading,
    error,
    refreshProducts: fetchProducts,
    addProduct: handleAddProduct,
    updateProduct: handleUpdateProduct,
    deleteProduct: handleDeleteProduct,
    adjustStock: handleAdjustStock,
  };
}
