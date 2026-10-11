// সহজ ভাষায়: Order list থেকে প্রতিটা status কতবার এসেছে গুনা (frequency count)। Result হবে একটা object, key = status, value = সংখ্যা।
// উদাহরণ: paid 2 বার, pending 1 বার -> { paid: 2, pending: 1 }

const orders = [
  { id: 1, status: "paid" },
  { id: 2, status: "pending" },
  { id: 3, status: "paid" },
];

// ---------- Approach ১: for...of loop (সহজ, প্রথমে এটা শেখো) ----------
export function countByStatus(orderList) {
  // orderList = যে order গুলোর status গুনতে চাই

  const statusCounts = {}; // শুরুতে খালি object; এখানে status -> সংখ্যা জমা হবে

  for (const order of orderList) {
    // প্রতিটা order এর উপর একে একে ঘুরবে

    statusCounts[order.status] = (statusCounts[order.status] || 0) + 1; // status আগে না থাকলে undefined, তাই || 0 দিয়ে 0 ধরে নেয়, তারপর +1
  }

  return statusCounts; // গোনা শেষে object ফেরত দেয়
}

// ---------- Approach ২: reduce() (একই কাজ, ছোট করে) ----------
export function countByStatusWithReduce(orderList) {
  return orderList.reduce(
    (statusCounts, { status }) => {
      // statusCounts = এখন পর্যন্ত জমা হওয়া গণনা, { status } = destructuring, order থেকে সরাসরি status নেয়

      statusCounts[status] = (statusCounts[status] || 0) + 1; // আগের মতোই গুনছে

      return statusCounts; // return করা মানই পরের ধাপে accumulator হয়
    },
    {}, // initialValue = খালি object, [] না; key দিয়ে count রাখতে হলে object লাগে
  );
}

//Calling function
console.log(countByStatus(orders)); // { paid: 2, pending: 1 }
console.log(countByStatusWithReduce(orders)); // { paid: 2, pending: 1 }

// সারসংক্ষেপ (Summary):
// 1. শুরুতে খালি object নিই।
// 2. প্রতিটা order এর status দেখি।
// 3. status আগে থেকে থাকলে count এ +1, না থাকলে 0 ধরে +1 করি।
// 4. শেষে object ফেরত দিই।
// উদাহরণ: paid -> 1 -> 2, pending -> 1 => { paid: 2, pending: 1 }
// Interview points: Frequency counter pattern, Object as hashmap, || 0 (default value), Destructuring, reduce()।
// মনে রাখো: একই pattern এ যেকোনো জিনিস গোনা যায় (শব্দ, character, category)। Time complexity O(n), কারণ একবারই loop চলে।
