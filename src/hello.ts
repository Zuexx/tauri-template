// 打招呼的輸入處理：去掉前後空白；空的就不送給後端（回 null）。
export function cleanName(input: string): string | null {
  const name = input.trim();
  return name === "" ? null : name;
}
