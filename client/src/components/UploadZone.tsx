import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, FileAudio, AlertCircle, Play } from "lucide-react";
import { useUploadCall } from "@/hooks/use-calls";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

export function UploadZone() {
  const { mutate: uploadCall, isPending } = useUploadCall();
  const [files, setFiles] = useState<File[]>([]);
  const [isBatchUploading, setIsBatchUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setError(null);
    if (acceptedFiles.length === 0) return;
    
    // Max size 50MB check (client-side)
    const invalidFiles = acceptedFiles.filter(f => f.size > 50 * 1024 * 1024);
    if (invalidFiles.length > 0) {
      setError("Some files are too large (max 50MB).");
      return;
    }

    setFiles(prev => [...prev, ...acceptedFiles]);
  }, []);

  const startBatch = async () => {
    if (files.length === 0) return;
    setIsBatchUploading(true);
    
    const formData = new FormData();
    files.forEach(f => formData.append("files", f));

    try {
      await fetch("/api/calls/batch", {
        method: "POST",
        body: formData,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/calls"] });
      setFiles([]);
      toast({
        title: "Batch upload started",
        description: `${files.length} files added to the queue.`,
      });
    } catch (err) {
      toast({
        title: "Batch upload failed",
        variant: "destructive",
      });
    } finally {
      setIsBatchUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "audio/*": [".mp3", ".wav", ".m4a", ".ogg"],
      "video/*": [".mp4", ".mov", ".webm"]
    },
    disabled: isPending || isBatchUploading
  });

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      <div
        {...getRootProps()}
        className={cn(
          "relative group cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-300",
          isDragActive 
            ? "border-primary bg-primary/5 shadow-xl shadow-primary/10 scale-[1.01]" 
            : "border-slate-200 bg-white hover:border-primary/50 hover:bg-slate-50",
          (isPending || isBatchUploading) && "pointer-events-none opacity-80"
        )}
      >
        <input {...getInputProps()} />
        
        <div className="relative p-10 flex flex-col items-center justify-center text-center space-y-4">
          <div className={cn(
            "p-4 rounded-full transition-colors duration-300",
            isDragActive ? "bg-primary/20 text-primary" : "bg-slate-100 text-slate-400 group-hover:bg-primary/10 group-hover:text-primary"
          )}>
            {isPending || isBatchUploading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <UploadCloud className="w-8 h-8" />
              </motion.div>
            ) : (
              <FileAudio className="w-8 h-8" />
            )}
          </div>

          <div className="space-y-1">
            <h3 className="font-display font-semibold text-lg text-slate-900">
              {isPending || isBatchUploading ? "Uploading calls..." : "Upload Call Recordings"}
            </h3>
            <p className="text-sm text-muted-foreground">
              {isDragActive 
                ? "Drop files here to start" 
                : "Drag & drop multiple audio files or click to browse"}
            </p>
          </div>

          <div className="text-xs font-medium text-slate-400 bg-slate-50 px-3 py-1 rounded-full border border-slate-100">
            Supports MP3, WAV, M4A, MP4 (Max 50MB per file)
          </div>
        </div>
      </div>

      <AnimatePresence>
        {files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">{files.length} files selected</span>
              <button 
                onClick={() => setFiles([])}
                className="text-xs text-red-500 hover:text-red-700 font-medium"
              >
                Clear All
              </button>
            </div>
            <div className="max-h-32 overflow-y-auto space-y-2 pr-2">
              {files.map((file, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs text-slate-500 bg-slate-50 p-2 rounded border border-slate-100">
                  <span className="truncate flex-1">{file.name}</span>
                  <span>{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                </div>
              ))}
            </div>
            <button
              onClick={startBatch}
              disabled={isBatchUploading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-current" />
              Start Batch Audit
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm flex items-center gap-2 border border-red-100"
          >
            <AlertCircle className="w-4 h-4" />
            {error}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
