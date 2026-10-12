"use client";
import { useEffect, useState } from "react";

const PRODUCTS_PER_PAGE = 10; // এক page এ কয়টা product দেখাবে
const DEBOUNCE_DELAY = 500; // টাইপ থামার কত ms পর API call হবে

// সহজ ভাষায়: Search + Pagination সহ product list। টাইপ থামার 500ms পর API call হয়, loading ও error দেখায়।
export default function ProductListManage() {
  const [query, setQuery] = useState<string>(""); // input এর বর্তমান text; প্রতিবার টাইপ করলে বদলায়
  const [products, setProducts] = useState([]); // API থেকে পাওয়া product list

  const [isLoading, setIsLoading] = useState<boolean>(false); // request চলার সময় true
  const [error, setError] = useState<string>(""); // request fail হলে error message

  const [page, setPage] = useState<number>(0); // বর্তমান page (0 থেকে শুরু)
  const [total, setTotal] = useState<number>(0); // search এ মোট কতগুলো product মিলেছে

  // query বা page বদলালেই এই effect চলে (dependency = [query, page])
  useEffect(() => {
    setIsLoading(true);
    setError("");

    // 500ms পর API call হবে (এখনই না); timer ID save করি যাতে cancel করা যায়
    const debounceTimer = setTimeout(() => {
      const skip = page * PRODUCTS_PER_PAGE; // আগের page এর product গুলো বাদ দিয়ে শুরু

      fetch(
        `https://dummyjson.com/products/search?q=${query}&limit=${PRODUCTS_PER_PAGE}&skip=${skip}`,
      )
        .then((res) => {
          if (!res.ok) throw new Error("Something went wrong! Try again...");
          return res.json();
        })
        .then((data) => {
          setProducts(data.products); // result state এ রাখি, UI update হয়
          setTotal(data.total); // মোট সংখ্যা দিয়ে totalPages হিসাব হয়
        })
        .catch((err) => setError(err.message))
        .finally(() => setIsLoading(false)); // সফল বা ব্যর্থ, দুই ক্ষেত্রেই loading বন্ধ
    }, DEBOUNCE_DELAY);

    // cleanup: query/page আবার বদলালে React আগে এটা চালায় -> আগের pending timer cancel
    // এটাই debounce এর কাজ (JS এর clearTimeout(timer) এর সমান)
    return () => clearTimeout(debounceTimer);
  }, [query, page]);

  const totalPages = Math.ceil(total / PRODUCTS_PER_PAGE); // মোট page সংখ্যা

  const handleQueryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    setPage(0); // নতুন Query এ আবার প্রথম page থেকে শুরু
  };

  const handlePrevPage = () => setPage((currentPage) => currentPage - 1);
  const handleNextPage = () => setPage((currentPage) => currentPage + 1);

  return (
    <div>
      <input
        value={query}
        onChange={handleQueryChange} // টাইপ করলেই query state বদলায় (API call না)
        placeholder="Type here..."
        className="border-2 border-cyan-600 rounded-xl px-4 h-12"
      />

      {/* Loading / Error / Empty: একসাথে শুধু একটাই দেখাবে */}
      {isLoading && (
        <p className="font-bold text-base text-blue-600 py-2.5">Loading ....</p>
      )}
      {error && (
        <p className="font-bold text-base text-red-600 py-2.5">{error}</p>
      )}
      {!isLoading && !error && products.length === 0 && (
        <p className="font-bold text-base text-slate-600 py-2.5">
          No Products Found
        </p>
      )}

      {products.map((product: any) => (
        <p
          key={product.id}
          className="border border-amber-300 p-2.5 rounded-2xl w-fit my-2.5"
        >
          {product.title}
        </p>
      ))}

      {/* Pagination: Prev | বর্তমান page / মোট page | Next */}
      <div className="flex flex-row items-center space-x-4 my-5">
        <button
          disabled={page === 0}
          onClick={handlePrevPage}
          className="border-cyan-600 border text-cyan-600 w-fit text-md font-semibold rounded-xl px-4 py-2 cursor-pointer hover:bg-cyan-600 hover:text-cyan-50"
        >
          Prev
        </button>

        <div className="bg-cyan-600 w-fit rounded-xl px-4 py-2">
          <p className="font-extrabold text-cyan-50 text-base">
            {page + 1} / {totalPages || 1}
          </p>
        </div>

        <button
          disabled={page + 1 >= totalPages}
          onClick={handleNextPage}
          className="border-cyan-600 border text-cyan-600 w-fit text-md font-semibold rounded-xl px-4 py-2 cursor-pointer hover:bg-cyan-600 hover:text-cyan-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}
