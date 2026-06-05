/**
 * Core business logic for point calculations.
 * Rules:
 *  - 1 BRL = 1 point (rounded down)
 *  - 80% available, 20% reserve
 *  - Renewal bonus = 5% of reserve balance
 */

export interface PointsDistribution {
  totalPoints: number;
  availablePoints: number;
  reservePoints: number;
}

export function calculatePointsFromAmount(
  amountBRL: number,
  availablePercent = 0.8,
  reservePercent = 0.2,
): PointsDistribution {
  const totalPoints = Math.floor(amountBRL);
  const availablePoints = Math.floor(totalPoints * availablePercent);
  const reservePoints = totalPoints - availablePoints;

  return { totalPoints, availablePoints, reservePoints };
}

export function calculateRenewalBonus(reserveBalance: number, bonusPercent = 0.05): number {
  return Math.floor(reserveBalance * bonusPercent);
}

export function generateContractNumber(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 90000) + 10000;
  return `VET-${year}-${random}`;
}
