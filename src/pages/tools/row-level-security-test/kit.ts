import { cases, orders } from "./example";
import type { KitCopy } from "./content";
import reference from "./reference.sql?raw";

// All cells are fixed sample values or translated labels. The evidence fields
// stay blank until the evaluator fills them in outside the website.
function csv(rows: (string | number)[][]) {
  return "\uFEFF" + rows.map(row => row.map(cell =>
    '"' + String(cell).replaceAll('"', '""') + '"'
  ).join(",")).join("\r\n") + "\r\n";
}

export async function buildKit(copy: KitCopy) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  zip.file("orders.csv", csv([
    ["store_id", "customer_id", "order_id"],
    ...orders.map(row => [row.store, row.customer, row.order]),
  ]));
  zip.file("checks.csv", csv([
    copy.columns,
    ...cases("scoped").map(({ role, path, expected: r }) => [
      role, path, r.stores.join(" ") || copy.deny,
      r.orderIds.length, r.buyers, r.repeats, r.rate ?? copy.deny,
      r.orderIds.join(" "), "", "", "",
    ]),
  ]));
  zip.file("reference.sql", reference);
  zip.file("README.txt", copy.instructions.join("\r\n\r\n") + "\r\n");
  return zip.generateAsync({ type: "blob" });
}
