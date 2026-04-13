"use client";

import React from "react";
import { motion } from "framer-motion";
import { FileText, CheckCircle2, X } from "lucide-react";
import { Typography, Button } from "@/components/ui/Index";
import { FileStatus } from "./types";

interface FileItemProps {
    item: FileStatus;
    onRemove: (id: string, file: File) => void;
}

export const FileItem: React.FC<FileItemProps> = ({ item, onRemove }) => {
    const formatSize = (bytes: number) => {
        if (bytes === 0) return "0 Bytes";
        const k = 1024;
        const sizes = ["Bytes", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
    };

    return (
        <motion.div
            key={item.id}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="p-4 bg-surface-secondary/10 border border-white/5 rounded-[24px] shadow-neumorph-inset"
        >
            <div className="flex items-center justify-between mb-3 gap-3">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className={`
                        p-2.5 rounded-xl shrink-0 shadow-sm
                        ${item.status === 'completed' ? 'bg-success-base/10 text-success-base' :
                            item.status === 'error' ? 'bg-danger-base/10 text-danger-base' :
                                'bg-[var(--theme-base)]/10 text-[var(--theme-base)]'}
                    `}>
                        <FileText size={16} />
                    </div>
                    <div className="min-w-0 flex-1">
                        <Typography variant="body" truncate className="font-black italic uppercase text-[11px] leading-none mb-1">
                            {item.file.name}
                        </Typography>
                        <Typography variant="caption" color="muted" className="italic opacity-50">
                            {item.status === 'error'
                                ? (item.errorMessage || "Protocol Error")
                                : `${formatSize(item.file.size)} • ${Math.round(item.progress)}%`}
                        </Typography>
                    </div>
                </div>

                <div className="shrink-0">
                    <Button
                        variant="inset"
                        className={`!p-2 rounded-lg ${item.status === 'completed' ? 'text-success-base' : 'text-text-muted hover:text-danger-base'}`}
                        onClick={() => onRemove(item.id, item.file)}
                    >
                        {item.status === 'completed' ? <CheckCircle2 size={16} /> : <X size={16} />}
                    </Button>
                </div>
            </div>

            {/* PROGRESS BAR: Quantum Stream */}
            <div className="w-full h-1 bg-surface-secondary/30 rounded-full overflow-hidden">
                <motion.div
                    className={`h-full ${item.status === 'completed' ? 'bg-success-base shadow-[0_0_8px_var(--success-glow)]' : item.status === 'error' ? 'bg-danger-base' : 'bg-[var(--theme-base)] shadow-[0_0_8px_var(--theme-glow)]'}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${item.progress}%` }}
                    transition={{ type: "spring", bounce: 0, duration: 0.5 }}
                />
            </div>
        </motion.div>
    );
};
