// Lever 5: Meterline's flat committed-capacity discount, applied last,
// on whatever cost is left after every other lever.
export const METERLINE_DISCOUNT = 0.2;

export function meterlineSavings(costBefore: number): number {
  return costBefore * METERLINE_DISCOUNT;
}
