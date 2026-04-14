import axios from './instance';

const customerServiceJobService = {
    /**
     * Create a new service job
     */
    createJob: async (data) => {
        try {
            const response = await axios.post('/customer-service-jobs', data);
            return response.data;
        } catch (error) {
            throw new Error(error.response?.data?.message || 'Failed to create service job');
        }
    },

    /**
     * Get all service jobs with filters
     */
    getJobs: async (params = {}) => {
        try {
            const response = await axios.get('/customer-service-jobs', { params });
            return response.data;
        } catch (error) {
            throw new Error(error.response?.data?.message || 'Failed to fetch service jobs');
        }
    },

    /**
     * Get service job by ID
     */
    getJobById: async (id) => {
        try {
            const response = await axios.get(`/customer-service-jobs/${id}`);
            return response.data;
        } catch (error) {
            throw new Error(error.response?.data?.message || 'Failed to fetch service job');
        }
    },

    /**
     * Update service job
     */
    updateJob: async (id, data) => {
        try {
            const response = await axios.put(`/customer-service-jobs/${id}`, data);
            return response.data;
        } catch (error) {
            throw new Error(error.response?.data?.message || 'Failed to update service job');
        }
    },

    /**
     * Update status only
     */
    updateStatus: async (id, jobStatus) => {
        try {
            const response = await axios.patch(`/customer-service-jobs/${id}/status`, { jobStatus });
            return response.data;
        } catch (error) {
            throw new Error(error.response?.data?.message || 'Failed to update job status');
        }
    },

    /**
     * Approve a service job
     */
    approveJob: async (id) => {
        try {
            const response = await axios.patch(`/customer-service-jobs/${id}/approve`);
            return response.data;
        } catch (error) {
            throw new Error(error.response?.data?.message || 'Failed to approve job');
        }
    },

    /**
     * Delete service job
     */
    deleteJob: async (id) => {
        try {
            const response = await axios.delete(`/customer-service-jobs/${id}`);
            return response.data;
        } catch (error) {
            throw new Error(error.response?.data?.message || 'Failed to delete service job');
        }
    },

    /**
     * Get service job stats
     */
    getJobStats: async () => {
        try {
            const response = await axios.get('/customer-service-jobs/stats');
            return response.data;
        } catch (error) {
            throw new Error(error.response?.data?.message || 'Failed to fetch analytics');
        }
    },

    /**
     * Get jobs for a specific customer
     */
    getCustomerJobs: async (customerId) => {
        try {
            const response = await axios.get(`/customer-service-jobs/customer/${customerId}`);
            return response.data;
        } catch (error) {
            throw new Error(error.response?.data?.message || 'Failed to fetch customer jobs');
        }
    }
};

export default customerServiceJobService;
