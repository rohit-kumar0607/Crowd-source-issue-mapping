const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

class ApiService {
  static async CreateIssue(issueData) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/issues`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(issueData),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to create issue");
      }
      return data;
    } catch (error) {
      console.error("Error creating issue:", error);
      throw error;
    }
  }
  // Get all issues
  static async getAllIssues() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/issues`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch issues');
      }

      return data;
    } catch (error) {
      console.error('Error fetching issues:', error);
      throw error;
    }
  }

   // Get single issue
  static async getIssue(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/issues/${id}`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch issue');
      }

      return data;
    } catch (error) {
      console.error('Error fetching issue:', error);
      throw error;
    }
  }

  // Health check
  static async healthCheck() {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Health check failed:', error);
      throw error;
    }
  }
}

export default ApiService;
