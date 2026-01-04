import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Alert, AlertDescription } from "./ui/alert";

interface InitialGoalScreenProps {
  onComplete: (height: number, weightGoal: number) => void;
}

export function InitialGoalScreen({ onComplete }: InitialGoalScreenProps) {
  const [heightFeet, setHeightFeet] = useState("");
  const [heightInches, setHeightInches] = useState("");
  const [weightGoal, setWeightGoal] = useState("");
  const [error, setError] = useState("");

  const calculateBMI = (weightLbs: number, heightInches: number) => {
    return (weightLbs / (heightInches * heightInches)) * 703;
  };

  const getHealthyWeightRange = (heightInches: number) => {
    // BMI 18.6 to 24.9
    const lowerWeight = (18.6 * heightInches * heightInches) / 703;
    const upperWeight = (24.9 * heightInches * heightInches) / 703;
    return { lower: Math.round(lowerWeight), upper: Math.round(upperWeight) };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const feet = parseFloat(heightFeet);
    const inches = parseFloat(heightInches) || 0;
    const goal = parseFloat(weightGoal);

    if (!feet || feet <= 0) {
      setError("Please enter a valid height.");
      return;
    }

    if (!goal || goal <= 0) {
      setError("Please enter a valid weight goal.");
      return;
    }

    const totalHeightInches = (feet * 12) + inches;
    const healthyRange = getHealthyWeightRange(totalHeightInches);

    if (goal < healthyRange.lower) {
      setError(`Your weight goal cannot be below your healthy weight range (${healthyRange.lower} lbs).`);
      return;
    }

    const goalBMI = calculateBMI(goal, totalHeightInches);
    if (goalBMI < 18.5) {
      setError("Your weight goal would result in an unhealthy BMI below 18.5.");
      return;
    }

    onComplete(totalHeightInches, goal);
  };

  const totalHeightInches = (parseFloat(heightFeet) || 0) * 12 + (parseFloat(heightInches) || 0);
  const healthyRange = totalHeightInches > 0 ? getHealthyWeightRange(totalHeightInches) : null;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Weight Management Goals</CardTitle>
          <CardDescription>Set your weight management goals</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-sm">
                Goal setting can be a very powerful tool to assist you in achieving your weight management goals. 
                If your goal is weight loss, choose a weight loss goal that falls within your healthy weight range 
                or follow your MD recommendations. A healthy and safe weight loss pace is approximately 1–2 pounds 
                per week to help ensure long-term success.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label>Your Height</Label>
                  <div className="flex gap-2 mt-2">
                    <div className="flex-1">
                      <Input
                        type="number"
                        placeholder="Feet"
                        value={heightFeet}
                        onChange={(e) => setHeightFeet(e.target.value)}
                        min="1"
                        max="8"
                        required
                      />
                    </div>
                    <div className="flex-1">
                      <Input
                        type="number"
                        placeholder="Inches"
                        value={heightInches}
                        onChange={(e) => setHeightInches(e.target.value)}
                        min="0"
                        max="11"
                      />
                    </div>
                  </div>
                </div>

                {healthyRange && (
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <p className="text-sm">
                      Your healthy weight range is between <strong>{healthyRange.lower} lbs</strong> and{" "}
                      <strong>{healthyRange.upper} lbs</strong>.
                    </p>
                  </div>
                )}

                <div>
                  <Label htmlFor="weightGoal">My weight goal (lbs)</Label>
                  <Input
                    id="weightGoal"
                    type="number"
                    step="0.1"
                    placeholder="Enter your weight goal"
                    value={weightGoal}
                    onChange={(e) => setWeightGoal(e.target.value)}
                    required
                    className="mt-2"
                  />
                </div>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full">
                Save
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
