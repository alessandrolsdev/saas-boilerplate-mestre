import { Link } from 'react-router-dom';
import {
    Dumbbell,
    TrendingUp,
    Users,
    Activity,
    DollarSign,
    AlertCircle,
    Flame,
    Plus,
    ArrowUpRight
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';

import AnimatedCard, { AnimatedButton } from '../../components/ui/AnimatedCard';
import MetricDrilldownModal from '../../components/dashboard/MetricDrilldownModal';
import { ChartShell, MetricBarChart, MetricDonutChart, MetricLineChart } from '../../components/charts/DashboardCharts';
import { InfoTooltip } from '../../components/ui/Tooltip';

/**
 * GymDashboard Component
 * 
 * Dashboard energético para academia com tema laranja/vermelho.
 * Mostra check-ins em tempo real, membros ativos e métricas de performance.
 */
export default function GymDashboard() {
    const [selectedMetric, setSelectedMetric] = useState(null);

    // Mock data
    const recentCheckIns = [
        { id: 1, member: 'Carlos Silva', plan: 'Premium', time: '2 min atrás', photo: null, status: 'success' },
        { id: 2, member: 'João Pedro', plan: 'Básico', time: '5 min atrás', photo: null, status: 'success' },
        { id: 3, member: 'Marina Costa', plan: 'VIP', time: '8 min atrás', photo: null, status: 'success' },
        { id: 4, member: 'Rafael Santos', plan: 'Premium', time: '12 min atrás', photo: null, status: 'success' },
        { id: 5, member: 'Amanda Oliveira', plan: 'Básico', time: '15 min atrás', photo: null, status: 'pending' },
    ];

    const stats = [
        {
            label: 'Membros Ativos',
            value: 342,
            icon: Users,
            color: 'text-orange-400',
            bg: 'bg-orange-500/10',
            border: 'hover:border-orange-500/30',
            trend: '+12% este mês',
            description: 'Conta alunos com plano ativo e pagamento vigente no mock.',
            drilldown: {
                kicker: 'Base ativa',
                title: 'Membros Ativos',
                description: 'Mostra como o total de alunos ativos é formado por plano e situação de contrato.',
                gradient: 'from-orange-500 to-red-500',
                columns: ['Plano', 'Alunos', 'Status'],
                summary: [
                    { label: 'Ativos', value: '342' },
                    { label: 'Premium', value: '156' },
                    { label: 'VIP', value: '52' },
                ],
                rows: [
                    { name: 'Premium', caption: 'Contrato mensal ativo', value: '156', detail: 'Em dia' },
                    { name: 'Básico', caption: 'Contrato mensal ativo', value: '134', detail: 'Em dia' },
                    { name: 'VIP', caption: 'Contrato mensal ativo', value: '52', detail: 'Em dia' },
                ],
            }
        },
        {
            label: 'Check-ins Hoje',
            value: 87,
            icon: Activity,
            color: 'text-green-400',
            bg: 'bg-green-500/10',
            border: 'hover:border-green-500/30',
            trend: 'Pico às 18h',
            description: 'Total de entradas liberadas na catraca desde 00:00.',
            drilldown: {
                kicker: 'Movimento diário',
                title: 'Check-ins Hoje',
                description: 'Detalha entradas por período para identificar picos de uso da academia.',
                gradient: 'from-green-500 to-emerald-300',
                columns: ['Período', 'Entradas', 'Observação'],
                summary: [
                    { label: 'Hoje', value: '87' },
                    { label: 'Pico', value: '18h' },
                    { label: 'Último', value: '2 min' },
                ],
                rows: [
                    { name: 'Manhã', caption: '06h às 11h', value: '29', detail: 'Fluxo normal' },
                    { name: 'Tarde', caption: '12h às 17h', value: '22', detail: 'Abaixo do pico' },
                    { name: 'Noite', caption: '18h às 22h', value: '36', detail: 'Maior demanda' },
                ],
            }
        },
        {
            label: 'Receita Mensal',
            value: 'R$ 48.5k',
            icon: DollarSign,
            color: 'text-blue-400',
            bg: 'bg-blue-500/10',
            border: 'hover:border-blue-500/30',
            trend: '+5% vs mês anterior',
            description: 'Soma mensal de mensalidades, produtos e aulas extras já recebidos.',
            drilldown: {
                kicker: 'Receita do mês',
                title: 'Receita Mensal',
                description: 'Composição da receita recebida no mês por plano e vendas adicionais.',
                gradient: 'from-blue-500 to-cyan-300',
                columns: ['Origem', 'Valor', 'Tipo'],
                summary: [
                    { label: 'Total', value: 'R$ 48.5k' },
                    { label: 'Planos', value: 'R$ 44.6k' },
                    { label: 'Extras', value: 'R$ 3.9k' },
                ],
                rows: [
                    { name: 'Premium', value: 'R$ 28.1k', detail: 'Mensalidade' },
                    { name: 'Básico', value: 'R$ 16.1k', detail: 'Mensalidade' },
                    { name: 'VIP', value: 'R$ 10.4k', detail: 'Mensalidade' },
                    { name: 'Produtos e aulas', value: 'R$ 3.9k', detail: 'Extras' },
                ],
            }
        },
        {
            label: 'Vencendo (7 dias)',
            value: 12,
            icon: AlertCircle,
            color: 'text-yellow-400',
            bg: 'bg-yellow-500/10',
            border: 'hover:border-yellow-500/30',
            trend: 'Ação necessária',
            description: 'Quantidade de planos com expiração prevista nos próximos 7 dias.',
            drilldown: {
                kicker: 'Renovações',
                title: 'Vencendo em 7 dias',
                description: 'Lista os grupos que precisam de ação comercial para reduzir churn.',
                gradient: 'from-yellow-400 to-orange-500',
                columns: ['Grupo', 'Alunos', 'Ação'],
                summary: [
                    { label: 'Vencendo', value: '12' },
                    { label: 'Premium', value: '6' },
                    { label: 'Básico', value: '4' },
                ],
                rows: [
                    { name: 'Premium', caption: 'Planos até 7 dias', value: '6', detail: 'Enviar oferta' },
                    { name: 'Básico', caption: 'Planos até 7 dias', value: '4', detail: 'WhatsApp' },
                    { name: 'VIP', caption: 'Planos até 7 dias', value: '2', detail: 'Contato humano' },
                ],
            }
        }
    ];

    const topPlans = [
        { name: 'Premium', members: 156, revenue: 28080, trend: 'up' },
        { name: 'Básico', members: 134, revenue: 16080, trend: 'down' },
        { name: 'VIP', members: 52, revenue: 10400, trend: 'up' },
    ];

    const checkInSeries = [
        { date: '04/02', checkins: 62 },
        { date: '05/02', checkins: 71 },
        { date: '06/02', checkins: 84 },
        { date: '07/02', checkins: 79 },
        { date: '08/02', checkins: 96 },
        { date: '09/02', checkins: 88 },
        { date: '10/02', checkins: 87 },
    ];

    const planDistribution = topPlans.map((plan) => ({
        name: plan.name,
        value: plan.members,
    }));

    const revenueByPlan = topPlans.map((plan) => ({
        name: plan.name,
        revenue: Math.round(plan.revenue / 1000),
    }));

    const totalActivePlans = topPlans.reduce((total, plan) => total + plan.members, 0);

    return (
        <div className="min-h-screen bg-zinc-950 text-white relative overflow-hidden p-8">
            {/* Background Gradients */}
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-orange-600/20 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-red-600/20 rounded-full blur-[120px] pointer-events-none" />

            {/* Header */}
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20">
                        <Dumbbell className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-black text-white tracking-tight uppercase italic relative inline-block">
                            Dashboard
                            <span className="absolute -bottom-2 left-0 w-1/2 h-1 bg-gradient-to-r from-orange-500 to-red-600 rounded-full" />
                        </h1>
                        <p className="text-zinc-400 mt-2 font-medium">Visão geral do GymMaster</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <Link to="/gym/check-ins">
                        <button className="px-5 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-all font-bold uppercase text-sm">
                            Ver Check-ins
                        </button>
                    </Link>
                    <Link to="/gym/members">
                        <AnimatedButton className="bg-gradient-to-r from-orange-500 to-red-600 text-white px-6 py-2.5 rounded-xl font-black uppercase hover:shadow-lg hover:shadow-orange-500/25 transition-all inline-flex items-center gap-2 border border-white/10">
                            <Plus className="w-5 h-5" />
                            Novo Membro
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
                            className={`bg-zinc-900/50 backdrop-blur-xl rounded-2xl p-6 border border-white/5 transition-all group cursor-pointer focus-within:ring-2 focus-within:ring-orange-400/50 ${stat.border}`}
                        >
                            <button type="button" onClick={() => setSelectedMetric(stat.drilldown)} className="block w-full text-left">
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                                        <Icon className={`w-6 h-6 ${stat.color}`} />
                                    </div>
                                    <InfoTooltip content={`${stat.description} ${stat.trend}.`} />
                                </div>
                                <div className="text-3xl font-black text-white mb-1 tracking-tight">
                                    {stat.value}
                                </div>
                                <div className="text-sm text-zinc-400 font-bold uppercase tracking-wide flex items-center gap-2">
                                    {stat.label}
                                </div>
                            </button>
                        </AnimatedCard>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8 relative z-10">
                <ChartShell
                    title="Check-ins por período"
                    subtitle="Eixo X por data e eixo Y por liberações diárias"
                    className="lg:col-span-3 bg-[#15110e]/95 border-orange-500/15"
                    action={<InfoTooltip content="Mostra a evolução diária de entradas liberadas. Ajuda a identificar picos de horário e demanda operacional." />}
                >
                    <MetricLineChart
                        data={checkInSeries}
                        valueKey="checkins"
                        label="Check-ins"
                        color="#f97316"
                        fill
                    />
                </ChartShell>

                <ChartShell
                    title="Distribuição de planos"
                    subtitle="Participação dos planos ativos"
                    className="lg:col-span-2 bg-[#0e1512]/95 border-emerald-500/15"
                    action={<InfoTooltip content="Donut calculado pela quantidade de alunos ativos em cada plano." />}
                >
                    <MetricDonutChart
                        data={planDistribution}
                        colors={['#f97316', '#22c55e', '#38bdf8']}
                        centerValue={totalActivePlans}
                        centerLabel="ativos"
                    />
                </ChartShell>
            </div>

            <div className="grid lg:grid-cols-3 gap-8 relative z-10">
                {/* Live Check-ins */}
                <AnimatedCard delay={0.4} className="lg:col-span-2 bg-zinc-900/50 backdrop-blur-xl rounded-3xl p-8 border border-white/5 shadow-xl">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/20 animate-pulse-slow">
                                <Activity className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-black uppercase text-white tracking-tight">Check-ins em Tempo Real</h2>
                                <p className="text-sm text-zinc-400 font-bold">Últimas atividades na catraca</p>
                            </div>
                        </div>
                        <div className="px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                            <span className="text-xs font-black text-green-500 uppercase tracking-widest">Ao Vivo</span>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <AnimatePresence>
                            {recentCheckIns.map((checkIn, i) => (
                                <motion.div
                                    key={checkIn.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="flex items-center gap-4 p-4 rounded-2xl bg-zinc-950/30 border border-white/5 hover:bg-zinc-900/50 hover:border-orange-500/20 transition-all group"
                                >
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center border-2 border-zinc-800 group-hover:border-orange-500/50 transition-colors text-lg font-black text-zinc-500 group-hover:text-white">
                                        {checkIn.member.charAt(0)}
                                    </div>
                                    <div className="flex-1">
                                        <div className="font-bold text-white uppercase tracking-tight group-hover:text-orange-400 transition-colors">
                                            {checkIn.member}
                                        </div>
                                        <div className="text-xs text-zinc-500 font-bold uppercase mt-0.5">
                                            {checkIn.plan} • <span className="text-zinc-600">{checkIn.time}</span>
                                        </div>
                                    </div>
                                    <div className={`px-3 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${checkIn.status === 'success'
                                            ? 'bg-green-500/10 text-green-500 border border-green-500/20'
                                            : 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'
                                        }`}>
                                        {checkIn.status === 'success' ? 'Liberado' : 'Analisando'}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </AnimatedCard>

                {/* Top Plans */}
                <AnimatedCard delay={0.5} className="lg:col-span-1 bg-zinc-900/50 backdrop-blur-xl rounded-3xl p-8 border border-white/5 shadow-xl">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                            <Flame className="w-5 h-5 text-white" />
                        </div>
                        <h2 className="text-xl font-black uppercase text-white tracking-tight">Performance</h2>
                    </div>

                    <div className="space-y-4">
                        {topPlans.map((plan, idx) => (
                            <div key={idx} className="relative p-4 rounded-xl bg-zinc-950/30 border border-white/5 group hover:border-blue-500/30 transition-all">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="font-black text-white uppercase tracking-wider text-sm">{plan.name}</span>
                                    {plan.trend === 'up' ? <TrendingUp className="w-4 h-4 text-green-500" /> : <TrendingUp className="w-4 h-4 text-red-500 rotate-180" />}
                                </div>
                                <div className="flex items-end justify-between">
                                    <div>
                                        <div className="text-2xl font-black text-white">R$ {(plan.revenue / 1000).toFixed(1)}k</div>
                                        <div className="text-xs text-zinc-500 font-bold uppercase mt-1">{plan.members} ativos</div>
                                    </div>
                                    <div className="text-4xl font-black text-blue-500/10 group-hover:text-blue-500/20 transition-colors">
                                        #{idx + 1}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 rounded-2xl border border-white/10 bg-black/20 p-4">
                        <div className="mb-2 flex items-center justify-between">
                            <div className="text-xs font-black uppercase tracking-[0.2em] text-zinc-500">Receita por plano</div>
                            <InfoTooltip content="Valores em milhares de reais, considerando mensalidades recebidas no mês atual." />
                        </div>
                        <MetricBarChart
                            data={revenueByPlan}
                            valueKey="revenue"
                            label="R$ mil"
                            color="#38bdf8"
                            height={180}
                        />
                    </div>

                    <div className="mt-8 pt-8 border-t border-white/10">
                        <Link to="/gym/plans">
                            <button className="w-full py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold uppercase tracking-wide transition-colors flex items-center justify-center gap-2">
                                Gerenciar Planos <ArrowUpRight className="w-4 h-4" />
                            </button>
                        </Link>
                    </div>
                </AnimatedCard>
            </div>
            <MetricDrilldownModal metric={selectedMetric} onClose={() => setSelectedMetric(null)} />
        </div>
    );
}
