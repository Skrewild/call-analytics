import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CHANNELS, calls } from '../data/generateCalls';
import { formatPercent } from '../lib/format';
import { equalErrorRate, histogram } from '../lib/metrics';

export default function AnalyticsPage() {
  const scores = histogram(calls);
  const channels = CHANNELS.map((channel) => {
    const items = calls.filter((call) => call.channel === channel);
    return { channel, count: items.length, eer: equalErrorRate(items) };
  });

  return (
    <div className="analytics">
      <section>
        <h2>Distribution of scores</h2>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={scores}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="score" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="bonaFide" name="Bona fide" fill="#2f6f9f" isAnimationActive={false} />
            <Bar dataKey="synthetic" name="Synthetic" fill="#c8643c" isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </section>
      <section>
        <h2>EER by channel</h2>
        <table>
          <thead>
            <tr><th>Channel</th><th>Calls</th><th>EER</th><th>Threshold</th></tr>
          </thead>
          <tbody>
            {channels.map(({ channel, count, eer }) => (
              <tr key={channel}>
                <td>{channel}</td><td>{count}</td><td>{formatPercent(eer.rate)}</td><td>{eer.threshold.toFixed(3)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>The calls and scores are generated for this assignment, they are not results of a real model.</p>
      </section>
    </div>
  );
}
