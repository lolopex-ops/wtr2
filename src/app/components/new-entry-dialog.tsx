import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

interface NewEntryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (weight: number, date: Date, notes?: string) => void;
  editEntry?: {
    id: string;
    weight: number;
    date: Date;
    notes?: string;
  };
}

export function NewEntryDialog({ open, onOpenChange, onSave, editEntry }: NewEntryDialogProps) {
  const [weight, setWeight] = useState(editEntry?.weight.toString() || "");
  
  // Format date as YYYY-MM-DD for input
  const formatDateForInput = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  
  const [dateStr, setDateStr] = useState(() => 
    formatDateForInput(editEntry?.date || new Date())
  );
  
  const [time, setTime] = useState(() => {
    const d = editEntry?.date || new Date();
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
  });
  
  const [notes, setNotes] = useState(editEntry?.notes || "");

  const handleSave = () => {
    const weightNum = parseFloat(weight);
    if (!weightNum || weightNum <= 0) {
      return;
    }

    if (!dateStr || !time) {
      return;
    }

    // Parse date and time
    const [hours, minutes] = time.split(":").map(Number);
    const finalDate = new Date(dateStr);
    finalDate.setHours(hours, minutes, 0, 0);

    onSave(weightNum, finalDate, notes || undefined);
    
    // Reset form
    setWeight("");
    setDateStr(formatDateForInput(new Date()));
    const now = new Date();
    setTime(`${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`);
    setNotes("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editEntry ? "Edit Entry" : "New Entry"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="weight">Weight (lbs)</Label>
            <Input
              id="weight"
              type="number"
              step="0.1"
              placeholder="Enter weight"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              maxLength={6}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="time">Time</Label>
            <Input
              id="time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Input
              id="notes"
              type="text"
              placeholder="Add notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleSave} className="flex-1">
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}