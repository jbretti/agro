'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Dog,
  FileImage,
  Flower2,
  HeartPulse,
  Leaf,
  Loader2,
  LocateFixed,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Upload,
  Activity,
  CloudLightning,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';

// --- TIPOS Y CONFIGURACIONES ---
type Cohort = 'bonificada' | 'arancelada';
type Step = 1 | 2 | 3 | 4;
type AxisId = 'agro' | 'ganadero' | 'jardin' | 'mascota';
type SegmentId = 'A' | 'B' | 'C' | 'D';
type EventType =
  | 'onboarding_completed'
  | 'photo_uploaded'
  | 'analysis_completed'
  | 'cta_whatsapp_clicked'
  | 'cta_payment_clicked'
  | 'inactive_followup_marked';

type PilotEvent = {
  id: string;
  timestamp: string;
  type: EventType;
  producerName: string;
  whatsapp: string;
  zone: string;
  crop: string;
  cohort: Cohort;
  axis: AxisId;
  segment: SegmentId;
  topic: string;
  latitude: number | null;
  longitude: number | null;
  geoSource: 'none' | 'device' | 'zone_fallback';
  note?: string;
};

type KnowledgeNode = {
  id: string;
  axis: AxisId;
  zone: string;
  topic: string;
  latitude: number;
  longitude: number;
  intensity: number;
  sourceCount: number;
  lastEventAt: string;
  trend: 'stable' | 'rising' | 'critical';
  label: string;
};

type SessionData = {
  producerName: string;
  whatsapp: string;
  zone: string;
  crop: string;
  axis: AxisId;
  segment: SegmentId;
  cohort: Cohort;
  topic: string;
  motive: string;
  imageName: string;
  imagePreview?: string;
  latitude?: number;
  longitude?: number;
  locationCapturedAt?: string;
  geoStatus: 'idle' | 'loading' | 'success' | 'error';
  geoSource: 'none' | 'device' | 'zone_fallback';
  geoMessage?: string;
};

type AxisConfig = {
  id: AxisId;
  label: string;
  shortLabel: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  zonesLabel: string;
  unitLabel: string;
  topics: string[];
  summary: string;
};

type SegmentConfig = {
  id: SegmentId;
  label: string;
  name: string;
  price: string;
  annualPrice: string;
  tagline: string;
  limits: string;
  support: string;
  intelligence: string;
  reports: string;
  calls: string;
  recommendedFor: string;
};

const STORAGE_KEY = 'smart-agri-events-v1';
const DEFAULT_WHATSAPP_NUMBER = '5493510000000';

const AXES: Record<AxisId, AxisConfig> = {
  agro: {
    id: 'agro', label: 'Agro', shortLabel: 'Agro',
    description: 'Monitoreo de plagas, enfermedades, malezas, daño foliar y eventos de lote.',
    icon: Leaf, accent: 'emerald', zonesLabel: 'Leones + Marcos Juárez + zona núcleo', unitLabel: 'lote',
    topics: ['Plagas', 'Enfermedades', 'Malezas', 'Nutrición', 'Daño foliar'],
    summary: 'Evidencia georreferenciada por lote con derivación inmediata y lectura territorial.',
  },
  ganadero: {
    id: 'ganadero', label: 'Ganadero', shortLabel: 'Ganadero',
    description: 'Casos de rodeo, condición corporal, lesiones, potreros y alertas sanitarias.',
    icon: HeartPulse, accent: 'sky', zonesLabel: 'Campos ganaderos + corrales + potreros', unitLabel: 'potrero',
    topics: ['Lesiones', 'Sanidad', 'Comportamiento', 'Alimentación', 'Instalaciones'],
    summary: 'Respuesta rápida sobre eventos del rodeo con trazabilidad espacial y criterio sanitario.',
  },
  jardin: {
    id: 'jardin', label: 'Jardín', shortLabel: 'Jardín',
    description: 'Diagnóstico visual para plantas ornamentales, césped, arbolado y riego.',
    icon: Flower2, accent: 'amber', zonesLabel: 'Casas + countries + jardines urbanos', unitLabel: 'sector',
    topics: ['Hongos', 'Riego', 'Fertilización', 'Poda', 'Césped'],
    summary: 'Asistencia visual simple para espacios verdes, con historial por sector y seguimiento.',
  },
  mascota: {
    id: 'mascota', label: 'Mascota', shortLabel: 'Mascotas',
    description: 'Pre-triage visual para mascotas, signos visibles, piel, conducta y urgencias leves.',
    icon: Dog, accent: 'violet', zonesLabel: 'Hogar + barrio + radio cercano', unitLabel: 'hogar',
    topics: ['Piel', 'Comportamiento', 'Alimentación', 'Movimiento', 'Urgencia leve'],
    summary: 'Filtro inicial asistido por IA con derivación rápida y reducción de tiempo de consulta.',
  },
};

