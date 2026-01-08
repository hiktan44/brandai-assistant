import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Calendar, Clock } from "lucide-react";

export default function ScheduleContentDialog({ content, open, onClose, onSchedule }) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("12:00");

  const handleSchedule = () => {
    if (!date) return;
    
    const scheduledDateTime = new Date(`${date}T${time}`);
    onSchedule(scheduledDateTime.toISOString());
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-slate-900 border-white/10 text-white">
        <DialogHeader>
          <DialogTitle>İçeriği Zamanla</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-white/60 mb-2 block flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Tarih
            </label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-white/5 border-white/10 text-white"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div>
            <label className="text-sm text-white/60 mb-2 block flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Saat
            </label>
            <Input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="bg-white/5 border-white/10 text-white"
            />
          </div>

          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-sm">
            <p className="text-white/70">
              İçerik <span className="text-red-400 font-medium">{content?.platform}</span> platformu için zamanlanacak
            </p>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1 border-white/20 bg-slate-800 text-white hover:bg-slate-700"
            >
              İptal
            </Button>
            <Button
              onClick={handleSchedule}
              disabled={!date}
              className="flex-1 bg-gradient-to-r from-red-500 to-orange-600 hover:from-red-600 hover:to-orange-700"
            >
              Zamanla
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}