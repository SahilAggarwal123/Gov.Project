const formatNumber = (v: any) =>
  typeof v === "number" ? v.toLocaleString() : String(v);

export { formatNumber };