const SEGMENTS: SegmentConfig[] = [
  { id: 'A', label: 'Segmento A', name: 'Base', price: '$ 0 / prueba', annualPrice: 'Entrada / adquisición', tagline: 'Experiencia visual simple y rápida.', limits: '1 campo principal + hasta 3 fotos por consulta.', support: 'Respuesta básica asistida.', intelligence: 'Sin tendencias ni mapa territorial avanzado.', reports: 'Sin reportes descargables.', calls: 'Sin llamadas incluidas.', recommendedFor: 'Captación, prueba inicial y usuarios de baja complejidad.' },
  { id: 'B', label: 'Segmento B', name: 'Operativo', price: '$ 14.900 / mes', annualPrice: '$ 149.000 / año', tagline: 'Más profundidad de carga y trazabilidad del caso.', limits: 'Campos y fotos ilimitadas por caso.', support: 'Seguimiento operativo estándar.', intelligence: 'Mapa de eventos y registros históricos.', reports: 'Resumen de casos y evolución.', calls: 'Sin llamadas incluidas.', recommendedFor: 'Productores o usuarios que ya encontraron valor y cargan más evidencia.' },
  { id: 'C', label: 'Segmento C', name: 'Inteligente', price: '$ 29.900 / mes', annualPrice: '$ 299.000 / año', tagline: 'Inteligencia zonal y prevención.', limits: 'Carga ilimitada + alertas por cercanía.', support: '1 consulta experta mensual incluida.', intelligence: 'Tendencias, forecast, clima y vectores cercanos.', reports: 'Reportes evolutivos y panel ampliado.', calls: '1 consulta mensual tipo teleasistencia.', recommendedFor: 'Usuarios que necesitan anticiparse, no solo reaccionar.' },
  { id: 'D', label: 'Segmento D', name: 'Full Access', price: '$ 59.900 / mes', annualPrice: '$ 599.000 / año', tagline: 'Cobertura premium con soporte intensivo.', limits: 'Todo ilimitado + priorización.', support: 'Atención prioritaria.', intelligence: 'Pronósticos, tendencias y reportes avanzados.', reports: 'Reportes ejecutivos y comparativos.', calls: '5 llamadas / mes incluidas.', recommendedFor: 'Clientes intensivos, cuentas premium o unidades críticas.' },
];

