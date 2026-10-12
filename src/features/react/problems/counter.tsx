"use client";
import React, { useState } from "react";

// সহজ ভাষায়: + চাপলে count বাড়ে, - চাপলে কমে (0 এর নিচে যায় না), Reset চাপলে আবার 0 হয়।
// উদাহরণ: 0 -> + + -> 1 -> 2 -> 1 -> Reset -> 0
export default function Counter() {
  const [count, setCount] = useState<number>(0); // বর্তমান count; শুরুতে 0, বদলালে UI নতুন করে render হয়

  // updater function (currentCount => ...) দিই, যাতে সবসময় সর্বশেষ state এর উপর কাজ হয় (পুরনো মান নিয়ে ভুল হয় না)
  const handleIncrement = () => setCount((c) => c + 1); // 1 বাড়ায়
  const handleDecrement = () => setCount((c) => Math.max(0, c - 1)); // 1 কমায়, Math.max(0, ...) এর কারণে negative হয় না
  const handleReset = () => setCount(0); // সরাসরি 0 বসায়, আগের মান লাগে না তাই updater দরকার নেই

  return (
    <div>
      <div className="flex flex-row items-center gap-x-4 border w-fit p-2.5 rounded-xl mb-5">
        <button
          onClick={handleDecrement}
          className="bg-cyan-200 px-4 py-1 text-base font-bold text-cyan-600 rounded cursor-pointer"
        >
          -
        </button>
        <p className="font-bold text-base">{count}</p>
        <button
          onClick={handleIncrement}
          className="bg-cyan-200 px-4 py-1 text-base font-bold text-cyan-600 rounded cursor-pointer"
        >
          +
        </button>
      </div>

      {/* Reset বোতাম */}
      <button
        onClick={handleReset}
        className="bg-cyan-600 px-4 py-2 rounded-xl text-cyan-50 font-bold cursor-pointer"
      >
        Reset
      </button>
    </div>
  );
}

// সারসংক্ষেপ (Summary):
// 1. useState দিয়ে count রাখি, শুরুতে 0।
// 2. + / - এ setCount এ updater function দিই, তাই সর্বশেষ মানের উপর কাজ হয়।
// 3. Math.max(0, ...) দিয়ে count কে 0 এর নিচে যেতে দিই না।
// 4. Reset এ সরাসরি setCount(0)।
// Interview points: useState, Functional update (setCount(prev => ...)), Event handler, Re-render।
// মনে রাখো: setCount(count + 1) পরপর দুইবার লিখলে 1ই বাড়ে (কারণ দুটোই একই পুরনো count দেখে)। setCount(c => c + 1) দুইবার লিখলে 2 বাড়ে।
