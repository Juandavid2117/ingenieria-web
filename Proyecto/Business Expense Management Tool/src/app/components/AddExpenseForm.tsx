import { useState } from 'react';
import { Upload, X } from 'lucide-react';

const CATEGORIES = [
  'Travel',
  'Meals',
  'Office Supplies',
  'Software',
  'Marketing',
  'Utilities',
  'Other',
];

interface AddExpenseFormProps {
  onAdd: (expense: {
    description: string;
    amount: number;
    category: string;
    date: Date;
    receipt?: {
      name: string;
      url: string;
    };
  }) => void;
}

export function AddExpenseForm({ onAdd }: AddExpenseFormProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [receipt, setReceipt] = useState<{ name: string; url: string } | null>(
    null
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setReceipt({ name: file.name, url });
    }
  };

  const handleRemoveReceipt = () => {
    if (receipt) {
      URL.revokeObjectURL(receipt.url);
      setReceipt(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !amount) return;

    onAdd({
      description: description.trim(),
      amount: parseFloat(amount),
      category,
      date: new Date(date),
      receipt: receipt || undefined,
    });

    setDescription('');
    setAmount('');
    setCategory(CATEGORIES[0]);
    setDate(new Date().toISOString().split('T')[0]);
    setReceipt(null);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-zinc-200 bg-white p-6">
      <h2 className="text-xl">Add Expense</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="description" className="block text-sm font-medium">
            Description
          </label>
          <input
            id="description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Client dinner"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-zinc-900 focus:outline-none"
            required
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="amount" className="block text-sm font-medium">
            Amount
          </label>
          <input
            id="amount"
            type="number"
            step="0.01"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-zinc-900 focus:outline-none"
            required
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="category" className="block text-sm font-medium">
            Category
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-zinc-900 focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="date" className="block text-sm font-medium">
            Date
          </label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-zinc-900 focus:outline-none"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium">Receipt</label>
        {receipt ? (
          <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2">
            <span className="flex-1 truncate text-sm">{receipt.name}</span>
            <button
              type="button"
              onClick={handleRemoveReceipt}
              className="rounded p-1 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-900"
            >
              <X className="size-4" />
            </button>
          </div>
        ) : (
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-4 py-8 text-sm text-zinc-600 hover:border-zinc-400 hover:bg-zinc-100">
            <Upload className="size-4" />
            Upload receipt
            <input
              type="file"
              onChange={handleFileChange}
              accept="image/*,.pdf"
              className="hidden"
            />
          </label>
        )}
      </div>

      <button
        type="submit"
        className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 font-medium text-white hover:bg-zinc-800"
      >
        Add Expense
      </button>
    </form>
  );
}