function cn(...classes: Array<string | false | null | undefined>) { return classes.filter(Boolean).join(' '); }
function uid() { return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`; }

function readEvents(): PilotEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PilotEvent[]) : [];
  } catch { return []; }
}

function writeEvents(events: PilotEvent[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

function appendEvent(event: PilotEvent) {
  const current = readEvents();
  current.unshift(event);
  writeEvents(current);
}

function extractKnowledgeNodes(events: PilotEvent[]): KnowledgeNode[] {
  const grouped = new Map<string, KnowledgeNode>();
  events.forEach((event) => {
    if (event.type !== 'analysis_completed') return;
    if (typeof event.latitude !== 'number' || typeof event.longitude !== 'number' || event.latitude === null) return;

    const latRounded = event.latitude.toFixed(2);
    const lngRounded = event.longitude.toFixed(2);
    const key = `${event.axis}-${event.zone}-${event.topic}-${latRounded}-${lngRounded}`;
    const existing = grouped.get(key);

    if (!existing) {
      grouped.set(key, {
        id: key,
        axis: event.axis,
        zone: event.zone,
        topic: event.topic,
        latitude: event.latitude,
        longitude: event.longitude,
        intensity: 1,
        sourceCount: 1,
        lastEventAt: event.timestamp,
        trend: 'stable',
        label: `${event.topic} · ${event.zone}`,
      });
      return;
    }

    existing.intensity += 1;
    existing.sourceCount += 1;
    existing.lastEventAt = event.timestamp > existing.lastEventAt ? event.timestamp : existing.lastEventAt;
    existing.trend = existing.intensity >= 4 ? 'critical' : existing.intensity >= 2 ? 'rising' : 'stable';
  });

  return Array.from(grouped.values()).sort((a, b) => b.intensity - a.intensity);
}

function calculateForecast(currentLat: number | null, currentLng: number | null, currentTopic: string, nodes: KnowledgeNode[]) {
  if (!currentLat || !currentLng) {
    return { level: 'low', text: 'Punto aislado. No hay datos históricos cercanos suficientes para trazar un pronóstico.' };
  }

  const criticalNodes = nodes.filter(
    (n) => n.topic === currentTopic && n.trend === 'critical' && Math.abs(n.latitude - currentLat) < 0.1
  );
  if (criticalNodes.length > 0) {
    return { level: 'critical', text: `ALERTA DE PROPAGACIÓN: Múltiples focos críticos de ${currentTopic} detectados en un radio de 10km de tu posición.` };
  }

  const risingNodes = nodes.filter((n) => n.topic === currentTopic && n.trend === 'rising');
  if (risingNodes.length > 0) {
    return { level: 'medium', text: `Tendencia regional en alza para ${currentTopic}. Probabilidad moderada de escalada del daño en los próximos 5 días.` };
  }

  return { level: 'low', text: 'Patrón controlado. No se registran presiones críticas de esta anomalía en lotes o zonas colindantes en las últimas 72hs.' };
}

function StepChip({ active, done, label }: { active?: boolean; done?: boolean; label: string }) {
  return (
    <div className={cn('rounded-full border px-3 py-1 text-xs font-medium transition', done && 'border-emerald-200 bg-emerald-50 text-emerald-700', active && !done && 'border-amber-200 bg-amber-50 text-amber-700', !active && !done && 'border-slate-200 bg-white text-slate-500')}>
      {label}
    </div>
  );
}

function MiniGeoPanel({ latitude, longitude, geoSource }: { latitude?: number; longitude?: number; geoSource?: SessionData['geoSource'] }) {
  const hasLocation = typeof latitude === 'number' && typeof longitude === 'number';
  const x = hasLocation ? Math.min(88, Math.max(12, ((longitude + 180) / 360) * 100)) : 52;
  const y = hasLocation ? Math.min(84, Math.max(16, 100 - ((latitude + 90) / 180) * 100)) : 46;

  return (
    <div className="space-y-3 rounded-[24px] border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-medium text-slate-900">Ubicación del evento</div>
          <div className="text-xs text-slate-500">Georreferenciación de la evidencia capturada.</div>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">{hasLocation ? 'Geo OK' : 'Pendiente'}</div>
          {geoSource && geoSource !== 'none' ? (
            <div className={cn('rounded-full px-2.5 py-1 text-[11px] font-medium border', geoSource === 'device' ? 'border-sky-200 bg-sky-50 text-sky-700' : 'border-amber-200 bg-amber-50 text-amber-700')}>
              {geoSource === 'device' ? 'GPS satelital' : 'Zonal estimada'}
            </div>
          ) : null}
        </div>
      </div>
      <div className="relative h-32 overflow-hidden rounded-[20px] border border-slate-200 bg-[linear-gradient(180deg,rgba(240,253,244,1)_0%,rgba(220,252,231,1)_100%)]">
        <div className="absolute inset-0 opacity-60" style={{ backgroundImage: 'linear-gradient(rgba(15,23,42,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.08) 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        {hasLocation && (
          <div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
            <div className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-rose-400 bg-rose-500/20 animate-ping" />
            <MapPin className="relative h-6 w-6 text-rose-600 drop-shadow-md" />
          </div>
        )}
      </div>
      <div className="grid gap-2 sm:grid-cols-2 text-xs text-slate-600">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2"><span className="text-slate-500">Lat:</span> {hasLocation ? latitude?.toFixed(6) : '-'}</div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2"><span className="text-slate-500">Lng:</span> {hasLocation ? longitude?.toFixed(6) : '-'}</div>
      </div>
    </div>
  );
}

function ProducerFlow() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [step, setStep] = useState<Step>(1);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [forecast, setForecast] = useState<{ level: string; text: string } | null>(null);
  const [session, setSession] = useState<SessionData>({
    producerName: '', whatsapp: '', zone: 'Leones', crop: 'Soja', axis: 'agro', segment: 'C', cohort: 'arancelada',
    topic: AXES.agro.topics[0], motive: '', imageName: '', geoStatus: 'idle', geoSource: 'none',
  });

  const currentAxis = AXES[session.axis];
  const selectedSegment = SEGMENTS.find((s) => s.id === session.segment) ?? SEGMENTS[1];
  const canContinueOnboarding = session.producerName.trim() && session.whatsapp.trim();
  const canContinueUpload = Boolean(session.imageName || session.motive.trim());

  const zoneFallbacks: Record<string, { latitude: number; longitude: number }> = {
    Leones: { latitude: -32.6617, longitude: -62.2968 },
    'Marcos Juárez': { latitude: -32.6978, longitude: -62.1067 },
  };

  const captureLocation = () => {
    setSession((s) => ({ ...s, geoStatus: 'loading', geoMessage: 'Sintonizando satélite GPS...' }));
    const fallback = zoneFallbacks[session.zone] || zoneFallbacks['Leones'] || { latitude: -32.0, longitude: -62.0 };

    if (!navigator.geolocation) {
      setSession((s) => ({ ...s, latitude: fallback.latitude, longitude: fallback.longitude, locationCapturedAt: new Date().toISOString(), geoStatus: 'success', geoSource: 'zone_fallback', geoMessage: 'Se aplicó geo-zona estimada (No GPS).' }));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => setSession((s) => ({ ...s, latitude: position.coords.latitude, longitude: position.coords.longitude, locationCapturedAt: new Date().toISOString(), geoStatus: 'success', geoSource: 'device', geoMessage: 'Precisión satelital.' })),
      () => setSession((s) => ({ ...s, latitude: fallback.latitude, longitude: fallback.longitude, locationCapturedAt: new Date().toISOString(), geoStatus: 'success', geoSource: 'zone_fallback', geoMessage: 'Señal débil. Se usó ubicación zonal base.' })),
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  };

  const handleRunAnalysis = () => {
    appendEvent({ id: uid(), timestamp: new Date().toISOString(), type: 'photo_uploaded', producerName: session.producerName, whatsapp: session.whatsapp, zone: session.zone, crop: session.crop, cohort: session.cohort, axis: session.axis, segment: session.segment, topic: session.topic, latitude: session.latitude || null, longitude: session.longitude || null, geoSource: session.geoSource, note: session.imageName });
    const allEvents = readEvents();
    const nodes = extractKnowledgeNodes(allEvents);
    setForecast(calculateForecast(session.latitude || null, session.longitude || null, session.topic, nodes));
    setStep(3);
    setLoading(true);
  };

  useEffect(() => {
    if (!loading) return;
    setProgress(0);
    const checkpoints = [15, 35, 60, 85, 100];
    let i = 0;
    const interval = setInterval(() => {
      setProgress(checkpoints[i]);
      i += 1;
      if (i === checkpoints.length) {
        clearInterval(interval);
        setTimeout(() => {
          setLoading(false);
          setStep(4);
          appendEvent({ id: uid(), timestamp: new Date().toISOString(), type: 'analysis_completed', producerName: session.producerName, whatsapp: session.whatsapp, zone: session.zone, crop: session.crop, cohort: session.cohort, axis: session.axis, segment: session.segment, topic: session.topic, latitude: session.latitude || null, longitude: session.longitude || null, geoSource: session.geoSource });
        }, 500);
      }
    }, 600);
    return () => clearInterval(interval);
  }, [loading, session]);

  const whatsappMessage = encodeURIComponent(`Hola soy ${session.producerName}. Eje: ${currentAxis.label}. Tema: ${session.topic}. Preciso revisión. Coordenadas enviadas por la plataforma.`);
  const whatsappUrl = `https://wa.me/${DEFAULT_WHATSAPP_NUMBER}?text=${whatsappMessage}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.74fr]">
      <Card className="rounded-[32px] border-slate-200 shadow-sm">
        <CardHeader className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <StepChip done={step > 1} active={step === 1} label="1. Setup" />
            <StepChip done={step > 2} active={step === 2} label="2. Evidencia" />
            <StepChip done={step > 3} active={step === 3} label="3. Análisis" />
            <StepChip active={step === 4} label="4. Derivación" done={step === 4} />
          </div>
          <CardTitle className="text-2xl">Terminal del Productor</CardTitle>
        </CardHeader>
        <CardContent>
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="step-1" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Vertical de Negocio</Label>
                    <select className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm" value={session.axis} onChange={(e) => setSession({ ...session, axis: e.target.value as AxisId, topic: AXES[e.target.value as AxisId].topics[0] })}>
                      {Object.values(AXES).map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label>Segmento / Plan</Label>
                    <select className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm" value={session.segment} onChange={(e) => setSession({ ...session, segment: e.target.value as SegmentId })}>
                      {SEGMENTS.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.price})</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2"><Label>Nombre</Label><Input value={session.producerName} onChange={(e) => setSession({ ...session, producerName: e.target.value })} /></div>
                  <div className="space-y-2"><Label>WhatsApp</Label><Input value={session.whatsapp} onChange={(e) => setSession({ ...session, whatsapp: e.target.value })} /></div>
                  <div className="space-y-2"><Label>Zona / Localidad</Label><Input value={session.zone} onChange={(e) => setSession({ ...session, zone: e.target.value })} /></div>
                  <div className="space-y-2"><Label>Tema Crítico</Label>
                    <select className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm" value={session.topic} onChange={(e) => setSession({ ...session, topic: e.target.value })}>
                      {currentAxis.topics.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div className="flex justify-end"><Button onClick={() => setStep(2)} disabled={!canContinueOnboarding} className="rounded-2xl">Iniciar Carga <ArrowRight className="ml-2 h-4 w-4" /></Button></div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step-2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                    {session.imagePreview ? <img src={session.imagePreview} alt="Preview" className="mb-4 h-32 w-full rounded-2xl object-cover" /> : <Camera className="mx-auto mb-4 h-10 w-10 text-slate-400" />}
                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = () => setSession({ ...session, imageName: file.name, imagePreview: reader.result as string });
                        reader.readAsDataURL(file);
                      }
                    }} />
                    <Button variant="outline" className="rounded-2xl" onClick={() => fileInputRef.current?.click()}><Upload className="mr-2 h-4 w-4" /> Subir Foto</Button>
                  </div>
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-5">
                    <div className="mb-2 font-medium text-slate-900">Clavar Radar Satelital</div>
                    <div className="mb-4 text-sm text-slate-500">Obligatorio para cruzar este dato con la base de pronósticos climáticos y de vectores.</div>
                    <Button variant="outline" className="w-full rounded-2xl" onClick={captureLocation}>
                      {session.geoStatus === 'loading' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LocateFixed className="mr-2 h-4 w-4 text-emerald-600" />}
                      Obtener Coordenada GPS
                    </Button>
                    {session.geoStatus === 'success' && <div className="mt-3 rounded-lg bg-emerald-100 p-2 text-center font-mono text-xs text-emerald-700">LAT: {session.latitude?.toFixed(4)} | LNG: {session.longitude?.toFixed(4)}</div>}
                  </div>
                </div>
                <div className="flex justify-between"><Button variant="ghost" onClick={() => setStep(1)}>Atrás</Button><Button onClick={handleRunAnalysis} disabled={!canContinueUpload} className="rounded-2xl bg-emerald-600 hover:bg-emerald-700">Analizar Evidencia <Activity className="ml-2 h-4 w-4" /></Button></div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-12 text-center">
                <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-slate-900 shadow-2xl">
                  <Loader2 className="h-10 w-10 animate-spin text-emerald-400" />
                  <CloudLightning className="absolute h-5 w-5 animate-pulse text-white" />
                </div>
                <div className="mb-2 text-xl font-semibold text-slate-900">Smart.Agri Vision & Forecast</div>
                <div className="mb-6 text-sm text-slate-500">Cruzando imagen con la base de datos histórica zonal...</div>
                <Progress value={progress} className="mx-auto h-2 w-2/3" />
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="step-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className={cn('rounded-[28px] border p-6 shadow-sm', forecast?.level === 'critical' ? 'border-rose-200 bg-rose-50' : forecast?.level === 'medium' ? 'border-amber-200 bg-amber-50' : 'border-emerald-200 bg-emerald-50')}>
                  <div className="mb-2 flex items-center gap-3">
                    {forecast?.level === 'critical' ? <AlertTriangle className="text-rose-600" /> : forecast?.level === 'medium' ? <Activity className="text-amber-600" /> : <CheckCircle2 className="text-emerald-600" />}
                    <div className="text-lg font-bold text-slate-900">Pronóstico Zonal Asistido</div>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4 font-mono text-sm text-slate-700 shadow-inner">
                    &gt; Análisis de red neuronal completado.<br />
                    &gt; Tema detectado: {session.topic}<br /><br />
                    <span className="font-semibold">{forecast?.text}</span>
                  </div>
                </div>

                <div className="rounded-[28px] border border-slate-200 bg-white p-6 text-center shadow-sm">
                  <div className="mb-2 text-lg font-medium text-slate-900">Pasar a la Acción</div>
                  <div className="mb-6 text-sm text-slate-500">Conectate ahora con nuestro {currentAxis.label} de guardia para frenar el daño y recibir receta. Plan {selectedSegment.name}.</div>
                  <Button onClick={() => { appendEvent({ id: uid(), timestamp: new Date().toISOString(), type: 'cta_whatsapp_clicked', producerName: session.producerName, whatsapp: session.whatsapp, zone: session.zone, crop: session.crop, cohort: session.cohort, axis: session.axis, segment: session.segment, topic: session.topic, latitude: session.latitude || null, longitude: session.longitude || null, geoSource: session.geoSource }); window.open(whatsappUrl, '_blank'); }} className="w-full rounded-full px-8 py-6 text-lg sm:w-auto">
                    <MessageCircle className="mr-2 h-5 w-5" /> Abrir Teleasistencia ({selectedSegment.price})
                  </Button>
                </div>
                <div className="text-center"><Button variant="ghost" onClick={() => setStep(1)}>Reiniciar Demo</Button></div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>

      <Card className="h-fit rounded-[32px] border-slate-200 shadow-sm">
        <CardHeader><CardTitle className="text-xl">Datos del Evento</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <MiniGeoPanel latitude={session.latitude} longitude={session.longitude} geoSource={session.geoSource} />
          <div className="rounded-2xl border border-slate-200 p-4 text-sm">
            <div className="mb-1 font-medium text-slate-900">Plan Comercial Activo</div>
            <Badge variant="secondary" className="mb-2">{selectedSegment.name}</Badge>
            <div className="text-slate-500">Módulos: {selectedSegment.intelligence}</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SmartCloudMap() {
  const [events, setEvents] = useState<PilotEvent[]>([]);

  useEffect(() => {
    setEvents(readEvents());
  }, []);

  const nodes = extractKnowledgeNodes(events);

  return (
    <Card className="rounded-[32px] border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-2xl">Bolsa de Datos & Heatmap</CardTitle>
        <CardDescription>Acumulación de nodos de riesgo basados en las coordenadas capturadas por los usuarios.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4"><div className="text-xs uppercase text-slate-500">Nodos Históricos</div><div className="mt-1 text-3xl font-bold text-slate-900">{nodes.length}</div></div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4"><div className="text-xs uppercase text-amber-700">Focos en Crecimiento</div><div className="mt-1 text-3xl font-bold text-amber-900">{nodes.filter((n) => n.trend === 'rising').length}</div></div>
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4"><div className="text-xs uppercase text-rose-700">Zonas Críticas</div><div className="mt-1 text-3xl font-bold text-rose-900">{nodes.filter((n) => n.trend === 'critical').length}</div></div>
        </div>

        <div className="relative h-[400px] w-full overflow-hidden rounded-[28px] border border-slate-200 bg-[radial-gradient(ellipse_at_center,rgba(226,232,240,0.8),rgba(248,250,252,1))] shadow-inner">
          <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
          {nodes.length === 0 ? (
            <div className="flex h-full items-center justify-center px-8 text-center font-medium text-slate-500">La bolsa de datos está vacía. Cargá un caso con el GPS activado en la pestaña de carga para ver cómo se prenden las alarmas zonales.</div>
          ) : (
            nodes.map((node) => {
              const top = Math.min(90, Math.max(10, ((node.latitude + 35) / 10) * 100));
              const left = Math.min(90, Math.max(10, ((node.longitude + 65) / 10) * 100));
              return (
                <div key={node.id} className="absolute transition-all duration-1000" style={{ top: `${top}%`, left: `${left}%` }}>
                  <div className={cn('absolute -translate-x-1/2 -translate-y-1/2 rounded-full blur-xl', node.trend === 'critical' ? 'h-32 w-32 bg-rose-500/40 animate-pulse' : node.trend === 'rising' ? 'h-20 w-20 bg-amber-400/30' : 'h-12 w-12 bg-emerald-400/20')} />
                  <MapPin className={cn('relative -translate-x-1/2 -translate-y-full h-8 w-8 drop-shadow-md', node.trend === 'critical' ? 'text-rose-600' : node.trend === 'rising' ? 'text-amber-500' : 'text-emerald-600')} />
                  <div className="absolute left-4 top-2 whitespace-nowrap rounded bg-white/90 px-2 py-1 text-xs font-bold text-slate-800 shadow">{node.topic} ({node.intensity})</div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function SmartAgriExecutivePlatform() {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(16,24,40,0.96),rgba(2,6,23,1)_45%,rgba(248,250,252,1)_100%)] p-4 md:p-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <div className="flex flex-col gap-4 rounded-[32px] border border-white/10 bg-white/5 px-6 py-5 backdrop-blur md:flex-row md:items-center md:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-200"><ShieldCheck className="h-3.5 w-3.5" /> Smart.Agri Executive Suite</div>
            <div className="mt-3 text-2xl font-semibold tracking-tight text-white md:text-3xl">Smart.Agri Executive Platform</div>
            <div className="mt-2 text-sm text-slate-300">Inteligencia artificial y georreferenciación para decisiones territoriales.</div>
          </div>
          <Button variant="outline" className="border-white/20 bg-white/10 text-white hover:bg-white/20" onClick={() => { localStorage.removeItem(STORAGE_KEY); window.location.reload(); }}>Borrar Bolsa de Datos</Button>
        </div>

        <Tabs defaultValue="productor" className="space-y-6">
          <TabsList className="grid h-auto w-full grid-cols-1 gap-2 rounded-2xl bg-transparent p-0 md:grid-cols-2">
            <TabsTrigger value="productor" className="rounded-2xl border border-slate-200 bg-white py-4 text-lg shadow-sm"><Camera className="mr-2 h-5 w-5" /> 1. App Productor</TabsTrigger>
            <TabsTrigger value="heatmap" className="rounded-2xl border border-slate-200 bg-white py-4 text-lg shadow-sm"><MapPin className="mr-2 h-5 w-5" /> 2. Radar de Datos</TabsTrigger>
          </TabsList>
          <TabsContent value="productor" className="mt-0"><ProducerFlow /></TabsContent>
          <TabsContent value="heatmap" className="mt-0"><SmartCloudMap /></TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
