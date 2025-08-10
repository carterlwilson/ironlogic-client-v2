import type { ApiResponse } from "@/types/api";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3002";

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  private getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('accessToken');
  }

  private setTokens(accessToken: string, refreshToken: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
  }

  private clearTokens(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const token = this.getAccessToken();
    
    const config: RequestInit = {
      headers: {
        "Content-Type": "application/json",
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        if (response.status >= 500) {
          throw new Error(`Server error (${response.status}). Please try again later.`);
        } else if (response.status === 401) {
          throw new Error("Authentication required. Please log in again.");
        } else if (response.status === 403) {
          throw new Error("Access denied. You don't have permission for this action.");
        } else {
          throw new Error(`Request failed with status ${response.status}`);
        }
      }

      const data: ApiResponse<T> = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || "Request failed");
      }

      return data.data;
    } catch (error: any) {
      console.error(`API request failed: ${endpoint}`, error);
      
      // Handle network errors (server unavailable)
      if (error.name === "TypeError" && error.message.includes("fetch")) {
        throw new Error("Unable to connect to the IronLogic API server. Please ensure the server is running and accessible.");
      }
      
      // Re-throw the error for the caller to handle
      throw error;
    }
  }

  // Authentication endpoints
  async login(email: string, password: string) {
    const response = await this.request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    // Store tokens if login successful
    if (response.success && response.tokens) {
      this.setTokens(response.tokens.accessToken, response.tokens.refreshToken);
    }

    return response;
  }

  async logout() {
    // Clear tokens on logout
    this.clearTokens();
    
    // Note: Server-side logout not needed for JWT (stateless)
    return { success: true };
  }

  async getCurrentUser() {
    return this.request("/api/auth/me");
  }

  async getMyGyms() {
    return this.request("/api/auth/my-gyms");
  }

  async selectGym(gymId: string) {
    return this.request(`/api/auth/select-gym/${gymId}`, {
      method: "POST",
    });
  }

  // Gym endpoints
  async getGym(gymId: string) {
    return this.request(`/api/gyms/${gymId}`);
  }

  async getGymMembers(gymId: string) {
    return this.request(`/api/gyms/${gymId}/members`);
  }

  async addGymMember(gymId: string, userId: string, role: string) {
    return this.request(`/api/gyms/${gymId}/members`, {
      method: "POST",
      body: JSON.stringify({ userId, role }),
    });
  }

  // Location endpoints
  async getGymLocations(gymId: string) {
    return this.request(`/api/gyms/${gymId}/locations`);
  }

  async createLocation(gymId: string, locationData: any) {
    return this.request(`/api/gyms/${gymId}/locations`, {
      method: "POST",
      body: JSON.stringify(locationData),
    });
  }

  async updateLocation(gymId: string, locationId: string, locationData: any) {
    return this.request(`/api/gyms/${gymId}/locations/${locationId}`, {
      method: "PUT",
      body: JSON.stringify(locationData),
    });
  }

  async deleteLocation(gymId: string, locationId: string) {
    return this.request(`/api/gyms/${gymId}/locations/${locationId}`, {
      method: "DELETE",
    });
  }

  // Activity Group endpoints
  async getActivityGroups() {
    return this.request("/api/activity-groups");
  }

  async createActivityGroup(groupData: any) {
    return this.request("/api/activity-groups", {
      method: "POST",
      body: JSON.stringify(groupData),
    });
  }

  async updateActivityGroup(groupId: string, groupData: any) {
    return this.request(`/api/activity-groups/${groupId}`, {
      method: "PUT",
      body: JSON.stringify(groupData),
    });
  }

  async deleteActivityGroup(groupId: string) {
    return this.request(`/api/activity-groups/${groupId}`, {
      method: "DELETE",
    });
  }

  // Activity Template endpoints
  async getActivityTemplates() {
    return this.request("/api/activity-templates");
  }

  async getActivityTemplatesByGroup(groupId: string) {
    return this.request(`/api/activity-templates/group/${groupId}`);
  }

  async createActivityTemplate(templateData: any) {
    return this.request("/api/activity-templates", {
      method: "POST",
      body: JSON.stringify(templateData),
    });
  }

  async updateActivityTemplate(templateId: string, templateData: any) {
    return this.request(`/api/activity-templates/${templateId}`, {
      method: "PUT",
      body: JSON.stringify(templateData),
    });
  }

  async deleteActivityTemplate(templateId: string) {
    return this.request(`/api/activity-templates/${templateId}`, {
      method: "DELETE",
    });
  }

  // Program endpoints
  async getGymPrograms(gymId: string, isTemplate?: boolean) {
    const query = isTemplate ? "?isTemplate=true" : "";
    return this.request(`/api/gyms/${gymId}/programs${query}`);
  }

  async getProgram(gymId: string, programId: string) {
    return this.request(`/api/gyms/${gymId}/programs/${programId}`);
  }

  async createProgram(gymId: string, programData: any) {
    return this.request(`/api/gyms/${gymId}/programs`, {
      method: "POST",
      body: JSON.stringify(programData),
    });
  }

  async updateProgram(gymId: string, programId: string, programData: any) {
    return this.request(`/api/gyms/${gymId}/programs/${programId}`, {
      method: "PUT",
      body: JSON.stringify(programData),
    });
  }

  async deleteProgram(gymId: string, programId: string) {
    return this.request(`/api/gyms/${gymId}/programs/${programId}`, {
      method: "DELETE",
    });
  }

  async assignProgram(gymId: string, templateId: string, clientId: string) {
    return this.request(`/api/gyms/${gymId}/programs/${templateId}/assign/${clientId}`, {
      method: "POST",
    });
  }

  // Client endpoints
  async getGymClients(gymId: string) {
    return this.request(`/api/gyms/${gymId}/clients`);
  }

  async getClient(gymId: string, clientId: string) {
    return this.request(`/api/gyms/${gymId}/clients/${clientId}`);
  }

  async createClient(gymId: string, clientData: any) {
    return this.request(`/api/gyms/${gymId}/clients`, {
      method: "POST",
      body: JSON.stringify(clientData),
    });
  }

  async updateClient(gymId: string, clientId: string, clientData: any) {
    return this.request(`/api/gyms/${gymId}/clients/${clientId}`, {
      method: "PUT",
      body: JSON.stringify(clientData),
    });
  }

  async deleteClient(gymId: string, clientId: string) {
    return this.request(`/api/gyms/${gymId}/clients/${clientId}`, {
      method: "DELETE",
    });
  }

  // Client Progression endpoints
  async getClientProgress(gymId: string, clientId: string) {
    return this.request(`/api/gyms/${gymId}/clients/${clientId}/progress`);
  }

  async advanceClientProgress(gymId: string, clientId: string, progressData: { blocks?: number; weeks?: number }) {
    return this.request(`/api/gyms/${gymId}/clients/${clientId}/progress/advance`, {
      method: "POST",
      body: JSON.stringify(progressData),
    });
  }

  async resetClientProgress(gymId: string, clientId: string, progressData: { block?: number; week?: number }) {
    return this.request(`/api/gyms/${gymId}/clients/${clientId}/progress/reset`, {
      method: "POST",
      body: JSON.stringify(progressData),
    });
  }

  async bulkAdvanceClients(gymId: string, progressData: { blocks?: number; weeks?: number }) {
    return this.request(`/api/gyms/${gymId}/clients/progress/advance-all`, {
      method: "POST",
      body: JSON.stringify(progressData),
    });
  }

  // Client Benchmark endpoints
  async getClientBenchmarks(gymId: string, clientId: string) {
    return this.request(`/api/gyms/${gymId}/clients/${clientId}/benchmarks`);
  }

  async createClientBenchmark(gymId: string, clientId: string, benchmarkData: any) {
    return this.request(`/api/gyms/${gymId}/clients/${clientId}/benchmarks`, {
      method: "POST",
      body: JSON.stringify(benchmarkData),
    });
  }

  async updateClientBenchmark(gymId: string, clientId: string, benchmarkId: string, benchmarkData: any) {
    return this.request(`/api/gyms/${gymId}/clients/${clientId}/benchmarks/${benchmarkId}`, {
      method: "PUT",
      body: JSON.stringify(benchmarkData),
    });
  }

  async deleteClientBenchmark(gymId: string, clientId: string, benchmarkId: string) {
    return this.request(`/api/gyms/${gymId}/clients/${clientId}/benchmarks/${benchmarkId}`, {
      method: "DELETE",
    });
  }

  // Schedule endpoints
  async getLocationSchedules(gymId: string, locationId: string, params?: { isTemplate?: boolean }) {
    const query = params ? `?${new URLSearchParams({ 
      ...(params.isTemplate !== undefined && { isTemplate: params.isTemplate.toString() })
    })}` : '';
    return this.request(`/api/gyms/${gymId}/locations/${locationId}/schedules${query}`);
  }

  async createSchedule(gymId: string, locationId: string, scheduleData: any) {
    return this.request(`/api/gyms/${gymId}/locations/${locationId}/schedules`, {
      method: "POST",
      body: JSON.stringify(scheduleData),
    });
  }

  async enrollInClass(gymId: string, locationId: string, scheduleId: string, enrollmentData: any) {
    return this.request(`/api/gyms/${gymId}/locations/${locationId}/schedules/${scheduleId}/enroll`, {
      method: "POST",
      body: JSON.stringify(enrollmentData),
    });
  }

  async unenrollFromClass(gymId: string, locationId: string, scheduleId: string, enrollmentData: any) {
    return this.request(`/api/gyms/${gymId}/locations/${locationId}/schedules/${scheduleId}/unenroll`, {
      method: "DELETE",
      body: JSON.stringify(enrollmentData),
    });
  }

  async getSchedule(gymId: string, locationId: string, scheduleId: string) {
    return this.request(`/api/gyms/${gymId}/locations/${locationId}/schedules/${scheduleId}`);
  }

  async updateSchedule(gymId: string, locationId: string, scheduleId: string, scheduleData: any) {
    return this.request(`/api/gyms/${gymId}/locations/${locationId}/schedules/${scheduleId}`, {
      method: "PUT",
      body: JSON.stringify(scheduleData),
    });
  }

  async deleteSchedule(gymId: string, locationId: string, scheduleId: string) {
    return this.request(`/api/gyms/${gymId}/locations/${locationId}/schedules/${scheduleId}`, {
      method: "DELETE",
    });
  }

  async createActiveScheduleFromTemplate(gymId: string, locationId: string, templateData: any) {
    return this.request(`/api/gyms/${gymId}/locations/${locationId}/schedules/active-from-template`, {
      method: "POST",
      body: JSON.stringify(templateData),
    });
  }

  async rolloverSchedule(gymId: string, locationId: string, scheduleId: string, rolloverData: any = {}) {
    return this.request(`/api/gyms/${gymId}/locations/${locationId}/schedules/${scheduleId}/rollover`, {
      method: "POST",
      body: JSON.stringify(rolloverData),
    });
  }

  // Client self-enrollment endpoints
  async selfEnrollInClass(gymId: string, locationId: string, scheduleId: string, enrollmentData: any) {
    return this.request(`/api/gyms/${gymId}/locations/${locationId}/schedules/${scheduleId}/self-enroll`, {
      method: "POST",
      body: JSON.stringify(enrollmentData),
    });
  }

  async selfUnenrollFromClass(gymId: string, locationId: string, scheduleId: string, enrollmentData: any) {
    return this.request(`/api/gyms/${gymId}/locations/${locationId}/schedules/${scheduleId}/self-unenroll`, {
      method: "DELETE",
      body: JSON.stringify(enrollmentData),
    });
  }

  // Coach-based schedule management (new API)
  async getGymCoaches(gymId: string) {
    return this.request(`/api/gyms/${gymId}/coaches`);
  }

  async addCoachToGym(gymId: string, coachData: { email: string; name: string; password: string; role: 'trainer' | 'owner' }) {
    return this.request(`/api/gyms/${gymId}/coaches`, {
      method: "POST",
      body: JSON.stringify(coachData),
    });
  }

  async updateCoach(gymId: string, coachId: string, coachData: { name?: string; role?: 'trainer' | 'owner' }) {
    return this.request(`/api/gyms/${gymId}/coaches/${coachId}`, {
      method: "PUT",
      body: JSON.stringify(coachData),
    });
  }

  async removeCoachFromGym(gymId: string, coachId: string) {
    return this.request(`/api/gyms/${gymId}/coaches/${coachId}`, {
      method: "DELETE",
    });
  }

  async getCoachSchedules(gymId: string, coachId: string, params?: { isTemplate?: boolean }) {
    const query = params ? `?${new URLSearchParams({ 
      ...(params.isTemplate !== undefined && { isTemplate: params.isTemplate.toString() })
    })}` : '';
    return this.request(`/api/gyms/${gymId}/coaches/${coachId}/schedules${query}`);
  }

  async getCoachSchedule(gymId: string, coachId: string, scheduleId: string) {
    return this.request(`/api/gyms/${gymId}/coaches/${coachId}/schedules/${scheduleId}`);
  }

  async createCoachSchedule(gymId: string, coachId: string, scheduleData: any) {
    return this.request(`/api/gyms/${gymId}/coaches/${coachId}/schedules`, {
      method: "POST",
      body: JSON.stringify(scheduleData),
    });
  }

  async updateCoachSchedule(gymId: string, coachId: string, scheduleId: string, scheduleData: any) {
    return this.request(`/api/gyms/${gymId}/coaches/${coachId}/schedules/${scheduleId}`, {
      method: "PUT",
      body: JSON.stringify(scheduleData),
    });
  }

  async deleteCoachSchedule(gymId: string, coachId: string, scheduleId: string) {
    return this.request(`/api/gyms/${gymId}/coaches/${coachId}/schedules/${scheduleId}`, {
      method: "DELETE",
    });
  }

  async enrollInCoachSchedule(gymId: string, coachId: string, scheduleId: string, enrollmentData: any) {
    return this.request(`/api/gyms/${gymId}/coaches/${coachId}/schedules/${scheduleId}/enroll`, {
      method: "POST",
      body: JSON.stringify(enrollmentData),
    });
  }

  async unenrollFromCoachSchedule(gymId: string, coachId: string, scheduleId: string, enrollmentData: any) {
    return this.request(`/api/gyms/${gymId}/coaches/${coachId}/schedules/${scheduleId}/unenroll`, {
      method: "DELETE",
      body: JSON.stringify(enrollmentData),
    });
  }

  // Schedule overview and aggregation endpoints
  async getScheduleOverview(gymId: string, params?: { isTemplate?: boolean; date?: string }) {
    const query = params ? `?${new URLSearchParams({
      ...(params.isTemplate !== undefined && { isTemplate: params.isTemplate.toString() }),
      ...(params.date && { date: params.date })
    })}` : '';
    return this.request(`/api/gyms/${gymId}/schedules/overview${query}`);
  }

  async getSchedulesByLocation(gymId: string, locationId: string, params?: { isTemplate?: boolean }) {
    const query = params ? `?${new URLSearchParams({ 
      ...(params.isTemplate !== undefined && { isTemplate: params.isTemplate.toString() })
    })}` : '';
    return this.request(`/api/gyms/${gymId}/schedules/by-location/${locationId}${query}`);
  }

  async getScheduleConflicts(gymId: string, params?: { date?: string }) {
    const query = params ? `?${new URLSearchParams({
      ...(params.date && { date: params.date })
    })}` : '';
    return this.request(`/api/gyms/${gymId}/schedules/conflicts${query}`);
  }

  // Benchmark Template endpoints
  async getBenchmarkTemplates() {
    return this.request(`/api/benchmark-templates`);
  }

  async getBenchmarkTemplatesByType(type: string) {
    return this.request(`/api/benchmark-templates/type/${type}`);
  }

  async getBenchmarkTemplate(templateId: string) {
    return this.request(`/api/benchmark-templates/${templateId}`);
  }

  async createBenchmarkTemplate(templateData: any) {
    return this.request(`/api/benchmark-templates`, {
      method: "POST",
      body: JSON.stringify(templateData),
    });
  }

  async updateBenchmarkTemplate(templateId: string, templateData: any) {
    return this.request(`/api/benchmark-templates/${templateId}`, {
      method: "PUT",
      body: JSON.stringify(templateData),
    });
  }

  async deleteBenchmarkTemplate(templateId: string) {
    return this.request(`/api/benchmark-templates/${templateId}`, {
      method: "DELETE",
    });
  }

  // Workout endpoints
  async getCurrentWorkout(gymId: string, clientId: string) {
    return this.request(`/api/gyms/${gymId}/clients/${clientId}/current-workout`);
  }

  async createWorkoutSession(gymId: string, clientId: string, sessionData: any) {
    return this.request(`/api/gyms/${gymId}/clients/${clientId}/workout-sessions`, {
      method: "POST",
      body: JSON.stringify(sessionData),
    });
  }

  async completeSet(gymId: string, clientId: string, sessionId: string, setData: any) {
    return this.request(`/api/gyms/${gymId}/clients/${clientId}/workout-sessions/${sessionId}/sets`, {
      method: "PUT",
      body: JSON.stringify(setData),
    });
  }

  async getWorkoutSession(gymId: string, clientId: string, sessionId: string) {
    return this.request(`/api/gyms/${gymId}/clients/${clientId}/workout-sessions/${sessionId}`);
  }

  async endWorkoutSession(gymId: string, clientId: string, sessionId: string) {
    return this.request(`/api/gyms/${gymId}/clients/${clientId}/workout-sessions/${sessionId}/end`, {
      method: "PUT",
    });
  }
}

export const apiClient = new ApiClient();