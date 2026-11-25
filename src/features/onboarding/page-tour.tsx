"use client";

import { useState } from "react";
import { finishPageTourAction } from "./actions";
import { KikiTour } from "./kiki-tour";
import { useMainTourActive } from "./onboarding-provider";
import { pageTours, type PageTourId } from "./tutorial-steps";

// Tur satu halaman yang tampil sekali, saat halaman pertama kali dibuka.
export function PageTour({ id, show }: { id: PageTourId; show: boolean }) {
  const mainActive = useMainTourActive();
  const [open, setOpen] = useState(show);
  return (
    <KikiTour
      open={open && !mainActive}
      steps={pageTours[id]}
      onFinish={(intent) => {
        const form = new FormData();
        form.set("tour", id);
        form.set("intent", intent);
        return finishPageTourAction(form);
      }}
      onClose={() => setOpen(false)}
    />
  );
}
