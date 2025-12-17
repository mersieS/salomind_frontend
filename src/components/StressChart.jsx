import React from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

/**
 * StressChart component for visualizing weekly stress data
 * Uses Recharts library to display stress scores over time with visual distinction for stress levels
 */
export function StressChart({ data, width, height }) {
  // Helper function to determine stress level based on normalized score
  const getStressLevel = (score) => {
    if (score <= 3.33) return 'Düşük'
    if (score <= 6.66) return 'Orta'
    return 'Yüksek'
  }

  // Helper function to get color based on stress level
  const getStressColor = (level) => {
    switch (level) {
      case 'Low': 
      case 'Düşük': return '#10b981' // Green
      case 'Medium': 
      case 'Orta': return '#f59e0b' // Amber
      case 'High': 
      case 'Yüksek': return '#ef4444' // Red
      default: return '#6b7280' // Gray
    }
  }

  // Process data to include stress level and formatting
  const processedData = data?.map(record => ({
    ...record,
    date: new Date(record.date).toLocaleDateString('tr-TR', {
      month: 'short',
      day: 'numeric'
    }),
    stress_level: record.stress_level || getStressLevel(record.stress_score || 0)
  })) || []

  // Custom tooltip component
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{label}</p>
          <p className="text-sm text-gray-600">
            Stres Skoru: <span className="font-medium">{data.stress_score}/10</span>
          </p>
          <p className="text-sm">
            Seviye: <span 
              className="font-medium" 
              style={{ color: getStressColor(data.stress_level) }}
            >
              {data.stress_level === 'Low' ? 'Dengeli' : 
               data.stress_level === 'Medium' ? 'Gergin' : 
               data.stress_level === 'High' ? 'Stresli' : data.stress_level}
            </span>
          </p>
        </div>
      )
    }
    return null
  }

  // Custom dot component to show different colors based on stress level
  const CustomDot = (props) => {
    const { cx, cy, payload } = props
    if (!payload) return null
    
    const color = getStressColor(payload.stress_level)
    return (
      <circle 
        cx={cx} 
        cy={cy} 
        r={4} 
        fill={color} 
        stroke={color}
        strokeWidth={2}
      />
    )
  }

  // Handle empty data
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
        <div className="text-center space-y-2">
          <svg className="w-12 h-12 text-slate-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <p className="text-slate-600 text-lg font-medium">Ruhsal denge hikayeniz burada başlıyor</p>
          <p className="text-slate-500 text-sm">İlk check-in'inizi tamamlayın ve örüntülerinizi görün</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={height || 300}>
        <LineChart
          data={processedData}
          margin={{
            top: 20,
            right: 30,
            left: 20,
            bottom: 20,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="date" 
            stroke="#6b7280"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            domain={[0, 10]}
            stroke="#6b7280"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            label={{ 
              value: 'Stres Skoru', 
              angle: -90, 
              position: 'insideLeft',
              style: { textAnchor: 'middle', fill: '#6b7280' }
            }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line 
            type="monotone" 
            dataKey="stress_score"
            stroke="#6366f1"
            strokeWidth={2}
            dot={<CustomDot />}
            activeDot={{ r: 6, stroke: '#6366f1', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
      
      {/* Legend for wellness levels */}
      <div className="flex justify-center mt-6 space-x-8">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <span className="text-sm text-slate-600">Dengeli (1-3.3)</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-amber-500"></div>
          <span className="text-sm text-slate-600">Gergin (3.4-6.6)</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <span className="text-sm text-slate-600">Stresli (6.7-10)</span>
        </div>
      </div>
    </div>
  )
}

export default StressChart