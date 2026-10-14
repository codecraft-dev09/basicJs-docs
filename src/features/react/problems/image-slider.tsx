"use client";

import { useEffect, useState } from "react";

// ছবিগুলো public/ ফোল্ডারে থাকতে হবে; "/" দিয়ে শুরু মানে public/ থেকে
const SLIDE_IMAGES = [
  "/img-1.png",
  "/img-2.png",
  "/img-3.png",
  "/img-4.png",
  "/img-5.png",
  "/img-6.png",
];

// সহজ ভাষায়: Image Slider। প্রতি ৩ সেকেন্ডে নিজে থেকে পরের ছবি আসে, Prev/Next দিয়েও হাতে বদলানো যায়।
// শেষ ছবির পর আবার প্রথমটায় ফেরে (loop), আর হাতে বদলালে auto timer আবার ৩ সেকেন্ড থেকে শুরু হয়।
export default function ImageSlider() {
  const [currentIndex, setCurrentIndex] = useState(0); // এখন কোন ছবি দেখাচ্ছি (0 থেকে শুরু)

  // currentIndex বদলালেই (auto বা button চাপলে) পুরনো timer বাতিল হয়ে নতুন ৩ সেকেন্ডের timer শুরু হয়
  // (setTimeout একবারই চলে; index বদলালে effect আবার চলে বলে মনে হয় বারবার চলছে)
  useEffect(() => {
    const slideTimer = setTimeout(() => {
      setCurrentIndex((i) => (i + 1) % SLIDE_IMAGES.length);
    }, 3000);

    return () => clearTimeout(slideTimer); // unmount বা index বদলালে পুরনো timer বন্ধ
  }, [currentIndex]);

  // % দিয়ে loop: শেষ ছবির পর 0, আর প্রথম ছবির আগে শেষ ছবি (-1 হলে + length দিয়ে ঠিক করি)
  const handlePrevious = () =>
    setCurrentIndex(
      (index) => (index - 1 + SLIDE_IMAGES.length) % SLIDE_IMAGES.length,
    );
  const handleNext = () =>
    setCurrentIndex((index) => (index + 1) % SLIDE_IMAGES.length);

  return (
    <div className="flex w-fit flex-col gap-4">
      <img
        src={SLIDE_IMAGES[currentIndex]}
        alt={`Slide ${currentIndex + 1} of ${SLIDE_IMAGES.length}`}
        className="h-64 w-64 rounded-2xl object-contain bg-cyan-50"
      />

      {/* Controls: Prev | বর্তমান ছবি / মোট ছবি | Next */}
      <div className="flex items-center justify-center gap-4">
        <button type="button" onClick={handlePrevious}>
          Prev
        </button>
        <span>
          {currentIndex + 1} / {SLIDE_IMAGES.length}
        </span>
        <button type="button" onClick={handleNext}>
          Next
        </button>
      </div>
    </div>
  );
}

/**
 * ============================================================
 * Interview Q&A (এই task নিয়ে যে প্রশ্নগুলো interview এ বারবার আসে)
 * ============================================================
 *
 * Q1. setTimeout আর setInterval এর পার্থক্য কী? এখানে কোনটা কেন?
 * A. setTimeout: নির্দিষ্ট সময় পর একবার চলে। setInterval: নির্দিষ্ট সময় পরপর বারবার চলে, clear না করা পর্যন্ত।
 *    এখানে setTimeout + [currentIndex] ব্যবহার করেছি। index বদলালেই effect আবার চলে, পুরনো timer বাতিল হয়ে
 *    নতুন ৩ সেকেন্ড শুরু হয়। তাই Next চাপার ১ সেকেন্ড পরেই auto slide হয়ে ছবি "লাফিয়ে" যায় না।
 *    setInterval নিজের ছন্দে চলে, button চাপলেও reset হয় না (কোড সরল, কিন্তু UX একটু খারাপ)।
 *    setInterval দিলে dependency [] হত আর cleanup এ clearInterval।
 *
 * Q2. useEffect এর cleanup (clearTimeout) কেন দরকার?
 * A. Cleanup না দিলে: (১) component unmount হলেও timer চলত, বন্ধ হওয়া component এর state update করতে চাইত (memory leak),
 *    (২) index বদলালে আগের timer থেকে যেত, ফলে একসাথে একাধিক timer চলে slide দ্রুত বা এলোমেলো হয়ে যেত।
 *    cleanup প্রতিবার effect আবার চলার ঠিক আগে এবং unmount এ চলে।
 *
 * Q3. Loop (শেষের পর প্রথম) কীভাবে হচ্ছে? modulo কেন?
 * A. Next: (index + 1) % length। শেষ ছবির index 5 হলে (5 + 1) % 6 = 0, তাই প্রথম ছবিতে ফেরে।
 *    Prev: (index - 1 + length) % length। index 0 হলে (0 - 1) % 6 = -1 (JS এ negative আসে), তাই আগে + length করি:
 *    (0 - 1 + 6) % 6 = 5, মানে শেষ ছবি। ভুল: শুধু (index - 1) % length লিখলে negative index পেয়ে ছবি দেখা যায় না।
 *
 * Q4. setCurrentIndex((index) => ...) এভাবে function দিই কেন, সরাসরি setCurrentIndex(currentIndex + 1) না কেন?
 * A. Functional update সবসময় সর্বশেষ state পায়। সরাসরি লিখলে closure এ আটকে থাকা পুরনো মান ব্যবহার হতে পারে
 *    (বিশেষ করে timer বা দ্রুত একাধিক click এ)। নিয়ম: নতুন state পুরনো state এর উপর নির্ভর করলে functional update।
 *
 * Q5. currentIndex আলাদা state না রেখে কি ছবিই state এ রাখা যেত?
 * A. না, index রাখাই ভালো। ছবির list থেকে index দিয়ে ছবি পাওয়া যায় (derived), তাই একই তথ্য দুই জায়গায় রাখার দরকার নেই।
 *    index থেকে "কততম ছবি" (1 / 6) আর prev/next হিসাবও সহজ হয়।
 *
 * Q6. ছবি দেখা না গেলে কী দেখব?
 * A. "/img-1.png" মানে public/img-1.png। public/ ফোল্ডার বা ফাইলের নাম ভুল হলে 404 আসে (Network tab এ দেখো)।
 *    "@/assets/img-1.png" কে string এ লিখলে alias কাজ করে না; ওটা করতে হলে `import img from "@/assets/img-1.png"` লিখতে হয়।
 *
 * Q7. <img> আর next/image এর পার্থক্য? alt কেন দিই?
 * A. next/image স্বয়ংক্রিয় optimization (size, format, lazy loading) দেয়, কিন্তু width/height লাগে। <img> সরল, তবে lint warning আসতে পারে।
 *    alt: screen reader এর জন্য ছবির বর্ণনা, আর ছবি লোড না হলে এই text দেখা যায়। তাই "Slide 1 of 6" এর মতো অর্থপূর্ণ text দিই।
 *
 * Q8. Button এ type="button" কেন?
 * A. <button> এর default type="submit"। form এর ভেতরে থাকলে click এ form submit হয়ে page reload হতে পারে।
 *    type="button" দিলে এই ঝুঁকি থাকে না।
 */
