import React, { useEffect, useRef } from 'react';
import { MoodData } from '../types';
import Chart from 'chart.js/auto';

interface MoodChartProps {
  moodData: MoodData[];
}

export const MoodChart: React.FC<MoodChartProps> = ({ moodData }) => {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    // Destroy existing chart
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    // Prepare data for the last 7 days
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    const moodCounts = last7Days.map(date => {
      const dayMoods = moodData.filter(m => m.date === date);
      return dayMoods.length;
    });

    const moodIntensities = last7Days.map(date => {
      const dayMoods = moodData.filter(m => m.date === date);
      if (dayMoods.length === 0) return 0;
      return dayMoods.reduce((sum, mood) => sum + mood.intensity, 0) / dayMoods.length;
    });

    // Create new chart
    chartInstance.current = new Chart(chartRef.current, {
      type: 'line',
      data: {
        labels: last7Days.map(date => new Date(date).toLocaleDateString('en', { weekday: 'short' })),
        datasets: [
          {
            label: 'Mood Count',
            data: moodCounts,
            borderColor: '#8B5CF6',
            backgroundColor: 'rgba(139, 92, 246, 0.1)',
            fill: true,
            tension: 0.4,
          },
          {
            label: 'Avg Intensity',
            data: moodIntensities,
            borderColor: '#EC4899',
            backgroundColor: 'rgba(236, 72, 153, 0.1)',
            fill: true,
            tension: 0.4,
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: 'rgba(255, 255, 255, 0.8)',
              font: {
                size: 12
              }
            }
          }
        },
        scales: {
          x: {
            ticks: {
              color: 'rgba(255, 255, 255, 0.6)',
              font: {
                size: 11
              }
            },
            grid: {
              color: 'rgba(255, 255, 255, 0.1)'
            }
          },
          y: {
            ticks: {
              color: 'rgba(255, 255, 255, 0.6)',
              font: {
                size: 11
              }
            },
            grid: {
              color: 'rgba(255, 255, 255, 0.1)'
            }
          }
        }
      }
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [moodData]);

  return (
    <div className="bg-white/5 rounded-xl p-4 border border-white/10">
      <h3 className="text-white font-medium mb-3 text-sm">7-Day Mood Trend</h3>
      <div className="h-32 relative">
        <canvas ref={chartRef}></canvas>
      </div>
      {moodData.length === 0 && (
        <div className="text-center text-white/50 py-6">
          <div className="text-xl mb-2">📊</div>
          <p className="text-sm">Start chatting to see your mood trends</p>
        </div>
      )}
    </div>
  );
};