"use client";

import { AccessModal } from "@/components/AccessModal";

export default function TempAccess() {
  return (
    <div className="min-h-screen bg-page">
      <AccessModal open folderName="пп" onClose={() => {}} />
    </div>
  );
}
