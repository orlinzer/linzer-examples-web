import { notFound } from "next/navigation";
import { TransactionDetailClient } from "@/components/TransactionDetailClient";
import { getFinanceRepository } from "@/lib/storage";

export const dynamic = "force-dynamic";

interface TransactionPageProps {
  params: Promise<{ id: string }>;
}

export default async function TransactionDetailPage({ params }: TransactionPageProps) {
  const { id } = await params;
  const repository = getFinanceRepository();
  const transaction = await repository.getTransaction(id);

  if (!transaction) {
    notFound();
  }

  return <TransactionDetailClient transaction={transaction} />;
}
