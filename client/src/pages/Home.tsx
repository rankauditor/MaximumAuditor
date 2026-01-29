import { useCalls } from "@/hooks/use-calls";
import Layout from "@/components/Layout";
import { UploadZone } from "@/components/UploadZone";
import { CallCard } from "@/components/CallCard";
import { Loader2, AudioWaveform, Layers, CheckCircle, Clock, AlertCircle, Activity, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { StatusBadge } from "@/components/StatusBadge";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const { data: calls, isLoading } = useCalls();
  const [systemStatus, setSystemStatus] = useState<any>(null);
  const [testResult, setTestResult] = useState<any>(null);
  const [isTesting, setIsTesting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetch("/api/system/status")
      .then(res => res.json())
      .then(setSystemStatus)
      .catch(console.error);
  }, []);

  const runSelfTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/system/self-test", { method: "POST" });
      const data = await res.json();
      setTestResult(data);
      toast({
        title: "Self-Test Complete",
        description: data.systemReady === "YES" ? "All systems operational!" : "Some systems failed checks.",
      });
    } catch (err) {
      toast({
        title: "Self-Test Failed",
        variant: "destructive",
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3 space-y-12">
            {/* Header & Upload Section */}
            <section className="text-center space-y-8 max-w-3xl mx-auto">
              <div className="space-y-4">
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-4xl md:text-5xl font-display font-bold text-slate-900 tracking-tight"
                >
                  AI-Powered <span className="text-primary">Call Quality</span> Assurance
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-lg text-slate-500 max-w-2xl mx-auto"
                >
                  Upload your sales calls or support recordings. Get instant, actionable feedback and automated scoring.
                </motion.p>
              </div>
              
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
              >
                <UploadZone />
              </motion.div>
            </section>
          </div>

          <div className="space-y-6">
            {/* System Status Panel */}
            <section className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl shadow-slate-200/50">
              <div className="flex items-center gap-2 mb-6 text-slate-400">
                <Activity className="w-4 h-4" />
                <h3 className="text-sm font-bold uppercase tracking-wider">System Status</h3>
              </div>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Batch Queue</span>
                  <span className="flex items-center gap-1.5 font-bold">
                    {systemStatus?.batchQueue === "Active" ? (
                      <><CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Active</>
                    ) : (
                      <><AlertCircle className="w-3.5 h-3.5 text-red-400" /> Not Detected</>
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Customer Intent</span>
                  <span className="flex items-center gap-1.5 font-bold">
                    {systemStatus?.customerIntent === "Active" ? (
                      <><CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Active</>
                    ) : (
                      <><AlertCircle className="w-3.5 h-3.5 text-red-400" /> Not Detected</>
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400">Quality Criteria</span>
                  <span className="flex items-center gap-1.5 font-bold">
                    {systemStatus?.qualityCriteria === "Loaded" ? (
                      <><CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Loaded</>
                    ) : (
                      <><AlertCircle className="w-3.5 h-3.5 text-red-400" /> Missing</>
                    )}
                  </span>
                </div>
              </div>

              <button
                onClick={runSelfTest}
                disabled={isTesting}
                className="w-full py-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 border border-white/10 disabled:opacity-50"
              >
                {isTesting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                Run Self-Test
              </button>

              {testResult && (
                <div className="mt-6 pt-6 border-t border-white/10 space-y-3">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-widest font-bold">
                    <span className="text-slate-500">Queue Flow</span>
                    <span className={testResult.queueFlow === "PASS" ? "text-emerald-400" : "text-red-400"}>{testResult.queueFlow}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-widest font-bold">
                    <span className="text-slate-500">Intent Detection</span>
                    <span className={testResult.intentDetection === "PASS" ? "text-emerald-400" : "text-red-400"}>{testResult.intentDetection}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-widest font-bold">
                    <span className="text-slate-500">Audit Scoring</span>
                    <span className={testResult.auditScoring === "PASS" ? "text-emerald-400" : "text-red-400"}>{testResult.auditScoring}</span>
                  </div>
                  <div className="mt-4 p-3 bg-white/5 rounded-lg border border-white/5 flex items-center justify-between">
                    <span className="text-xs font-bold">System Ready</span>
                    <span className={`text-xs font-black ${testResult.systemReady === "YES" ? "text-emerald-400" : "text-red-400"}`}>{testResult.systemReady}</span>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Processing Queue Section */}
        {calls && calls.some(c => ["uploading", "transcribing", "auditing"].includes(c.status)) && (
          <section className="space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-4">
              <Layers className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-display font-bold text-slate-900">Processing Queue</h2>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4">File Name</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Progress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {calls.filter(c => ["uploading", "transcribing", "auditing"].includes(c.status)).map(call => (
                    <tr key={call.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-900">{call.filename}</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={call.status} />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-slate-400">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>AI is analyzing...</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Recent Audits Grid */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <h2 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
              <AudioWaveform className="w-5 h-5 text-primary" />
              Recent Audits
            </h2>
            <span className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
              {calls?.length || 0} Calls
            </span>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary/50" />
            </div>
          ) : calls?.length === 0 ? (
            <div className="text-center py-20 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              <p className="text-slate-400 font-medium">No calls audited yet. Upload one above!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {calls?.filter(c => !["uploading", "transcribing", "auditing"].includes(c.status)).map((call, i) => (
                <motion.div
                  key={call.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <CallCard call={call} />
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
}
