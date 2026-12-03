"use client";

import { useEffect, useRef, useState } from "react";
const SET_TIME = 30 * 60;

const checkpoints = [
  { distance: 7, name: "品川" },
  { distance: 30, name: "横浜" },
  { distance: 70, name: "小田原" },
  { distance: 115, name: "熱海" },
  { distance: 165, name: "富士" },
  { distance: 220, name: "浜松" },
  { distance: 280, name: "豊橋" },
  { distance: 345, name: "名古屋" },
  { distance: 415, name: "岐阜" },
  { distance: 490, name: "米原" },
  { distance: 570, name: "大阪" },
];

export default function Home() {
  const [isStudying, setIsStudying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [finishedTime, setFinishedTime] = useState<number | null>(null);
  const [totalDistance, setTotalDistance] = useState(0);
  const [passedCheckpoint, setPassedCheckpoint] = useState<string | null>(null);
  const [isDistanceLoaded, setIsDistanceLoaded] = useState(false);

  useEffect(() => {
    if (!isStudying) return;

    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isStudying]);

  useEffect(() => {
  const savedDistance = localStorage.getItem("study-run-total-distance");

  if (savedDistance) {
    setTotalDistance(Number(savedDistance));
  }

  setIsDistanceLoaded(true);
}, []);

  const handleStart = () => {
    setIsStudying(true);
    setHasStarted(true);
  };

  const handlePause = () => {
    setIsStudying(false);
  };

  const handleFinish = () => {
  setIsStudying(false);
  setHasStarted(false);
  setFinishedTime(elapsedTime);

  const sessionDistance = (elapsedTime / 3600) * 9;
  const newTotalDistance = totalDistance + sessionDistance;

  setTotalDistance(newTotalDistance);
  localStorage.setItem(
    "study-run-total-distance",
    newTotalDistance.toString()
  );

  setElapsedTime(0);
};

  const formatTime = (time: number) => {
    const hours = Math.floor(time / 3600);
    const minutes = Math.floor((time % 3600) / 60);
    const seconds = time % 60;

    return (
      `${hours.toString().padStart(2, "0")}:` +
      `${minutes.toString().padStart(2, "0")}:` +
      `${seconds.toString().padStart(2, "0")}`
    );
  };

  // 総勉強時間から自動的に計算する
  const completedSets = Math.floor(elapsedTime / SET_TIME);

  // 現在のセット内で何秒進んでいるか
  const currentSetTime = elapsedTime % SET_TIME;

  // ゲージの進行率
  const setProgress = (currentSetTime / SET_TIME) * 100;

   // 走行距離（時速9km）
  const distance = (elapsedTime / 3600) * 9;

  // 今回の勉強で到達した累計距離
const currentTotalDistance = totalDistance + distance;

const previousTotalDistance = useRef<number | null>(null);
const checkpointTimer = useRef<NodeJS.Timeout | null>(null);

useEffect(() => {
  if (!isDistanceLoaded) return;

  if (previousTotalDistance.current === null) {
    previousTotalDistance.current = currentTotalDistance;
    return;
  }

  const passed = checkpoints
    .filter(
      (checkpoint) =>
        previousTotalDistance.current! < checkpoint.distance &&
        currentTotalDistance >= checkpoint.distance
    )
    .pop();

  previousTotalDistance.current = currentTotalDistance;

  if (passed) {
  setPassedCheckpoint(passed.name);

  if (checkpointTimer.current) {
    clearTimeout(checkpointTimer.current);
  }

  checkpointTimer.current = setTimeout(() => {
    setPassedCheckpoint(null);
    checkpointTimer.current = null;
  }, 2000);
}
}, [currentTotalDistance, isDistanceLoaded]);

    // 現在到達しているチェックポイント
  const currentCheckpoint = checkpoints.filter(
  (checkpoint) => totalDistance >= checkpoint.distance
).pop();

  // 次のチェックポイント
  const nextCheckpoint = checkpoints.find(
    (checkpoint) => totalDistance < checkpoint.distance
  );
      // 現在地から次の目的地までの進行率
  let routeProgress = 100;

  if (nextCheckpoint) {
    if (currentCheckpoint) {
      routeProgress =
        ((totalDistance - currentCheckpoint.distance) /
          (nextCheckpoint.distance - currentCheckpoint.distance)) *
        100;
    } else {
      routeProgress =
        (totalDistance / nextCheckpoint.distance) * 100;
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-8 bg-[#F5F3EC] text-[#25364D]">
      <h1 className="text-4xl font-bold">STUDY RUN</h1>

      {hasStarted ? (
        <>
          {/* 勉強時間 */}
<div className="text-center">
  <p className="text-sm font-bold tracking-[0.25em] opacity-60">
    STUDY TIME
  </p>

  <div className="mt-2 text-6xl sm:text-8xl font-mono font-bold tracking-tight">
  {formatTime(elapsedTime)}
</div>
</div>

{passedCheckpoint && (
  <div className="animate-in fade-in slide-in-from-top-2 text-center duration-500">
    <p className="text-sm font-bold tracking-[0.2em] opacity-60">
      CHECKPOINT
    </p>

    <p className="mt-1 text-2xl font-bold text-[#D99A2B]">
      {passedCheckpoint} 通過！
    </p>
  </div>
)}

          {/* セットゲージ */}
<div className="w-full max-w-xl px-6">
  <div className="rounded-2xl border-2 border-[#E3E0D7] bg-white/50 p-5">

    <div className="mb-2 flex items-center justify-between text-lg font-bold">
      <span>セット {completedSets + 1}</span>

      <span>
        {formatTime(currentSetTime)} / {formatTime(SET_TIME)}
      </span>
    </div>

    <div className="relative w-full pt-8">
      {/* 走っている人 */}
      <div
        className="absolute top-0 -translate-x-1/2 scale-x-[-1] text-3xl transition-all duration-500"
        style={{ left: `${setProgress}%` }}
      >
        🏃
      </div>

      {/* ゲージ */}
      <div className="h-6 w-full overflow-hidden rounded-full bg-[#E3E0D7]">
        <div
          className="h-full rounded-full bg-[#D99A2B] transition-all duration-500"
          style={{ width: `${setProgress}%` }}
        />
      </div>
    </div>

    <div className="mt-5 flex items-end justify-between">
  <div>
    <p className="text-sm font-bold opacity-60">
      RUNNING DISTANCE
    </p>
    <p className="mt-1 text-3xl font-mono font-bold">
      {distance.toFixed(1)} km
    </p>
  </div>

  <p className="text-sm font-bold">
    完了セット：{completedSets}
  </p>
</div>

  </div>
</div>

          {/* ボタン */}
          <div className="flex gap-4">
            {isStudying ? (
              <button
                onClick={handlePause}
                className="rounded-xl border-2 border-[#25364D] px-8 py-4 text-xl font-bold transition hover:scale-105"
              >
                一時停止
              </button>
            ) : (
              <button
                onClick={handleStart}
                className="rounded-xl border-2 border-[#25364D] px-8 py-4 text-xl font-bold transition hover:scale-105"
              >
                再開
              </button>
            )}

            <button
              onClick={handleFinish}
              className="rounded-xl bg-[#25364D] px-8 py-4 text-xl font-bold text-white transition hover:scale-105"
            >
              勉強終了
            </button>
          </div>
        </>
      ) : (
  <>
    {finishedTime !== null && (
      <div className="w-full max-w-md px-6 text-center">
        {/* 今回の記録 */}
        <div className="rounded-2xl border-2 border-[#E3E0D7] bg-white/50 p-6">
          <p className="text-sm font-bold tracking-[0.2em] opacity-60">
            THIS RUN
          </p>

          <p className="mt-2 text-lg font-bold">
            今回の勉強
          </p>

          <p className="mt-2 text-5xl font-mono font-bold">
            {formatTime(finishedTime)}
          </p>

          <p className="mt-2 text-2xl font-mono font-bold text-[#D99A2B]">
            {((finishedTime / 3600) * 9).toFixed(1)} km
          </p>
        </div>

        {/* 旅の進捗 */}
<div className="mt-8 rounded-2xl border-2 border-[#E3E0D7] bg-white/50 p-6">
  <p className="text-sm font-bold tracking-[0.2em] opacity-60">
    JOURNEY
  </p>

  <div className="mt-2 flex items-end justify-between">
    <div>
      <p className="text-sm font-bold opacity-60">
        TOTAL DISTANCE
      </p>

      <p className="mt-1 text-4xl font-mono font-bold">
        {totalDistance.toFixed(1)} km
      </p>
    </div>

    {nextCheckpoint && (
      <div className="text-right">
        <p className="text-sm font-bold opacity-60">
          NEXT
        </p>

        <p className="mt-1 text-lg font-bold">
          {nextCheckpoint.name}
        </p>
      </div>
    )}
  </div>

  {nextCheckpoint && (
    <>
      <div className="mt-6">
        <div className="h-4 w-full overflow-hidden rounded-full bg-[#E3E0D7]">
          <div
            className="h-full rounded-full bg-[#D99A2B] transition-all duration-500"
            style={{ width: `${routeProgress}%` }}
          />
        </div>

        <div className="mt-2 flex justify-between text-sm font-bold opacity-60">
          <span>
            {currentCheckpoint?.name ?? "東京駅"}
          </span>

          <span>
            あと {(nextCheckpoint.distance - totalDistance).toFixed(1)} km
          </span>
        </div>
      </div>
    </>
  )}
</div>
      </div>
    )}

    {finishedTime === null && (
      <div className="text-center">
        <p className="text-lg font-bold">
          勉強した時間だけ、旅が進む。
        </p>

        <p className="mt-2 text-sm font-bold opacity-60">
          30分 = 4.5 km
        </p>
      </div>
    )}

    <button
      onClick={handleStart}
      className="rounded-xl bg-[#25364D] px-10 py-5 text-xl font-bold text-white transition hover:scale-105"
    >
      {finishedTime !== null ? "もう一度勉強する" : "勉強開始"}
    </button>
  </>
)}
    </main>
  );
}