// src/services/mailConfigService.ts

import { MailCategory, WorkflowTemplate } from "@/types/mail";
import { apiClient } from "@/utils/apiClient";

export const mailConfigService = {
  // --- CATEGORY OPERATIONS ---

  async getCategories(): Promise<MailCategory[]> {
    const response = await apiClient("/mail/categories");
    return response.data;
  },

  async saveCategory(data: Partial<MailCategory>): Promise<MailCategory> {
    if (data.id) {
      const response = await apiClient(`/mail/categories/${data.id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
      return response.data;
    } else {
      const response = await apiClient("/mail/categories", {
        method: "POST",
        body: JSON.stringify(data),
      });
      return response.data;
    }
  },

  async deleteCategory(id: string): Promise<void> {
    await apiClient(`/mail/categories/${id}`, {
      method: "DELETE",
    });
  },

  // --- WORKFLOW OPERATIONS ---

  async getWorkflowTemplates(): Promise<WorkflowTemplate[]> {
    const response = await apiClient("/mail/workflow-templates");
    return response.data;
  },

  async getWorkflowTemplateById(id: string): Promise<WorkflowTemplate | null> {
    const response = await apiClient(`/mail/workflow-templates/${id}`);
    return response.data;
  },

  async saveWorkflowTemplate(data: Partial<WorkflowTemplate>): Promise<WorkflowTemplate> {
    if (data.id) {
      const response = await apiClient(`/mail/workflow-templates/${data.id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
      return response.data;
    } else {
      const response = await apiClient("/mail/workflow-templates", {
        method: "POST",
        body: JSON.stringify(data),
      });
      return response.data;
    }
  },

  async deleteWorkflowTemplate(id: string): Promise<void> {
    await apiClient(`/mail/workflow-templates/${id}`, {
      method: "DELETE",
    });
  }
};
