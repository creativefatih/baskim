import test from 'node:test';
import assert from 'node:assert/strict';
import { computeMachineAnalytics, WEEK_DAYS } from './machineSchedule';
import type { MachineItem, OrderRecord } from '../data/siteData';

const SAMPLE_MACHINES: MachineItem[] = [
  {
    id: 'm-flatbed',
    title: 'Sert Zemin Flatbed UV',
    description: 'UV baskı',
    category: 'uv',
    spec1Label: 'Hız',
    spec1Value: '42 m²/saat',
    spec2Label: 'Kafa',
    spec2Value: 'Ricoh Gen6',
    ctaLabel: 'Teklif',
    targetPage: 'calculator',
    icon: 'layers',
    status: 'active',
  },
  {
    id: 'm-cnc-laser',
    title: 'CNC Optik Lazer Kesim',
    description: 'Lazer kesim',
    category: 'laser',
    spec1Label: 'Tabla',
    spec1Value: '160×100 cm',
    spec2Label: 'Güç',
    spec2Value: '150W CO2',
    ctaLabel: 'Teklif',
    targetPage: 'calculator',
    icon: 'cog',
    status: 'maintenance',
  },
  {
    id: 'm-dtf',
    title: '4 Kafalı DTF Tekstil Hattı',
    description: 'Tekstil transfer',
    category: 'textile',
    spec1Label: 'En',
    spec1Value: '60 cm',
    spec2Label: 'Yıkama',
    spec2Value: '60°C',
    ctaLabel: 'Teklif',
    targetPage: 'calculator',
    icon: 'shirt',
    status: 'offline',
  },
];

const SAMPLE_ORDERS: OrderRecord[] = [
  {
    code: '#YDB-1048',
    title: 'Sert Zemin UV Pleksi Tabela (5 Adet)',
    estimate: 'Bugün 17:30',
    stage: 4,
    status: 'in_production',
  },
  {
    code: '#YDB-1049',
    title: 'Lazer Kesim MDF Harf Seti',
    estimate: 'Yarın 12:00',
    stage: 2,
    status: 'open',
  },
  {
    code: '#YDB-1035',
    title: 'Tamamlanmış UV Siparişi',
    estimate: 'Teslim edildi',
    stage: 7,
    status: 'completed',
  },
  {
    code: '#YDB-1036',
    title: 'İptal Edilen UV Siparişi',
    estimate: 'İptal',
    stage: 1,
    status: 'cancelled',
  },
];

test('computeMachineAnalytics returns empty summary for empty fleet', () => {
  const result = computeMachineAnalytics([], SAMPLE_ORDERS);
  assert.equal(result.metrics.length, 0);
  assert.equal(result.avgUtilization, 0);
  assert.equal(result.avgUptime, 0);
  assert.equal(result.totalQueuedJobs, 0);
  assert.equal(result.activeCount, 0);
  assert.equal(result.maintenanceCount, 0);
  assert.equal(result.offlineCount, 0);
});

test('computeMachineAnalytics differentiates active, maintenance, and offline metrics', () => {
  const result = computeMachineAnalytics(SAMPLE_MACHINES, SAMPLE_ORDERS);
  assert.equal(result.activeCount, 1);
  assert.equal(result.maintenanceCount, 1);
  assert.equal(result.offlineCount, 1);

  const uv = result.metrics[0];
  const laser = result.metrics[1];
  const dtf = result.metrics[2];

  assert.equal(uv.status, 'active');
  assert.ok(uv.utilizationPercent >= 78 && uv.utilizationPercent <= 98);
  assert.ok(uv.uptimePercent >= 95 && uv.uptimePercent <= 99.9);
  assert.deepEqual(uv.queuedOrderCodes, ['#YDB-1048']);

  assert.equal(laser.status, 'maintenance');
  assert.equal(laser.maintenanceUrgency, 'active');
  assert.ok(laser.utilizationPercent < uv.utilizationPercent);
  assert.ok(laser.uptimePercent < uv.uptimePercent);
  assert.deepEqual(laser.queuedOrderCodes, ['#YDB-1049']);

  assert.equal(dtf.status, 'offline');
  assert.equal(dtf.utilizationPercent, 0);
  assert.equal(dtf.uptimePercent, 0);
  assert.equal(dtf.maintenanceUrgency, 'paused');
  assert.ok(dtf.schedule.every((slot) => slot.state === 'offline'));
});

test('computeMachineAnalytics builds 7-day schedule and excludes completed/cancelled orders', () => {
  const result = computeMachineAnalytics(SAMPLE_MACHINES, SAMPLE_ORDERS);
  for (const m of result.metrics) {
    assert.equal(m.schedule.length, WEEK_DAYS.length);
    assert.ok(!m.queuedOrderCodes.includes('#YDB-1035'));
    assert.ok(!m.queuedOrderCodes.includes('#YDB-1036'));
  }

  const uv = result.metrics[0];
  assert.ok(uv.schedule.some((slot) => slot.state === 'maintenance'));
  assert.ok(uv.schedule.some((slot) => slot.state === 'production'));
  assert.equal(result.totalQueuedJobs, 2);
});

test('computeMachineAnalytics increases utilization as open matching jobs increase', () => {
  const base = computeMachineAnalytics([SAMPLE_MACHINES[0]], []);
  const busy = computeMachineAnalytics([SAMPLE_MACHINES[0]], [
    SAMPLE_ORDERS[0],
    {
      code: '#YDB-2001',
      title: 'Dış Mekan UV Folyo Baskı',
      estimate: 'Yarın',
      stage: 1,
      status: 'open',
    },
  ]);

  assert.equal(base.metrics[0].queuedJobs, 0);
  assert.equal(busy.metrics[0].queuedJobs, 2);
  assert.ok(busy.metrics[0].utilizationPercent > base.metrics[0].utilizationPercent);
});
