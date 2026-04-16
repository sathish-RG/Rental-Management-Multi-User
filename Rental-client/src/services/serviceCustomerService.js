import instance from './instance';

const serviceCustomerService = {
  // Create a new service customer
  createServiceCustomer: async (customerData) => {
    try {
      const response = await instance.post('/service-customers', customerData);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : new Error('Network error');
    }
  },

  // Get all service customers with filters
  getAllServiceCustomers: async (params = {}) => {
    try {
      const response = await instance.get('/service-customers', { params });
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : new Error('Network error');
    }
  },

  // Get service customer by ID
  getServiceCustomerById: async (id) => {
    try {
      const response = await instance.get(`/service-customers/${id}`);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : new Error('Network error');
    }
  },

  // Update service customer
  updateServiceCustomer: async (id, customerData) => {
    try {
      const response = await instance.put(`/service-customers/${id}`, customerData);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : new Error('Network error');
    }
  },

  // Delete service customer
  deleteServiceCustomer: async (id) => {
    try {
      const response = await instance.delete(`/service-customers/${id}`);
      return response.data;
    } catch (error) {
      throw error.response ? error.response.data : new Error('Network error');
    }
  }
};

export default serviceCustomerService;
