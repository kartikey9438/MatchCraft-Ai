// Central API configuration
// In development: uses localhost:5000
// In production (Render/Vercel): uses VITE_API_URL environment variable
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default API_URL;
