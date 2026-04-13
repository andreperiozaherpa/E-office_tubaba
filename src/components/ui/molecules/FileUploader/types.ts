export interface FileStatus {
    id: string;
    file: File;
    progress: number;
    status: "uploading" | "completed" | "error";
    errorMessage?: string;
}

export interface FileUploaderProps {
    label?: string;
    description?: string;
    accept?: string;
    maxSize?: number;
    maxFiles?: number;
    isSimulated?: boolean;
    folder?: string;
    uploadProgress?: Record<string, number>;
    uploadErrors?: Record<string, string>;
    onFilesSelected?: (files: File[]) => void;
    onUploadSuccess?: (url: string, fileName: string) => void;
    onAbort?: (file: File) => void;
    className?: string;
}
