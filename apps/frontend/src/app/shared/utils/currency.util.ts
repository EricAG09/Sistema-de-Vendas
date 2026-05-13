export function formatBRL(value: string | number | null | undefined): string {
  const n = Number(value ?? 0);
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number.isNaN(n) ? 0 : n);
}
