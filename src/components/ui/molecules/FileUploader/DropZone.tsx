"use client";

import React from "react";
import { motion } from "framer-motion";
import { UploadCloud } from "lucide-react";
import { Typography } from "@/components/ui/Index";

interface DropZoneProps {
    isDragging: boolean;
    setIsDragging: (value: boolean) => void;
    handleFiles: (files: File[]) => void;
    fileInputRef: React.RefObject<HTMLInputElement | null>;
    accept: string;
    maxSize: number;
    description: string;
}

export const DropZone: React.FC<DropZoneProps> = ({
    isDragging,
    setIsDragging,
    handleFiles,
    fileInputRef,
    accept,
    maxSize,
    description
}) => {
    return (
        <motion.div
            tabIndex={0}
            role="button"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files) {
                    handleFiles(Array.from(e.dataTransfer.files));
                }
            }}
            whileTap={{ scale: 0.995 }}
            className={`
                relative cursor-pointer flex flex-col items-center justify-center gap-4 p-8 rounded-[32px] border-2 border-dashed transition-all duration-500 outline-none
                ${isDragging
                    ? "border-[var(--theme-base)] bg-[var(--theme-base)]/5 shadow-[0_0_20px_rgba(var(--theme-base-rgb),0.1)]"
                    : "border-border-main/10 bg-surface-secondary/20 hover:border-[var(--theme-base)]/30 hover:bg-surface "}
            `}
        >
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                multiple
                onChange={(e) => e.target.files && handleFiles(Array.from(e.target.files))}
                accept={accept}
            />

            <div className={`
                p-4 rounded-2xl transition-all duration-500
                ${isDragging ? "bg-[var(--theme-base)] text-white shadow-[0_0_15px_var(--theme-glow)]" : "bg-surface shadow-neumorph text-text-muted"}
            `}>
                <UploadCloud size={24} />
            </div>

            <div className="text-center space-y-1">
                <Typography variant="body" className="font-black italic uppercase tracking-tight">
                    {isDragging ? "Release to Protocol" : description}
                </Typography>
                <Typography variant="caption" color="muted" className="lowercase italic opacity-60">
                    {accept} • Max {maxSize}MB
                </Typography>
            </div>
        </motion.div>
    );
};
