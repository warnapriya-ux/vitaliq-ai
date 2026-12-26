import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { DEMO_VIDEOS } from "@/lib/exerciseCatalog";

// Generated demo clips for the catalog, so a move plays straight away.
export default function useExerciseMedia() {
  const [media, setMedia] = useState({});

  useEffect(() => {
    let alive = true;
    base44.entities.ExerciseMedia.filter({ status: "generated" })
      .then((res) => {
        const rows = Array.isArray(res) ? res : res?.items ?? [];
        if (!alive) return;
        const map = {};
        rows.forEach((row) => {
          if (row.video_url) map[row.exercise_id] = row.video_url;
        });
        setMedia(map);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  return (exercise) => (exercise ? media[exercise.id] || DEMO_VIDEOS[exercise.id] || null : null);
}