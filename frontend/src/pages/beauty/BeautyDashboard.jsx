import { Link } from 'react-router-dom';
import {
    Calendar,
    Sparkles,
    TrendingUp,
    Users,
    DollarSign,
    Clock,
    Star,
    ArrowRight,
    Plus
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';

import AnimatedCard, { AnimatedButton } from '../../components/ui/AnimatedCard';
import MetricDrilldownModal from '../../components/dashboard/MetricDrilldownModal';
import { ChartShell, MetricDonutChart, MetricLineChart } from '../../components/charts/DashboardCharts';
import { InfoTooltip } from '../../components/ui/Tooltip';

/**
 * BeautyDashboard Component
 * 
 * Dashboard elegante para salão de beleza com tema rosa/dourado.
 */
export default function BeautyDashboard() {
    const [selectedMetric, setSelectedMetric] = useState(null);

    // Mock data
    const todayAppointments = [
        { id: 1, time: '09:00', client: 'Maria Silva', service: 'Corte + Escova', professional: 'Ana Costa', status: 'confirmed' },
        { id: 2, time: '10:30', client: 'Julia Santos', service: 'Manicure', professional: 'Carla Souza', status: 'confirmed' },
        { id: 3, time: '11:00', client: 'Fernanda Lima', service: 'Coloração', professional: 'Ana Costa', status: 'pending' },
        { id: 4, time: '14:00', client: 'Patricia Alves', service: 'Massagem', professional: 'Beatriz Martins', status: 'confirmed' },
    ];

    const stats = [
        {
            label: 'Receita Hoje',
            value: 'R$ 1.2k',
            icon: DollarSign,
            color: 'text-rose-400',
            bg: 'bg-rose-500/10',
            border: 'hover:border-rose-500/30',
            description: 'Soma dos atendimentos confirmados para hoje, incluindo serviços adicionais.',
            drilldown: {
                kicker: 'Receita diária',
                title: 'Receita Hoje',
                description: 'Detalha os atendimentos confirmados que formam a receita prevista para o dia.',
                gradient: 'from-rose-500 to-pink-400',
                columns: ['Serviço', 'Valor', 'Status'],
                summary: [
                    { label: 'Total hoje', value: 'R$ 1.2k' },
                    { label: 'Confirmados', value: '9' },
                    { label: 'Ticket médio', value: 'R$ 133' },
                ],
                rows: [
                    { name: 'Corte + Escova', caption: 'Maria Silva', value: 'R$ 180', detail: 'Confirmado' },
                    { name: 'Coloração', caption: 'Fernanda Lima', value: 'R$ 250', detail: 'Pendente' },
                    { name: 'Massagem', caption: 'Patricia Alves', value: 'R$ 220', detail: 'Confirmado' },
                ],
            }
        },
        {
            label: 'Agendamentos',
            value: '12',
            icon: Calendar,
            color: 'text-pink-400',
            bg: 'bg-pink-500/10',
            border: 'hover:border-pink-500/30',
            description: 'Quantidade de horários reservados para o dia, entre confirmados e pendentes.',
            drilldown: {
                kicker: 'Agenda do dia',
                title: 'Agendamentos',
                description: 'Mostra a distribuição dos horários reservados para o dia.',
                gradient: 'from-pink-500 to-fuchsia-400',
                columns: ['Período', 'Horários', 'Status'],
                summary: [
                    { label: 'Total', value: '12' },
                    { label: 'Confirmados', value: '9' },
                    { label: 'Pendentes', value: '3' },
                ],
                rows: [
                    { name: 'Manhã', caption: '09h às 12h', value: '5', detail: '4 confirmados' },
                    { name: 'Tarde', caption: '13h às 18h', value: '6', detail: '4 confirmados' },
                    { name: 'Noite', caption: '18h às 20h', value: '1', detail: 'Confirmado' },
                ],
            }
        },
        {
            label: 'Receita Semanal',
            value: 'R$ 8.9k',
            icon: TrendingUp,
            color: 'text-purple-400',
            bg: 'bg-purple-500/10',
            border: 'hover:border-purple-500/30',
            description: 'Total previsto e recebido nos últimos 7 dias do calendário.',
            drilldown: {
                kicker: 'Fechamento semanal',
                title: 'Receita Semanal',
                description: 'Agrupa receita concluída e previsão de atendimentos confirmados da semana.',
                gradient: 'from-purple-500 to-violet-300',
                columns: ['Dia', 'Receita', 'Origem'],
                summary: [
                    { label: 'Semana', value: 'R$ 8.9k' },
                    { label: 'Recebido', value: 'R$ 7.2k' },
                    { label: 'Previsto', value: 'R$ 1.7k' },
                ],
                rows: [
                    { name: '08/02', value: 'R$ 1.560', detail: 'Recebido' },
                    { name: '09/02', value: 'R$ 1.280', detail: 'Recebido' },
                    { name: '10/02', value: 'R$ 1.760', detail: 'Previsto' },
                ],
            }
        },
        {
            label: 'Clientes Ativos',
            value: '247',
            icon: Users,
            color: 'text-amber-400',
            bg: 'bg-amber-500/10',
            border: 'hover:border-amber-500/30',
            description: 'Clientes com atendimento nos últimos 90 dias ou próximo horário marcado.',
            drilldown: {
                kicker: 'Relacionamento',
                title: 'Clientes Ativos',
                description: 'Clientes considerados ativos por atendimento recente ou agendamento futuro.',
                gradient: 'from-amber-400 to-rose-400',
                columns: ['Segmento', 'Clientes', 'Critério'],
                summary: [
                    { label: 'Ativos', value: '247' },
                    { label: 'Recorrentes', value: '138' },
                    { label: 'Novos', value: '31' },
                ],
                rows: [
                    { name: 'Recorrentes', value: '138', detail: 'Últimos 90 dias' },
                    { name: 'Novos', value: '31', detail: 'Primeiro atendimento' },
                    { name: 'Reativados', value: '78', detail: 'Novo horário marcado' },
                ],
            }
        }
    ];

    const topServices = [
        { name: 'Corte + Escova', count: 34, revenue: 3400 },
        { name: 'Manicure', count: 28, revenue: 2240 },
        { name: 'Coloração', count: 15, revenue: 3750 },
    ];

    const weeklyRevenue = [
        { date: '04/02', revenue: 920 },
        { date: '05/02', revenue: 1180 },
        { date: '06/02', revenue: 860 },
        { date: '07/02', revenue: 1340 },
        { date: '08/02', revenue: 1560 },
        { date: '09/02', revenue: 1280 },
        { date: '10/02', revenue: 1760 },
    ];

    const serviceMix = topServices.map((service) => ({
        name: service.name,
        value: service.count,
    }));

    const totalAppointments = topServices.reduce((total, service) => total + service.count, 0);

    return (
        <div className="min-h-screen bg-[#130f14] text-white relative overflow-hidden p-8">
            {/* Background Gradients */}
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-rose-600/20 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />

            {/* Header */}
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg shadow-rose-500/20">
                        <Sparkles className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black text-white tracking-tight uppercase italic relative inline-block">
                            Dashboard
                            <span className="absolute -bottom-2 left-0 w-1/2 h-1 bg-gradient-to-r from-rose-500 to-pink-600 rounded-full" />
                        </h1>
                        <p className="text-slate-400 mt-2 font-medium">Gestão Premium do Salão</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <Link to="/beauty/appointments">
                        <AnimatedButton className="bg-gradient-to-r from-rose-600 to-pink-600 text-white px-6 py-2.5 rounded-xl font-bold uppercase hover:shadow-lg hover:shadow-rose-500/25 transition-all inline-flex items-center gap-2 border border-white/10">
                            <Plus className="w-5 h-5" />
                            Novo Agendamento
                        </AnimatedButton>
                    </Link>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 relative z-10">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <AnimatedCard
                            key={index}
                            delay={index * 0.1}
                            className={`bg-slate-900/50 backdrop-blur-xl rounded-2xl p-6 border border-white/5 transition-all group cursor-pointer focus-within:ring-2 focus-within:ring-rose-400/50 ${stat.border}`}
                        >
                            <button type="button" onClick={() => setSelectedMetric(stat.drilldown)} className="block w-full text-left">
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                                        <Icon className={`w-6 h-6 ${stat.color}`} />
                                    </div>
                                    <InfoTooltip content={stat.description} />
                                </div>
                                <div className="text-3xl font-black text-white mb-1 tracking-tight">
                                    {stat.value}
                                </div>
                                <div className="text-sm text-slate-400 font-bold uppercase tracking-wide">
                                    {stat.label}
                                </div>
                            </button>
                        </AnimatedCard>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8 relative z-10">
                <ChartShell
                    title="Receita da semana"
                    subtitle="Eixo X por data e eixo Y em reais"
                    className="lg:col-span-3 bg-[#211821]/95 border-rose-300/15"
                    action={<InfoTooltip content="Linha baseada na receita diária dos atendimentos concluídos e confirmados." />}
                >
                    <MetricLineChart
                        data={weeklyRevenue}
                        valueKey="revenue"
                        label="Receita"
                        color="#fb7185"
                        fill
                    />
                </ChartShell>

                <ChartShell
                    title="Mix de serviços"
                    subtitle="Agendamentos por categoria"
                    className="lg:col-span-2 bg-[#201817]/95 border-amber-300/15"
                    action={<InfoTooltip content="Donut calculado pela quantidade de agendamentos dos serviços mais vendidos." />}
                >
                    <MetricDonutChart
                        data={serviceMix}
                        colors={['#fb7185', '#f59e0b', '#a78bfa']}
                        centerValue={totalAppointments}
                        centerLabel="agenda"
                    />
                </ChartShell>
            </div>

            <div className="grid lg:grid-cols-3 gap-8 relative z-10">
                {/* Schedule */}
                <AnimatedCard delay={0.4} className="lg:col-span-2 bg-slate-900/50 backdrop-blur-xl rounded-3xl p-8 border border-white/5 shadow-xl">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg shadow-rose-500/20">
                                <Clock className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-black uppercase text-white tracking-tight">Agenda Hoje</h2>
                                <p className="text-sm text-slate-400 font-medium">Próximos compromissos</p>
                            </div>
                        </div>
                        <Link to="/beauty/appointments" className="text-rose-400 font-bold text-sm hover:text-rose-300 flex items-center gap-1">
                            Ver tudo <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="space-y-3">
                        {todayAppointments.map((apt, i) => (
                            <motion.div
                                key={apt.id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.1 }}
                                className="flex items-center gap-5 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-rose-500/30 transition-all cursor-pointer group"
                            >
                                <div className="text-center w-16">
                                    <div className="text-lg font-black text-white group-hover:text-rose-400 transition-colors">{apt.time}</div>
                                </div>

                                <div className="w-px h-10 bg-white/10" />

                                <div className="flex-1">
                                    <div className="font-bold text-white text-lg">{apt.client}</div>
                                    <div className="text-sm text-slate-400">{apt.service} • {apt.professional}</div>
                                </div>

                                <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${apt.status === 'confirmed'
                                        ? 'bg-emerald-500/10 text-emerald-500'
                                        : 'bg-amber-500/10 text-amber-500'
                                    }`}>
                                    {apt.status === 'confirmed' ? 'Confirmado' : 'Pendente'}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </AnimatedCard>

                {/* Top Services */}
                <AnimatedCard delay={0.5} className="lg:col-span-1 bg-slate-900/50 backdrop-blur-xl rounded-3xl p-8 border border-white/5 shadow-xl">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
                            <Star className="w-5 h-5 text-white" />
                        </div>
                        <h2 className="text-xl font-black uppercase text-white tracking-tight">Top Serviços</h2>
                    </div>

                    <div className="space-y-4">
                        {topServices.map((service, idx) => (
                            <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all">
                                <div className="flex items-start justify-between mb-2">
                                    <div className="font-bold text-white">{service.name}</div>
                                    <div className="text-xl font-black text-rose-500/50">#{idx + 1}</div>
                                </div>
                                <div className="flex items-center justify-between mt-2">
                                    <div className="text-sm text-slate-400">{service.count} agendamentos</div>
                                    <div className="text-emerald-400 font-bold">R$ {service.revenue}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 pt-6 border-t border-white/10">
                        <Link to="/beauty/services" className="block w-full text-center py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold uppercase tracking-wide transition-colors">
                            Gerenciar Catálogo
                        </Link>
                    </div>
                </AnimatedCard>
            </div>
            <MetricDrilldownModal metric={selectedMetric} onClose={() => setSelectedMetric(null)} />
        </div>
    );
}
