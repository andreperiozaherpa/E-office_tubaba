"use client";

import React, { useState, useCallback } from "react";
import { Upload, FileText, X, CheckCircle2, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

interface FileUploadDropzoneProps {
    onUploadSuccess: (filename: string, fileUrl: string) => void;
    currentFileUrl?: string;
    currentFileName?: string;
    acceptedTypes?: string[];
    maxSizeMB?: number;
    label?: string;
    folder?: string;
}

export const FileUploadDropzone: React.FC<FileUploadDropzoneProps> = ({
    onUploadSuccess,
    currentFileUrl,
    currentFileName,
    acceptedTypes = [".pdf", ".jpg", ".jpeg", ".png"],
    maxSizeMB = 5,
    label = "Berkas SK",
    folder = "sk_documents"
}) => {
    const [isDragging, setIsDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);

    const handleFileUpload = async (file: File) => {
        // Validation
        const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
        if (!acceptedTypes.includes(ext)) {
            toast.error(`Tipe file ${ext} tidak didukung. Gunakan ${acceptedTypes.join(", ")}`);
            return;
        }

        if (file.size > maxSizeMB * 1024 * 1024) {
            toast.error(`Ukuran file terlalu besar. Maksimal ${maxSizeMB}MB`);
            return;
        }

        setUploading(true);
        setProgress(10);

        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('folder', folder);

            // Simulation of progress
            const interval = setInterval(() => {
                setProgress(prev => (prev < 90 ? prev + 10 : prev));
            }, 200);

            const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
            const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

            const res = await fetch(`${baseUrl}/upload`, {
                method: 'POST',
                body: formData,
                headers: {
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                }
            });
            
            clearInterval(interval);
            const data = await res.json();

            if (data.success) {
                setProgress(100);
                setTimeout(() => {
                    onUploadSuccess(data.data.filename, data.data.file_url);
                    setUploading(false);
                    setProgress(0);
                    toast.success("File berhasil diunggah");
                }, 500);
            } else {
                toast.error("Gagal mengunggah file: " + data.message);
                setUploading(false);
            }
        } catch (error) {
            toast.error("Koneksi gagal saat mengunggah file");
            setUploading(false);
        }
    };

    const onDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) handleFileUpload(file);
    }, []);

    const onDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const onDragLeave = () => {
        setIsDragging(false);
    };

    const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) handleFileUpload(file);
    };

    return (
        <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5 italic opacity-60">
                    <Upload size={10} className="text-primary-base" /> {label}
                </span>
            </label>

            <div
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                className={`
                    relative group transition-all duration-300 rounded-[30px] border-2 border-dashed
                    ${isDragging ? "border-primary-base bg-primary-base/5 scale-[1.02]" : "border-border-main/20 bg-surface"}
                    ${uploading ? "pointer-events-none opacity-80" : "cursor-pointer"}
                    h-32 flex flex-col items-center justify-center p-4 overflow-hidden shadow-neumorph-inset
                `}
            >
                <input
                    type="file"
                    onChange={onFileSelect}
                    className="absolute inset-0 opacity-0 cursor-pointer z-10"
                    accept={acceptedTypes.join(",")}
                />

                <AnimatePresence mode="wait">
                    {uploading ? (
                        <motion.div
                            key="uploading"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="flex flex-col items-center gap-3 w-full px-10"
                        >
                            <div className="w-full h-1.5 bg-surface-secondary/20 rounded-full overflow-hidden shadow-inner">
                                <motion.div
                                    className="h-full bg-primary-base"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }}
                                    transition={{ type: "spring", stiffness: 50 }}
                                />
                            </div>
                            <p className="text-[9px] font-black text-primary-base uppercase tracking-widest animate-pulse">
                                Mengunggah... {progress}%
                            </p>
                        </motion.div>
                    ) : currentFileName ? (
                        <motion.div
                            key="done"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex items-center gap-4 w-full px-6"
                        >
                            <div className="w-12 h-12 rounded-2xl bg-success-base/10 text-success-base flex items-center justify-center shadow-inner">
                                <CheckCircle2 size={24} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-[11px] font-black text-text-primary uppercase truncate tracking-tight italic">
                                    {currentFileName}
                                </p>
                                <a
                                    href={currentFileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[9px] font-bold text-primary-base uppercase tracking-widest hover:underline flex items-center gap-1 mt-0.5"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    Lihat Berkas <FileText size={8} />
                                </a>
                            </div>
                            <p className="text-[8px] font-black text-success-base uppercase opacity-40">Terunggah</p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="idle"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex flex-col items-center gap-2 pointer-events-none"
                        >
                            <div className={`
                                w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-300
                                ${isDragging ? "bg-primary-base text-white shadow-lg rotate-12" : "bg-primary-base/5 text-primary-base shadow-inner"}
                            `}>
                                <Upload size={20} />
                            </div>
                            <div className="text-center">
                                <p className="text-[10px] font-black text-text-primary uppercase tracking-tight italic">
                                    Tarik file ke sini atau <span className="text-primary-base">Klik</span>
                                </p>
                                <p className="text-[8px] font-bold text-text-muted uppercase tracking-widest opacity-60">
                                    {acceptedTypes.join(" / ")} • Maks {maxSizeMB}MB
                                </p>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};
