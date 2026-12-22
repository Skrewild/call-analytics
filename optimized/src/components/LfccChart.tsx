import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts';

export default function LfccChart({ values }: { values: number[] }) {
  const data = values.map((value, index) => ({ coefficient: index + 1, value }));
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ left: -20 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="coefficient" />
        <YAxis />
        <Bar dataKey="value" fill="#2f6f9f" isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}
