import { Medicine } from '../types';

class MedicineService {
  private baseUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:3001/api';

  // Get all medicines with pagination and search
  async getMedicines(params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
  } = {}) {
    try {
      const queryParams = new URLSearchParams();
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (params.search) queryParams.append('search', params.search);
      if (params.category) queryParams.append('category', params.category);

      const response = await fetch(`${this.baseUrl}/medicines?${queryParams}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching medicines:', error);
      return {
        medicines: [],
        pagination: {
          page: 1,
          limit: 20,
          total: 0,
          pages: 0
        }
      };
    }
  }

  // Get medicine by ID
  async getMedicineById(id: string): Promise<Medicine | null> {
    try {
      const response = await fetch(`${this.baseUrl}/medicines/${id}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching medicine:', error);
      return null;
    }
  }

  // Purchase medicine
  async purchaseMedicine(data: {
    patientId: string;
    medicineId: string;
    quantity: number;
    prescriptionId?: string;
  }) {
    try {
      const response = await fetch(`${this.baseUrl}/medicines/purchase`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error purchasing medicine:', error);
      throw error;
    }
  }

  // Get patient's purchase history
  async getPatientPurchases(patientId: string) {
    try {
      const response = await fetch(`${this.baseUrl}/medicines/patient/${patientId}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error fetching purchase history:', error);
      return [];
    }
  }

  // Search medicines
  async searchMedicines(query: string): Promise<Medicine[]> {
    try {
      const response = await fetch(`${this.baseUrl}/medicines/search/${encodeURIComponent(query)}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error searching medicines:', error);
      return [];
    }
  }

  // Get medicine categories
  async getCategories(): Promise<string[]> {
    try {
      const response = await fetch(`${this.baseUrl}/medicines`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      const categories = [...new Set(result.medicines.map((med: any) => med.category))];
      return categories as string[];
    } catch (error) {
      console.error('Error fetching categories:', error);
      return ['Analgesic', 'Antibiotic', 'Supplement', 'Antacid', 'Antiplatelet', 'Antihistamine', 'Antidiabetic', 'NSAID'];
    }
  }
}

export const medicineService = new MedicineService();
