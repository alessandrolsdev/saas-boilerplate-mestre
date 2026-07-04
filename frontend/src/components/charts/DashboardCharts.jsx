import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'

const tooltipStyle = {
    backgroundColor: '#0f172a',
    border: '1px solid rgba(148, 163, 184, 0.24)',
    borderRadius: '12px',
    color: '#fff',
    boxShadow: '0 18px 50px rgba(15, 23, 42, 0.35)',
}

const gridStroke = 'rgba(148, 163, 184, 0.14)'
const axisStroke = 'rgba(203, 213, 225, 0.62)'

export function MetricLineChart({
    data,
    xKey = 'date',
    valueKey = 'value',
    label = 'Valor',
    color = '#38bdf8',
    height = 260,
    fill = false,
}) {
    const Chart = fill ? AreaChart : LineChart

    return (
        <ResponsiveContainer width="100%" height={height}>
            <Chart data={data} margin={{ top: 12, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={gridStroke} strokeDasharray="4 8" vertical={false} />
                <XAxis dataKey={xKey} stroke={axisStroke} tickLine={false} axisLine={false} fontSize={12} />
                <YAxis stroke={axisStroke} tickLine={false} axisLine={false} fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: color, strokeOpacity: 0.28 }} />
                {fill ? (
                    <>
                        <defs>
                            <linearGradient id={`fill-${valueKey}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={color} stopOpacity={0.36} />
                                <stop offset="95%" stopColor={color} stopOpacity={0.02} />
                            </linearGradient>
                        </defs>
                        <Area
                            type="monotone"
                            dataKey={valueKey}
                            name={label}
                            stroke={color}
                            strokeWidth={3}
                            fill={`url(#fill-${valueKey})`}
                            dot={{ r: 4, fill: color, strokeWidth: 0 }}
                            activeDot={{ r: 6 }}
                        />
                    </>
                ) : (
                    <Line
                        type="monotone"
                        dataKey={valueKey}
                        name={label}
                        stroke={color}
                        strokeWidth={3}
                        dot={{ r: 4, fill: color, strokeWidth: 0 }}
                        activeDot={{ r: 6 }}
                    />
                )}
            </Chart>
        </ResponsiveContainer>
    )
}

export function MetricBarChart({
    data,
    xKey = 'name',
    valueKey = 'value',
    label = 'Valor',
    color = '#818cf8',
    height = 240,
}) {
    return (
        <ResponsiveContainer width="100%" height={height}>
            <BarChart data={data} margin={{ top: 12, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={gridStroke} strokeDasharray="4 8" vertical={false} />
                <XAxis dataKey={xKey} stroke={axisStroke} tickLine={false} axisLine={false} fontSize={12} />
                <YAxis stroke={axisStroke} tickLine={false} axisLine={false} fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }} />
                <Bar dataKey={valueKey} name={label} fill={color} radius={[10, 10, 2, 2]} />
            </BarChart>
        </ResponsiveContainer>
    )
}

export function MetricDonutChart({
    data,
    colors,
    valueKey = 'value',
    nameKey = 'name',
    height = 260,
    centerValue,
    centerLabel,
}) {
    return (
        <div className="relative">
            <ResponsiveContainer width="100%" height={height}>
                <PieChart>
                    <Pie
                        data={data}
                        dataKey={valueKey}
                        nameKey={nameKey}
                        innerRadius="62%"
                        outerRadius="88%"
                        paddingAngle={4}
                        stroke="rgba(15, 23, 42, 0.7)"
                        strokeWidth={3}
                    >
                        {data.map((entry, index) => (
                            <Cell key={entry[nameKey]} fill={colors[index % colors.length]} />
                        ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
            </ResponsiveContainer>

            {(centerValue || centerLabel) && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                        {centerValue && <div className="text-2xl font-black text-white">{centerValue}</div>}
                        {centerLabel && <div className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">{centerLabel}</div>}
                    </div>
                </div>
            )}
        </div>
    )
}

export function ChartShell({ children, title, subtitle, className = '', action }) {
    return (
        <section className={`rounded-3xl border border-white/10 p-6 shadow-2xl shadow-black/20 ${className}`}>
            <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h2 className="text-lg font-black uppercase tracking-tight text-white">{title}</h2>
                    {subtitle && <p className="mt-1 text-sm font-medium text-slate-400">{subtitle}</p>}
                </div>
                {action}
            </div>
            {children}
        </section>
    )
}
