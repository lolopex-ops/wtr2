import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { ExternalLink } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { useState, useEffect } from "react";

interface ToolsTabProps {
  isActive?: boolean;
}

export function ToolsTab({ isActive }: ToolsTabProps) {
  const [showDialog, setShowDialog] = useState(false);

  // Open dialog when tab becomes active
  useEffect(() => {
    if (isActive) {
      setShowDialog(true);
    }
  }, [isActive]);

  const tools = [
    {
      title: "BMI Tracker",
      description: "Calculate and track your Body Mass Index over time",
      url: "#",
    },
    {
      title: "Calories Burned",
      description: "Estimate calories burned during various activities",
      url: "#",
    },
    {
      title: "Is Your Weight Increasing Your Health Risks?",
      description: "Learn about weight-related health risks",
      url: "#",
    },
    {
      title: "Fat Tracking Challenge",
      description: "Track your body fat percentage and set goals",
      url: "#",
    },
    {
      title: "Break the Chain Challenge",
      description: "Build healthy habits through consistency tracking",
      url: "#",
    },
  ];

  return (
    <>
      <div className="text-center py-8 text-muted-foreground">
        <p>Click the Tools tab to view available health tools and resources</p>
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Health Tools & Resources</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-3 mt-4">
            {tools.map((tool) => (
              <a
                key={tool.title}
                href={tool.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block border rounded-lg p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-medium text-base mb-1 flex items-center gap-2">
                      {tool.title}
                      <ExternalLink className="h-4 w-4 text-blue-600" />
                    </h3>
                    <p className="text-sm text-muted-foreground">{tool.description}</p>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}