import { WorkflowStep, WorkflowTemplate } from "@/types/mail";
import { JABATAN_MAP } from "@/constants/jabatan";

/**
 * HELPER: Simple Jabatan Formatter (Simulation)
 * Digunakan untuk mengubah kode jabatan menjadi label yang ramah pengguna.
 */
export function formatJabatan(kode: string): string {
    return JABATAN_MAP[kode.toLowerCase()] || kode.toUpperCase();
}

/**
 * MAPPER: Workflow Template -> Workflow Steps
 * Mengubah struktur template master data menjadi alur koordinasi siap pakai pada draf surat.
 */
export function mapTemplateToSteps(template: WorkflowTemplate): WorkflowStep[] {
    return template.levels.map((level, index) => ({
        id: index + 1,
        id_user: level.userId,
        name: level.roleName, // Sementara pakai roleName sebagai nama untuk simulasi
        role: level.roleName,
        status: index === 0 ? "current" : "pending",
        metadata: null,
        isTTE: level.type === "tte" || level.isFinal,
        timestamp: index === 0 ? new Date().toISOString() : undefined
    }));
}
