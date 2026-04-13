"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle } from "lucide-react";
import { Typography } from "@/components/ui/Index";
import { toast } from "sonner";
import { FileStatus, FileUploaderProps } from "./types";
import { DropZone } from "./DropZone";
import { FileItem } from "./FileItem";

export const FileUploader = ({
    label,
    description = "Lepas berkas di sini atau klik untuk mencari",
    accept = "*",
    maxSize = 5,
    maxFiles = 3,
    isSimulated = true,
    folder = "uploads",
    uploadProgress = {},
    uploadErrors = {},
    onFilesSelected,
    onUploadSuccess,
    onAbort,
    className = ""
}: FileUploaderProps) => {
    const [fileList, setFileList] = useState<FileStatus[]>([]);
    const [globalError, setGlobalError] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const intervalsRef = useRef<{ [key: string]: NodeJS.Timeout }>({});

    useEffect(() => {
        return () => Object.values(intervalsRef.current).forEach(clearInterval);
    }, []);

    // --- LOGIC: SYNC STATUS ---
    useEffect(() => {
        if (!isSimulated) {
            setFileList(prev => prev.map(item => {
                const externalError = uploadErrors[item.file.name];
                const externalProgress = uploadProgress[item.file.name];

                if (externalError) {
                    return { ...item, status: "error", errorMessage: externalError, progress: 0 };
                }

                if (externalProgress !== undefined) {
                    return {
                        ...item,
                        progress: externalProgress,
                        status: externalProgress >= 100 ? "completed" : "uploading"
                    };
                }
                return item;
            }));
        }
    }, [uploadProgress, uploadErrors, isSimulated]);

    const updateFileStatus = useCallback((id: string, progress: number, status: FileStatus["status"]) => {
        setFileList(prev => prev.map(item =>
            item.id === id ? { ...item, progress, status } : item
        ));
    }, []);

    const simulateUpload = useCallback(async (id: string, file: File) => {
        let currentProgress = 0;
        if (intervalsRef.current[id]) clearInterval(intervalsRef.current[id]);

        intervalsRef.current[id] = setInterval(() => {
            currentProgress += Math.floor(Math.random() * 10) + 2;
            if (currentProgress >= 90) {
                clearInterval(intervalsRef.current[id]);
            } else {
                updateFileStatus(id, currentProgress, "uploading");
            }
        }, 300);

        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("folder", folder);

            const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
            const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";

            const response = await fetch(`${BASE_URL}/upload`, {
                method: "POST",
                body: formData,
                headers: {
                    ...(token ? { "Authorization": `Bearer ${token}` } : {})
                }
            });

            let result;
            try {
                result = await response.json();
            } catch (e) {
                result = { error: "Format respon server tidak valid" };
            }

            if (response.ok) {
                clearInterval(intervalsRef.current[id]);
                updateFileStatus(id, 100, "completed");

                toast.success("File Berhasil", {
                    description: `File "${file.name}" telah diamankan di server.`,
                    duration: 4000,
                    position: "top-right"
                });

                const uploadData = result.data || {};
                const finalUrl = uploadData.file_url || result.file_url;
                const finalFilename = uploadData.filename || result.filename;

                if (finalFilename) {
                    onUploadSuccess?.(finalUrl, finalFilename);
                } else if (finalUrl) {
                    onUploadSuccess?.(finalUrl, file.name);
                }

                // Clear the file list after success to keep the frontend lean
                setTimeout(() => {
                    setFileList(prev => prev.filter(item => item.id !== id));
                }, 1500);
            } else {
                throw new Error(result.error || "Gagal menyimpan file");
            }
        } catch (error: any) {
            clearInterval(intervalsRef.current[id]);
            updateFileStatus(id, 0, "error");
            toast.error("Protokol Gagal", {
                description: `Gagal mengunggah ${file.name}. Silakan periksa koneksi.`,
                duration: 5000,
                position: "top-right"
            });
        }
    }, [updateFileStatus, folder, onUploadSuccess]);

    const handleFiles = (incomingFiles: File[]) => {
        setGlobalError(null);
        if (fileInputRef.current) fileInputRef.current.value = "";

        const remainingSlots = maxFiles - fileList.length;
        if (remainingSlots <= 0) {
            setGlobalError(`Limit ${maxFiles} files reached.`);
            return;
        }

        const filesToAdd: FileStatus[] = [];
        incomingFiles.forEach(f => {
            const isSizeValid = f.size <= maxSize * 1024 * 1024;
            const isDuplicate = fileList.some(item => item.file.name === f.name);

            if (isSizeValid && !isDuplicate && filesToAdd.length < remainingSlots) {
                const uniqueId = `${f.name}-${Date.now()}`;
                filesToAdd.push({ id: uniqueId, file: f, progress: 0, status: "uploading" });
            }
        });

        if (filesToAdd.length === 0) return;

        setFileList(prev => [...prev, ...filesToAdd]);
        onFilesSelected?.(filesToAdd.map(item => item.file));
        if (isSimulated) {
            filesToAdd.forEach(item => {
                simulateUpload(item.id, item.file);
            });
        }
    };

    const handleRemove = (id: string, file: File) => {
        if (intervalsRef.current[id]) clearInterval(intervalsRef.current[id]);
        onAbort?.(file);
        setFileList(prev => prev.filter(item => item.id !== id));
    };

    return (
        <div className={`flex flex-col p-2 w-full ${className}`}>
            <div className="flex justify-between items-end p-2">
                {label && (
                    <Typography variant="overline" color="muted">
                        {label}
                    </Typography>
                )}
                <Typography variant="caption" color="muted">
                    {fileList.length} / {maxFiles}
                </Typography>
            </div>

            <DropZone
                isDragging={isDragging}
                setIsDragging={setIsDragging}
                handleFiles={handleFiles}
                fileInputRef={fileInputRef}
                accept={accept}
                maxSize={maxSize}
                description={description}
            />

            <AnimatePresence>
                {globalError && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex items-center gap-2 px-3 py-2 bg-danger-base/10 border border-danger-base/20 rounded-xl text-danger-base">
                        <AlertCircle size={14} className="shrink-0" />
                        <Typography variant="caption" className="font-black">{globalError}</Typography>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="space-y-3 mt-2">
                <AnimatePresence>
                    {fileList.map((item) => (
                        <FileItem key={item.id} item={item} onRemove={handleRemove} />
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
};
