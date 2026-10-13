"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useState, type ChangeEvent } from "react";

const PRODUCTS_PER_PAGE = 10; // এক page এ কয়টা product দেখাবে
const DEBOUNCE_DELAY = 500; // টাইপ থামার কত ms পর API call হবে

type Product = {
  id: number;
  title: string;
};

type ProductsResponse = {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
};

// সহজ ভাষায়: TanStack Query দিয়ে Search + Pagination। টাইপ থামার 500ms পর API call হয়, loading ও error দেখায়।
export default function TanStackQueryWithDebounce() {
  const [query, setQuery] = useState(""); // input এর বর্তমান text; প্রতিবার টাইপ করলে বদলায়
  const [debouncedQuery, setDebouncedQuery] = useState(""); // টাইপ থামার 500ms পরের text; API এটা দিয়েই call হয়
  const [page, setPage] = useState(0); // বর্তমান page (0 থেকে শুরু)

  // query বদলালে 500ms পর debouncedQuery update হবে; তার মধ্যে আবার টাইপ করলে আগের timer cancel
  // (cleanup এর clearTimeout এটাই debounce এর কাজ)
  useEffect(() => {
    const debounceTimer = setTimeout(
      () => setDebouncedQuery(query),
      DEBOUNCE_DELAY,
    );
    return () => clearTimeout(debounceTimer);
  }, [query]);

  /**
   * useQuery: server থেকে data আনা + cache + loading/error state, সব একসাথে সামলায়।
   * আগে এর জন্য useEffect + fetch + 4টা useState লাগত।
   *
   * ফেরত আসা মান:
   *  - data              : API এর result ({ products, total, ... }); আসার আগে undefined
   *  - isLoading         : একদম প্রথমবার, যখন cache এ কিছুই নেই -> "Loading..." দেখাতে
   *  - isFetching        : যেকোনো request চলার সময় true (cache থাকলেও) -> "Updating..." ও button disable
   *  - isPlaceholderData : এখন যা দেখাচ্ছি তা আগের page এর পুরনো data (keepPreviousData)
   *  - isError / error   : request fail হলে true / error object (error.message দেখাই)
   *
   * Options:
   *  - queryKey        : cache এর "ঠিকানা"। debouncedQuery বা page বদলালেই TanStack Query নতুন করে fetch করে
   *                      (আগের useEffect এর dependency array এর কাজ)। queryFn এ যা যা ব্যবহার করি
   *                      (search text, page) সব key তে রাখতে হবে, নইলে data বদলাবে না।
   *  - queryFn         : আসল fetch function। Promise return করে; throw করলে isError true হয়।
   *                      fetch শুধু network error এ throw করে, 404/500 এ করে না, তাই response.ok নিজে check করি।
   *  - signal          : TanStack Query দেওয়া AbortSignal। key বদলে গেলে পুরনো request বাতিল হয়।
   *  - URLSearchParams : query string নিরাপদে বানায় (space, & ইত্যাদি নিজেই encode করে)।
   *  - skip            : আগের page এর product গুলো বাদ দিয়ে শুরু (page 2 -> skip = 1 * 10 = 10)।
   *  - placeholderData : নতুন key এর data আসার আগ পর্যন্ত আগের data দেখায়, list খালি হয়ে ঝাঁকি খায় না।
   */
  const { data, isLoading, isFetching, isPlaceholderData, isError, error } =
    useQuery({
      queryKey: ["products", debouncedQuery, page], // search text বা page বদলালেই নতুন request
      queryFn: async ({ signal }) => {
        // skip = আগের page এর product গুলো বাদ দিয়ে শুরু
        const params = new URLSearchParams({
          q: debouncedQuery,
          limit: String(PRODUCTS_PER_PAGE),
          skip: String(page * PRODUCTS_PER_PAGE),
        });
        const response = await fetch(
          `https://dummyjson.com/products/search?${params.toString()}`,
          { signal },
        );

        if (!response.ok) {
          throw new Error("Something went wrong. Please try again.");
        }

        return (await response.json()) as ProductsResponse;
      },
      placeholderData: keepPreviousData, // নতুন page আসার সময় আগের data দেখায়, list খালি হয়ে ঝাঁকি খায় না
    });

  const products = data?.products ?? []; // API থেকে পাওয়া product list
  const totalPages = Math.ceil((data?.total ?? 0) / PRODUCTS_PER_PAGE); // মোট page সংখ্যা

  const handleQueryChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value); // শুধু text বদলায়, API call না
    setPage(0); // নতুন query তে আবার প্রথম page থেকে শুরু
  };

  return (
    <section aria-label="Product search and pagination">
      <label htmlFor="product-search" className="sr-only">
        Search products
      </label>
      <input
        id="product-search"
        type="search"
        value={query}
        onChange={handleQueryChange}
        placeholder="Search products..."
        className="h-12 rounded-xl border-2 border-cyan-600 px-4"
      />

      {/* Loading / Error / Empty: কোন অবস্থায় কী দেখাবে */}
      {isLoading && (
        <p className="py-2.5 text-base font-bold text-blue-600" role="status">
          Loading products...
        </p>
      )}
      {isFetching && !isLoading && (
        <p className="py-2.5 text-sm text-slate-600" role="status">
          Updating products...
        </p>
      )}
      {isError && (
        <p className="py-2.5 text-base font-bold text-red-600" role="alert">
          {error.message}
        </p>
      )}
      {!isLoading && !isFetching && !isError && products.length === 0 && (
        <p className="py-2.5 text-base font-bold text-slate-600">
          No products found.
        </p>
      )}

      {!isError && products.length > 0 && (
        <ul aria-busy={isFetching} className="mt-2">
          {products.map((product) => (
            <li
              key={product.id}
              className="my-2.5 w-fit rounded-2xl border border-amber-300 p-2.5"
            >
              {product.title}
            </li>
          ))}
        </ul>
      )}

      {/* Pagination: Prev | বর্তমান page / মোট page | Next */}
      <nav
        aria-label="Product pages"
        className="my-5 flex flex-row items-center space-x-4"
      >
        <button
          type="button"
          disabled={page === 0 || isFetching}
          onClick={() => setPage((currentPage) => Math.max(0, currentPage - 1))}
          className="w-fit cursor-pointer rounded-xl border border-cyan-600 px-4 py-2 text-md font-semibold text-cyan-600 hover:bg-cyan-600 hover:text-cyan-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Prev
        </button>

        <p
          aria-live="polite"
          className="w-fit rounded-xl bg-cyan-600 px-4 py-2 text-base font-extrabold text-cyan-50"
        >
          {page + 1} / {totalPages || 1}
        </p>

        <button
          type="button"
          disabled={isFetching || isPlaceholderData || page + 1 >= totalPages}
          onClick={() => setPage((currentPage) => currentPage + 1)}
          className="w-fit cursor-pointer rounded-xl border border-cyan-600 px-4 py-2 text-md font-semibold text-cyan-600 hover:bg-cyan-600 hover:text-cyan-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next
        </button>
      </nav>
    </section>
  );
}

