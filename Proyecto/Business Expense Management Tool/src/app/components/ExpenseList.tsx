import { FileText, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

interface Expense {
  id: string;
  date: Date;
  description: string;
  amount: number;
  category: string;
  receipt?: {
    name: string;
    url: string;
  };
}

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
}

export function ExpenseList({ expenses, onDelete }: ExpenseListProps) {
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-baseline justify-between border-b border-zinc-200 pb-4">
        <h2 className="text-xl">Expenses</h2>
        <div className="text-2xl font-semibold">${total.toFixed(2)}</div>
      </div>

      <div className="space-y-3">
        {expenses.length === 0 ? (
          <div className="py-12 text-center text-zinc-400">
            No expenses yet. Add your first expense to get started.
          </div>
        ) : (
          expenses.map((expense) => (
            <div
              key={expense.id}
              className="flex items-start gap-4 rounded-lg border border-zinc-200 bg-white p-4"
            >
              <div className="flex-1 space-y-1">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="font-medium">{expense.description}</div>
                    <div className="mt-1 text-sm text-zinc-500">
                      {format(expense.date, 'MMM d, yyyy')}
                    </div>
                  </div>
                  <div className="text-lg font-semibold">
                    ${expense.amount.toFixed(2)}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-800">
                    {expense.category}
                  </span>
                  {expense.receipt && (
                    <a
                      href={expense.receipt.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900"
                    >
                      <FileText className="size-3" />
                      {expense.receipt.name}
                    </a>
                  )}
                </div>
              </div>

              <button
                onClick={() => onDelete(expense.id)}
                className="rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
                aria-label="Delete expense"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
