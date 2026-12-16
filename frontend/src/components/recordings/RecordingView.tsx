"use client";

import { useEffect, useMemo, useState } from "react";
import { resolveAudioUrl, type RecordingDetail } from "@/lib/api";
import { computePeaks } from "@/lib/peaks";
import { useAudioPlayer } from "@/lib/useAudioPlayer";
import { formatTimestamp } from "@/lib/format";
import { RecordingHeader } from "@/components/recordings/RecordingHeader";
import { AudioPlayerCard } from "@/components/recordings/AudioPlayerCard";
import { SpeakersList } from "@/components/recordings/SpeakersList";
import { TranscriptPanel } from "@/components/recordings/TranscriptPanel";

export function RecordingView({ record }: { record: RecordingDetail }) {
  const [title, setTitle] = useState(record.title);
  const [speakerFilter, setSpeakerFilter] = useState<string | null>(null);
  const [peaks, setPeaks] = useState<number[] | null>(record.peaks ?? null);

  const src = resolveAudioUrl(record.audioUrl);
  const player = useAudioPlayer(src);
  const { controls } = player;

  useEffect(() => {
    setTitle(record.title);
    setSpeakerFilter(null);
  }, [record.id, record.title]);

  // Осциллограмма: сначала peaks из backend, иначе считаем из самого файла.
  useEffect(() => {
    if (!src) {
      setPeaks(null);
      return;
    }
    if (record.peaks?.length) {
      setPeaks(record.peaks);
      return;
    }
    let cancelled = false;
    computePeaks(src).then((computed) => {
      if (!cancelled && computed) setPeaks(computed);
    });
    return () => {
      cancelled = true;
    };
  }, [src, record.peaks]);

  const speakers = record.speakers ?? [];
  const segments = record.segments ?? [];

  const transcriptText = useMemo(() => {
    return segments
      .slice()
      .sort((a, b) => a.startSeconds - b.startSeconds)
      .map((segment) => {
        const index = speakers.findIndex(
          (s) => s.id === segment.speakerId || s.name === segment.speakerName,
        );
        const name =
          (index >= 0 ? speakers[index]?.name : undefined) ??
          segment.speakerName ??
          "Спикер";
        return `[${formatTimestamp(segment.startSeconds)}] ${name}: ${segment.text}`;
      })
      .join("\n\n");
  }, [segments, speakers]);

  return (
    <div className="mx-auto w-full max-w-[1248px]">
      <RecordingHeader
        record={record}
        title={title}
        audioSrc={src}
        transcriptText={transcriptText}
        onRename={setTitle}
      />

      <div className="mt-3 grid gap-3 lg:grid-cols-[336px_minmax(0,1fr)] lg:items-start">
        <div className="space-y-3">
          <AudioPlayerCard
            controls={controls}
            peaks={peaks}
            hasAudio={Boolean(src)}
          />
          <SpeakersList
            speakers={speakers}
            selectedId={speakerFilter}
            onSelect={setSpeakerFilter}
          />
        </div>

        <TranscriptPanel
          status={record.status}
          segments={segments}
          speakers={speakers}
          language={record.language}
          speakerFilter={speakerFilter}
          onClearSpeakerFilter={() => setSpeakerFilter(null)}
          onSeek={(seconds) => {
            controls.seek(seconds);
            if (!controls.playing) controls.toggle();
          }}
          hasAudio={Boolean(src)}
        />
      </div>

      {src && (
        <audio
          ref={player.audioRef}
          src={src}
          preload="metadata"
          onPlay={player.onPlay}
          onPause={player.onPause}
          onTimeUpdate={player.onTimeUpdate}
          onLoadedMetadata={player.onLoadedMetadata}
          onEnded={player.onEnded}
          onError={player.onError}
        />
      )}
    </div>
  );
}
