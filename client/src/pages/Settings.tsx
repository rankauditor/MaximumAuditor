import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Trash2, Plus, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { toast } = useToast();
  const { data: settings, isLoading } = useQuery<any>({
    queryKey: ["/api/settings"],
  });

  const [localCriteria, setLocalCriteria] = useState<any[]>([]);
  const [localRules, setLocalRules] = useState<any>({});

  useEffect(() => {
    if (settings) {
      setLocalCriteria(settings.qualityCriteria);
      setLocalRules(settings.scoringRules);
    }
  }, [settings]);

  const mutation = useMutation({
    mutationFn: async (updated: any) => {
      await apiRequest("POST", "/api/settings", updated);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({ title: "Settings saved successfully" });
    },
  });

  if (isLoading) return <div>Loading...</div>;

  const handleSave = () => {
    mutation.mutate({
      qualityCriteria: localCriteria,
      scoringRules: localRules,
    });
  };

  const addCategory = () => {
    setLocalCriteria([...localCriteria, { category: "New Category", questions: [] }]);
  };

  const deleteCategory = (index: number) => {
    setLocalCriteria(localCriteria.filter((_, i) => i !== index));
  };

  const updateCategoryName = (index: number, name: string) => {
    const next = [...localCriteria];
    next[index].category = name;
    setLocalCriteria(next);
  };

  const addQuestion = (catIndex: number) => {
    const next = [...localCriteria];
    next[catIndex].questions.push({
      id: Math.random().toString(36).substr(2, 9),
      text: "New Question",
      weight: 3,
      mandatory: false,
      description: "",
    });
    setLocalCriteria(next);
  };

  const deleteQuestion = (catIndex: number, qIndex: number) => {
    const next = [...localCriteria];
    next[catIndex].questions = next[catIndex].questions.filter((_: any, i: number) => i !== qIndex);
    setLocalCriteria(next);
  };

  const updateQuestion = (catIndex: number, qIndex: number, fields: any) => {
    const next = [...localCriteria];
    next[catIndex].questions[qIndex] = { ...next[catIndex].questions[qIndex], ...fields };
    setLocalCriteria(next);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Settings</h1>
          <Button onClick={handleSave} disabled={mutation.isPending}>
            <Save className="mr-2 h-4 w-4" />
            Save Configuration
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Quality Criteria</CardTitle>
                <Button variant="outline" size="sm" onClick={addCategory}>
                  <Plus className="mr-2 h-4 w-4" /> Add Category
                </Button>
              </CardHeader>
              <CardContent className="space-y-8">
                {localCriteria.map((cat, catIdx) => (
                  <div key={catIdx} className="border p-4 rounded-lg space-y-4">
                    <div className="flex items-center gap-4">
                      <Input 
                        className="font-bold text-lg" 
                        value={cat.category} 
                        onChange={(e) => updateCategoryName(catIdx, e.target.value)}
                      />
                      <Button variant="ghost" size="icon" onClick={() => deleteCategory(catIdx)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>

                    <div className="space-y-4 pl-4">
                      {cat.questions.map((q: any, qIdx: number) => (
                        <div key={q.id} className="border-l-2 pl-4 py-2 space-y-3">
                          <div className="flex gap-4">
                            <Input 
                              placeholder="Question text"
                              value={q.text}
                              onChange={(e) => updateQuestion(catIdx, qIdx, { text: e.target.value })}
                            />
                            <Button variant="ghost" size="icon" onClick={() => deleteQuestion(catIdx, qIdx)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Weight ({q.weight})</Label>
                              <Slider 
                                value={[q.weight]} 
                                min={1} max={5} step={1}
                                onValueChange={([v]) => updateQuestion(catIdx, qIdx, { weight: v })}
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <Switch 
                                checked={q.mandatory}
                                onCheckedChange={(v) => updateQuestion(catIdx, qIdx, { mandatory: v })}
                              />
                              <Label>Mandatory</Label>
                            </div>
                          </div>
                          <Input 
                            placeholder="Description / Expectation for AI"
                            value={q.description}
                            onChange={(e) => updateQuestion(catIdx, qIdx, { description: e.target.value })}
                          />
                        </div>
                      ))}
                      <Button variant="ghost" size="sm" onClick={() => addQuestion(catIdx)}>
                        <Plus className="mr-2 h-4 w-4" /> Add Question
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Global Scoring Rules</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Pass Threshold ({localRules?.pass_threshold}%)</Label>
                  <Slider 
                    value={[localRules?.pass_threshold || 80]} 
                    min={0} max={100} step={5}
                    onValueChange={([v]) => setLocalRules({...localRules, pass_threshold: v})}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <Label>Fail on Mandatory</Label>
                  <Switch 
                    checked={localRules?.fail_on_mandatory}
                    onCheckedChange={(v) => setLocalRules({...localRules, fail_on_mandatory: v})}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label>Allow Partial Scoring</Label>
                  <Switch 
                    checked={localRules?.allow_partial}
                    onCheckedChange={(v) => setLocalRules({...localRules, allow_partial: v})}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