/**
 * ============================================================
 * Interview Q&A (এই task নিয়ে যে প্রশ্নগুলো interview এ বারবার আসে)
 * ============================================================

 * Q1. Debounce কী? এখানে কেন দরকার?
 * A. Debounce মানে "টাইপ থামার পর নির্দিষ্ট সময় অপেক্ষা করে তারপর কাজ করা"।
 *    ছাড়া: "phone" লিখলে p, ph, pho, phon, phone = ৫টা request। দিলে: ১টা।
 *    ফলে server এর load, network খরচ আর UI ঝিলিক কমে। বাস্তবে দ্রুত API তে 200ms, ধীর API তে 300-350ms common।
 *    এখানে `query` (input এ যা লেখা) আর `debouncedQuery` (500ms পরের মান) আলাদা state;
 *    queryKey তে শুধু `debouncedQuery` যায়, তাই থামার আগে কোনো request হয় না।
 *
 * Q2. Debounce থাকলেও কি race condition হতে পারে?
 * A. হ্যাঁ। Debounce শুধু request এর সংখ্যা কমায়, response কখন আসবে তা ঠিক করে না।
 *    উদাহরণ: "ab" এর request ধীর, "abc" এর দ্রুত -> "abc" এর result আগে এসে পরে "ab" এরটা এসে overwrite করতে পারে।
 *    useEffect + fetch এ সমাধান: AbortController বা `ignore` flag দিয়ে cleanup।
 *    TanStack Query তে: queryKey আলাদা বলে প্রতিটা আলাদা cache entry, আর `{ signal }` fetch এ দিলে পুরনোটা cancel হয়।
 *
 * Q3. Debounce করার সময় page কেন debounce করি না?
 * A. Text টাইপ করা ঘনঘন হয়, তাই delay লাগে। কিন্তু Next/Prev click একটা ইচ্ছাকৃত কাজ, সাথে সাথে হওয়া উচিত।
 *    তাই শুধু text debounce হয়, `page` সরাসরি queryKey তে যায়।
 *    একটা সাধারণ ভুল: useEffect এর dependency তে [query, page] রেখে পুরোটা debounce করলে page বদলাতেও 500ms দেরি হয়।
 *
 * Q4. নতুন search করলে page 0 তে reset কেন?
 * A. ধরো তুমি page 5 এ আছ, তারপর এমন কিছু search করলে যার মাত্র ১ page result। page 5 তে কিছুই থাকবে না।
 *    তাই handleQueryChange এ setPage(0) করি।

 *
 * Q5. isLoading আর isFetching এর পার্থক্য কী?
 * A. isLoading: cache এ কোনো data নেই এবং প্রথমবার আনা হচ্ছে। (v5: isPending && isFetching)
 *    isFetching: যেকোনো request চলছে, cache এ data থাকলেও (background refetch সহ)।
 *    উদাহরণ: page 1 -> page 2 গেলে প্রথমবার isLoading=true। page 1 এ ফিরলে cache আছে, তাই isLoading=false,
 *    আর stale হলে শুধু isFetching=true হয়ে পেছনে নতুন করে আনে। তাই এখানে "Loading" এর জন্য isLoading,
 *    "Updating..." ও button disable এর জন্য isFetching ব্যবহার করেছি।
 *
 * Q6. keepPreviousData / placeholderData কী? v4 থেকে v5 এ কী বদলেছে?
 * A. page বা key বদলালে নতুন data না আসা পর্যন্ত আগের data দেখায়, ফলে list খালি হয়ে "loading -> success" ঝিলিক হয় না।
 *    v4: `keepPreviousData: true` আর flag `isPreviousData`।
 *    v5: `placeholderData: keepPreviousData` (import করা function) আর flag `isPlaceholderData`।
 *    placeholder data cache এ জমা হয় না। isPlaceholderData true মানে "যা দেখছি তা পুরনো page এর"।
 *    তাই Next button তে `isPlaceholderData` দিয়ে disable করি, নইলে লোড শেষ হওয়ার আগেই আবার Next চাপা যেত।
 *
 * Q7. staleTime আর gcTime (আগের নাম cacheTime) এর পার্থক্য কী?
 * A. staleTime: data কতক্ষণ "fresh" থাকবে। fresh থাকলে mount বা window focus এ refetch হয় না। default 0
 *    (আসার সাথে সাথেই stale)। Infinity দিলে কখনো stale হয় না।
 *    gcTime: কোনো component data ব্যবহার না করলে (inactive) cache এ কতক্ষণ memory তে থাকবে। default 5 মিনিট। v5 এ নাম বদলেছে।
 *    সহজ কথা: staleTime = "কতক্ষণ বিশ্বাস করব", gcTime = "কতক্ষণ মনে রাখব"।
 *    উদাহরণ: useQuery({ queryKey, queryFn, staleTime: 60_000 }) -> ১ মিনিট একই key তে ফিরলে network call হবে না।
 *    এখানে দিলে একই search বারবার করলে server এ আর যেতই না।
 *
 * Q8. queryKey কেন array? এতে কী কী রাখব?
 * A. queryKey হলো cache এর unique ঠিকানা (ভেতরে hash করে Map এ রাখা হয়)। queryFn এ যা যা ব্যবহার করো
 *    (search text, page, filter, id) সব key তে রাখো, না রাখলে key না বদলে data পুরনো থেকে যায়।
 *    ভুল: queryKey: ["products"] আর fetch এ page ব্যবহার -> page বদলালে কিছুই হয় না।
 *    ঠিক: queryKey: ["products", query, page]।
 *    আরেকটা সুবিধা: queryClient.invalidateQueries({ queryKey: ["products"] }) দিলে "products" দিয়ে শুরু সব entry একসাথে refetch হয়।
 *
 * Q9. fetch এ response.ok কেন check করি? throw কেন?
 * A. fetch শুধু network error এ reject করে। 404 বা 500 এও promise resolve হয়ে যায়।
 *    তাই !response.ok হলে নিজে throw না করলে TanStack Query এটাকে সফল ভাববে, isError কখনো true হবে না।
 *    queryFn throw করলে (বা reject করলে) তবেই isError ও error পাওয়া যায়। default এ ৩ বার retry-ও করে।
 *
 * Q10. useEffect + fetch আর useQuery এর মধ্যে পার্থক্য কী? কেন useQuery?
 * A. useEffect + fetch এ নিজে বানাতে হয়: loading/error/data state, race condition handle, cache, retry, dedupe।
 *    useQuery এ এগুলো built-in: caching, একই key এর একাধিক component এ request একবারই (deduplication),
 *    background refetch, retry, window focus এ refetch, devtools। এটা server state এর জন্য;
 *    UI state (input এর text, modal খোলা কিনা) এর জন্য এখনো useState-ই ঠিক।
 *
 * Q11. Debounce আর Throttle এর পার্থক্য?
 * A. Debounce: থামার পর একবার চলে (search box, resize শেষে)।
 *    Throttle: নির্দিষ্ট সময় পরপর সর্বোচ্চ একবার চলে, চলতে থাকলেও (scroll, mouse move)।
 *    উদাহরণ: scroll এ প্রতি 200ms এ একবার position save = throttle। search এ টাইপ থামলে call = debounce।
 *
 * Q12. Next.js এ QueryClient কেন useState দিয়ে বানাই, layout এ কেন না?
 * A. layout Server Component, QueryClient class object যা server -> client এ পাঠানো যায় না। তাই "use client" provider এর ভেতরে
 *    `useState(() => new QueryClient())`। useState ছাড়া প্রতি render এ নতুন client হয়ে cache মুছে যেত।
 *    server এ module-level এ বানালে সব user এর মধ্যে cache share হয়ে data leak এর ঝুঁকি থাকে। (দেখো: src/providers/QueryProvider.tsx)
 */
