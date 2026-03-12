import axios from 'axios';

// Ensure the IP address matches the current machine's IP running the backend
const API_BASE_URL = `${process.env.EXPO_PUBLIC_API_URL}/api/buses`;
console.log("Axios API_BASE_URL evaluates to:", API_BASE_URL);

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
});

export const getAllBuses = async () => {
    try {
        const response = await api.get('/');
        return response.data;
    } catch (error) {
        console.error('Error fetching all buses:', error.message);
        throw error;
    }
};

export const getBusDetails = async (busNumber) => {
    try {
        const response = await api.get(`/${busNumber}`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching details for bus ${busNumber}:`, error.message);
        throw error;
    }
};

export const updateCrowdStatus = async (busNumber, headCount, crowdLevel) => {
    try {
        const response = await axios.post(`${process.env.EXPO_PUBLIC_API_URL}/api/crowd-update`, {
            busNo: busNumber,
            headCount,
            crowdLevel
        });
        return response.data;
    } catch (error) {
        console.error('Error updating crowd status:', error.message);
        throw error;
    }
};

export const searchBus = async (busNumber) => {
    try {
        const response = await api.get(`/search`, { params: { query: busNumber } });
        return response.data;
    } catch (error) {
        console.error(`Error searching for bus ${busNumber}:`, error.message);
        throw error;
    }
};

export default {
    getAllBuses,
    getBusDetails,
    updateCrowdStatus,
    searchBus,
};
