"use client";

import Counter from "@/features/react/problems/counter";
import Debounce from "@/features/react/problems/debounce";
import ProductListManage from "@/features/react/problems/product-list-search-pagination";
import TanStackQuery from "@/features/react/problems/tanstack-query";

export default function ReactPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold tracking-tight">React Problems</h1>
      {/* <Debounce /> */}
      {/* <Counter /> */}

      {/* <ProductListManage /> */}
      <TanStackQuery />
    </div>
  );
}
