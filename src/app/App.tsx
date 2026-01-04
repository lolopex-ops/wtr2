import { useState, useEffect } from "react";
import { InitialGoalScreen } from "./components/initial-goal-screen";
import { NewEntryDialog } from "./components/new-entry-dialog";
import { WeightGraphTab } from "./components/weight-graph-tab";
import { WeightLogTab } from "./components/weight-log-tab";
import { ToolsTab } from "./components/tools-tab";
import { Button } from "./components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Card, CardContent } from "./components/ui/card";
import { ExternalLink } from "lucide-react";

interface WeightEntry {
  id: string;
  weight: number;
  date: Date;
  bmi: number;
  notes?: string;
}

interface UserProfile {
  height: number; // in inches
  weightGoal: number; // in lbs
}

function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [entries, setEntries] = useState<WeightEntry[]>([]);
  const [showNewEntry, setShowNewEntry] = useState(false);
  const [editingEntry, setEditingEntry] = useState<WeightEntry | null>(null);
  const [activeTab, setActiveTab] = useState("weekly");
  const [showGoalScreen, setShowGoalScreen] = useState(false);

  // Load data from localStorage
  useEffect(() => {
    const storedProfile = localStorage.getItem("weightTrackerProfile");
    const storedEntries = localStorage.getItem("weightTrackerEntries");

    if (storedProfile) {
      setProfile(JSON.parse(storedProfile));
    }

    if (storedEntries) {
      const parsed = JSON.parse(storedEntries);
      const entriesWithDates = parsed.map((entry: any) => ({
        ...entry,
        date: new Date(entry.date),
      }));
      setEntries(entriesWithDates);
    }
  }, []);

  // Save profile to localStorage
  useEffect(() => {
    if (profile) {
      localStorage.setItem("weightTrackerProfile", JSON.stringify(profile));
    }
  }, [profile]);

  // Save entries to localStorage
  useEffect(() => {
    if (entries.length > 0) {
      localStorage.setItem("weightTrackerEntries", JSON.stringify(entries));
    }
  }, [entries]);

  const calculateBMI = (weightLbs: number, heightInches: number) => {
    return (weightLbs / (heightInches * heightInches)) * 703;
  };

  const handleProfileComplete = (height: number, weightGoal: number) => {
    setProfile({ height, weightGoal });
    setShowGoalScreen(false);
  };

  const handleSaveEntry = (weight: number, date: Date, notes?: string) => {
    if (!profile) return;

    const bmi = calculateBMI(weight, profile.height);

    if (editingEntry) {
      // Update existing entry
      setEntries(entries.map(e => 
        e.id === editingEntry.id 
          ? { ...e, weight, date, bmi, notes }
          : e
      ));
      setEditingEntry(null);
    } else {
      // Add new entry
      const newEntry: WeightEntry = {
        id: Date.now().toString(),
        weight,
        date,
        bmi,
        notes,
      };
      setEntries([...entries, newEntry]);
    }
  };

  const handleDeleteEntry = (id: string) => {
    const updated = entries.filter(entry => entry.id !== id);
    setEntries(updated);
    if (updated.length === 0) {
      localStorage.removeItem("weightTrackerEntries");
    }
  };

  const handleEditEntry = (entry: WeightEntry) => {
    setEditingEntry(entry);
    setShowNewEntry(true);
  };

  // Show initial goal screen if no profile
  if (!profile && !showGoalScreen) {
    return <InitialGoalScreen onComplete={handleProfileComplete} />;
  }

  if (showGoalScreen) {
    return <InitialGoalScreen onComplete={handleProfileComplete} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-sm text-muted-foreground mb-2">Weight</h1>
        </div>

        {/* Main Card */}
        <Card>
          <CardContent className="p-6 space-y-6">
            {/* Title and Description */}
            <div className="space-y-4">
              <h2 className="text-3xl">Weight Tracker</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                The weight tracker is a tool designed to help you track your weight over time. 
                Graphs are included to help you track your progress and chart your accomplishments. 
                Charting your weight once a week can help you be more successful in meeting all weight management goals.
              </p>

              {/* Instructions */}
              <div className="space-y-2">
                <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                  <li>Click on "New Entry"</li>
                  <li>Enter weight</li>
                  <li>Enter the date and time</li>
                  <li>Click "Save"</li>
                </ul>
              </div>
            </div>

            {/* Tabs and New Entry Button */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
                <TabsList>
                  <TabsTrigger value="weekly">Weekly</TabsTrigger>
                  <TabsTrigger value="monthly">Monthly</TabsTrigger>
                  <TabsTrigger value="chart">Chart</TabsTrigger>
                  <TabsTrigger value="log">Log</TabsTrigger>
                  <TabsTrigger value="tools">Tools</TabsTrigger>
                </TabsList>

                <div className="mt-6">
                  <TabsContent value="weekly" className="mt-0">
                    <WeightGraphTab entries={entries} height={profile.height} view="weekly" />
                  </TabsContent>

                  <TabsContent value="monthly" className="mt-0">
                    <WeightGraphTab entries={entries} height={profile.height} view="monthly" />
                  </TabsContent>

                  <TabsContent value="chart" className="mt-0">
                    <WeightGraphTab entries={entries} height={profile.height} view="chart" />
                  </TabsContent>

                  <TabsContent value="log" className="mt-0">
                    <WeightLogTab
                      entries={entries}
                      onEdit={handleEditEntry}
                      onDelete={handleDeleteEntry}
                    />
                  </TabsContent>

                  <TabsContent value="tools" className="mt-0">
                    <ToolsTab isActive={activeTab === "tools"} />
                  </TabsContent>
                </div>
              </Tabs>

              <Button onClick={() => setShowNewEntry(true)} className="sm:self-start">
                New Entry
              </Button>
            </div>

            {/* Footer Links */}
            <div className="pt-6 border-t space-y-2">
              <button
                onClick={() => setShowGoalScreen(true)}
                className="text-blue-600 hover:underline text-sm"
              >
                Edit Weight Management Goals
              </button>
              
              <div>
                <a
                  href="#"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline text-sm inline-flex items-center gap-1"
                >
                  Find out more about weight management in our knowledge database
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* New Entry Dialog */}
      <NewEntryDialog
        open={showNewEntry}
        onOpenChange={(open) => {
          setShowNewEntry(open);
          if (!open) setEditingEntry(null);
        }}
        onSave={handleSaveEntry}
        editEntry={editingEntry || undefined}
      />
    </div>
  );
}

export default App;